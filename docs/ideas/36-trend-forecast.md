# 36 — Weight trend line and forecast

## Opening ideas — 2026-12-04

**Request, restated:** drop the 7-day average; keep dose-change dotted lines; add a dashed least-squares trend line (A) that continues about 4 weeks as a fainter dotted line in a widening hatched "maybe" band, plus a goal-date range line (B) and "trend about −X lb a week" beside the change line, on Home and Body.

**Approach chosen by owner:** A + B. Not chosen: trial-comparison (C). Supersedes I-127/I-128 (now S-37/S-38).

## Risks
- **Honesty:** a straight line is a guess. Band must come from the residual spread (and grow with distance), never look like a promise. Keep the owner's note "A guess from your recent weigh-ins, not a promise."
- **Few points:** forecast and goal range only with 3+ weeks of weigh-ins in range and at least ~6 weigh-ins; below that, show the "Log 3 weeks…" line. Check the first and last weigh-in are spread over time (not 6 on one week).
- **Outliers:** one water-weight spike swings a least-squares line. Default: plain least squares, but the pace shown rounds to 0.1 and the goal range uses ±20% as the owner said; consider a Theil-Sen (median) slope later.
- **Units:** fit in the stored unit, convert only for display; −1.2 lb/week and the kg figure must match (round once). Goal in the other unit must convert before comparing.
- **BMI-coloured line:** trend and forecast lines stay ink-blue, never BMI colours; no "good/bad" colouring of pace.
- **Range length:** 7d is too short; recommend no forecast on 7d (trend line only if 3+ points). 30d allowed once rule above is met; 90d and All fine.
- **Goal date:** show a month range only (never a day); cap far dates ("later than 12 months out" instead of a year-away date); if goal already reached, show "Goal reached", no estimate. Flat or rising trend: use the owner's "isn't heading down" line (fact, no advice).
- **Dose lines:** forecast must not imply a dose effect; dose-change dotted lines stop at "today" and none are drawn in the forecast. No wording like "on track" or "keep going".
- **Measurements charts** (waist etc.) unchanged.
- **Accessibility:** hatching plus a dotted edge so the band is not colour-only; chart text summary and aria label state the pace, the range and "a guess"; the goal range is real text above the chart. Respect contrast on Warm Sand paper.
- **Medical wording:** the note says weight loss on these medicines isn't a straight line. That is a general statement; mark "needs sourced wording" if the owner wants any medical claim beyond it.

## Small decisions (recommended default)
- Fit window: weigh-ins in the chosen range (as the owner said). Default yes.
- Forecast length: 4 weeks (fixed). Default yes.
- Band: roughly 80% spread, minimum width so it never collapses to a hairline. Default yes.
- Pace shown as "about −1.2 lb a week"; hide when under ±0.1.
- Goal needs a saved goal weight; no goal means no goal line, trend only.
- Tooltip on the forecast: none (see I-180).

## Fresh ideas (added to NOTEPAD)
- **I-180** Touch the dotted forecast to read a plain "if this pace continued" value.
- **I-181** Settings switch to hide the forecast and goal estimate.

Cost/privacy: all on-device maths, no new libraries or calls.

## After the build — 2026-12-04

**What landed:** the 7-day average is replaced by a dashed trend line, a 4-week dotted forecast in a hatched band, a goal-date range and "trend about X a week" on Home and Body.

**Follow-ups**
1. **Start the 90-day chart at the first weigh-in.** On 90d the chart leaves empty space before the first point. Trimming the left edge to the first weigh-in (when it is later than the range start) would give the line more room. Facts only; no wording change.
2. **Softer "more than a year away" for a far goal.** With the sample goal far off, the goal line reads bluntly. Options: keep the wording and add the pace it is based on ("at about -0.4 lb a week"), or show it quieter. Never a target or advice. Pairs with I-181 for anyone who finds it stressful.

**Felt off:** nothing wrong in the forecast itself. The blank left edge on 90d and the blunt far-goal line are the two things seen in the screenshots.
