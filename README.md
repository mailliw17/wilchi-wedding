# WilChi Wedding Invitation

WilChi is the digital wedding invitation for William Liong and Chinty Anita. It borrows the flow of a flight booking. Guests search a prefilled flight from **SGL (Single Life)** to **HEA (Happily Ever After)**, see the wedding events as flight results, send their RSVP from a booking-style page, and receive an e-ticket-style wedding pass with their booking code. [DESIGN.md](DESIGN.md) describes how each screen maps to Traveloka's flight-booking flow.

The site is a single static page built with HTML, CSS, and vanilla JavaScript. Each guest has a 6-character booking code, like an airline PNR, and their link ends with it, for example `https://mailliw17.github.io/wilchi-wedding/K7Q2XM`. The page loads the guest's invitation from a Google Apps Script web app using that code. RSVP submission is still simulated in the browser, and the venue, story, and photographs are still being prepared.

## Run locally

With Python 3 installed, run this command from the repository root.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/?pnr=<booking code>` in your browser, using a code from the Guests sheet. The Python server can't route `/K7Q2XM`-style links, so use `?pnr=` locally. Without a valid code, the page opens the red **Invitation not valid** dialog and the rest of the flow stays locked. You can also serve the project with VS Code Live Server. Its workspace setting in `.vscode/settings.json` serves `404.html` for missing paths, so `http://127.0.0.1:5500/<booking code>` and `/index.html/<booking code>` work there too, after Live Server is restarted. Serving the page over HTTP lets the browser load the JavaScript module. Press `Ctrl+C` to stop the Python server.

## Guest journey

| Step | What guests see and do |
| --- | --- |
| 1. Search | A flight-search panel over the couple photo shows the route, the wedding date (no times), the guest's party limit, and their own name in the **Invitation for** row. Choose **Search** to continue. |
| 2. Results | Each event appears as a flight card with its start and end time, under a summary bar and a date strip. The **Save the date** sidebar has a live countdown and **Add to Google Calendar** buttons. The venue map, story, photo gallery, wedding gift, and thank-you section follow. Guests invited to the Holy Matrimony also see its card. **Continue to RSVP** sits in the sticky bar at the bottom. |
| 3. RSVP | A booking-style page with the trip summary on top (on the right on desktop). The name is filled in from the invitation. After **Yes, I’ll be there**, guests choose which events they'll attend and a party size up to their limit. **Send RSVP preview** sends straight from this page. |
| 4. Pass | The e-ticket-style wedding pass with the guest's name, party size, events, times, and booking code. Guests can open directions or return to the wedding details. |

## Invitation links

The booking code is the last part of the link. These forms all open the same invitation:

| Link | How it works |
| --- | --- |
| `<site>/K7Q2XM` | Recommended for printed and shared links. GitHub Pages has no page at that path, so it serves [404.html](404.html), which forwards straight to `<site>/?pnr=K7Q2XM`. The page then puts `<site>/K7Q2XM` back in the address bar. |
| `<site>/index.html/K7Q2XM` | Works the same way through `404.html`. |
| `<site>/?pnr=K7Q2XM` | Skips the `404.html` step, so it loads slightly faster. Older `?uuid=` links still work. |

On GitHub Pages, `<site>` is `https://mailliw17.github.io/wilchi-wedding`. With a custom domain, it's the domain itself. Codes are case-insensitive in the link and always shown in capitals. The address is only rewritten on a real host, not on `localhost` or `127.0.0.1`.

## How the site works

Each step is a section of `index.html`. The JavaScript module handles controls marked `data-next`, `data-back`, or `data-go-to`, shows one section at a time, and updates the header and URL fragment. Search and Results use the browsing header with navigation. RSVP and Pass switch the header to a two-step stepper (**RSVP**, **Wedding pass**). The browser's Back and Forward buttons use the same screen navigation. Steps after the first stay locked until the invitation has loaded.

### Invitation loading

A small script in the `<head>` of `index.html` reads the booking code and starts the API request before the fonts, stylesheet, and JavaScript module load. A booking code must be exactly 6 letters or digits. Anything else is rejected before a request is sent. `js/script.js` then picks up that request and shows one of these states:

