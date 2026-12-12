# Dynamic invitation plan

This plan turns the static WilChi invitation into one that loads each guest's details from the Google Apps Script API. It covers four changes:

1. Load the invitation from the API using the `uuid` in the page URL.
2. Add a **Guest name** box to the first section.
3. Add a two-event schedule: Holy Matrimony at 15:00 (conditional) and Wedding at 19:00.
4. Build the RSVP party-size dropdown from `guest.maxGuest`.

Work through the sections in order. Each one lists the files to touch and what "done" looks like.

## 0. Prerequisite: the API must be public

A test `GET` to the endpoint below, with and without a `uuid`, returned a **Google sign-in page** instead of JSON. The web app is currently restricted to signed-in Google users, and a browser `fetch` from the wedding site can't use it.

```
https://script.google.com/macros/s/AKfycbw4YwKRby30eWA-QZIfY49lgY0EvOL3us7sxABeM0c_eAatemnE_oSWS2lILl3YuMNQUQ/exec?uuid=xxxx
```

Fix it in Apps Script: **Deploy → Manage deployments → Edit**. Set **Execute as: Me** and **Who has access: Anyone** (not "Anyone with Google account"), then deploy a **new version**. Each code change needs a new version, and the `/exec` URL stays the same.

Verify in a private window, where you should see JSON and no sign-in page:

```sh
curl -sL "<exec-url>?uuid=<a-real-uuid>"
```

CORS: once the deployment is public, returning `ContentService.createTextOutput(...).setMimeType(ContentService.MimeType.JSON)` is enough for a plain `fetch` from the wedding site. Don't set custom request headers in the front end. Doing so triggers a CORS preflight that Apps Script can't answer.

## 1. API contract

This shape matches the live endpoint, checked with `uuid=p3d8w1q6`. The endpoint also returns `no`, `uuid`, and `rsvp` fields. The page ignores them.

```jsonc
// 200, uuid found
{
  "success": true,
  "guest": {
    "name": "Ary Handoko",
    "holmat": true,          // true → show the Holy Matrimony schedule tab
    "maxGuests": 1           // max party size, integer ≥ 1
  }
}

// 200, uuid unknown. Apps Script always returns HTTP 200.
{ "success": false, "message": "Guest not found" }
```

Rules the front end applies to the response, with no exceptions:

| Field | Validation | Fallback if invalid |
| --- | --- | --- |
| `guest.name` | non-empty string, trimmed, max 80 characters | treat the response as an error |
| `guest.holmat` | strictly `=== true` (not `"true"`, not `1`) | `false` |
| `guest.maxGuests` | integer from 1 to 10 | `1` |

If the sheet returns `holmat` as the string `"TRUE"` or a checkbox boolean, normalize it in Apps Script, not in the front end.

## 2. Load the invitation by `uuid`

**Files:** [js/script.js](../js/script.js), [index.html](../index.html)

**Page URL:** `https://wilchi-wedding.com/?uuid=xxxx`

### Config

Put the endpoint in one constant at the top of `js/script.js`:

```js
const CONFIG = {
  apiUrl: 'https://script.google.com/macros/s/…/exec',
  requestTimeoutMs: 10000,
};
```

### Behaviour

1. On load, read `new URLSearchParams(location.search).get('uuid')`.
2. If it is missing or doesn't match `/^[A-Za-z0-9-]{8,64}$/`, **don't call the API**. Show the invalid-link state (below).
3. Otherwise call `GET ${CONFIG.apiUrl}?uuid=${encodeURIComponent(uuid)}` with an `AbortController` timeout.
4. Pass the parsed, validated guest to the existing `renderInvitationGuest()`, which becomes the single place that applies guest data to the page.
5. Keep `?uuid=` in the URL when navigating between steps. The existing `pushState(..., '#name')` calls already preserve the query string, so don't change them.

Replace `invitationApi.getGuest()` at `js/script.js:6` with a real `fetch`. Remove the hard-coded "Alex Morgan" and the `cabin` and `partySize` sample values. Don't show demo data when the lookup fails.

### States to build

