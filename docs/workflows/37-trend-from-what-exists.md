# Workflow 37 — Trend from what exists
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Approved (owner, 2026-12-04: "Build it")
Milestone: Post-plan polish (follows workflow 33)

## Ideas considered
See [docs/ideas/37-trend-from-what-exists.md](../ideas/37-trend-from-what-exists.md). Approach 2 is taken (drop the gate, widen honestly), with the changes below.

## Goal
The trend line, pace, 4-week point and goal date appear as soon as a trend can be fitted, so the owner does not wait 3 weeks. Early numbers are shown with a wider band and a plain note.

## In scope
- `src/lib/trend.ts`: `forecastReady` = a trend can be fitted (3 weigh-ins over 2+ days). Drop the 7-day floor on the pace. Band widens by × max(1, sqrt(14 / spanDays)) and × max(1, sqrt(6 / n)).
- Under 21 days, the note under the chart adds "based on N days of weigh-ins" (`TrendNotes.tsx`).
- 7d range: fit on the last 30 days of weigh-ins; the chart still shows 7 days of points, and 7d now shows the forecast (`TrendChart.tsx`; `Home.tsx` and `Weight.tsx` pass the 30-day points).
- If the pace is steeper than 5 lb (2.3 kg) a week, the goal line says "Too early to estimate a goal date: your trend is still settling." instead of a date.
- "Log 3 weeks…" is replaced by "Log a few more weigh-ins to see where your trend is heading.", shown only when no trend can be fitted. Wording in `src/lib/keys.ts` if needed.

## Out of scope
- Recency weighting, a "firming up" label, a vague-line mode, goal ranges.
- Any advice on a healthy pace, and any dose wording.

## Steps
1. `trend.ts`: new gate, no pace floor, wider band, steep-pace flag; update its tests.
2. `TrendNotes.tsx`, `TrendChart.tsx`, `Home.tsx`, `Weight.tsx` (and `keys.ts`): notes, messages, 30-day fit on 7d.
3. Typecheck, tests and build once.
4. One screenshot run: a 5-day history, and the 7d view.
5. Code review of the diff, one pass.
6. Closing pass (ideas file and notepad).

Token Steward trims: checks run once in a single verification pass; the gate is pinned by unit tests. Kept against the trim to "gate only": the wider band for short histories and the steep-pace line, because dropping the gate without them would show overconfident early guesses; one small screenshot run stays, as the owner reviews by screenshots.

## Acceptance criteria
- With 3 weigh-ins over 2+ days, the trend, pace and 4-week point show; with fewer, only the "Log a few more weigh-ins…" message shows.
- A 5-day history shows "based on N days of weigh-ins"; 21 days or more does not.
- The band is wider for a short or sparse history than for the same slope over a long one.
- The pace is the same on 7d and the longer ranges; 7d shows the forecast.
- A pace over 5 lb (2.3 kg) a week shows the "still settling" line, not a date.

## Tests
- Automatic: unit tests in `trend.ts` tests (gate, band widening, steep pace, 7d fit window). Existing tests pass.
- By hand: the screenshots (step 4).

## Risks & open questions
- Early numbers from noisy weigh-ins can swing; the wider band and notes soften this.
- Decision: the "still settling" limit is 5 lb (2.3 kg) a week; above it the goal line gives no date (the band and 4-week point still show).

## Review checkpoints
- Token Steward: before start
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English

As soon as you have three weigh-ins spread over at least two days, the app shows your trend line, how fast it is moving each week, a 4-week estimate, a goal date estimate, and a shaded range of likely outcomes, on every chart range including 7 days, instead of making you wait three weeks. With only a short history, that shaded range is wider and the note under the chart says "based on N days of weigh-ins", because a few early readings can shift the estimate a lot. If your early pace is faster than 5 lb (2.3 kg) a week, the goal line says your trend is still settling instead of giving a date. These are guesses about where your trend is heading, not advice about your dose.

## Approval
- [x] Approved by owner — date: 2026-12-04

## Build notes
- `src/lib/trend.ts`: `forecastReady` is now "a trend can be fitted"; no weekly-pace floor; the band widens for a short or sparse history; new `steep()` (over 5 lb / 2.3 kg a week); "Log a few more weigh-ins…" when no trend yet. Tests updated (lb and kg).
- On 7 days the trend is fitted on the last 30 days (`fitPoints` from Home and Body); every range shows the pace, 4-week point, goal estimate and band. Under 3 weeks the note adds "Based on N days of weigh-ins, so it will firm up as you log more."
- Everything is worked out again from the saved weigh-ins each time the chart shows, so it moves with every new, edited or deleted weigh-in (owner asked).
- Review fix, a small change from the plan: while the pace is "still settling", the 4-week number is hidden as well as the goal date (the wide band still shows), so no dated number comes from a very steep early guess.
- Owner follow-up (2026-12-04, "There is too much text… move the disclaimers or shrink them"): above the chart, two short lines ("−5.1 lb in the last 30 days · about −1.2 lb a week" and "Jan 1: about 267.8 lb · goal (220.5 lb) around Sep 2027 (Aug – Dec 2027)"); under it, one line ("Dotted = a guess if this pace continued (5 days of weigh-ins) · colour = adult BMI category (CDC), not a diagnosis."). The full wording — a guess not a promise, not a straight line, BMI is a screening measure — moved into the "?" keys on Home and Body. Reviewed: no bugs.