| State | When | What guests see |
| --- | --- | --- |
| Loading | First visit, request in flight | "Loading your invitation…" with the buttons disabled |
| Loaded | The API returns `success: true` | The guest's name, party limit, and schedule |
| Not valid | No code, a code that isn't 6 letters or digits, or `success: false` | A red **Invitation not valid** dialog with a large ✕, the code, and the reason. **Close**, the × button, `Escape`, or a click outside the dialog closes it. The flow stays locked. |
| Couldn't load | Timeout after 10 seconds, network error, or unreadable response | A **Try again** button |

The dialog is meant for ushers checking links at the door, so it is hard to miss. A network failure doesn't open it, because the code may still be valid.

The browser keeps the last opened invitation in `localStorage` (`wilchi:last-invitation`). On a repeat visit with the same code, the page shows it at once and refreshes it from the API in the background. If the API now reports the code as not found, the saved copy is deleted and the dialog opens. If the network fails, the saved copy stays on screen. The page never shows demo guest data.

### Schedule

Times live in the `SCHEDULE` constant at the top of `js/script.js`, with the date and the `+07:00` offset: Holy Matrimony 15:00–16:00 and Wedding Reception 18:30–20:30. The script fills every time on the page from it, including the flight-card durations and the calendar links. The Wedding Reception is always shown. The Holy Matrimony flight card, its trip-summary row, its calendar button, and its RSVP options appear only when `holmat` is `true`, and its card is listed first. The countdown ticks every second to the guest's first event.

Each **Add to Google Calendar** button opens Google Calendar's new-event page with the title, exact start and end time, venue, and a directions link filled in. A Google Calendar link holds one event, so guests invited to both events get one button for each.

### RSVP and demo submission

The name field is read-only, so the name comes from the invitation. **Which events will you attend?** and **Party size** appear only after **Yes, I’ll be there**:

| Guest | Event options |
| --- | --- |
| `holmat` false | **Reception** only, already selected |
| `holmat` true | **Reception**, **Holy Matrimony**, **Attend all**. The guest must choose one. |

The party-size dropdown lists 1 up to `maxGuests` guests. With a limit of 1, the dropdown is disabled. Guests who choose **Sorry, I can’t** send no events or party size, and their pass says "Not attending".

**Send RSVP preview** calls `mockWhatsAppApi`, which simulates a short wait and opens the pass on success. A failed submission keeps the RSVP page open with the entered details available to edit or send again. To test the failure state locally, open `http://127.0.0.1:8000/?pnr=<booking code>&mockWa=fail`. The test switch only works on `localhost` and `127.0.0.1`. The pass shows the party size from the RSVP. Live response delivery and storage are still pending.

## Invitation API

The page calls a Google Apps Script web app. Its URL is `apiUrl` in the boot script in the `<head>` of `index.html`.

```
GET <apiUrl>?uuid=<booking code>
```

The parameter is still named `uuid`, so the deployed script keeps working. The code is sent as it appears in the link.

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

The endpoint must be deployed with **Execute as: Me** and **Who has access: Anyone**, and it must return only the guest who matches the code. Each change to the script needs a new deployment version.

### Response time

When measured, the deployed script took about 1.6 seconds per lookup: about 1.2 seconds running the script, and about 0.4 seconds for Google's redirect from `script.google.com` to `script.googleusercontent.com`. The first request after a quiet period took about 3.6 seconds. A code that doesn't exist took just as long, so the time is spent in Apps Script and the sheet read, not in the lookup.

The page hides as much of that as it can:

- The request starts from the `<head>`, instead of waiting for the 524 KB icon library, the fonts, and the stylesheet as it used to.
- The browser opens the connection to `script.googleusercontent.com` early.
- Repeat visits show the saved invitation at once.

[backend/Code.gs](backend/Code.gs) is a reference version of the web app that keeps the whole guest list in Apps Script's `CacheService`, so most requests skip the spreadsheet. Edits to the sheet clear the cache, and a timer rebuilds it every 10 minutes. To use it, merge it into the Apps Script project bound to the guest spreadsheet, check `SHEET_NAME` and `COLUMNS`, run `setUpTriggers` once from the editor, and deploy a new version. Apps Script still takes about a second for any request, so a faster response would need a different backend.

