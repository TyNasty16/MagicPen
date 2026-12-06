# 48 — 7-day chart labels

## Opening ideas — 2026-12-06

**The request, restated:** On the 7-day weight graph, show a number only beside the first and last weigh-in, so the labels stop overlapping.

**Where it lives:** `ValueDot` in `src/components/TrendChart.tsx` prints the weight beside every dot when `style.week` is on. Only the Weight page sets that style. Measurements passes no trend, so it is unaffected.

### Approaches
1. **Label first and last only (Recommended).** Same text style, only on the two end dots. It does what the owner asked, is the smallest change, and always fits. Effort S.
2. **First and last, plus the high and low if they are different.** It gives the range at a glance, but it brings overlap back and goes past the request. Effort S.
3. **Move the numbers off the dots.** Put "first 82.4 → last 81.1" in the header line next to "−1.3 this week", and leave the dots bare. The chart is cleanest, but the numbers sit away from their dots. Effort S/M.

### Placement (for approach 1)
- The first dot sits at the left edge of the plot, so put its label above and to the right, as it is now (x+7). Either end label can clip, so anchor each one inward.
- The last dot is at the right edge, and the dotted guess runs on after it. Anchor its label to the end, to the left of and above the dot (`textAnchor="end"`, x−7). Otherwise it clips at the 22px right margin or sits on the guess line.
- **One weigh-in only:** first and last are the same dot, so show one label.
- **Two weigh-ins close together:** their labels could collide. Rule of thumb: if the first and last dots are under about 3 columns apart, drop the first label and keep the last.
- **BMI colouring on:** the same rule applies in the other `ValueDot` call, which draws one dot per BMI-category line. Decide "first or last" from the weigh-in date, not from the line.
- **Tapping a dot:** the tooltip and pinned details already show every day's value, so nothing is lost by hiding the other numbers.

### Fresh ideas (optional)
- Show the first and last numbers a touch bolder, so the story reads "from this, to this".
- Add the weekday to the end labels, such as "Mon 82.4", so there is no need to read the date columns.
- Do the same for the 30-day view if it ever starts to feel crowded (it shows no numbers now).

### Watch-outs
- No medical wording is involved, and there are no privacy or cost impacts.
- Check that the label does not sit on the photo badge, which is drawn at cy−20 on days with a photo.
- Check the screen-reader summary. It already says "Latest …", and it could also name the first value.
- Rounding: the labels use `toFixed(1)` and the "this week" patch text uses the curve. The two can differ slightly (label gap against "−1.3"). That is normal, but be aware of it.

## After-build ideas — 2026-12-06

**Owner decisions:** approach 1 (first and last only). Mockup A chosen (numbers only, no weekday). Then each number goes in the emptiest nearby spot; fixed spots C (below), D (bold ends) and E (one line) rejected. High/low labels and header-line numbers not taken.

**What landed:** the 7-day graph labels only the first and last weigh-in, auto-placed away from the line, curve, guess, dates and edges (commit fe4df35, not yet online).

**Quick wins**
1. Add a test for the `WeekNumbers` glue (the review left it out; placement itself is tested).
2. Real-phone look at 320 px width and at photo days at either end (join I-143).
3. Name the 0.1 difference between the end label and the "−1.3 this week" patch, or leave it as is.

**Follow-ups**
- First and last numbers on the 30 and 90-day views, reusing the same helper, if those feel bare.
- Numbers that follow the unit shown, so a BMI view labels BMI.

**Felt off:** nothing wrong seen in the three screenshots. One thing to watch: with auto-placement the numbers can sit on different sides week to week, which is right for clearance but may feel less predictable than a fixed spot. Worth a look on the phone after a few weeks of real data.
