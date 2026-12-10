# Workflow 38 — Forecast follows the date range
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Approved (owner, 2026-12-04, with a cap: "Let's cap it at 4 weeks")
Milestone: Post-plan polish (follows workflows 36 and 37)

## Ideas considered
Owner's direct instruction; no alternatives needed.

## Goal
The weight chart follows the chosen range: it shows that many past days and projects the same number of days ahead (7d = 7 back + 7 ahead; same for 30d and 90d). "All" stays as today.

## In scope
- `src/lib/trend.ts`: forecast horizon becomes a parameter of `forecastBand` and `fourWeekText`. 7d = 7 days, 30d = 30 days, 90d = 90 days, all = 28 days. The band keeps widening with distance on the same scale.
- The dated point above the chart uses the same horizon (7d: "Dec 11: about X lb").
- `src/components/TrendChart.tsx` (horizon prop): x-axis runs from the range back from today to the same span ahead. On 7d only the last 7 days of weigh-ins are drawn.
- `src/components/TrendNotes.tsx`, `src/pages/Home.tsx`, `src/pages/Weight.tsx` pass the horizon.

## Out of scope
- Trend fitting stays as in workflow 37 (may still use 30 days on 7d).
- Chart size or style changes beyond the axis span; "all" view; wording other than the dated point.

## Steps
1. `trend.ts`: add the horizon parameter and range-to-days mapping; keep widening scale. Add tests.
2. `TrendChart.tsx`: horizon prop drives the x-axis span; on 7d draw only the last 7 days of weigh-ins.
3. `TrendNotes.tsx`, `Home.tsx`, `Weight.tsx`: pass the horizon.
4. Typecheck, tests and build once.
5. One screenshot run: 7d, 30d, 90d.
6. Code review of the diff, one pass.
7. Closing pass (ideas file and notepad).

Token Steward trims: screenshots of 7d and 90d only; one looped test over the four horizons; checks run once.

## Acceptance criteria
- 7d shows 7 days back plus 7 days ahead; 30d 30 plus 30; 90d 90 plus 90; "all" is unchanged (28 ahead).
- The band is wider further out, on the same scale as before.
- On 7d the dated point reads "<date 7 days ahead>: about X lb"; 30d and 90d use their own dates.
- On 7d only weigh-ins from the last 7 days are drawn.

## Tests
- Automatic: `trend.ts` tests for each horizon (band widths grow with distance; dated point date and value); existing tests pass.
- By hand: the screenshots (step 5).

## Risks & open questions
- Decision: keep the 90-day forecast as the owner asked; the band keeps widening with distance, so it shows how loose a far guess is.
- Decision: with few weigh-ins in 7 days the chart shows what there is; the existing messages already cover too little data.

## Review checkpoints
- Token Steward: before start
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English
The weight chart now matches the range you pick. On 7 days it shows the last 7 days of weigh-ins plus a guess for 7 days ahead, 30 days shows 30 back and 30 ahead, and 90 days shows 90 back and 90 ahead. "All" stays as it is. The date line above the chart uses the same span, so on 7 days it reads something like "Dec 11: about 272 lb." The shaded band still gets wider the further ahead it goes, because guesses far in the future are less certain.

## Approval
- [x] Approved by owner — date: 2026-12-04

## Owner decision after mockups
- 90 days back and 90 ahead was too hard to read. The owner capped the look ahead at 4 weeks: 7d → 7 days ahead; 30d, 90d and all → 28 days ahead. The chart's x-axis follows: the chosen range back from today plus that span ahead.

## Build notes
- `horizonFor(range)` in `src/lib/trend.ts` (7d → 7 days, otherwise 4 weeks); `forecastBand` and the dated line take the horizon; Home and Body pass it. The band widens on the same scale whatever the horizon. Tested over all four ranges.
- Review fix: the chart's screen-reader summary says "a week" on 7 days instead of "4 weeks".