### Guests sheet columns

| Column | Type | Notes |
| --- | --- | --- |
| `uuid` | Text | The booking code. Exactly 6 letters or digits, unique, and random, for example `K7Q2XM`. Leave out `0`, `O`, `1`, and `I`, which are easy to misread. The reference script compares codes in capitals. |
| `name` | Text | Name shown on the invitation. Up to 80 characters. |
| `holmat` | `TRUE` or `FALSE` | Shows the Holy Matrimony at 15:00. Normalize checkbox values in Apps Script, not in the page. |
| `maxGuests` | Whole number, 1 to 10 | Largest party size the guest can choose. |

The booking code is the only access control. Six random characters from 32 letters and digits give about a billion possible codes, so guessing a guest's code is impractical. Don't use names, table numbers, or sequential codes.

## Repository files

| File | Purpose |
| --- | --- |
| [index.html](index.html) | All four screens, the boot script that reads the booking code and starts the API request, the inline icon sprite, the invalid-invitation dialog, event copy, form markup, map links, gallery images, the gift account, and the thank-you note. |
| [404.html](404.html) | Forwards `/<booking code>` and `/index.html/<booking code>` links to `?pnr=<booking code>` on GitHub Pages. |
| [css/style.css](css/style.css) | Design tokens, header modes, search panel, flight cards, checkout layout, e-ticket, dialogs, form states, and responsive layouts. |
| [js/script.js](js/script.js) | Invitation loading and caching, the invalid-invitation dialog, screen navigation, header mode and stepper, event times, countdown, calendar links, RSVP options, gift copy button, gallery, and mock RSVP. |
| [backend/Code.gs](backend/Code.gs) | Reference Apps Script for the invitation API, with the guest list cached in `CacheService`. It isn't served by the site. |
| [DESIGN.md](DESIGN.md) | Traveloka flight-booking design reference: the guest journey, invitation links, screen blueprints, colors, typography, components, and responsive rules. |
| [.gitignore](.gitignore) | Keeps local `.codex/` and `.taste-skill/` tooling out of Git tracking. |

Earlier design decisions are recorded in the [redesign plan](docs/traveloka-redesign-plan.md) and [redesign feedback](docs/traveloka-redesign-feedback.md). The plan for the dynamic invitation is in [docs/dynamic-invitation-plan.md](docs/dynamic-invitation-plan.md).

## Update the invitation

