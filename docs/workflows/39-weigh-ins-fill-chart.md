# Workflow 39 — Weigh-ins fill the chart
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Approved (owner, 2026-12-04: "Yes, write the plan and build it")
Milestone: Post-plan polish, weight chart only

## Ideas considered
Owner's request ("Why does the actual weigh ins not take up the whole graph?") plus idea I-182 (start the chart at the first weigh-in). No separate ideas file.

## Goal
With few weigh-ins, the chart is filled by them: the line spans the width, the up-down scale fits the weights, and the look-ahead is no longer longer than the history behind it.

## In scope
- `src/components/TrendChart.tsx`, `src/lib/trend.ts`, `src/pages/Home.tsx`, `src/pages/Weight.tsx`.
- When the weigh-ins in range start later than the range start, the x-axis starts at the first weigh-in (all ranges; "All" already does).
- Look-ahead = the smaller of the range cap (7d: 7 days, otherwise 28, via `horizonFor`) and the days of history (first to last weigh-in used for the fit, at least 2). The dated line above the chart and the screen-reader text use the same span.
- The y-axis is set from the weigh-ins (and the goal line when near), not the band. The band and dotted line are clipped at the chart edges.

## Out of scope
- Dose-change lines, photo badges, BMI colours, goal estimate and wording: unchanged. No dose wording.
- New ranges or controls.

## Steps
1. One edit pass: `trend.ts` (history-based horizon, axis start helper), `TrendChart.tsx` (x start, y from weigh-ins, clipping), `Home.tsx` and `Weight.tsx` (same span for the dated line and screen-reader text).
2. Add tests in `src/lib/trend.test.ts`; run typecheck, tests and build once.
3. One screenshot run at phone size: 8 days of weigh-ins on 30d (the owner's shape), and a 90-day history.
4. Code review of the diff, one pass.
5. Closing pass (ideas notepad).

## Acceptance criteria
- 8 days of weigh-ins on the 30-day view start at the left edge and fill most of the width.
- The look-ahead with 8 days of history is at most 8 days, and the dated line and screen-reader text say the same.
- The y-axis is no longer stretched to 260–280 by the band; the band is cut off at the chart edges.
- With 90 days of history, the look-ahead is still 28 days (7 on 7d) and the chart looks as before.
- Dose lines, photo badges, BMI colours and goal estimate look the same.

## Tests
- Automatic: look-ahead from history length (short, long, 7d cap, 2-point minimum); axis start (first weigh-in later than range start, earlier, "All").
- By hand: the screenshots (step 3).

## Risks & open questions
- A very short history (2 days) gives a very short look-ahead; accepted as honest.
- Clipping the band may cut a wide band at the top or bottom; this is intended.

## Review checkpoints
- Token Steward: before start
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English

When you have fewer weigh-ins than the chart's time range, the chart now starts at your first weigh-in instead of leaving empty space on the left. The shaded guess ahead of your latest weigh-in now looks only as far ahead as your history reaches: 8 days of weigh-ins means 8 days ahead, growing to 4 weeks (7 days on the 7-day view) as you log more. The up-and-down scale is now set around your own weigh-ins so they are easy to read, which means the shaded guess can run off the edge of the chart. Everything else stays the same.

## Approval
- [x] Approved by owner — date: 2026-12-04

## Build notes
- `lookAheadDays` in `src/lib/trend.ts` (tested): the guess runs no further than the history, up to the range's cap; the dated line and the screen-reader text use the same number of days.
- `TrendChart`: the x-axis starts at the first weigh-in in range; the up-and-down scale fits the weigh-ins and the dotted line's end, and the band is clipped at the edges. Dose-change marks before your first weigh-in in range drop out of view, as they're outside the chart.
- Review fix: the band's last point always lands exactly on the look-ahead day (odd lengths like 9 days), so the dotted end and the dated line agree.
