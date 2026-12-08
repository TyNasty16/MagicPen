# Workflow 36 — Weight trend line and pace forecast
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Approved (owner, 2026-12-04)
Milestone: Post-plan polish (follows workflow 34)

## Ideas considered
See [docs/ideas/36-trend-forecast.md](../ideas/36-trend-forecast.md). Owner chose "A + B" from a mockup; the recommended defaults are taken. The trial-comparison idea (C) is not built.

## Goal
Replace the 7-day average line with a straight trend line and a faint, widening 4-week "if this pace continued" band (A), and say the pace and a goal-month range in words above the chart (B). It is a guess and says so.

## In scope
- `src/components/TrendChart.tsx`: remove the 7-day average line, its "avg" end label, its tooltip row and its aria text. Keep dose-change dotted lines (none inside the forecast), BMI colours and key, goal line and text, tap-to-pin and the "you" label.
- A: dashed ink-blue least-squares line over the weigh-ins in the chosen range; a fainter dotted continuation about 4 weeks past today inside a hatched band (about 80% residual spread, minimum width, widening with distance); label "if this pace continued"; a faint "today" mark. Trend and band are never BMI-coloured.
- B (above the chart, beside "−X lb in the last N days"): "trend about −1.2 lb a week" (shown as flat when under ±0.1), and "At this pace, your goal (X lb) is around Mon YYYY – Mon YYYY" from pace ±20%. Months only.
- Goal line shown only when the trend is downward, a goal is set and below the current weight, and there is enough data. Goal reached shows "Goal reached", no estimate. Flat or rising trend uses the "isn't heading down" line (a fact, no advice). Too little data shows the "Log 3 weeks…" line. Dates further than 12 months out show "later than 12 months out". Exact wording as in the ideas file.
- Enough data: 3 or more weeks spanned and about 6 or more weigh-ins in range, spread over time. 7d: no forecast, trend line only with 3 or more points. Fewer than the minimum: no forecast.
- One quiet note under the chart: "A guess from your recent weigh-ins, not a promise. Weight loss on these medicines isn't a straight line; this updates with every weigh-in."
- `src/lib/trend.ts` (new): pure `fitTrend`, `forecastBand`, `goalRange`. Fit in the stored unit; convert for display with the existing helpers so lb and kg figures match.
- `src/pages/Home.tsx`, `src/pages/Weight.tsx`: stop passing `avg` and `avgLabel`; pass trend data and show the new text lines. Chart summary and aria label mention trend, pace and range in words.
- `src/lib/keys.ts`: the "?" text drops "avg" and describes the trend line and band.

## Out of scope
- Measurements charts (never had an average).
- Trial comparison (C), touch-to-read forecast value (I-180), Settings switch to hide the forecast (I-181), a median (Theil-Sen) slope.
- Removing `movingAverage7` from `src/lib/weight.ts` unless nothing else uses it (see questions).
- Any dose wording, dose effect on the forecast, or advice ("on track", "keep going").

## Steps
1. `src/lib/trend.ts` + `src/lib/trend.test.ts`: `fitTrend` (slope per week, residual spread, enough-data check), `forecastBand` (4 weeks, widening, minimum width), `goalRange` (±20%, months, 12-month cap, reached, flat/rising).
2. `TrendChart.tsx`: remove the average line, label, tooltip row, aria text and `avgLabelIndex`; add trend line, forecast, hatched band with dotted edge, "today" mark and label. Update `trendLabels.test.ts` (drop the avg-label test).
3. `Home.tsx` and `Weight.tsx`: remove `movingAverage7` use and the avg props; add the pace and goal-range lines next to the change line; add the quiet note.
4. `keys.ts`: update the key text.
5. Typecheck, run only the touched tests while editing, then the full tests and build once at the end.
6. One screenshot run at phone size: Home 30d, Body 90d, Body 7d, and a flat or too-little-data case.
7. Code review, one pass. Then closing pass (ideas file and notepad).

