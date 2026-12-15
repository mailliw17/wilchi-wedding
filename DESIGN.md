# WilChi design reference: Traveloka-style flight booking

> **What this is:** the visual and UX reference for the WilChi wedding
> invitation. The invitation borrows Traveloka's flight-booking journey:
> search, choose a flight, fill in traveler details, and receive an
> e-ticket.
>
> **Reference:** Traveloka Indonesia flights,
> https://www.traveloka.com/en-id/flight
>
> **Revised:** 15 December 2026. This revision replaces the earlier
> homepage-style reference (generic hero, product cards, pill buttons)
> with the flight-booking flow.
>
> **Accuracy note:** The booking steps and their labels come from
> Traveloka's own help and how-to pages (see §13). Hex values, radii,
> sizes and layout measurements are observed from the live product or
> are recommendations. They are not official Traveloka tokens, and
> Traveloka blocks automated page fetches, so check visuals in a browser
> before claiming pixel accuracy. Never use Traveloka's logo, bird mark,
> Godwit font files, or product names (such as TPayLater).

------------------------------------------------------------------------

## 1. What "looks like Traveloka" means here

The first redesign applied Traveloka colors to a wedding landing page.
The goal is for guests to feel they are **booking a flight**. These
traits carry that feeling:

1. **The journey is the layout.** Search panel → results list → booking
   form with a trip summary → e-ticket. Each screen looks like its
   Traveloka counterpart, not like a content page.
2. **Two header modes.** Browsing screens (Search, Results) have the
   full header. Checkout screens (RSVP, Pass) replace the
   navigation with a numbered stepper, as Traveloka's booking pages do.
3. **Orange converts, blue selects.** Each screen has one filled orange
   button for its main action (Search, Continue to RSVP, Send). Blue is for
   links, selection, the results summary bar, and route graphics.
4. **Dense, practical type.** Body text is 14px, card titles are bold
   16px, and section titles are 18–20px. Large display type appears
   only in the search hero.
5. **White cards on a cool-gray canvas.** Space and a soft shadow
   separate cards. Borders are for inputs and dividers.
6. **Rounded rectangles, not pills.** Buttons and inputs use an 8px
   radius. Pills are only for chips and badges.
7. **Flight-data typography.** Times and airport-style codes are large
   and bold, a line with a plane joins them, and the labels are small
   and gray.

Avoid these. They make the site look less like Traveloka:

- Marketing headline copy on a plain background, and the same five
  numbered circles centered above every screen.
- Blue pill buttons everywhere, and pale-blue pill secondary buttons.
- Uppercase blue eyebrow labels above every heading.
- Story, gallery, and map shown as a plain content page with no booking
  frame around them.
- Dark navy panels inside the booking flow.

## 2. Guest journey

### 2.1 Traveloka's flight flow (reference)

These steps and labels come from Traveloka's help article and how-to
page. Wording can vary by market and app version.

| # | Traveloka step | What the traveler sees | Traveloka action label |
| - | -------------- | ---------------------- | ---------------------- |
| 1 | Search your flight | Search box: trip type (Round-trip, One-way, Multi-city), From, To, dates, passengers, seat class | **Search Flights** |
| 2 | Choose and book | Results showing airline, schedule and price, plus filters and sorting | **Select** |
| 3 | Contact and passenger details | Booking page: Contact Details, Traveler Details, add-ons (baggage, seats, meals, insurance), then a confirmation dialog | **Continue**, then **Yes, Continue** |
| 4 | Complete your payment | Payment method, paid before the time limit | Pay |
| 5 | Receive your e-ticket | E-ticket issued and emailed within 60 minutes | — |

### 2.2 Wedding mapping

The screen ids are the `data-screen` values in `index.html`.

| Screen | Traveloka equivalent | Header mode | Main content | Orange action | Other actions |
| ------ | -------------------- | ----------- | ------------ | ------------- | ------------- |
| Search (`booking`) | Flight search page | Browse | Couple-photo hero, guest status, prefilled read-only search panel | **Search** | — |
| Results (`itinerary`) | Search results | Browse | Summary bar, date strip, one flight card per event, save-the-date sidebar with the countdown and Google Calendar buttons, then venue, story, photos, wedding gift and thank you | **Continue to RSVP** | **← Back**, **Change search** |
| RSVP (`rsvp`) | Booking page | Checkout, step 1 | Trip summary (first below 1024px), contact details, traveler details (attendance, events, party size), message, preview banner, send status | **Send RSVP preview** | **← Back** |
| Pass (`pass`) | E-ticket issued | Checkout, step 2 | Success banner, e-ticket card with the booking code | **View wedding details** | **← Back**, **Open directions**, **Start over** |

Journey rules:

- Show one screen at a time. Screens after Search stay locked until the
  invitation loads, and checkout steps unlock in order.