| State | Trigger | What the guest sees |
| --- | --- | --- |
| Loading | request in flight | the Guest name box shows a skeleton or "Loading your invitation…". Disable **View wedding details**. |
| Loaded | `success: true` | normal flow, with all guest-specific content filled in |
| Invalid link | no or malformed `uuid`, or `success: false` | a short message, "We couldn't find your invitation. Please use the link you were sent." The next-step buttons and progress steps stay disabled. |
| Network error | timeout or failed fetch | "Couldn't load your invitation" with a **Try again** button |

### Security notes

- Render every API value with `textContent` (the existing `setText()`), never `innerHTML`.
- The `uuid` is the only access control, since the endpoint URL is public. Make sure the sheet's `uuid` values are long and random (a v4 UUID is fine).
- The endpoint must return **only the requested guest**. It must never expose a list or any other guest's data.
- Add `<meta name="robots" content="noindex">` and `<meta name="referrer" content="strict-origin-when-cross-origin">` to `index.html`. Together they keep invitation links out of search results and stop the full URL being sent to Maps, Unsplash, or unpkg.
- Delete the `?mockWa=fail` test hook before launch, or only honour it on `localhost`.

## 3. Guest name box in the first section

**Files:** [index.html](../index.html) (booking section, line 28 onward), [css/style.css](../css/style.css), [js/script.js](../js/script.js)

Add a dedicated box in the **Invitation** screen, between the hero copy and the `search-card`, with:

- a small label, "Invitation for" (or "Dear guest")
- the guest's name, large, in `<strong id="guestNameBox">`
- an optional second line, "Up to {maxGuest} guest(s)", from `maxGuest`

The existing `guest-strip` currently shows "Invitation for" plus the name plus "Business Class · 1 person". Remove it or reduce it to avoid showing the same name twice. Drop the cabin and party-size line entirely, since neither field comes from the API.

Also update where the guest name appears later:

- The Review screen currently shows the name the guest typed. Use the name from the API and show it as non-editable.
- The pass uses it too (`#passName`).
- The RSVP **Guest name** input at `index.html:49` becomes read-only and prefilled from the API. The server should be the source of truth for the name, not whatever is typed.

Style it with the existing `.card` and token variables from `DESIGN.md`. It must wrap long names on a 320 px screen with no horizontal scrolling.

## 4. Schedule: Holy Matrimony and Wedding

**Files:** [index.html](../index.html) (Details screen, `schedule-card`), [css/style.css](../css/style.css), [js/script.js](../js/script.js)

| Event | Time (WIB) | Shown when |
| --- | --- | --- |
| Holy Matrimony | 15:00 | `guest.holmat === true` |
| Wedding | 19:00 | always |

The date stays Saturday, 17 July 2027 for both events.

### UI

Add a tabbed schedule inside the Details screen. Use `role="tablist"`, `role="tab"` and `role="tabpanel"`, with arrow-key navigation, to match the accessibility standard the rest of the page follows.

- The **Holy Matrimony** tab and its panel are rendered with the `hidden` attribute. `renderInvitationGuest()` removes it only when `guest.holmat === true`.
- The **Wedding** tab is always present.
- If `holmat` is false, show just the Wedding schedule. Don't show a lone tab bar.
- If `holmat` is true, Holy Matrimony is the default selected tab.
- Hide the panel in the DOM, not just visually, so screen readers don't read it for guests who aren't invited to it.

### Places that currently hard-code "16:00 WIB · Demo time"

Update every one of them (search for `16:00`):

| Location | Change |
| --- | --- |
| `index.html` meta description and `<time>` in the schedule card | the Wedding time `19:00 WIB` |
| Booking screen date field helper (`index.html:32`) | `19:00 WIB`, or "15:00 & 19:00 WIB" when `holmat` |
| Review side card (`index.html:51`) | same rule as above |
| Pass grid time (`index.html:53`) | show both times when `holmat`, else `19:00 WIB` |
| `updateCountdown()` at `js/script.js:15` | count down to the guest's **first event**: `2027-07-17T15:00:00+07:00` if `holmat`, else `2027-07-17T19:00:00+07:00` |

