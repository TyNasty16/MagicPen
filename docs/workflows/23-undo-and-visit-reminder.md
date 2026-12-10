# Workflow 23 — Undo water and visit reminder
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Built
Milestone: Follow-up to milestone 5 (Water, food and appointments), after workflow 22

## Ideas considered
See [docs/ideas/23-undo-and-visit-reminder.md](../ideas/23-undo-and-visit-reminder.md). Chosen: I-97 approach A, limited to the last tap only; I-43 approach A, extended by the owner to the visit day too (opens `#/report`), with the report fix I-120.

## Goal
After a water "+", a short chip lets the owner take that one tap back. On the day before and the day of an appointment, Home shows a plain card with a button to the existing report.

## In scope
- Undo chip on Home's water tile and the Food page water "+" (today and past days).
  - Text: `Added 8 fl oz · Undo` (amount follows the units and step, e.g. `Added 250 ml · Undo`).
  - Shows 5 seconds, then fades. A new "+" replaces it. Leaving the page removes it; the amount stays.
  - Undo removes exactly what that tap added and nothing else. Water goal and step size are never touched.
  - Look and placement match the "barely ate" Undo on Food: a small line under the "+" button, announced politely to screen readers.
- A new `cancel` note in `src/lib/fillEvents.ts`: Undo sends it, and the pending fill pop-up (waiting 2 s after the last tap) is stopped. If the pop-up is already showing, it is left to fade.
- Visit card on Home (new `src/components/VisitCard.tsx`, helper in `src/lib/appointments.ts`), placed directly under the weigh-in card:
  - Title: `Appointment tomorrow` the day before, `Appointment today` on the day.
  - Body: `<Weekday, date> · <who>` (name left out if empty), e.g. `Tue, Dec 2 · Dr X`.
  - Button: `Make report for this visit`, opening `#/report`.
  - A small `Dismiss` link hides the card for that day only. A card dismissed the day before shows again on the day.
- Report fix (I-120), `src/lib/report.ts` `defaultPeriod`: for the default "Since last appointment" period, when an appointment is dated on the end day, start at the previous appointment instead, so the period runs from the previous visit to today. With no previous appointment, start from the first entry, as now.
- Tests for all of the above.

## Out of scope
- Undoing a whole burst of taps (the Food "−" covers the rest).
- Changing where questions are saved: the questions target (`lastAppointmentOnOrBefore(end)` in `report.ts` and `DoctorReport.tsx`) stays as is, so on the visit day questions save to today's appointment.
- Custom report periods (unchanged).
- Notifications (a web app cannot send them), calendar export, "questions saved" count, backup mention.
- Undo for protein, food or other logs.
- Any wording about doses or advice.

## Steps
1. `src/lib/fillEvents.ts`: add `'cancel'` to `FillNote` and a `cancelFill(kind)` function.
2. `src/components/FillPopup.tsx`: on `cancel` for water, clear the pending timer and start no pop-up. If the totals are back where they began, nothing shows.
3. `src/components/UndoChip.tsx` (new): the chip with its 5 s timer and clean-up on unmount.
4. `src/db/db.ts`: `addWater` returns the new row's id, so Undo deletes that row only.
5. `src/components/WaterTile.tsx` and `src/pages/Food.tsx`: show the chip after "+"; Undo calls `cancelFill` then deletes the row.
6. `src/lib/appointments.ts`: `upcomingVisit(appointments, today)` returns the earliest appointment (saved list order) dated today or tomorrow, with which day it is; today wins over tomorrow.
7. `src/components/VisitCard.tsx` and `src/pages/Home.tsx`: card, dismissal saved per day in local storage.
8. `src/lib/report.ts`: `defaultPeriod` start rule above. Questions target and `DoctorReport.tsx` unchanged.
9. Tests (below), typecheck, build.
10. Mocked iPhone pass, then code review.