- There is no review step. Traveloka confirms in a dialog before
  payment, but an RSVP is short and the trip summary sits right next to
  the form, so guests send straight from the RSVP page. Don't add a
  review screen or a confirmation dialog.
- **← Back** is always bottom-left in the action bar and returns to the
  previous screen. Browser Back and Forward match the visible screen.
- From any checkout screen, guests can return to Results with **View
  wedding details** in the trip summary.
- RSVP entries survive Back and a failed send.

### 2.3 Invitation links and the booking code (PNR)

Each invitation has a **booking code**: six letters or digits, like an
airline PNR (for example `K7Q2XM`). It is the guest's ID in the Guests
sheet, the code in their link, and the code an usher checks at the door.

| Link form | Example | Notes |
| --------- | ------- | ----- |
| Short (recommended) | `<site>/K7Q2XM` | The address bar settles on this form. |
| With `index.html` | `<site>/index.html/K7Q2XM` | Accepted, but longer to share. |
| Query | `<site>/?pnr=K7Q2XM` | Opens fastest on GitHub Pages and works on any server. Use it for local testing. |

- Show the code only on the issued e-ticket (Pass), labelled **Booking
  code (PNR)**, in uppercase and letter-spaced. Traveloka works the same
  way: the airline's booking code arrives with the e-ticket and doesn't
  appear on the search, results or booking pages.
- The invalid-invitation dialog also shows the code, so an usher can
  read back what the guest's link contains.
- A missing code, a code in the wrong format, or a code the sheet
  doesn't know opens the **invalid-invitation dialog** (§7.12). A
  network failure is not "invalid". It keeps the inline "Couldn't load"
  state with **Try again**.

## 3. Screen blueprints

The diagrams show desktop layouts. See §9 for mobile.

### 3.1 Search (`booking`): flight search page

```text
┌ header ─ WilChi   Invitation  Wedding details  RSVP ········· (A) Ary Handoko ┐
│░░░░░░░░░░░░░░░░░░░ couple photo + dark gradient overlay ░░░░░░░░░░░░░░░░░░░░░│
│  [✈ Wedding flight]                                                          │
│  The wedding of                                  ← white, 16px              │
│  William & Chinty                                ← white, 56px bold         │
│  William Liong and Chinty Anita invite you to their wedding on Sat…        │
│  ┌ search panel: white, 16px radius ───────────────────────────────────────┐ │
│  │ ✓ Invitation for                                                       │ │
│  │   Ary Handoko & Partner · Up to 3 guests                               │ │
│  │ (One-way)  ✓ Direct flight                                             │ │
│  │ From              To                     Departure       Passengers &…  │ │
│  │ [✈ Single Life] ⇄ [✈ Happily Ever After] [▦ Sat, 17 Jul] [👥 Up to 3] [🔍 Search] │
│  │   SGL · William…    HEA · West Jakarta                    Business     │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────┘
```

- The couple's names are the hero headline and the largest text in the
  invitation, so a guest sees whose wedding it is before anything else.
  The `h1` reads "The wedding of William & Chinty": the small kicker
  line, then the names. Traveloka puts its hero message in the same
  place, so the search panel and the journey don't change.
- The line under the names gives the full names and the date. The area
  is already in the To field.
- The hero photo is the couple-photo slot. Until an approved photo
  exists, use a sample with an empty `alt`.
- The fields display fixed values. They are not inputs. The ⇄ swap
  circle is decorative (`aria-hidden`) and never a button. "One-way" and
  "Direct flight" are labels, not controls.
- **Departure** shows the date only, as on Traveloka. Event times first
  appear on the Results flight cards.
- The guest status row at the top of the panel has four states:
  loading, loaded, not valid, and couldn't load (with **Try again**).
  "Not valid" also opens the invalid-invitation dialog (§7.12).
  **Search** stays disabled until the invitation loads.
- The guest row is mobile-first. A 12px "Invitation for" label sits on
  its own line, then the name in 16px bold, then the party limit. The
  name wraps onto as many lines as it needs and is never cut off. From
  768px the party limit follows the name after a dot, and wraps below
  it when the name is long.
- No booking code here (§2.3).
- Nothing appears below the hero apart from the footer.

### 3.2 Results (`itinerary`): search results

