# Workflow 56 — Mini weight goals
Status: Built (2026-12-12), not yet online
Milestone: Post-plan feature (owner request, not in PLAN.md §5)

## Ideas considered
[docs/ideas/56-mini-weight-milestones.md](../ideas/56-mini-weight-milestones.md). Owner chose fixed checkpoints between start and goal (no pop-ups, no confetti), look B2 (`docs/ideas/mockups/56-B2.png`).

## Goal
Show smaller, fixed weight checkpoints between the start weight and the goal on Home, so the big goal feels like a few nearer steps. Logging only, no advice.

## In scope
- A checkpoint every 5% of the start weight, rounded to whole lb (or whole kg for kg users). Example: start 216 lb, goal 176.4 gives 205, 194, 184, then the goal as entered. Checkpoints at or below the goal are dropped; the goal is always last.
- Home, under the weight and the "this week" / "+ log weight" line: a row of circles. Passed: sage fill, ✓, "reached". Next: bold. Goal: a star, "goal". Upcoming: "~Jan 9" (date if the current pace continued). Then "next 184 lb · 7.5 to go".
- Flat or gaining pace: the date spot says "no estimate yet".
- Under the row, the same pace and goal text Body shows today, built by the same functions (`paceText`, `fourWeekText`, `goalText` in `src/lib/trend.ts`, fed as `TrendNotes` does) so Home and Body always agree. Body stays unchanged.
- ~dates use the same trend fit. A short note: "~ dates are a guess if this pace continued".
- Whole-kg checkpoints for kg users; row wraps at 320 px; tap targets 44 px or more.

## Out of scope
- Lines on the Body chart; pop-ups, confetti, praise, new notifications.
- Changing the since-start ring, the existing milestones, or the Body page.
- A typo guard on weights (owner chose none).
- Any advice or dose text.

## Steps
1. `src/lib/miniGoals.ts`: pure function from start, goal, current, lowest, unit and trend fit to a list of `{ value, state, dateText }`. Tests in `src/lib/miniGoals.test.ts`.
2. Call the same exported functions `TrendNotes` uses; refactor only if they are not exported (`TrendNotes` output unchanged).
3. `src/components/MiniGoals.tsx`: the row, the "next" line, the guess note and the shared pace text.
4. `src/pages/Home.tsx`: place it under the weight block (after the line from change 55).
5. Screenshot of the production build at 320 px (no clipping); the owner compares with `56-B2.png` on the phone.
6. `tsc` and `npm test` once, after the last edit.
7. Code Reviewer (sonnet) on the diff; fix what it finds.

## Acceptance criteria
- Start 216 lb, goal 176.4 lb shows 205, 194, 184 and the goal "176.4"; start 98 kg, goal 80 kg shows whole-kg steps (93, 88, 83, then 80).
- A checkpoint equal to or below the goal never appears; the goal is last, with a star.
- Passed ones show ✓ "reached"; the next is bold; "next 184 lb · 7.5 to go" matches the numbers.
- With a flat or rising trend, upcoming ones say "no estimate yet".
- The pace and goal text on Home is identical to Body's for the same data; Body is unchanged.
- No start or no goal weight: nothing new on Home (no "set a goal" link is added).
- Nothing is clipped or overlapping at 320 px.

## Tests
- Automatic: the logic items in Acceptance criteria.
- By hand (owner): look at Home on the phone against the mockup.

## Risks & open questions
- When a gain follows, should a passed checkpoint stay "reached"? Recommend yes, judged by the lowest daily weight ever (as the existing milestones do), so a gain never un-ticks. The alternative is current weight only, which can un-tick. (stays / un-ticks)
- "next" is the first checkpoint not yet reached; "to go" uses the current weight; "reached" uses the lowest. Fine? (yes / no)
- 320 px: recommend the row wraps onto a second line rather than scrolling. (wrap / scroll)
- Wording "reached" and "~ dates are a guess if this pace continued" OK? (yes / change)

## In plain English

**What you'll see on Home:** Under your weight, a row of small circles. There is one for every 5% of your starting weight, rounded to whole pounds (or kilograms), and the last one is your goal, marked with a star.
- Steps you've passed show a ✓ and the word "reached".
- The next step is in bold, with a line such as "next 184 lb · 7.5 to go".
- Future steps show a rough date, like "~Jan 9". It is only a guess if your current pace continued. If your weight is flat or rising, it says "no estimate yet".
- Under the row, you'll see the same pace and goal sentences that the Body page shows, so the two pages always match.

**What stays the same:** the Body page, the since-start ring, and your existing milestones. No pop-ups, no celebrations, no advice.

**Open questions for you:**
1. If your weight goes back up after passing a step, should that step stay ticked? We recommend yes.
2. "Next" and "to go" use the first step not yet reached, and your current weight. Is that fine?
3. On narrow phones, should the row wrap onto a second line (recommended) or scroll sideways?
4. Are the words "reached" and "~ dates are a guess if this pace continued" OK?

## Approval
- [x] Approved by owner — date: 2026-12-12. Answers: a checkpoint un-ticks after a gain (reached = current weight at or below it); the row wraps on narrow phones; wording "reached" and "~ dates are a guess if this pace continued" as drafted.

## Build notes
- `src/lib/miniGoals.ts` makes the checkpoints: every 5% of the start weight in whole percents, rounded to whole lb or kg, with the goal last. A checkpoint counts as reached while the weight is at or below it, so a gain un-ticks it. 7 unit tests.
- `src/components/MiniGoals.tsx` sits on Home under the weight. Home uses Body's default 90-day view and the same clock, through a new shared `trendNotes()` in `src/lib/trend.ts` that Body's `TrendNotes` now calls too, with unchanged output. That keeps the pace line and goal line word for word the same as Body's.
- The ~dates use the straight fit behind Body's goal date and the same no-date rules: no date while the trend is flat or rising, too steep, or over 3 years away. So the goal's ~date agrees with the goal line's month.
- Code review (sonnet), all fixed:
  - Screen readers now get a hidden one-line summary and the drawn row is hidden from them.
  - The date text is now 13px in ink colour.
  - An unused return value was dropped.
  - Percent rounding is now stable.
  - Added tests for the year-boundary date format.
- Left as is: if the last weigh-in is over 90 days old, the ~dates say "no estimate yet", the pace and goal lines don't show, and the "next … to go" line still uses that last weigh-in.
- Scripted check on the production build: 10/10. It covers:
  - the checkpoint values
  - the reached ticks
  - the "next" line
  - a ~date
  - the guess note
  - the pace and goal lines matching Body's
  - no sideways scroll at 320 px
  - a flat pace showing "no estimate yet"
  - no goal showing nothing
- Screenshots: `docs/ideas/mockups/56-built-390.png`, `56-built-320.png`, `56-built-flat.png`.
- Tests: 553 pass; `tsc` clean.