Remove the "Demo time" labels once the times are final. Keep the schedule times in one `SCHEDULE` constant in `js/script.js` so changing them later is a single edit.

### Open question

Are Holy Matrimony and the Wedding at the **same venue**? The page currently has one venue card and one map pin. If they're at different places, each tab needs its own venue and map link.

## 5. RSVP party size from `maxGuest`

**Files:** [index.html](../index.html) (the `<select id="guestCount">` at line 49), [js/script.js](../js/script.js)

The select currently has four hard-coded options (1 to 4). Empty it in the HTML. After the guest loads, build the options in `renderInvitationGuest()`:

```js
function renderGuestCountOptions(maxGuest) {
  const select = document.querySelector('#guestCount');
  select.replaceChildren(...Array.from({ length: maxGuest }, (_, i) => {
    const n = i + 1;
    return new Option(`${n} ${n === 1 ? 'guest' : 'guests'}`, String(n));
  }));
  state.guests = '1';
}
```

- Example: `maxGuest = 3` gives **1 guest, 2 guests, 3 guests**, and nothing above that.
- If `maxGuest === 1`, show the single option and disable the select so it doesn't look like a broken dropdown.
- If the guest chooses **Sorry, I can't**, the party size no longer matters. Either disable the select or send `0`, and agree this with whoever writes the submit API.
- The Review screen already prints `state.guests`, so no change there.

## 6. Submit is still a mock

The `GET` API only covers loading the invitation. `mockWhatsAppApi.sendRsvp()` at `js/script.js:7` still simulates a send. Before launch, the Apps Script web app needs a matching `doPost` that:

- accepts `{uuid, attendance, guests, message}`
- looks the guest up by `uuid`
- **re-validates `guests ≤ maxGuest` on the server**, because hiding options in the dropdown isn't a security control
- caps the message length
- writes to the sheet, prefixing any text that starts with `=`, `+`, `-` or `@` to stop formula injection
- uses `LockService` so concurrent submissions don't corrupt the sheet

Send it as `fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(...) })` to avoid the CORS preflight, and check `ok` in the body, since the HTTP status is always 200. Send only those four fields, never the whole `state` object as `js/script.js:37` does now. Do this as a follow-up step and keep the mock until the endpoint exists.

## 7. Documentation updates

After implementing, update [README.md](../README.md):

- "Run locally": add that you need `?uuid=<a real guest uuid>` in the URL.
- "How the site works", "RSVP data and demo results" and "Update the invitation": replace the sample-guest guidance with the API, the `CONFIG` constant, and the `SCHEDULE` constant.
- Add a short section on the sheet columns the API expects (`uuid`, `name`, `holmat`, `maxGuest`).

## 8. Acceptance checklist

Test with at least three sheet rows: one with `holmat: true, maxGuest: 3`, one with `holmat: false, maxGuest: 1`, and one with `maxGuest: 4`.

- [ ] `/?uuid=<valid>` shows that guest's name in the new Guest name box.
- [ ] `/`, `/?uuid=bad!`, and an unknown uuid show the invalid-link state, never demo data.
- [ ] Throttle the network: the loading state appears. Block the request: the retry state appears.
- [ ] `holmat: true` shows the Holy Matrimony tab (15:00) and the Wedding tab (19:00), with Holy Matrimony selected. `holmat: false` shows only Wedding at 19:00.
- [ ] The countdown targets 15:00 or 19:00 to match the guest's first event.
- [ ] No `16:00` or "Demo time" text remains (`grep -n "16:00\|Demo time" index.html js/script.js`).
- [ ] `maxGuest: 3` offers exactly 1, 2, and 3 guests. `maxGuest: 1` shows a single disabled option.
- [ ] Navigating Invitation → Details → RSVP → Review keeps `?uuid=` in the address bar.
- [ ] A guest name containing `<img src=x onerror=alert(1)>` is displayed as plain text.
- [ ] Layout holds at 320, 390, 768 and 1280 px wide with no horizontal scrolling.
- [ ] No console errors, and the Apps Script response is readable from the production origin (CORS check).