```text
┌ summary bar (blue) ──────────────────────────────────────────────────────────┐
│ ✈ SGL → HEA                                                [Change search]  │
│   Sat, 17 Jul 2027 · Up to 3 guests · Business                               │
└──────────────────────────────────────────────────────────────────────────────┘
┌ sidebar 300px ─────┐ ┌ results ─────────────────────────────────────────────┐
│ Save the date      │ │ Thu 15 │ Fri 16 │ Sat 17 Wedding day │ Sun 18 │ Mon 19│
│ Departs in         │ │ Wedding day schedule                   2 events      │
│ 214 : 05 : 12 : 48 │ │ ┌ flight card ───────────────────────────┬─────────┐ │
│ days  hrs  min sec │ │ │ [✈] Holy Matrimony                     │ Seats   │ │
│ Add to Google Cal. │ │ │      WilChi Air · Business             │ Up to 3 │ │
│ [▦ Holy Matrimony] │ │ │ 15:00 ────── 1h ──────  16:00          │ (orange)│ │
│ [▦ Reception     ] │ │ │ SGL   ────── ✈ ───────  HEA            │         │ │
│ ────────────       │ │ │             Direct                     │         │ │
│ Date               │ │ │ ✓ Confirmed invitation                 │         │ │
│ Dress code         │ │ └────────────────────────────────────────┴─────────┘ │
└────────────────────┘ │ Venue & directions · Our story · Pre-wedding photos   │
                       │ Wedding gift · Thank you                              │
                       └───────────────────────────────────────────────────────┘
┌ sticky action bar ───────────────────────────────────────────────────────────┐
│ ← Back                             SGL → HEA · Sat, 17 Jul [Continue to RSVP]│
└──────────────────────────────────────────────────────────────────────────────┘
```

- The Holy Matrimony card appears only when `holmat` is true, and it
  comes first. The Wedding Reception card always appears.
- The date strip is a non-interactive list. Only the wedding date is
  highlighted, and the other dates show "—".
- There are no filter or sort controls, because there is nothing to
  filter. The left column takes the filter sidebar's place with the
  save-the-date card.
- The countdown shows days, hours, minutes and seconds to the guest's
  first event (15:00 WIB with Holy Matrimony, otherwise 18:30 WIB) and
  ticks every second, like Traveloka's payment timer. It stops at zero.
- Under the countdown, **Add to Google Calendar** has one button per
  event the guest is invited to (§7.13).
- The venue map, story, gallery, wedding gift (§7.14) and thank-you
  section (§7.15) follow the results under plain section titles, so
  they read as flight details. The thank-you section ends the page.

### 3.3 RSVP (`rsvp`): booking page

```text
┌ header ─ WilChi                                 ① RSVP  ›  ② Wedding pass ┐
Your RSVP
Fill in your details, then send your RSVP.
┌ main, about 2/3 ───────────────────────┐ ┌ trip summary, sticky ─────────┐
│ Contact details                        │ │ ✈ SGL → HEA                    │
│ ┌──────────────────────────────────┐   │ │   Sat, 17 Jul 2027             │
│ │ Guest name  [Ary Handoko]        │   │ │ Holy Matrimony 15:00–16:00 WIB │
│ └──────────────────────────────────┘   │ │ Reception      18:30–20:30 WIB │
│ Traveler details                       │ │ Venue   Leviticus 11, West Jkt │
│ ┌──────────────────────────────────┐   │ │ View wedding details           │
│ │ Can you attend? [Yes] [Sorry]    │   │ └────────────────────────────────┘
│ │ ── after "Yes" ───────────────── │   │
│ │ Which events?                    │   │
│ │ [Reception] [Holy Matrimony]     │   │
│ │ [Attend all]                     │   │
│ │ Party size      [1 guest ▾]      │   │
│ └──────────────────────────────────┘   │
│ Message for the couple    Optional     │
│ [textarea]                             │
│ ⓘ This is a preview. Nothing is sent.  │
│ ← Back            [Send RSVP preview]  │
└────────────────────────────────────────┘
```

- Below 1024px the trip summary comes first, above Contact details, as
  on Traveloka's mobile booking page. On desktop it is the sticky right
  column.
- Section titles sit above their cards, as on Traveloka's booking page.
- The guest name is read-only and comes from the invitation.
- Attendance and event options are selectable cards, and the selected
  card has a blue border with a blue-50 fill.
- **Which events?** and **Party size** appear only after **Yes, I'll be
  there**. The options are Reception, Holy Matrimony and Attend all, in
  that order. Holy Matrimony and Attend all appear only for `holmat`
  guests, who must pick one. When Reception is the only option, it is
  preselected.
- **Sorry, I can't** hides both, and the response has no events or party
  size.
- The blue info banner says the RSVP is a preview while delivery is
  simulated. The send status sits above the action bar. On failure it
  explains the problem and leaves the form editable.

### 3.4 Pass (`pass`): e-ticket issued

```text
┌ success banner (green check) ─ Your wedding pass is ready ────────────────┐
┌ e-ticket card ────────────────────────────────────────────────────────────┐
│ WilChi · Wedding pass                   Booking code (PNR)  K7Q2XM        │
├───────────────────────────────────────────────────────────────────────────┤
│ Sat           SGL  ─────── ✈ Direct ───────  HEA                          │
│ 17 Jul 2027   Single Life                    Happily Ever After            │
├ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ perforation with side notches ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┤
│ Guest              Party            Events                                 │
│ Ary Handoko        2 guests         Holy Matrimony & Reception             │
│ Time               Class            Venue                                  │
│ 15:00 & 18:30 WIB  Business         Leviticus 11                           │
│ ● Confirmed                                            ▌▌▌▌ ▌▌ ▌▌▌ barcode │
└───────────────────────────────────────────────────────────────────────────┘
← Back            [Open directions]   [View wedding details]
                          Start over
```

