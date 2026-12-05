# 40 — Curved trend chart ("design A")

## Opening ideas — 2026-12-04

**The request, restated:** replace the straight trend line with a smooth curve through the weigh-ins, add stems, a hatched "lost" patch and day columns, and keep the journal look and every existing chart feature.

### Open questions: approaches

**1. Forecast band (keep or drop)**
- A. Drop the hatched band; the dashed look-ahead alone. Calmest, matches the mockup, fewer shapes next to the new "lost" patch. Loses the "this is only a guess" width (I-185 cared about that). S.
- B. Keep a very faint band only when data is short (under 3 weeks). Keeps the honest "loose guess" signal where it matters. M. **Recommended**: two hatched areas would compete, but a wide early guess should still look loose.
- C. Keep the band everywhere. Safest for the 36/37 intent; busiest. S.

**2. paceText / goalText / fourWeekText**
- A. All three keep the straight fit (steady, explainable, goal date does not wobble). The look-ahead dashes use the curve's slope, so the text and line can disagree a little.
- B. All three read the curve's slope and value today. One story, but the goal month can jump with a few days of data. M.
- C. Pace and 4-week point use the curve's end slope; goal date stays on the straight fit (long-run, months only). **Recommended**: matches the look-ahead line, keeps the goal month calm. Do I-184 here (use trend value today).
Whichever is chosen, `fitTrend` stays for `sd`/`n`/`spanDays`, which the band and "short history" wording need.

**3. "Lost" label vs TrendNotes**
- A. Label lives only on the chart; TrendNotes unchanged. Duplicates the numbers (curve change vs "trend about −1.2 lb a week").
- B. Label replaces the "weight change in the last N days" line (a first-to-last weigh-in figure), pace line stays. **Recommended**: one change number, now measured on the curve; no wording invented.
- C. Remove both. Loses the plain-text and screen-reader route; no.

**4. Recharts vs own SVG**
- A. Recharts plus custom layers (stems as error bars, patch as Area, labels via custom shapes). Keeps tap-to-pin and tooltips; patch/day columns/hatched label fight the library. M-L.
- B. Own SVG for the whole chart. Full control of stems, columns, label placement. L, and tap-to-pin, dose marks, BMI colouring, ARIA must be rebuilt and retested.
- C. Hybrid: Recharts keeps axes, tooltip, dots and dose lines; curve, stems and patch drawn in one custom `<Customized>` SVG layer using the chart's scales. **Recommended**: smallest risk to existing behaviour.

### Ideas you may not have thought of (optional)
- Curve drawn with a slight pen-wobble only on the dashed part, so the guess looks sketched.
- Tap the "lost" patch to see the two trend values it measures (start and today). Facts only (pairs with I-111).
- Tiny "curve based on N weigh-ins" note when under 5 points, so a thin curve is not trusted too much.

### Watch-outs
- Smoothing with sparse points can look like a promise; keep "guess" wording and the dashes. Under 3 points, fall back to the straight line.
- Bandwidths in days and weights per range are tuning, not medical; label stays "lost"/"+", never praise or alarm. The up case is plain grey, no red.
- 7d shows weights beside dots: keep them out of the dose-label and goal-label overlaps (I-34).
- BMI colouring and dose lines must still work with no band; check I-188 and I-86 are not made worse.
- No new network calls, no new fonts (Caveat only). Reduce Motion: no draw-in. Needs no medical text.

## After the build (closing pass, 5 Dec)

What changed from the plan, and what came out of the review and the screenshots:
- Moved the "lost" or "gained" label above the chart, opposite the month range (owner's request). It no longer crosses the dots.
- Columns step by calendar day, so daylight saving doesn't move a label onto the day before. A steep early pace gets no dotted guess, matching the text.
- Known limits, kept as follow-ups: dose labels on the top edge hide some date labels on 90 days (I-192); the small BMI 25 and 30 labels are below the 13px text floor (I-193); the helpers `horizonFor` and `rangeChange` are used only by tests (I-194).
- Optional: let the owner choose how much the curve bends (I-195). Medium is the default.