## Acceptance criteria
- Tapping "+ 8 fl oz" on Home shows `Added 8 fl oz · Undo` for 5 seconds.
- Undo after one tap takes the total back by 8 fl oz; after two taps it removes only the second.
- Undo within 2 s of the tap shows no fill pop-up. Undo after the pop-up appeared leaves it to fade.
- Food page, a past day: chip and Undo work, with no pop-up (as today).
- Leaving the page with the chip showing keeps the added amount.
- Undo that brings the total back below the goal clears "Goal reached" correctly.
- Today Mon Dec 1, appointment Tue Dec 2: Home shows "Appointment tomorrow" with that date and name; the button opens `#/report`.
- Today Tue Dec 2, same appointment: Home shows "Appointment today" with the same body and button.
- No card on any other day, or when the appointment has passed.
- Two appointments on the same day: the card shows the earliest in the saved list order (date only, no time).
- Dismissed on Dec 1: hidden for the rest of Dec 1, shown again on Dec 2.
- Report on the visit day (previous visit Nov 18, visit Dec 2): period is Nov 18 to Dec 2. Day before (Dec 1): Nov 18 to Dec 1. Day after (Dec 3): Dec 2 to Dec 3.
- Visit day with no previous appointment: period starts at the first entry.
- Visit day: questions typed on the report save to today's appointment. "Past appointment notes" lists the previous visit's notes (period start) and today's.
- No network calls; no medical wording.

## Tests
- Automatic: `upcomingVisit` (none, one, two on one day, today, tomorrow, past, month and year rollover); dismissal key per day; the cancel note stops the pending pop-up; Undo removes only the last row; `defaultPeriod` on the visit day, the day before and the day after, with and without a previous appointment; questions target unchanged on the visit day; notes section on the visit day.
- By hand: one mocked iPhone pass with the chip and both card titles on Home (owner likes to see them); the 2 s no-pop-up check is covered by tests.

## Risks & open questions
- The appointment record has no time field, so the card cannot show one. Adding it would be a new feature (not planned).
- `report.ts` is shared by the report screen and its saved file or print; the start-date change affects every default report made on a visit day, which is the intent. Checked: `period.start` feeds only the period line, week blocks and the notes section; the questions target does not use it.
- Undo and the fill pop-up share a 2 s timer; a late Undo is the main chance of a wrong pop-up, so it is tested.
- Midnight rollover: the card is worked out when Home opens or the day changes.
- Reminders appear only when the app is opened.
- Low risk otherwise: no data, privacy or cost change.
- Question for the owner: if two appointments fall on the same day, should that day's earlier one count as the previous visit for the report? Default: no, only an appointment dated on an earlier day counts.

## Review checkpoints
- Token Steward: done — re-checked after revision; trims applied (same-day default adopted, touched tests while building, full suite once)
- Code Reviewer: done — 3 fixes applied, 1 existing issue logged (I-121)
- Plain-Language Explainer: summary for owner

## In plain English

After you tap "+" to add water, a small line appears for 5 seconds showing how much you added, with an Undo link that takes back only that one tap. If you tap Undo within 2 seconds, the pop-up that follows a water tap will not appear. Undo never changes your water goal or your step size. On the day before and the day of an appointment, Home shows a simple card with the visit's date and doctor's name, and a button to make your report for that visit. You can tap "Dismiss" to hide the card for that day, and it comes back the next day. On the visit day, the report covers the time since your previous visit, through today.

## Approval
- [x] Approved by owner — date: 2026-11-30 (chip 5 s; card the day before AND the day of; Dismiss; same-day double booking: only an earlier day counts)

## Build notes
- Undo: `addWater` returns the new id; Undo deletes only that row. Instead of a separate cancel note, Undo sends a fresh "go" (`undoFill`): the pop-up waits 2 s again, re-reads the total and shows nothing when it is back where it started (also after a pop-up already played).
- Visit card: `upcomingVisit` (today wins over tomorrow); dismissal per day in `steady.visitCardDismissed` (Reset clears it; not backed up).
- Report: on a visit day the default period starts at the previous visit (`lastAppointmentBefore`); questions still go to today's appointment.
- Mocked iPhone: card "Appointment tomorrow · Tue, Dec 1 · Dr. Patel"; + then Undo: 33 → 25 fl oz and no pop-up; chip gone after 5 s; Dismiss holds after reload. No errors.
- Code review fixes: the chip text is announced to screen readers (stable status region); Undo tapped before the save finished keeps the line instead of silently doing nothing; on Food the chip clears when you change day or use "−".
- Known (from review, existing since workflow 09, not changed here): questions typed on the report the day before a visit save to the previous visit, so on the visit day they don't appear in that day's report. Logged as an idea for the owner (I-121).
- Tests: 436 pass (12 new in `visit23.test.ts`); build passes.