- This is the only screen that shows the booking code.
- Events and Time follow the guest's choice: Reception only,
  Holy Matrimony only, or both.
- A guest who declines sees "Thank you for letting us know", Events
  "Not attending", Party and Time "—", and a gray "Not attending"
  badge instead of the green "Confirmed".

## 4. Color

### 4.1 Tokens

| Token | Hex | Role | White text on it? |
| ----- | --- | ---- | ----------------- |
| `--color-primary` | `#0194F3` | Brand blue: icons, route lines, selected borders, active stepper, date highlight | No (3.2:1) |
| `--color-primary-dark` | `#0264C8` | Text links, blue text buttons, summary bar, hover | Yes (5.7:1) |
| `--color-primary-100` | `#D1F0FF` | Icon discs, carrier logo tile | — |
| `--color-primary-50` | `#ECF8FF` | Info banner, selected option fill | — |
| `--color-cta` | `#FF5E1F` | Filled orange buttons, seat/price values | Large text only (3.1:1) |
| `--color-cta-hover` | `#E5450A` | Orange hover and pressed state | Large text only |
| `--color-success` | `#05A569` | Check icons, success disc, status dot | No (3.2:1) |
| `--color-success-text` | `#0A7F55` | Green text such as "Confirmed" | — |
| `--color-success-50` | `#E8F7F0` | Success banner fill | — |
| `--color-danger` | `#F4555A` | Error borders and icons | No |
| `--color-danger-text` | `#C8312F` | Error text | — |
| `--color-danger-50` | `#FFF0F0` | Error banner fill | — |
| `--color-text-primary` | `#03121A` | Headings, values, body | — |
| `--color-text-secondary` | `#434343` | Supporting body, read-only input text | — |
| `--color-text-muted` | `#687176` | Labels and captions on white or the canvas | — |
| `--color-text-faint` | `#8F8F8F` | Placeholders and disabled text only | — |
| `--color-border` | `#CDD0D1` | Input borders | — |
| `--color-divider` | `#E6E8E9` | Dividers inside cards | — |
| `--color-background` | `#F7F9FA` | Page canvas | — |
| `--color-surface-muted` | `#F0F1F2` | Read-only fields, disabled fills | — |
| `--color-footer` | `#1C2930` | Footer | Yes |

### 4.2 Rules

1. **One orange button per screen**, for its main action. Orange
   button labels are **19px bold**, which counts as large text and
   passes 3:1. White 16px text on `#FF5E1F` fails WCAG AA.
2. **Orange values** (seats on flight cards) are 20px bold or larger.
3. **Blue fills with white text** use `--color-primary-dark`. Keep
   `#0194F3` for icons, lines, borders and large shapes.
4. Text links and text buttons use `--color-primary-dark`.
5. Green and red text use their `-text` tokens. The bright tokens are
   for icons, dots and borders.
6. Muted text never sits on `--color-surface-muted` (4.4:1). Use
   secondary text there.
7. Pair every status color with an icon or a word.

## 5. Typography

Traveloka uses the proprietary **Godwit** typeface. This site uses
**Plus Jakarta Sans** from Google Fonts as a geometric stand-in.

```css
font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont,
  "Segoe UI", Roboto, Arial, sans-serif;
```

| Role | Size / line height | Weight | Where |
| ---- | ------------------ | ------ | ----- |
| Hero kicker | 16px / 24px (mobile 14px / 20px) | 600 | "The wedding of", above the couple's names |
| Couple's names (hero headline) | 56px / 64px (mobile 36px / 44px, 32px / 40px below 360px) | 700 | Search hero only |
| Page title | 24px / 32px (mobile 20px / 28px) | 700 | Checkout screens, Results heading |
| Section title | 18px / 26px | 700 | Above cards, such as "Contact details" |
| Card title | 16px / 24px | 700 | Flight card event, summary route |
| Search field value | 16px / 24px | 700 | Search panel |
| Flight time and code | 20px / 28px | 700 | Flight cards (Pass route: 28px / 32px) |
| Body | 14px / 20px | 400 | Default text |
| Input text | 16px / 24px | 400–500 | Prevents iOS zoom |
| Label and caption | 12px / 16px | 500–600 | Field labels, card metadata |
| Orange button label | 19px / 24px | 700 | Orange buttons |
| Other button label | 14–16px / 20px | 700 | Secondary and text buttons |

- Use sentence case everywhere and no uppercase eyebrows.
- Use tabular figures for times and the countdown.
- Limit letter spacing to −0.02em on the couple's names and −0.01em on
  route codes.

## 6. Spacing, radius and elevation

