# WilChi Wedding Invitation

WilChi is the digital wedding invitation for William Liong and Chinty Anita. It borrows the flow of a flight booking. Guests open their personal invitation from **WIL + CHI**, check the details for **JKT (Jakarta)**, review their RSVP, and receive a boarding-pass-style preview.

The site is a single static page built with HTML, CSS, and vanilla JavaScript. Each guest's invitation loads from a Google Apps Script web app, using the `uuid` in the page address, for example `https://wilchi-wedding.com/?uuid=<uuid>`. RSVP submission is still simulated in the browser, and the venue, story, and photographs are still being prepared.

## Run locally

With Python 3 installed, run this command from the repository root.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/?uuid=<a real guest uuid>` in your browser. Use a `uuid` from the Guests sheet. Without a valid `uuid`, the page shows an invitation-not-found message and the rest of the flow stays locked. You can also serve the project with VS Code Live Server, but keep the `?uuid=` in the address. Serving the page over HTTP lets the browser load the JavaScript module. Press `Ctrl+C` to stop the Python server.

## Guest journey

| Step | What guests see and do |
| --- | --- |
| 1. Invitation | See the hosts, the Jakarta destination, the wedding date, and their own name in the **Invitation for** box. Choose **View wedding details** to continue. |
| 2. Details | Read the schedule, check the countdown and venue map, and browse the story and photo gallery. Guests invited to the Holy Matrimony also see it at 15:00. **Continue to RSVP** is at the bottom of the step. |
| 3. RSVP | The name is filled in from the invitation. Accept or decline, choose a party size up to the guest's limit, and optionally leave a message. |
| 4. Review | Check the entered details. **Edit response** returns to the filled form. **Send RSVP preview** runs the simulated submission. |
| 5. Pass | View the wedding pass with the guest's name, party size, date, time, and reference. Guests can open directions or return to the wedding details. |

## How the site works

Each step is a section of `index.html`. The JavaScript module handles controls marked `data-next`, `data-back`, or `data-go-to`, shows one section at a time, and updates the progress indicator and URL fragment. The browser's Back and Forward buttons use the same screen navigation. Steps after the first stay locked until the invitation has loaded.

### Invitation loading

On load, `js/script.js` reads the `uuid` parameter and calls the endpoint in `CONFIG.apiUrl`. A `uuid` must be 8 to 64 letters, digits, or hyphens. Anything else is rejected before a request is sent. The page then shows one of these states:

| State | When | What guests see |
| --- | --- | --- |
| Loading | Request in flight | "Loading your invitation…" with the buttons disabled |
| Loaded | The API returns `success: true` | The guest's name, party limit, and schedule |
| Invitation not found | Missing or malformed `uuid`, or `success: false` | A message asking them to use the link they were sent |
| Couldn't load | Timeout, network error, or unreadable response | A **Try again** button |

The page never shows demo guest data.

### Schedule

Times live in the `SCHEDULE` constant at the top of `js/script.js`, with the date and the `+07:00` offset. The Wedding event at 19:00 is always shown. The Holy Matrimony tab and its 15:00 panel appear only when `holmat` is `true`. When the guest has both events, Holy Matrimony is selected first. The countdown targets the guest's first event.

### RSVP and demo submission

The party-size dropdown lists 1 up to `maxGuest` guests. With a limit of 1, the dropdown is disabled. The name field is read-only, so the name comes from the invitation.

**Send RSVP preview** calls `mockWhatsAppApi`, which simulates a short wait and opens the pass on success. A failed submission keeps the review open with the entered details available to edit or retry. To test the failure state locally, open `http://127.0.0.1:8000/?uuid=<uuid>&mockWa=fail`. The test switch only works on `localhost` and `127.0.0.1`. The pass shows the party size from the RSVP. Live response delivery and storage are still pending.

## Invitation API

The page calls a Google Apps Script web app. Set its URL in `CONFIG.apiUrl` at the top of `js/script.js`.

```
GET <apiUrl>?uuid=<uuid>
```

A found guest returns:

```json
{ "success": true, "guest": { "name": "Alex Morgan", "holmat": true, "maxGuests": 3 } }
```

An unknown guest returns:

```json
{ "success": false, "message": "Guest not found" }
```

The page checks each field before using it:

| Field | Accepted value | If invalid |
| --- | --- | --- |
| `guest.name` | Text, 1 to 80 characters after trimming | Shown as a loading error |
| `guest.holmat` | Exactly `true` | Treated as `false` |
| `guest.maxGuests` | Whole number from 1 to 10 | Treated as `1` |

The endpoint must be deployed with **Execute as: Me** and **Who has access: Anyone**, and it must return only the guest who matches the `uuid`. Each change to the script needs a new deployment version. The `uuid` is the only access control, so make the values long and random.

### Guests sheet columns

| Column | Type | Notes |
| --- | --- | --- |
| `uuid` | Text | Unique and random. A v4 UUID works well. |
| `name` | Text | Name shown on the invitation. Up to 80 characters. |
| `holmat` | `TRUE` or `FALSE` | Shows the Holy Matrimony at 15:00. Normalize checkbox values in Apps Script, not in the page. |
| `maxGuests` | Whole number, 1 to 10 | Largest party size the guest can choose. |

