# WilChi invitation redesign feedback

This brief captures the requested follow-up to [GitHub issue #3](https://github.com/mailliw17/wilchi-wedding/issues/3). Use it when the original redesign plan and this feedback differ. Keep the site compatible with static hosting using HTML, CSS, and vanilla JavaScript.

## Visual direction

- Use **Roboto** throughout, including headings, body text, form controls, and the wedding pass.
- Use **WilChi** for all abbreviated couple branding, including the header, footer, and pass. Keep William Liong and Chinty Anita where their full names are appropriate.
- Make the opening screen look like a prefilled flight-booking page. Give the departure and arrival prominent three-letter airport-style codes, like `SIN` and `HND`. Use `WIL` → `CHI` as working codes pending approval and reuse the route on the wedding pass.
- Reserve a visible slot on the opening screen for a real photo of William and Chinty so guests can recognize whose invitation they opened.

## Five-step guest journey

| Step | Content and behavior |
| --- | --- |
| 1. Booking | Show the route, wedding date, couple photo, and a read-only traveler selector styled like a flight booking control. Display the mock guest’s name, **Business Class**, and **1 person**. The primary action opens the itinerary. Keep later sections out of the opening screen and prevent the header or stepper from bypassing it. |
| 2. Itinerary | Keep the venue, Google Maps preview, wedding details, dummy love journey, and pre-wedding gallery here. Give guests a clear way to continue to RSVP or go back to Booking. |
| 3. RSVP | Let guests accept or decline and enter the RSVP details needed for submission. Continue to Review with their answers. |
| 4. Review | Show the RSVP answers. Let guests go back and edit them with their entries intact. Submit through a mock WhatsApp API and show the result. Keep answers available if the mock submission fails. |
| 5. Wedding pass | Show the guest’s name and party size from the invitation guest API fixture. Use fixed event values for departure code, arrival code, date, and time. Use Saturday, 17 July 2027 for the date. Use a clearly labeled demo time until the wedding time in WIB is confirmed. |

## Navigation and content placement

- Show one step at a time. On mobile, let guests scroll within a step if its content needs more room. Scrolling never reveals another step.
- Use the same Back label, placement, and visual treatment on steps 2–5. Back returns to the preceding step and preserves RSVP entries. Keep browser Back and Forward consistent with the visible step.
- After guests open the itinerary, let them revisit information screens without restarting the flow or submitting an RSVP. Keep Review dependent on a valid RSVP draft. Opening the wedding pass does not change the RSVP status.
- Give each information section one home. Keep the venue and map preview in Itinerary, with no shared venue panel below the stepper. The route and date can appear in both Booking and Wedding Pass because both need them.
- Remove the wedding wishes section and its navigation links.

## Venue, gallery, and love journey

- Use the supplied [Google Maps location](https://maps.app.goo.gl/RHWQWDxF34ZwJF2P7) for the venue. Show an embedded Google Maps preview of the same pin in Itinerary and provide a link to open it in Google Maps if the preview cannot load. Verify that the preview and the link point to the same place before release.
- Make each pre-wedding photo open in a larger viewer. Provide visible Previous, Next, and Close controls. Support Left Arrow, Right Arrow, and Escape, and return focus to the selected thumbnail on close.
- Add a short dummy love journey in Itinerary. Mark the story as draft content and replace it with the couple’s approved story before launch.

## Mock data and RSVP

- Use one mock invitation guest record for Booking and Wedding Pass. Give it a dummy guest name, Business Class, and a party size of one. Keep any editable RSVP fields separate so changes to the RSVP never change the pass.
- Use a mock WhatsApp API for RSVP during development. It should support success and failure, send no live WhatsApp messages, and label success as a demo result.

## Acceptance checks

- Opening the invitation shows the booking screen with WilChi branding, Roboto, the couple photo slot, three-letter route codes, and read-only traveler details. The itinerary action is the way into the rest of the invitation.
- On mobile and desktop, guests can move forward and back, revisit the itinerary and pass, and edit RSVP answers without losing their entries. No later section appears when scrolling the opening screen.
- The venue preview, gallery, and love journey appear only in Itinerary. The map opens the supplied pin, and the gallery works with touch, mouse, and keyboard. Wedding wishes are absent.
- Both mock RSVP outcomes give clear feedback. Editing RSVP answers leaves the guest name and party size shown on the pass unchanged.
