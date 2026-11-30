# Workflow 23 — Undo water and visit reminder
Status: Draft
Milestone: Follow-up to milestone 5 (Water, food and appointments), after workflow 22

## Ideas considered
See [docs/ideas/23-undo-and-visit-reminder.md](../ideas/23-undo-and-visit-reminder.md). Chosen: I-97 approach A, limited to the last tap only; I-43 approach A (day before only, opens `#/report` unchanged).

## Goal
After a water "+", a short chip lets the owner take that one tap back. On the day before an appointment, Home shows a plain card with a button to the existing report.

## In scope
- Undo chip on Home's water tile and the Food page water "+" (today and past days).
  - Text: `Added 8 fl oz · Undo` (amount follows the units and step, e.g. `Added 250 ml · Undo`).
  - Shows 5 seconds, then fades. A new "+" replaces it. Leaving the page removes it; the amount stays.
  - Undo removes exactly what that tap added and nothing else. Water goal and step size are never touched.
  - Look and placement match the "barely ate" Undo on Food: a small line under the "+" button, announced politely to screen readers.
- A new `cancel` note in `src/lib/fillEvents.ts`: Undo sends it, and the pending fill pop-up (waiting 2 s after the last tap) is stopped. If the pop-up is already showing, it is left to fade.
- Visit card on Home (new `src/components/VisitCard.tsx`, helper in `src/lib/appointments.ts`):
  - Title: `Appointment tomorrow`
  - Body: `<Weekday, date> · <who>` (the name is left out if empty), e.g. `Tue, Dec 2 · Dr X`.
  - Button: `Make report for this visit`, opening `#/report` as it works today.
  - A small `Dismiss` link hides it for that day (same way as the weigh-in card).
  - Placed on Home directly under the weigh-in card.
- Tests for both.

## Out of scope
- Undoing a whole burst of taps (the Food "−" covers the rest).
- A card on the day of the visit, or any change to the report's period or where questions are saved.
- Notifications (a web app cannot send them), calendar export, "questions saved" count, backup mention.
- Undo for protein, food or other logs.
- Any wording about doses or advice.

## Steps
1. `src/lib/fillEvents.ts`: add `'cancel'` to `FillNote` and a `cancelFill(kind)` function.
2. `src/components/FillPopup.tsx`: on `cancel` for water, clear the pending timer and start no pop-up. If the totals are back where they began, nothing shows.
3. `src/components/UndoChip.tsx` (new): the chip with its 5 s timer and clean-up on unmount.
4. `src/db/db.ts`: `addWater` returns the new row's id, so Undo deletes that row only.
5. `src/components/WaterTile.tsx` and `src/pages/Food.tsx`: show the chip after "+"; Undo calls `cancelFill` then deletes the row.
6. `src/lib/appointments.ts`: `visitTomorrow(appointments, today)` returns the earliest appointment dated tomorrow, or none.
7. `src/components/VisitCard.tsx` and `src/pages/Home.tsx`: card, dismissal saved per day in local storage.
8. Tests (below), typecheck, build.
9. Mocked iPhone pass, then code review.

## Acceptance criteria
- Tapping "+ 8 fl oz" on Home shows `Added 8 fl oz · Undo` for 5 seconds.
- Undo after one tap takes the total back by 8 fl oz; after two taps it removes only the second.
- Undo within 2 s of the tap shows no fill pop-up. Undo after the pop-up appeared leaves it to fade.
- Food page, a past day: chip and Undo work, with no pop-up (as today).
- Leaving the page with the chip showing keeps the added amount.
- Undo that brings the total back below the goal clears "Goal reached" correctly.
- If today is Mon Dec 1 and an appointment is on Tue Dec 2, Home shows the card with that date and name; "Make report for this visit" opens `#/report`.
- No card on any other day, or when the appointment has passed.
- Two appointments tomorrow: the card shows the earliest in the saved list order (appointments have a date only, so there is no time to show).
- Dismissed: hidden for the rest of that day, back the next time a visit is the day after.
- No network calls; no medical wording.

## Tests
- Automatic: `visitTomorrow` (none, one, two on one day, past, month and year rollover); the cancel note stops the pending pop-up; Undo removes only the last row; dismissal key per day.
- By hand: one mocked iPhone pass with the chip and the visit card on Home (owner likes to see them); the 2 s no-pop-up check is covered by tests.

## Risks & open questions
- The appointment record has no time field, so the card cannot show one. Adding it would be a new feature (not planned).
- On the day of the visit the report covers only that day and questions attach to the previous visit. The card avoids this by not showing then. Owner may find that surprising.
- Undo and the fill pop-up share a 2 s timer; a late Undo is the main chance of a wrong pop-up, so it is tested.
- Midnight rollover: "tomorrow" is read when Home opens or the day changes.
- Reminders appear only when the app is opened.
- Low risk otherwise: no data, privacy or cost change.
- Questions for the owner:
  1. Chip length: 5 seconds? Default: yes.
  2. Show the card the day before only? Default: yes (day-of is a later, larger change).
  3. Include the "Dismiss" link on the card? Default: yes.

## Review checkpoints
- Token Steward: done — trims applied (one mocked pass; timing checks in tests; full suite once)
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English

After you tap "+" for water, a small line appears saying how much was added, with an "Undo" link that takes back only that last tap. The line disappears after 5 seconds, and using Undo never changes your water goal or your step size. If you tap Undo within 2 seconds, the water pop-up does not appear at all. On the day before a doctor's visit, the Home page shows a card with the date, the doctor's name if one was entered, and a button that opens the visit report. You can hide the card for that day with a "Dismiss" link, and it returns the next time a visit is the day after. The card does not appear on the visit day itself, and nothing is sent over the internet.


## Approval
- [ ] Approved by owner — date:
