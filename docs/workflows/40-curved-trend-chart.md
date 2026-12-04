# Workflow 40 — Curved trend chart
Status: Approved (owner, 2026-12-04)
Milestone: Post-plan polish, weight chart only

## Ideas considered
[docs/ideas/40-curved-trend-chart.md](../ideas/40-curved-trend-chart.md). Owner picked design A from mockups (2026-12-04), medium bend; ideas 1B, 2C, 3B, 4C.

## Goal
Replace the straight trend line with a smooth curve through the weigh-ins, plus stems, a "lost" patch and day columns, in the same calm journal look.

## In scope
- Files: `src/lib/trend.ts` (smoothing), `src/components/TrendChart.tsx`, `src/pages/Home.tsx`, `src/pages/Weight.tsx`, `src/lib/trend.test.ts`.
- Curve: local-linear Gaussian smoothing, medium bend. Bandwidths 7d ≈ 1.6, 30d ≈ 4, 90d ≈ 7 days.
- Under 3 weigh-ins: straight-line fallback.
- Dashed guess continues from the curve's end slope. Faint band only when history is under 3 weeks.
- Stems from each dot to the curve.
- Hatched sage "lost" patch labelled with the amount (e.g. "−0.9 lb this week"). If the trend rose: plain pencil-grey "+" label, no red.
- Light day columns with dates along the top (no overlapping labels), a month label, finer ticks on 7d, weight beside each dot on 7d only.
- Pace text and 4-week point use the curve's end slope and today's trend value; the goal date stays on the straight fit. "Lost" label replaces the "weight change in the last N days" line.
- Touch: tapping a weigh-in pins its details, as today. Sliding across the line moves the highlight dot to dot, and each stop shows that weigh-in's date and weight. Tapping away or tapping the same dot again clears the pin. The curve, stems and patch do not move when touched.
- Kept as they are: dose lines, goal line, BMI colour, tap-to-pin, aria text, "?" key.

## Out of scope
- New ranges or controls, new fonts (Caveat only), new network calls.
- Pen-wobble, tap-the-patch details, "based on N weigh-ins" note (ideas file extras).
- Any dose wording or advice. Doses are only shown as logged.
- Draw-in animation (Reduce Motion respected by having none).

## Steps
1. One build pass over the files in "In scope". Curve, stems and patch drawn in one custom SVG layer on the Recharts scales.
2. Add tests in `src/lib/trend.test.ts`. Run typecheck, tests and build once.
3. One mocked iPhone screenshot run: 7d, 30d, 90d, and an up-week (the "+" case).
4. Code review of the diff, one pass.
5. Closing pass (ideas notepad).

## Acceptance criteria
- The trend is a smooth curve that passes near the weigh-ins, not a straight line.
- Each dot has a stem to the curve. The dashed guess starts at the curve's end and follows its end slope.
- A falling trend shows a hatched sage patch labelled with the amount lost; a rising trend shows a plain grey "+" label, no red.
- Day columns carry dates along the top with no overlapping labels, plus a month label. 7d has finer ticks and a weight beside every dot; 30d and 90d have no dot weights.
- With under 3 weigh-ins, a straight line is drawn.
- Dose lines, goal line, BMI colour, tap-to-pin, aria text and the "?" key still work. Dose labels and goal label do not collide with the 7d weights.
- The goal date is unchanged from before.

## Tests
- Automatic: pin and highlight logic for tap and slide, if it can be unit-tested; otherwise covered by the by-hand check below.
- Automatic (smoothing function): curve passes near the data; a plateau stays flat; fewer than 3 weigh-ins gives the straight line; end slope is negative for a falling series and positive for a rising one.

## Risks & open questions
- Tap and slide behaviour is taken from the current chart, not redesigned.
- Owner to confirm with approval: faint band only under 3 weeks; label reads "−X lb this week" when down and "+X lb this week" when up.

## In plain English

The weight chart's straight "trend" line (one straight line drawn as close as possible to all your weigh-ins) becomes a gently curved line that follows your weigh-ins more closely. A short thin line links each weigh-in dot to the curve, so you can see how far each day sat from the trend. If your trend has gone down over the past week, a soft green-grey striped block shows the amount lost, such as "−0.9 lb this week" (or "in 30 days" on the longer views). If it has gone up, a plain grey "+" label appears instead, with no red. Faint day columns with dates run along the top, and the 7-day view also shows each dot's weight. Your goal date, dose markers and goal line stay as they are. With fewer than three weigh-ins, the chart still draws a straight line. Nothing new is sent off the phone, and no dose advice is added.

## Approval
- [x] Approved by owner — date: 2026-12-04 ("Approved"), with both details as suggested
