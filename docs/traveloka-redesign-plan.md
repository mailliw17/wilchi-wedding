# William & Chinty — Traveloka-inspired invitation redesign

Status: Proposal for review. The current site is the implementation baseline. This plan proposes a new visual and navigation direction for [issue #2](https://github.com/mailliw17/wilchi-wedding/issues/2). Use it to brief the updated Figma frames and tokens.

## Design goal

Make the site feel like moving through a flight booking, from a route summary to an itinerary, guest details, review, and a wedding pass. The first screen should immediately tell guests who is getting married, when, and where. Give guests direct access to event details and RSVP, even if they skip the guided flow.

## Guest journey

Traveloka asks for trip details, presents flight options, collects traveler details, then asks the traveler to review and pay before issuing the e-ticket. The wedding version uses a fixed itinerary and replaces checkout with confirming or declining attendance. [Traveloka Flights](https://www.traveloka.com/en-id/flight) · [Traveloka booking guide](https://www.traveloka.com/en-id/help/flight/flight-general-information/flight-booking/booking-your-flight/how-do-i-book-a-flight-through-traveloka)

| Traveloka step | Wedding screen | Guest action |
| --- | --- | --- |
| Search flights | **Start**. A prefilled search-style card shows William Liong & Chinty Anita, Saturday, 17 July 2027, and Jakarta, Indonesia. | **View wedding itinerary** |
| Select a flight | **Itinerary**. A flight-result-style row opens the wedding schedule and venue details. Show the approved schedule in WIB and a directions link once the map pin is confirmed. Feature the couple introduction, story, and gallery here as optional reading. | **RSVP** |
| Enter traveler details | **Guest details**. Ask for name and attendance. Add party size only if the couple approves additional guests. Guests can accept or decline. | **Review RSVP** |
| Review and pay | **Review**. Show the guest’s response and the wedding summary. Let the guest return to edit their response with their entries intact, then complete it through the approved submission channel. | **Send RSVP** or **Continue to RSVP form**, depending on the channel |
| Receive e-ticket | **Wedding pass**. Give attending guests a boarding-pass-style wedding summary after verified submission. Give guests who decline a warm thank-you. Offer a link to send a private wish. | **View directions** or **Send a wish** |

The itinerary is public to guests with the link. If RSVP uses a separate hosted form with no reliable completion signal, use the provider’s confirmation and offer the wedding pass as a general itinerary. Opening the form never marks an RSVP as received. During previews, label local responses as previews.

## Visual direction

Use a white header with a William & Chinty wordmark, a cool-gray page canvas, white information panels, and a clear blue primary action. Replace the current full-screen dark cover and gold-led styling with a route summary guests can use immediately. Keep the wedding pass as the strongest decorative moment, with a dashed divider and a ticket stub. Use approved couple photography in the hero or story, depending on the updated Figma.

### Proposed palette

These are wedding-site tokens. The blue is a Traveloka-style visual reference, and the exact live CSS values were unavailable during review. Traveloka’s published booking illustrations show the blue and light-surface direction. [Traveloka booking illustrations](https://www.traveloka.com/en-id/how-to/bookflight)

| Role | Color | Use |
| --- | --- | --- |
| Sky blue | `#0194F3` | Route line, illustration accents, selected markers |
| Action blue | `#006DB8` | Primary buttons with white text, links on white |
| Ink | `#242628` | Headings, labels, body text |
| Slate | `#59656E` | Supporting text on light surfaces |
| Page canvas | `#F0F1F2` | Background behind white panels |
| Surface | `#FFFFFF` | Summary card, event details, form, pass |

Use spacing and dividers to group related facts. Verify button, text, focus, border, and selected-state contrast against their actual backgrounds. Pair selection and status colors with labels or icons.

### Typography and icons

- Traveloka commissioned **Godwit**, a custom geometric sans serif. Start with the project’s existing **DM Sans** for headings, body, and controls. Use regular weights for reading and semibold or bold for routes, headings, and actions. The booking screens should use the same type family throughout. [Tokotype’s Godwit case study](https://tokotype.com/custom-fonts/godwit)
- Use one set of consistent rounded outline icons for the plane, calendar, map pin, guest, ticket, and checkmark. Pair actions with text labels. Reserve the plane for the itinerary and the ticket for the wedding pass. Use generic symbols and the couple’s wordmark. Traveloka’s bird and wordmark belong to its visual identity. [Traveloka official logo guidance](https://www.traveloka.com/id-id/explore/activities/traveloka-com-official-logo/17331?amp=1)

### Layout

On a phone, stack the route fields, then show the primary action at full width. Use one column throughout the flow. On larger screens, present the same route as a horizontal summary and place a compact itinerary beside the RSVP form and review screen. Left-align details and form labels in both layouts.

```text
William & Chinty                       Wedding details · RSVP

You're invited
┌───────────────────────────────────────────────────────────┐
│ Wedding destination       Date                  Guests   │
│ Jakarta, Indonesia        Sat, 17 Jul 2027       Invited  │
└───────────────────────────────────────────────────────────┘
[ View wedding itinerary ]

Itinerary → Guest details → Review → Wedding pass
```

## Implementation milestones

1. **Design the booking screens.** Prepare mobile and desktop Figma frames for the start, itinerary, RSVP, review, and wedding pass. Approval check: the couple and date are immediately visible, actions use plain wedding language, and shared colors, type, and icons match the approved direction.
2. **Build the itinerary and responsive shell.** Keep static HTML, CSS, and vanilla JavaScript. Show the date by itself until the countdown time is approved. Keep event details readable without JavaScript. Acceptance check: guests can reach wedding details directly and explore the story or gallery without starting RSVP.
3. **Connect RSVP and the wedding pass.** Use the approved hosted form or contact channel. Keep entries when editing within the website flow and make delivery status explicit. Acceptance check: test attendance and decline paths, confirm a test response reaches the couple, and verify that an abandoned handoff shows no success message.
4. **Run browser QA.** Compare against the approved frames at mobile, tablet, and desktop widths. Check keyboard focus, back navigation, reduced motion, horizontal overflow, console errors, and the final map destination. Verify that a guest can reach event details and RSVP directly and complete the guided flow.

## Decisions needed

- Approve the five-screen flow, updated Figma direction, palette, and typography.
- Confirm the venue, Google Maps pin, schedule in WIB, and which photos and story copy can go live.
- Confirm the RSVP channel and fields, and where private wishes should go. That choice determines whether the site can show a verified submission screen.