| To change | Where to edit |
| --- | --- |
| Couple names, invitation copy, route labels (`SGL` → `HEA`), dress code, or thank-you note | The relevant sections in `index.html`. Check repeated details in the search panel, summary bar, trip summary, pass, and footer. |
| Guest name, booking code, Holy Matrimony, or party limit | The Guests sheet behind the Apps Script web app, not the repository. |
| API endpoint | `apiUrl` in the boot script in the `<head>` of `index.html`. |
| Wedding date, times, or time zone | `SCHEDULE` in `js/script.js`, which updates every time, duration, and calendar link. Also update the displayed date in `index.html`: the search panel, summary bar, date strip, trip summary, and pass. |
| Venue and directions | The venue text and Google Maps iframe in `index.html`, and `VENUE` in `js/script.js` for the calendar links. For a new map, use **Share → Embed a map** in Google Maps and copy only the `src` address into the iframe. Check the directions links in Results, Pass, and the footer against the final map pin. |
| Gift account | The gift card in `index.html`: the bank name, the account number in both `#giftNumber` and its copy button's `data-copy`, and the account name. |
| Story and photos | The draft story and gallery images in `index.html`. For local images, add the files to the site, point each `src` at its relative path, and update the alt text and dimensions. If you add or remove photos, keep `data-gallery-index` values zero-based and consecutive, and update the displayed count. |
| Icons | The icon sprite at the top of `<body>` in `index.html`. To add an icon, copy its paths from [lucide.dev](https://lucide.dev) into a new `<symbol id="i-name">`, then use `<svg class="icon" aria-hidden="true"><use href="#i-name"></use></svg>`. |
| Colors, spacing, typography, or responsive layouts | The CSS custom properties and component rules in `css/style.css`, with `DESIGN.md` as the visual reference. |

## Responsive layout and external assets

At widths up to 767 px, the header uses a collapsible menu, the search fields stack, the date strip scrolls sideways, and the action bars stick to the bottom of the screen. Below 360 px, **Back** shows only its arrow. From 768 to 1023 px, the **Save the date** card moves above the results. Below 1024 px, the trip summary sits above the RSVP form. At 1024 px and above, the results and checkout screens use two columns. The stylesheet includes visible focus styles and reduced-motion support.

The browser loads Plus Jakarta Sans from Google Fonts, the sample photos from Unsplash, the venue embed from Google Maps, and the invitation data from Google Apps Script. Internet access is required for those to load. The icons are Lucide icons (ISC licence) stored in the page itself, so they appear without any download.

The page sends `noindex` and a strict referrer policy, so invitation links stay out of search results and the full address isn't sent to external services.

## Verify the site

1. Open the invitation with a code for a guest with `holmat` true and `maxGuests` 3. Check the guest name row (no booking code), the date-only Departure field, both flight cards (Holy Matrimony 15:00–16:00 first, then Wedding Reception 18:30–20:30), the seats label, the countdown, and both calendar buttons.
2. Open the base address with no code, then with `?pnr=bad!`, then with a 6-character code that isn't in the sheet. Each should open the red **Invitation not valid** dialog with the right reason. Close it with **Close**, the ×, `Escape`, and a click outside, and check that the buttons stay disabled.
3. Open a guest with `holmat` false and `maxGuests` 1, ideally with a long name. Check that the name wraps cleanly on a phone, that only the Wedding Reception card, summary row, and calendar button appear, that **Reception** is the only preselected event, and that the party-size dropdown is disabled with one option.
4. For the `holmat` guest, choose **Yes** without an event and send. The page should ask you to choose an event. Check that the party-size dropdown offers 1, 2, and 3 guests.
5. Send an empty RSVP form to see the validation. Then send a sample response and check that Pass shows the guest's name, chosen events, times, and booking code. Go back and check the answers are still filled in. Repeat with **Sorry, I can’t** and check the pass says "Not attending".
6. Open the local failure preview, `http://127.0.0.1:8000/?pnr=<booking code>&mockWa=fail`, and repeat the RSVP. Confirm the error appears on the RSVP page and the response stays editable.
7. Open Results and check the map, the directions link, and the photo gallery. Try the gallery arrow keys and `Escape`. Press **Copy account number** and paste it somewhere to check it gives `8030447060`. Open a calendar button and check the event in Google Calendar.
8. After publishing, open `<site>/<booking code>` and `<site>/index.html/<booking code>`. Both should load the invitation and end with `<site>/<booking code>` in the address bar.

Check the layout at 320 × 720, 390 × 844, 768 × 1024, and 1280 × 800 for horizontal scrolling. Check the map on a real phone too. Chrome's device mode in DevTools can draw the embedded Google Map in only the top-left quarter of its frame, which doesn't happen on actual phones.

If Node.js is available, `node --check js/script.js` checks JavaScript syntax.

## Publish as a static site

Upload `index.html`, `404.html`, `css/style.css`, and `js/script.js` to your static host, keeping their relative folder paths. Include any local images you add. `404.html` must sit at the site root, which on GitHub Pages is the repository root, or the short `/<booking code>` links won't work. The host serves `index.html` as the entry page. All four screens run from that page, with no build command or application server required.

Before sharing the final invitation:

- Give every guest a 6-character booking code in the Guests sheet. Links with the older 8-character IDs open the invalid-invitation dialog.
- Confirm the venue and both start times, and update the map and the countdown together.
- Replace the draft story and sample photos.
- Confirm the Apps Script web app returns JSON for a real booking code from a private browser window, with no sign-in page.
- If guests should send real RSVPs through the site, connect a delivery method and verify that replies reach the intended recipient.

## Open items

- The RSVP is still simulated.
- Holy Matrimony and the Wedding share one venue card and one map pin. Confirm whether they're at the same place.
- The Guests sheet still uses 8-character IDs. Until it moves to 6-character booking codes, every link opens the invalid-invitation dialog.
- `backend/Code.gs` hasn't been deployed yet.