## Repository files

| File | Purpose |
| --- | --- |
| [index.html](index.html) | All five screens, event copy, form markup, map links, gallery images, and external asset references. |
| [css/style.css](css/style.css) | Design tokens, cards, buttons, icon sizing, form states, schedule tabs, and responsive layouts. |
| [js/script.js](js/script.js) | Invitation loading, screen navigation, schedule tabs, countdown, party-size dropdown, gallery, and mock RSVP. |
| [DESIGN.md](DESIGN.md) | Traveloka-inspired visual reference for colors, typography, spacing, components, and layout. |
| [.gitignore](.gitignore) | Keeps local `.codex/` and `.taste-skill/` tooling out of Git tracking. |

Earlier design decisions are recorded in the [redesign plan](docs/traveloka-redesign-plan.md) and [redesign feedback](docs/traveloka-redesign-feedback.md). The plan for the dynamic invitation is in [docs/dynamic-invitation-plan.md](docs/dynamic-invitation-plan.md).

## Update the invitation

| To change | Where to edit |
| --- | --- |
| Couple names, invitation copy, route labels, dress code, or reference | The relevant sections in `index.html`. Check repeated details in the invitation, schedule, review, pass, and footer. |
| Guest name, Holy Matrimony, or party limit | The Guests sheet behind the Apps Script web app, not the repository. |
| API endpoint | `CONFIG.apiUrl` in `js/script.js`. |
| Wedding date, times, or time zone | `SCHEDULE` in `js/script.js`, plus the displayed date in `index.html`. Check the date in the schedule card, the invitation box, and the footer. |
| Venue and directions | The venue text and Google Maps iframe in `index.html`. Check the directions links in Details, Pass, and the footer against the final map pin. |
| Story and photos | The draft story and gallery images in `index.html`. For local images, add the files to the site, point each `src` at its relative path, and update the alt text and dimensions. If you add or remove photos, keep `data-gallery-index` values zero-based and consecutive, and update the displayed count. |
| Colors, spacing, typography, or responsive layouts | The CSS custom properties and component rules in `css/style.css`, with `DESIGN.md` as the visual reference. |

## Responsive layout and external assets

At widths up to 767 px, the header uses a collapsible menu and the invitation fields stack. From 768 to 1023 px, the layout uses fewer columns where space is limited. At 1024 px and above, the invitation fields and wedding details have wider layouts. The stylesheet includes visible focus styles and reduced-motion support.

The browser loads Plus Jakarta Sans from Google Fonts, Lucide from unpkg, the sample photos from Unsplash, the venue embed from Google Maps, and the invitation data from Google Apps Script. The invitation uses Lucide's `plane-takeoff`, `plane-landing`, `calendar-days`, and `users` icons. Internet access is required for those external assets to load.

The page sends `noindex` and a strict referrer policy, so invitation links stay out of search results and the full address isn't sent to external services.

## Verify the site

1. Open the invitation with a `uuid` for a guest with `holmat` true and `maxGuest` 3. Check the guest name box, both schedule tabs (Holy Matrimony at 15:00 selected first, then Wedding at 19:00), and the countdown.
2. Open the base address with no `uuid`, then with `?uuid=bad!`. Both should show the invitation-not-found message, and the buttons should stay disabled.
3. Open a guest with `holmat` false and `maxGuest` 1. Check that only the Wedding time appears, and that the party-size dropdown is disabled with one option.
4. Check the party-size dropdown for a `maxGuest` of 3. It should offer 1, 2, and 3 guests.
5. Try reviewing an empty RSVP form to see the validation. Then enter a sample response, review it, go back to edit it, and submit the preview. Check that Review shows the edited answers and Pass shows the guest's name.
6. Open [the local failure preview](http://127.0.0.1:8000/?uuid=<a real guest uuid>&mockWa=fail) and repeat the RSVP. Confirm the error appears on Review and the response stays editable.
7. Open Details and check the map, the directions link, and the photo gallery. Try the gallery arrow keys and `Escape`.

Check the layout at 320 × 720, 390 × 844, 768 × 1024, and 1280 × 800 for horizontal scrolling.

If Node.js is available, `node --check js/script.js` checks JavaScript syntax.

## Publish as a static site

Upload `index.html`, `css/style.css`, and `js/script.js` to your static host, keeping their relative folder paths. Include any local images you add. The host serves `index.html` as the entry page. All five steps run from that page, with no build command or application server required.

Before sharing the final invitation:

- Confirm the venue and both start times, and update the map and the countdown together.
- Replace the draft story and sample photos.
- Confirm the Apps Script web app returns JSON for a real `uuid` from a private browser window, with no sign-in page.
- If guests should send real RSVPs through the site, connect a delivery method and verify that replies reach the intended recipient.

## Open items

- The RSVP is still simulated. The party size for guests who decline isn't decided yet.
- Holy Matrimony and the Wedding share one venue card and one map pin. Confirm whether they're at the same place.
- The booking reference `WC170727` is still a fixed value on the invitation and pass.