**Spacing:** a 4px scale (`--space-1` 4px through `--space-16` 64px).
Use 16px between cards in a column, 24px between sections, 20–24px
padding inside cards (16px on mobile), and a 24px page gutter (16px on
mobile).

| Token | Value | Use |
| ----- | ----- | --- |
| `--radius-sm` | 6px | Date strip cells, small tiles |
| `--radius-md` | 8px | Buttons, inputs, search fields, option cards |
| `--radius-card` | 12px | Cards |
| `--radius-lg` | 16px | Search panel, e-ticket |
| `--radius-pill` | 999px | Chips, badges, guest chip |

| Token | Value | Use |
| ----- | ----- | --- |
| `--shadow-card` | `0 1px 4px rgba(3,18,26,.08), 0 2px 12px rgba(3,18,26,.04)` | Cards on the canvas |
| `--shadow-panel` | `0 8px 32px rgba(3,18,26,.18)` | Search panel over the photo |
| `--shadow-bar` | `0 -2px 12px rgba(3,18,26,.10)` | Sticky action bar |
| `--shadow-modal` | `0 8px 32px rgba(3,18,26,.16)` | Gallery dialog |

Cards have no border. Inputs and search fields have a 1px
`--color-border` border, and dividers inside cards use
`--color-divider`.

## 7. Components

### 7.1 Header

- 64px tall, white, with a 1px divider. The WilChi wordmark sits on the
  left.
- **Browse mode** (Search, Results) shows nav links (Invitation, Wedding
  details, RSVP) and a guest chip with an initial avatar and the guest's
  name once the invitation loads. Mobile shows a menu button instead.
- **Checkout mode** (RSVP, Pass) hides the nav, guest chip and
  menu. It shows the stepper instead.
- Nav links obey the same locks as the screens.

### 7.2 Checkout stepper

- Two steps, **RSVP** and **Wedding pass**, joined by a chevron.
- Each step has a 24px numbered circle and a 14px label. The active step
  has a blue circle and dark text. Completed steps show a check on a
  blue circle and can be clicked. Locked steps are gray and disabled.
- On mobile, show the circles, chevrons and the active label only.

### 7.3 Search panel and fields

- A white panel with 16px radius, `--shadow-panel` and 20–24px padding.
- Each field has a 12px gray label above a 56px box with an 8px radius,
  1px border, an 18px blue icon, a bold 16px value and a 12px gray
  helper line. Departure has no helper line: it shows the date only.
- From and To touch each other. A 32px white circle with a ⇄ icon
  overlaps their shared edge.
- **Search** is an orange button as tall as the field boxes, with a
  magnifier icon.

### 7.4 Results summary bar and date strip

- The summary bar is full-bleed and uses
  `linear-gradient(90deg, #0264C8 55%, #0194F3)` with white text. It
  shows a plane icon, the bold route, a meta line (date · guests ·
  class), and a white **Change search** button with blue text.
- The date strip is a white card of five equal cells. Each cell shows
  the weekday and date in 12px bold, and a 12px line below. The
  wedding date has a blue bottom border, blue text and "Wedding day".
  Other cells show "—" in faint text. Mobile scrolls the strip
  sideways.

### 7.5 Flight card

- A white card with 20px padding, split into a body and a fare column
  by a vertical divider. On mobile the fare column becomes a row under
  a horizontal divider.
- **Carrier row:** a 36px blue-100 tile with a plane icon (the airline
  logo slot), then the event name (16px bold) and "WilChi Air ·
  Business" (12px muted). Never put letters in the tile (see §8).
- **Route row:** the start time (20px bold) over the departure code
  `SGL` (12px). In the middle, the duration ("1h", "2h") above a 1px
  line with a plane icon, and "Direct" below. Then the end time (20px
  bold) over the arrival code `HEA`. All times are WIB (§8).
- **Facilities row:** 12px green-text items with check icons.
- **Fare column:** the "Seats" label (12px muted) over the value in
  20px bold orange ("1 seat" or "Up to 3 seats").

### 7.6 Trip summary (checkout sidebar)

- A white card, sticky at `top: 24px` on desktop. Below 1024px it comes
  first on the page, above the form.
- The head row has a blue-100 plane disc, the bold route, and the date.
- Event rows are label/value pairs with time ranges. The Holy Matrimony
  row only appears for `holmat` guests.
- Divider, then the Venue row, then a **View wedding details** text
  link. There is no booking code here (§2.3).

### 7.7 Forms

- A section title sits above each white card.
- Labels are 14px semibold in secondary text. Inputs are 48px tall with
  an 8px radius. On focus, the border turns blue with a 3px blue ring
  at 16% opacity.
- Read-only inputs use the surface-muted fill and secondary text.
- Attendance option cards are 8px radius with a 1px border, and the
  selected card has a blue border plus a blue-50 fill.
- Event options use the same cards in an auto-fit grid (one column on
  mobile, up to three across on desktop). Each shows the event name and
  its time range, or "Holy Matrimony and Reception" for Attend all.
