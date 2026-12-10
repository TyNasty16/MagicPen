# Workflow 25 — Trend line on the Home weight chart
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Built
Milestone: Post-plan tweak to 3 — Weight & measurements + charts (PLAN.md §5)

## Goal
Show the dashed "7-day average" line on the Home weight chart, as on Body → Weight.

## Ideas considered
Ideas: [docs/ideas/25-home-trend-line.md](../ideas/25-home-trend-line.md). Chosen: approach 1, copy the Weight.tsx method. The shared-helper approach (2) is skipped because it touches the approved Body screen.

## In scope
- `WeightTile` in `src/pages/Home.tsx`: run `movingAverage7` over all daily weigh-ins, then cut to the chosen range, as `Weight.tsx` does.
- Pass `avgLabel="7-day average"` to `TrendChart`.

## Out of scope
- Shared helper for Home and Body; changes to `Weight.tsx` or `TrendChart.tsx`.
- Any advice or medical wording.

## Steps
1. In `src/pages/Home.tsx` `WeightTile`, import `dailyWeights` and `movingAverage7` from `src/lib/weight`; average over all days first, then cut to the range.
2. Add `avgLabel="7-day average"` to the tile's `TrendChart`.
3. Run the existing tests; take one mocked iPhone screenshot of the Home tile.

## Acceptance criteria
- Home tile shows a dashed average line and a "7-day average" legend, as on Body.
- Home and Body show the same average value for the same day.
- With 1 weigh-in, no average line appears (existing chart behaviour); with 2 points the tile still reads clearly.
- With BMI colours on, the line stays readable.

## Tests
- Automatic: existing suite passes (no new tests).
- By hand: one mocked iPhone screenshot of the Home tile.

## Risks & open questions
- Short ranges may have only 1 or 2 points; the chart already hides the line for one.
- Owner: should the legend wording be "7-day average"? Default: yes.

## Review checkpoints
- Token Steward: done — small; one Home tile check only
- Code Reviewer: done — no issues
- Plain-Language Explainer: summary for owner

## In plain English

The weight chart on the Home screen will get a dashed line showing your 7-day average weight, the same line you already see on the Body weight chart. Both screens will show the same average for the same day, and the label will read "7-day average". If you have only one weigh-in, no line appears, as it does today.

## Approval
- [x] Approved by owner — date: 2026-11-30 ("Yes": legend "7-day average")

## Build notes
- Home WeightTile now passes the 7-day average (same method as Body) and `avgLabel="7-day average"`. Screenshot on a mocked iPhone shows the dashed line and legend. Code review: no issues. 436 tests pass; build passes.
