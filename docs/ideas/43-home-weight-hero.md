# 43 — Home weight hero

## Opening ideas — 2026-12-06

**The request, restated.** Take the weight chart off Home and make current weight and weight lost the big, calm centrepiece, with loss in green, gain in red, and a tap that opens the full chart on the Body tab.

### Approaches

1. **Two big numbers, one small line (Recommended).** Big current weight on the left. Big "−22 lb since start" beside or under it. A small "this week −1.4 lb" line below. The whole block is one tap target to #/weight.
   - Owner sees: the Weight tape label, then numbers only, no chart.
   - Pros: matches the brief exactly; fewest new pieces; reuses the existing 64px script weight and the existing since-start line.
   - Cons: none notable.
   - Effort: S.
   - Reason: it is the brief, with the least new code and no new rules to invent.
2. **Journal "ledger" layout.** Written like a notebook line: "Start 210 → Now 188", with the lost amount underlined in pen ink and "this week" in the margin.
   - Pros: strong journal feel.
   - Cons: shows the start weight, which the owner did not ask for; more layout work.
   - Effort: M.
3. **Lost number as the hero, current weight smaller.** Reverses the order.
   - Pros: puts progress first.
   - Cons: the owner named current weight first; the lost number could lead the owner to read it as a score.
   - Effort: S.

### How "this week" is measured
Latest weigh-in minus the weigh-in closest to 7 days before the latest one. Use a window of 5 to 9 days. Look back from the latest weigh-in, not from today. Do not use the trend line: it would not match the numbers the owner typed, and a hero number should be one the owner can check against their own log.
- Fewer than two weigh-ins, or no weigh-in in that 5–9 day window: hide the "this week" line. Do not show 0 or a dash.
- Say "since [date]" if the comparison weigh-in is not exactly 7 days back, for example "−1.4 lb since Mon".
- No start weight in Profile: hide the since-start number. Show a quiet link, "Add your start weight", to Profile.
- Zero change: "same as start" and "no change this week" in pen ink, with no colour and no arrow.
- No weigh-in at all: keep today's start → goal empty state unchanged.

### Colour, signs and style
- The sign and an arrow carry the meaning, with colour as a second cue. This follows I-86 for colour-blind safety: "−22 lb ↓" and "+3 lb ↑". The words are also read aloud by a screen reader: "down 22 pounds since start".
- Green: reuse SAGE_TEXT #4f6b3f from TrendChart. It is about 5.5:1 on paper. Move it into index.css as a token, for example `--color-sage-text`, so Home and the chart share one value.
- Red: reuse `--color-rust` #9a3f27. Do not use `--color-danger`, which is too alarming.
- Handwritten script for the big numbers; the small "this week" line in pen ink in the hand font.

### Fresh ideas (optional)
- Show a quiet "weighed 2 days ago" date under the weight so a stale number is never mistaken for today's.
- Draw the start weight as a small crossed-out pencil number next to "now", as a journal touch.
- Next to "this week", show a tiny 7-dot strip of recent weigh-ins, with no axes. This is only a tap hint and not a chart.

### Watch-outs
- D-55: colour is factual only. No "great job", no cheering words, no praise for weight loss. A gain is shown the same plainly, with no scolding.
- Green for loss reads as "good". It is the owner's explicit choice. Keep the wording neutral. Unintended weight loss on a GLP-1 is a medical topic; do not add any text about it without sourced wording.
- Nothing recommends doses. Data stays on the device. Cost: $0.
- The BMI line and the pace/goal text leave Home but stay on Body. Make sure Home's tap target is labelled "Weight, open chart" for keyboard and screen-reader users.
- Removing the chart makes Home lighter, so the lazy-loaded TrendChart import and the range storage key may become unused on Home. The builder should clean these up.

## After the build — 2026-12-06

**What landed.** Home leads with a big weight, a green or red since-start change with sign and arrow, a this-week line, and one tap to the Body chart. The shaker and glass match in height, there is a "+ N g" protein quick add, and "log food" sits beside Today's log.

**Improvements and follow-ups**
1. Remove the bottom "log: + food" link, now that the "log food" task line does the same job (I-209).
2. Remove `plausibleBmi` from `lib/body.ts` and its test, since only the test uses it. Group with I-194.
3. With VoiceOver, check the hidden link over the protein numbers is not read twice (I-210).
4. Real-phone look at the new Home: green and red on paper, the 128 px shaker and glass, and the "+ N g" and "log food" tap sizes (I-211, join I-143).
5. Tap "this week" or the since-start number to see the two weigh-ins behind it. Facts only; same as I-111.
6. ~~Settings line under "Protein quick add" saying calories are counted at 4 per gram~~ — already in the built Settings text; not added to the notepad.

**Felt off.** The two "add food" paths (task line and bottom link) now say nearly the same thing in two styles. The hidden link over the protein numbers is the one structural oddity, so it should be checked on a real phone.