- Field errors are 12px in danger text. The form error appears above
  the action bar.

### 7.8 Buttons

| Variant | Fill | Text | Use |
| ------- | ---- | ---- | --- |
| Orange (CTA) | `--color-cta`, hover `--color-cta-hover` | White 19px bold | One per screen |
| Outline | White, 1px `--color-primary-dark` border | `--color-primary-dark` 14–16px bold | Secondary actions: Open directions, calendar buttons, Copy account number |
| Ghost / Back | Transparent | `--color-primary-dark` bold | **← Back** |
| On-blue | White | `--color-primary-dark` bold | **Change search** on the summary bar |
| Text | None | `--color-primary-dark` 14px bold, underline on hover | View wedding details, Start over |

All buttons are at least 44px tall (orange buttons 48px) with an 8px
radius. Disabled buttons use a surface-muted fill and faint text. Every
interactive element has a visible `:focus-visible` outline.

### 7.9 Action bar

- Sits at the end of each screen from Results onwards. **← Back** is on
  the left and the orange action on the right.
- On Results, the bar sticks to the bottom of the viewport on all
  widths, shows the route and date between the buttons on desktop, and
  has `--shadow-bar`.
- On mobile, every action bar sticks to the bottom, spans the full
  width, and has a white background.

### 7.10 Banners and badges

- Info banner: a blue-50 fill, blue info icon and 14px text.
- Success banner (Pass): a green-50 fill and a 40px green check disc,
  with a page title and a supporting line.
- Error banner (guest status): a red-50 fill and danger text, with
  **Try again** when relevant.
- Status badge: a green dot with green-text label ("Confirmed").

### 7.11 E-ticket

- A white card with a 16px radius. The header row has the wordmark,
  "Wedding pass" and, on the right, **Booking code (PNR)** with the
  code in 20px bold, letter-spaced, so an usher can read it at a glance.
- The route row has a date block, the route codes at 28px bold, and a
  plane line marked "Direct".
- A dashed perforation runs across, with 20px half-circle notches cut
  into both edges in the canvas color.
- Below it, a facts grid (Guest, Party, Events, Time, Class, Venue;
  three columns on desktop and tablet, two on mobile), the status
  badge, and a CSS barcode.

### 7.12 Invalid-invitation dialog

Opens when the link has no booking code, the code is in the wrong
format, or the sheet doesn't know it. It is deliberately loud, so an
usher can tell at a glance that the invitation isn't valid.

```text
┌──────────────────────────────────────────┐
│ ████████████████ red band ██████████  [×]│
│              (  ✕  )  white disc         │
│         Invitation not valid             │
├──────────────────────────────────────────┤
│  We couldn't find booking code ZZ9ZZ9.   │
│  Please check the invitation link.       │
│                                          │
│  [               Close                 ] │
└──────────────────────────────────────────┘
```

- A modal `<dialog>`, up to 420px wide, with a 16px radius and a dimmed
  backdrop.
- The top band is `--color-danger-text` red with a 72px white disc and a
  red ✕, and a white 24px bold title, "Invitation not valid".
- The body explains the reason in 16px text and shows the code in
  uppercase when there is one. It has a full-width red **Close** button.
- It closes with **Close**, the × button, `Escape`, or a click on the
  backdrop. The guest row then stays in its red "not valid" state and
  **Search** stays disabled.
- Focus moves to **Close** when it opens and returns to the page when it
  closes.

### 7.13 Add to Google Calendar

- Sits in the save-the-date card under the countdown, below a 12px
  "Add to Google Calendar" label.
- One full-width outline button per event the guest is invited to,
  each with a calendar icon, the event name and its start time:
  "Holy Matrimony · 15:00" and "Reception · 18:30".
- Each button opens Google Calendar's new-event page in a new tab with
  the title, the exact start and end time, the venue and a directions
  link filled in. The guest only has to press Save. Times are sent in
  UTC, so they're right in any time zone.
- A Google Calendar link holds one event, so `holmat` guests get two
  buttons rather than one 15:00–20:30 block.

### 7.14 Wedding gift (E-Gift)

```text
Wedding gift
Your presence is the greatest gift. If you'd like to send one, …
┌ card ────────────────────────────────────┐
│ [BCA]  Bank Central Asia                 │
│        Account number                    │
│        8030447060          ← 24px bold   │
│        [⧉ Copy account number]           │
│        Account name   WILLIAM            │
└──────────────────────────────────────────┘
```

- Styled like a Traveloka payment-method card: a 48px blue-100 tile
  with the bank's short name in text (never the bank's logo), then the
  details.
- The account number is 24px bold with tabular figures, and the **Copy
  account number** outline button sits directly below it.
- Copy puts the digits only on the clipboard. The button then shows a
  check and "Copied" for 2 seconds, and a `role="status"` line confirms
  it. If the browser blocks copying, the number is selected so the
  guest can copy it by hand.

