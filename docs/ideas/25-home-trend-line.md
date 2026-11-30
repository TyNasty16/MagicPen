# 25 — Trend line on the Home weight chart

## Opening ideas — 2026-11-30

**The request, restated:** show the dashed "7-day average" line, already on the Body → Weight chart, on the Home weight chart too.

**Approaches**
1. **Copy the Weight.tsx method (Recommended).** Average over all weigh-ins first, then cut to the range, and pass `avgLabel="7-day average"`. You would see the same dashed line and legend as on Body. Pros: the two charts agree, and the first points in a range get a true average. Cons: none real. Effort: S. Reason: it is the code that already works, and it needs no new wording.
2. **Share one helper for both screens.** Move the "average, then cut" step into one function that both Home and Weight call. Pros: they can't drift apart later. Cons: it touches the Body screen, which is already approved. Effort: S to M.

**Owner question (optional):** on Home, should the legend show "7-day average", as on Body? Suggested answer: yes, for the same wording and no surprises.

**Watch-outs**
- Check the line still reads clearly next to the BMI colours. `TrendChart` already switches the average to a dashed style when the colours are on. The 7-day range can have only 1 or 2 points. The chart already hides the line for a single point.
- This is only the average of your own weigh-ins, with no advice and no medical wording. No cost, and the data stays on the phone.

## After-build ideas — 2026-11-30

**What landed:** the dashed 7-day average line now shows on the Home weight chart, the same as on Body.

**Follow-up (1):** when a short range (7 days) has only one or two weigh-ins, the average line is hidden with no explanation. A quiet line such as "Average needs 2 or more weigh-ins" would explain the gap. Facts only. Optional.