Token Steward trims: steps 2 to 4 are one editing pass; `movingAverage7` is grepped in step 1 and deleted if unused; the screenshot run covers Body 90d and a flat or too-little-data case only (Home uses the same chart).

## Acceptance criteria
- No "avg" line, label or wording is left on the weight chart or in the "?" key. Dose-change dotted lines, goal line, BMI colours and tap-to-pin still work.
- With 6 or more weigh-ins over 3 or more weeks in range, a dashed trend line, a dotted 4-week continuation inside a hatched band that widens, a "today" mark and "if this pace continued" show.
- A steady loss of 1.2 lb a week reads "trend about −1.2 lb a week"; the same data in kg shows the matching kg figure.
- With a goal below the current weight and a downward trend, the line reads "At this pace, your goal (X lb) is around Mon YYYY – Mon YYYY" (months only, never a day).
- 7d shows no band or goal line. Too-little-data, flat, rising and goal-reached cases show the short messages, not a date.
- The note appears once under the chart. Chart summary says trend, pace and range in words.
- Trend and band stay ink-blue and readable on Warm Sand; the band is not colour-only.
- No dose recommendation appears anywhere; dose logging is untouched.

## Tests
- Automatic: `fitTrend` (slope, flat, noisy data, too few points or too short a span), `forecastBand` (width grows, minimum width), `goalRange` (±20%, month rounding, 12-month cap, reached, upward or flat, no goal, goal above weight), lb and kg agreement. Existing tests updated; the rest pass.
- By hand: the screenshot run (step 6) and a look on a real phone.

## Risks & open questions
- One water-weight spike can tilt a least-squares line; the 80% band and ±20% range soften this. Accepted for now.
- Decisions: keep the "isn't a straight line" sentence (the owner saw it in the mockup); delete `movingAverage7` and its test if nothing else uses it; on 7d show the trend line alone (3 or more weigh-ins), no forecast and no goal range.
- Exact short messages: too little data "Log 3 weeks of weigh-ins to see where your trend is heading."; flat or rising "No goal estimate right now: your trend isn't heading down."; goal met "You're at or below your goal weight."; past 12 months "At this pace, your goal is more than a year away."

## Review checkpoints
- Token Steward: before start
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English

The grey 7-day average line is removed from the weight chart. A straight dashed line shows which way your weight is heading over the range you picked, with your pace written above it, such as "trend about −1.2 lb a week." Past today, that line carries on faintly for about 4 weeks inside a widening "maybe" band, and once you have at least 3 weeks of weigh-ins and your trend is heading down, a goal range in months also appears. On the 7-day view only the trend line shows. The screen says the forecast is a guess, not a promise, and that it updates with every weigh-in; nothing on the chart gives dose advice. Dose-change lines and everything else on the chart stay as they are.

## Approval
- [x] Approved by owner — date: 2026-12-04

## Build notes
- `src/lib/trend.ts` (tested, also in a non-UTC time zone): `fitTrend`, `forecastReady` (3 weeks, 6 weigh-ins), `forecastBand` (about 80% of weigh-ins inside, widening to double over 4 weeks), `paceText`, `goalText`.
- `TrendChart`: the 7-day average is gone; with the `trend` prop it draws the dashed trend line, and when ready (not on 7d) the dotted continuation inside a hatched band, a "today" mark, and the note under the chart. The "if this pace continued" words moved into that note, because a label on the band was cut off on narrow charts.
- `TrendNotes` above the chart on Home and Body: pace, then the goal line or the reason there isn't one. `movingAverage7` and its tests removed. Body's "?" key updated.
- Review fixes: the line uses whole days like the fit (no shift outside UTC); no weekly pace from under a week of weigh-ins.
- Owner follow-up (2026-12-04, "Can you add a date on the prediction? More than a year sounds disheartening."): the goal line now leads with the most likely month, then the range ("around Sep 2027 (Aug 2027 – Dec 2027)"), and only says "more than 3 years away" past that; a new line gives the 4-week point with a date ("If this pace continued: about 267.8 lb by Jan 1"). Still months only for the goal, still called a guess, no dose wording. Reviewed: no bugs.