### 7.15 Thank-you section

- The last section of Results, after the gift card: a centered white
  card with a 48px blue-100 plane disc, "Thank you for flying with us"
  as an 18px title, a short note, and "With love, William & Chinty".
- It's plain content with no buttons. The sticky action bar still
  offers **Continue to RSVP**.

## 8. Content and wording rules

- **Couple:** "William & Chinty" in the hero headline, with the full
  names, William Liong and Chinty Anita, in the line below it. The
  browser tab title is "William & Chinty — Wedding invitation".
- **Route:** `SGL` (Single Life) → `HEA` (Happily Ever After),
  written like airport codes such as CGK → HND. On Search,
  From is "Single Life" over "SGL · William & Chinty", and To is
  "Happily Ever After" over "HEA · West Jakarta", the way Traveloka
  pairs an airport code with its city. The venue name, Leviticus 11,
  appears from Results onwards. Reuse
  the codes on Results, the trip summary and Pass.
- **Events and times:** Holy Matrimony 15:00–16:00 WIB and Wedding
  Reception 18:30–20:30 WIB, on Saturday, 17 July 2027. Search shows
  the date only. "Reception" is the short form in RSVP options and
  calendar buttons.
- **Venue area:** West Jakarta.
- **No "WC".** Never abbreviate WilChi as "WC", which means toilet in
  Indonesia. Use the WilChi wordmark, a plane icon, or the full names.
- **Booking code:** the six-character code from the link, uppercase,
  shown only on the e-ticket and in the invalid-invitation dialog
  (§2.3). Never show a made-up reference.
- **Seat class:** "Business" on Search, flight cards and Pass.
- **Seats:** "1 seat" or "Up to N seats" on flight cards, and "Up to N
  guests" in the search panel and summary bar, all from `maxGuests`.
- **No prices.** The fare column shows seats. Never invent a price,
  discount or "Free" label.
- **No pretend controls.** Don't add filters, a working swap button,
  editable search fields, or clickable dates that do nothing. A
  decorative element must look like a label and carry `aria-hidden` if
  it repeats nearby text.
- **Button labels:** Search, Change search, Continue to RSVP, Send RSVP
  preview, View wedding details, Open directions, Start over, the
  calendar event buttons (§7.13), Copy account number, ← Back.
- **Preview honesty:** while RSVP delivery is simulated, the RSVP
  banner, the send button and the Pass message must say it's a preview.
- **Gift:** BCA (Bank Central Asia), account number 8030447060, account
  name WILLIAM. Show the bank as text, never its logo.

## 9. Responsive behavior

| Range | Layout |
| ----- | ------ |
| 0–767px | One column. Fields stack, the results sidebar sits above the results, the trip summary sits above the RSVP form, the stepper is compact, and action bars stick to the bottom. |
| 768–1023px | Search fields in two columns (From/To across the full width). The results sidebar moves above the results, with the countdown and trip facts side by side. The checkout trip summary sits above the form. |
| 1024px and up | Full layouts as drawn in §3. |

Mobile specifics:

- Guest row: label, name and party limit on separate lines (§3.1).
- Search hero: the kicker, the couple's names at 36px on one line (32px
  below 360px), the invitation line, then the panel. From and To stack with
  the swap circle on their shared edge at the right, and **Search** is
  full width.
- Summary bar: a compact route line and meta line, with **Change
  search** shortened to **Change**.
- Flight card: the route row stays horizontal and the fare column
  becomes a row.
- Sticky action bars must not cover the last content. Leave bottom
  padding equal to the bar height.
- No horizontal page overflow at 320px. Only the date strip scrolls
  sideways.
- Below 360px, **← Back** shows only its arrow and keeps "Back" as
  its accessible name. The checkout wordmark shrinks to 18px so the
  stepper fits on one line.

## 10. CSS tokens

```css
:root {
  --color-primary: #0194F3;
  --color-primary-dark: #0264C8;
  --color-primary-100: #D1F0FF;
  --color-primary-50: #ECF8FF;
  --color-cta: #FF5E1F;
  --color-cta-hover: #E5450A;
  --color-success: #05A569;
  --color-success-text: #0A7F55;
  --color-success-50: #E8F7F0;
  --color-danger: #F4555A;
  --color-danger-text: #C8312F;
  --color-danger-50: #FFF0F0;

  --color-white: #FFFFFF;
  --color-background: #F7F9FA;
  --color-surface-muted: #F0F1F2;
  --color-text-primary: #03121A;
  --color-text-secondary: #434343;
  --color-text-muted: #687176;
  --color-text-faint: #8F8F8F;
  --color-border: #CDD0D1;
  --color-divider: #E6E8E9;
  --color-footer: #1C2930;

  --font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont,
    "Segoe UI", Roboto, Arial, sans-serif;

  --space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 16px;
  --space-5: 20px; --space-6: 24px; --space-8: 32px; --space-10: 40px;
  --space-12: 48px; --space-16: 64px;

  --radius-sm: 6px; --radius-md: 8px; --radius-card: 12px;
  --radius-lg: 16px; --radius-pill: 999px;

  --shadow-card: 0 1px 4px rgba(3,18,26,.08), 0 2px 12px rgba(3,18,26,.04);
  --shadow-panel: 0 8px 32px rgba(3,18,26,.18);
  --shadow-bar: 0 -2px 12px rgba(3,18,26,.10);
  --shadow-modal: 0 8px 32px rgba(3,18,26,.16);

  --content-max-width: 1160px;
  --page-gutter: 24px;
  --header-height: 64px;
}

@media (max-width: 767px) {
  :root { --page-gutter: 16px; }
}
```

