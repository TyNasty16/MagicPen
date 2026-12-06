# Workflow 48 — 7-day graph: label only the first and last weigh-in
Status: Live (2026-12-06, PR #58)
Milestone: Post-plan polish (owner request, not in PLAN.md §5), Weight page (small UI change)

## Ideas considered
[docs/ideas/48-week-chart-labels.md](../ideas/48-week-chart-labels.md). Chosen: approach 1, label the first and last weigh-in only. Mockups (`docs/ideas/mockups/48-*.png`): owner picked A (numbers only, no weekday), then asked that each number go wherever the graph has the most empty space instead of a fixed spot (C below, D ends, E one line were shown). Rejected: adding high and low labels (brings overlap back), moving the numbers into the header line. Owner request (6 Dec 2026): "only show the first weigh-in number and the last weigh-in number on the 7-day graph".

## Goal
Make the 7-day weight graph easy to read by writing a number beside only the first and the last weigh-in, instead of every dot.

## In scope
- In `ValueDot` (`src/components/TrendChart.tsx`), the weight text shows only on the first and last weigh-in of the shown week. Same size and colour as now; numbers only, no weekday (owner, mockup A).
- **Placement by empty space (owner, 6 Dec):** each of the two numbers is placed in whichever nearby spot has the most empty space. Candidate spots around its dot: above-right, above-left, below-right, below-left (the last number also right of its dot, over the start of the dotted guess). For each spot, measure how close the number's box would come to anything else drawn: the other dots and their line, the trend curve, the dotted guess, the date row, the axes, the chart edge and the other number. Pick the spot with the most clearance; on a tie, prefer above. A spot that would leave the chart is never chosen.
- Both places that draw `ValueDot` with `weight` (the plain value line and the BMI-colour lines) use the same rule. "First" and "last" are decided by the weigh-in date, not by which line draws the dot.
- One weigh-in only: one label. Two weigh-ins fewer than 3 day columns apart: keep the last label only.
- Tapping a dot still shows every day's value in the details, unchanged.

## Out of scope
- High and low labels, bolder end labels, weekday in the labels, header-line numbers (ideas file, left as suggestions).
- The 30-day and longer views (they show no numbers) and the Measurements page (no trend, no labels).
- Changing the curve, patch, guess, photo badge, or the screen-reader summary.

## Steps
1. `src/components/TrendChart.tsx`, in one pass: work out the first and last weigh-in dates from `rows`; pass `weight` to `ValueDot` only for those, from both call sites (lines 252 and 262). Draw the two numbers in one place that knows the chart's pixel scales (for example a Recharts `Customized` layer), so the placement rule can measure the other marks; a small pure helper picks the spot from the dot positions, the curve/guess points and the chart box. Apply the close-together rule (under 3 day columns apart: drop the first label). Test the helper: a falling week (numbers go where the line is not), a flat week, one weigh-in, two close together, the last dot near the right edge.
2. Run `tsc` and `npm test` once, after the last edit.
3. Screenshots of the 7-day graph for the owner: a falling week, a flat week, and a week with a high first day, to show the numbers moving to the open space.
4. Code-reviewer on the diff only (no test re-run); fix what it finds.

## Acceptance criteria
- With 5 weigh-ins in the 7 days, only the first and last show a number; the other dots are bare.
- Each number sits in the emptiest nearby spot: not touching the line, the curve, the dotted guess, the dates, the axes or the other number, and fully inside the chart.
- One weigh-in shows one number; two weigh-ins a day apart show only the last.
- With BMI colours on, the same two numbers show, once each, even where the dot colour changes.
- The camera badge on a photo day is not covered by a label.
- Tapping any dot still shows that day's value in the details.
- The 30-day view and Measurements are unchanged.

## Tests
- `tsc` + `npm test` once (with the helper test); screenshots; tap a bare dot and see its value.

## Risks & open questions
- The label can differ from the "−1.3 this week" patch text by a tenth, because the patch uses the curve. This is normal.
- A photo badge on the first or last day sits above the dot at cy−20; checked by screenshot.
- Weekday in the end labels (for example "Mon 82.4"): not included (default no); the date row already sits above each column.

## Review checkpoints
- Token Steward: done 2026-12-06, go with trims (one edit pass, test only if a helper, one screenshot, reviewer on the diff only, Tests cut to one line, weekday settled as no)
- Code Reviewer: done 2026-12-06, no bugs; tidy-ups applied
- Plain-Language Explainer: summary for owner

## In plain English

- **What changes on screen:** On the 7-day weight graph, only the first and last weigh-ins of the week get a number. The other dots are plain.
- **Where the numbers go:** each number is placed automatically in the emptiest spot near its dot (above or below, left or right), so it never sits on the line, the dotted guess, the dates or the other number, and always stays on screen. Just the weight, no weekday.
- **One weigh-in in the week:** it gets one number.
- **Two weigh-ins within 2 days of each other:** only the latest number shows, so the two numbers don't overlap.
- **What stays the same:** the dots stay. Tapping any dot still shows that day's value. The 30-day view and other ranges are unchanged. Nothing about cost or privacy changes: it stays free ($0 a month), and nothing leaves the phone.
- **You need to decide:** approve this plan, or ask for changes (see "Approval" at the bottom).

## Approval
- [x] Approved by owner — date: 2026-12-06. Numbers only (mockup A), placed automatically in the emptiest nearby spot.

## Build notes
- New `src/lib/weekLabels.ts`: `endIndexes` (first and last; only the last when under 3 days apart) and `placeLabels` (tries above-right, above-left, below-right, below-left, right, left; picks the spot with the most clearance from everything drawn and from the plot edges; above wins a tie). Tests in `weekLabels.test.ts` (falling, rising, flat with a dotted guess, first dot at the top edge, no overlap).
- `TrendChart.tsx`: `ValueDot` no longer writes weights. A `WeekNumbers` layer (Recharts `Customized`) draws the two numbers on the 7-day view, measuring the dots and their line, the curve, the dotted guess, photo badges, dose lines and the goal line. Photo badge offset and radius are shared constants.
- Code review: no bugs. Applied: one scoring rule (edges in the score), fewer curve samples, shared badge constants, the layer passed as an element, a note on the single axes. Not done: a test for the layer's glue (placement itself is tested).
- Checks: `tsc` clean, 541 tests pass. Screenshots: `docs/ideas/mockups/48-built-{falling,flat,high-first}.png`.
