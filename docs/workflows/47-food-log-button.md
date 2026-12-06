# Workflow 47 — Food page "log food" sticky note
Status: Live (2026-12-06, PR #57)
Milestone: Post-plan polish, Food page (small UI change)

## Ideas considered
[docs/ideas/47-food-log-button.md](../ideas/47-food-log-button.md). Mockups: [`47-options.png`](../ideas/mockups/47-options.png), [`47-shaker-options.png`](../ideas/mockups/47-shaker-options.png). Chosen (owner, 2026-12-06): the owner's idea of a button in the empty space right of the protein shaker, look B (taped butter-yellow sticky note, blue tape, slight tilt), one button kept at the bottom beside "my foods", Eaten today stays where it is. Rejected: sticky bar above the tab bar, Home-style task line, bigger bottom button.

## Goal
Make "log food" easy to find on the Food page with a small sticky-note button beside the protein shaker, without moving any section.

## In scope
- A sticky-note button "+ log food" (butter note, blue tape, slight tilt) to the right of the shaker and numbers, centred vertically (`ml-auto`). Built from the existing `Sticky` and `stickyLook` in `src/components/journal.tsx`.
- No profile (no targets, so no shaker): the same note sits under the date row.
- A real `<button>`, at least 44 px tall, accessible name "Log food" (tape and tilt are decoration).
- It opens the same log sheet (`setSheet({ kind: 'log' })`) and logs to the day shown, as today.
- The bottom "+ log food" stays beside "my foods", unchanged (dark button).
- Narrow phones: on a 320 px width the note must not squeeze the "88 g" numbers; if it does not fit it wraps below the shaker row.

## Out of scope
- Moving "Eaten today", Calories or Water; a sticky bar above the tab bar; a Home-style task line.
- Changing "my foods" or the bottom button's look.
- Opening the sheet straight on search, meal pre-select, removing Home's duplicate link (ideas I-112, I-209).
- Animation (nothing to add for Reduce Motion). No new data, no cost, no wording that advises eating.

## Steps
1. `src/pages/Food.tsx`: add the note button in the protein row (`flex items-end gap-4` becomes wrap-capable, note `ml-auto self-center`), and in the no-targets branch under the date row. Both call the existing log handler.
2. `src/components/journal.tsx`: only if `Sticky` cannot take a button role or the tape colour as it is, a minimal prop for it (no new component unless needed).
3. Run `tsc` and `npm test` once, after the last edit.
4. Screenshots for the owner: with a profile, without a profile, and at 320 px width.
5. Code-reviewer on the diff before commit; fix what it finds.

## Acceptance criteria
- With a profile, a tilted yellow "+ log food" note with blue tape sits right of the shaker; tapping it opens the log sheet.
- Without a profile, the same note sits under the date row and opens the sheet.
- On a past day, the note logs to that day (the sheet shows the shown date, as the bottom button does).
- At 320 px the "88 g" numbers are fully visible and not squeezed; the note wraps below if needed.
- The note is at least 44 px tall and a screen reader announces "Log food, button".
- The bottom "+ log food" and "my foods" are unchanged and the page order is unchanged.

## Tests
- Automatic: existing suite and typecheck, run once. No new logic, so no new tests unless a helper is added.
- By hand: three screenshots (profile, no profile, 320 px); tap the note on today and on a past day.

## Risks & open questions
- Two "log food" buttons on one page (note and bottom). Owner chose this; the bottom one can go later if it feels doubled.
- Bottom button: kept as it is (owner: keep one at the bottom, beside my foods).
- Tilt and tape must not push the note off screen at 320 px; checked by screenshot.

## Review checkpoints
- Token Steward: done 2026-12-06, go with trims (bottom-button question settled, one scripted screenshot run, one test run)
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English

- On the Food page, you'll see a small yellow sticky note reading "+ log food", right of the protein shaker and the numbers for the day. It has a strip of blue tape and a slight tilt, so it looks like a real note.
- If you have no profile yet (so there is no shaker), the same note sits under the date instead.
- Tapping the note opens the same log sheet as today and logs to the day you are looking at, including past days.
- On very small phones, the note may drop to its own line below the shaker, so the "88 g" numbers stay fully readable.
- The bottom "+ log food" button stays beside "my foods", and no section moves; the page order is the same. That means two "+ log food" buttons on the page, which you chose.
- It still costs $0 and only adds a way to log food; nothing else changes.

No decisions are open.

## Approval
- [x] Approved by owner — date: 2026-12-06. Sticky note B beside the shaker; same note under the date with no profile; bottom button kept beside my foods.

## Build notes
- Built as planned in `src/pages/Food.tsx`: `LogNote` (butter note `#f6e6a8`, blue tape, 3° tilt, 44 px+) at the right of the shaker row (row now wraps; on a 320 px phone the note drops below the numbers), and under the date when there are no targets. Bottom "+ log food" kept beside "my foods".
- Code review: accessible name now matches the visible "+ log food" (no aria-label); focus ring, contrast (about 7:1) and tap size checked fine. Two same-purpose buttons are intended (owner).
- Checks: `tsc` clean, 536 tests pass; screenshots `docs/ideas/mockups/47-built-*.png` (profile, no profile, 320 px); tapping the note opens Log food.
