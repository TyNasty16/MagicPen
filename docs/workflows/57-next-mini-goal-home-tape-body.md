# Workflow 57 — Next mini goal on Home, all checkpoints on the Body tape
Status: Built (2026-12-12), not yet online
Milestone: Post-plan feature (owner request, not in PLAN.md §5)

## Ideas considered
[docs/ideas/57-next-milestone-home-tape-body.md](../ideas/57-next-milestone-home-tape-body.md). Owner chose Home mockup B (`docs/ideas/mockups/57-home-B.png`: one "next" line plus one small link line) and the Body tape as in `57-body.png` / `57-body-320.png`, without ~dates. Builds on workflow 56 (live): same checkpoints, same rules.

## Goal
Home shows only the next mini goal. The full set of checkpoints moves onto the tape on Body, from start to goal. Logging only, no advice.

## In scope
- Home (`MiniGoals`): remove the circle row and the "~ dates are a guess" note. Show "next 184 lb · 7.5 to go", then a small line "~Jan 15 if this pace continued · 2 of 4 reached · all on Body →" linking to Body. Body's pace and goal lines stay below, as now.
- Body tape: a mark at each checkpoint, in position between start and goal. Reached: circle with ✓, and "reached" under it. Next: bold open circle. Upcoming: dashed tick. Value under every mark, "start" under the start, ★ by the goal. No ~dates and no guess note on Body.
- Tape drawing grows taller (about 96 high) for two label rows, so close labels do not collide. Must fit at 320 px.
- Screen-reader label of the tape lists the checkpoints (it is one image today).
- Unchanged rules: every 5% of start, rounded to whole units, goal last, a gain un-ticks.

## Out of scope
- ~dates on the tape, tap-for-detail on marks, a dotted pace tail.
- Changing Body's pace and goal lines, the checkpoint rules, or the since-start ring.
- Any advice, praise, pop-ups or dose text.

## Steps
Built in the main session with small in-place edits; read only the functions touched.
1. `src/lib/miniGoals.ts`: a small helper for the Home line (next checkpoint, reached of total), reusing `miniGoals()`. New and updated tests in `src/lib/miniGoals.test.ts` in one pass.
2. `src/components/MiniGoals.tsx`: replace the row with the next line and the link line to Body; keep `notes.top` / `notes.bottom`.
3. `src/components/JournalBody.tsx`: `TapeMeasure` takes an optional checkpoint list (value, state, goal), draws marks and labels in a taller viewBox, and lists them in its screen-reader label. Without checkpoints it draws as today.
4. `src/pages/Weight.tsx`: compute checkpoints with `miniGoals()` and pass them in. Each mark is placed from its rounded value.
5. One Playwright run on the production build after the last edit, at 390 and 320 px, covering every criterion below; it saves the built screenshots.
6. `tsc` and `npm test` once; Code Reviewer (sonnet) once on the final diff; fix what it finds.

## Acceptance criteria
- Start 216 lb, goal 176.4 lb, now 191.5: Home shows "next 184 lb · 7.5 to go" and no circle row.
- Home small line shows the ~date for the next goal, "2 of 4 reached" style count, and a link that opens Body.
- Flat or rising pace: the date part reads "no estimate yet".
- Goal reached: Home says goal reached and shows no "next". No start or no goal: Home shows nothing new.
- Body tape shows ✓ circles on reached marks, a bold circle on the next, dashed ticks on the rest, values under the tape, "start" under the start, ★ by the goal, "reached" under passed ones. No ~dates anywhere on Body's tape.
- A gain above a checkpoint removes its ✓.
- The tape's screen-reader label names every checkpoint and its state.
- Tape still draws with no start/goal as today. Nothing clipped or overlapping at 320 px; no sideways scroll.

## Tests
- Automatic: unit tests for the new helper (next, count, goal reached, no estimate); updated existing tests; Playwright run on the production build for the criteria above at 390 and 320 px.
- By hand (owner): look at Home and Body on the phone against the mockups.

## Risks & assumptions
- Home keeps the ~date on its small line (mockup B shows it); Body's tape has none. Confirmed at approval.
- A very large loss (many steps) could crowd the tape at 320 px; typical plans have 4 to 10 marks and fit. No extra handling now.
- Marks are placed from the rounded checkpoint value, so a mark may sit a hair off the exact 5% point. Fine.

## Review checkpoints
- Token Steward: before start
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English
- **Home:** one line shows your next goal weight, for example "next 184 lb, 7.5 to go." Under it, a small line shows a rough date if your current pace continued, how many goals you have reached (for example "2 of 4"), and a link to the Body page. The row of circles goes away.
- **Body:** a line runs from your starting weight to your goal, with a mark at each checkpoint. Reached checkpoints get a circle with a tick and the word "reached." The next one is a bold open circle, and later ones are dashed ticks. Each mark shows its weight, and the goal has a star. This line shows no estimated dates.
- **Unchanged:** checkpoints still fall at every 5% of your starting weight, the goal is always last, and a weight gain removes a tick. The app only logs and shows numbers. It gives no advice.
- **Risks:** a very large weight loss with many checkpoints could feel crowded on a small phone. Typical plans (4 to 10 marks) should fit. Marks may sit a tiny bit off the exact 5% point.
- **Nothing is built yet.** This waits for your approval.

## Approval
- [ ] Approved by owner — date:

## Build notes
- Home (`src/components/MiniGoals.tsx`):
  - The checkpoint row is gone. Home shows "next mini goal 184 lb · 7.5 to go", then "~Jan 15 if this pace continued · 2 of 4 reached · all on Body →".
  - When the goal is reached it shows "goal 176.4 lb reached ✓ · all on Body →".
  - Body's pace and goal lines are unchanged below.
- Body (`TapeMeasure` in `src/components/JournalBody.tsx`, fed by `src/pages/Weight.tsx`) draws every mini goal on the tape:
  - a ✓ circle and "reached" for passed ones
  - a bold circle for the next one
  - a dashed tick for the rest
  - weights under the tape, "start", and "★ goal"
  - no dates
- The red "you" line is drawn over the circles.
- The tape's screen-reader label names each mark with its unit and state.
- New helpers in `src/lib/miniGoals.ts`, all tested:
  - `nextMini`
  - `tapeMarks`
  - `wordsThatFit`, which drops a word that would collide with a neighbour or the end labels. The circles always stay.
- Code review (sonnet), all fixed:
  - tighter end limits so words can't touch the goal labels
  - the red line drawn over the circles
  - units in the screen-reader label
  - 14px small text
  - the word-fitting rule moved to the library with tests
  - more edge tests
- Scripted check on the production build: 14/14. It covers:
  - the Home line, count and link
  - no circle row on Home
  - the link opening Body
  - pace and goal lines matching Body's
  - the tape's label, words, star and two "reached", with no dates
  - no sideways scroll at 320 px on Home and Body
  - "no estimate yet" when flat
  - goal reached
  - no goal
  - a 300 → 150 lb tape at 320 px with no overlapping words
- Screenshots: `docs/ideas/mockups/57-built-home.png`, `57-built-body.png`, `57-built-body-320.png`.
- Tests: 557 pass; `tsc` clean.