## 11. Accessibility

- Contrast follows §4.2. Check any new color pairing before using it.
- Each screen has one `h1` or `h2` with `tabindex="-1"`, which receives
  focus when the screen changes.
- The stepper uses `aria-current="step"`. Locked steps are `disabled`.
- The guest status row is `aria-live="polite"`. The send status is
  `role="status"`.
- The countdown is `role="timer"`, labelled by "Departs in", so screen
  readers don't announce every tick.
- Decorative route graphics, the swap circle and the barcode are
  `aria-hidden`.
- The invalid-invitation dialog is a modal `<dialog>` labelled by its
  title, with focus on **Close**. Its × button has the accessible name
  "Close".
- Calendar buttons and map links open a new tab, and their accessible
  names say so. The copy button's result is announced by a
  `role="status"` line.
- The event options and party size are inside the traveler-details
  card, so revealing them doesn't move focus.
- Touch targets are at least 44px. Respect `prefers-reduced-motion`.

## 12. Review checklist

### Traveloka fidelity

- [ ] Search looks like a flight search panel over a photo hero, with
      From ⇄ To, Departure, Passengers & class and an orange Search.
- [ ] Results has the blue summary bar, date strip, flight cards with
      times, codes, a plane line and an orange seats value, and a
      sidebar.
- [ ] RSVP looks like the booking page, with section titles above
      cards, and the trip summary on the right on desktop and on top
      below 1024px.
- [ ] Checkout screens show the stepper in the header instead of the
      nav.
- [ ] Pass looks like an issued e-ticket, with the booking code, route,
      passenger facts and a perforation.
- [ ] Each screen has exactly one orange button. Buttons are rounded
      rectangles, not pills.
- [ ] There are no uppercase eyebrows, no navy panels inside the flow,
      and no centered 1–5 progress circles.

### Behavior

- [ ] Screens after Search stay locked until the invitation loads.
- [ ] A missing, malformed or unknown booking code opens the red
      invalid-invitation dialog, and it closes.
- [ ] The booking code appears only on the e-ticket and in the invalid
      dialog. No "WC" appears anywhere.
- [ ] Event options and party size appear only after "Yes". Holy
      Matrimony and Attend all appear only for `holmat` guests.
- [ ] Calendar buttons open Google Calendar with the exact start and
      end times. **Copy account number** copies 8030447060.
- [ ] The Holy Matrimony card and summary row appear only for `holmat`
      guests.
- [ ] **← Back** is bottom-left on every screen after Search.
- [ ] RSVP entries survive Back and a failed send.

### Responsive and accessibility

- [ ] Check 320, 390, 768 and 1280px widths with no horizontal page
      overflow.
- [ ] Sticky bars don't hide content or the footer.
- [ ] Focus is visible, and contrast meets §4.2.

## 13. References and limitations

- Traveloka flights:
  https://www.traveloka.com/en-id/flight (search fields, trip types,
  "Search Flights", Rp price format).
- How to book a flight on Traveloka (help):
  https://www.traveloka.com/en-id/help/flight/flight-general-information/flight-booking/booking-your-flight/how-do-i-book-a-flight-through-traveloka
  (Select, Contact Details, Traveler Details, add-ons, Continue, "Yes,
  Continue", payment time limit, e-ticket by email).
- How to book flights at Traveloka (how-to):
  https://www.traveloka.com/en-id/how-to/bookflight (the five steps and
  "Receive your e-ticket within 60 minutes").
- Godwit typeface case study: https://tokotype.com/custom-fonts/godwit
- Colors, radii, the orange CTA, header modes, the summary bar and card
  anatomy were observed from the live product and are not published
  tokens. Production UI varies by region, viewport, experiment and time.

------------------------------------------------------------------------

**For developers:** build the tokens and the components in §7 first,
then assemble the screens in §3. Older planning notes are in
`docs/traveloka-redesign-plan.md` and
`docs/traveloka-redesign-feedback.md`. Where they conflict with this
file on visuals or flow, this file wins. The feedback brief asked for
Roboto. The build uses Plus Jakarta Sans as the Godwit stand-in (§5).
