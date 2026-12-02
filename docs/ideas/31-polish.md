# 31 polish — ideas

## Opening ideas — 2026-12-02

**Request:** Do I-157 to I-160: room for chart end labels, close the water-glass gap, vary the "+ log" button per screen, re-score AI feel.

**I-157 end labels ("you" / "avg") on 90-day charts**
- A: nudge apart vertically when within about 14 px; the "avg" label goes below. Keeps both words.
- B: when they would still touch, drop "avg" (the legend already names the line).
- **Pick: A, with B as the fallback.** Never leave colour as the only cue.

**I-158 gap under the water glass (Home)**
- A: make the tile fill its grid row (flex column, glass centred, button pinned to the bottom).
- B: put the "Goal reached" or "x of y fl oz" line under the glass so the space carries a fact.
- **Pick: A, plus B only if a gap remains.** Check the Nutrition rings tile beside it does not stretch oddly.

**I-159 vary the dark "+ log" button**
- A: one hand-made style per screen. Doses: hand-drawn pen box. Body: circled "+". Symptoms: washi-tape strip. Food: underlined word with a pen "+". Measurements: stamped label. Keep Home's solid dark button as the one plain version.
- B: only two styles (solid and pen-box). Cheaper, but still repeats.
- **Pick: A.** Wording stays exactly "+ log injection", "+ log weight", "+ log symptoms", "+ log food", "+ log measurements".

**I-160 re-score AI feel:** run after the build, same method as 30 (last score about 31/100). I-154 and I-155 are not requested, so expect a small drop.

**Risks**
- 44 px height and width on every variant, including the circled "+" and the tape strip.
- Contrast: text on tape or paper must stay at least 4.5:1. Pen-box borders should be 3:1 or better.
- Consistency: same position, same size and same hit area on every screen. Only the look changes.
- The wobble filter and tape should respect the journal-look off switch (I-135).
- Labels must not rely on drawing alone. The word stays visible.
- Chart end labels must not overlap the dose-change labels.

**Fresh ideas (optional)**
- Let the button's pen stroke "draw in" once on first open of a screen (Reduce Motion respected).
- Make the Home tile heights match by a shared tile-height rule, so future tiles never leave gaps.

No medical wording, privacy or cost impact.

## After the build — 2026-12-02

**What landed:** end labels given room, water-glass gap closed, "+ log" button varied per screen, AI feel re-scored (about 28/100, from 31; 62 at the start).

| Area | Before | After |
|------|--------|-------|
| Layout and cards | 7 | 6 |
| Labels and headings | 3 | 3 |
| Colour and type | 5 | 5 |
| Standard parts | 4 | 3 |
| Wording | 4 | 4 |
| Charts and drawings | 2 | 2 |
| Consistency and polish | 6 | 5 |
| **Total** | **~31** | **~28** |

Lower is better. The drop is small, as expected: I-154 and I-155 were not part of this change.

**Follow-ups (max 3)**
1. (Dropped: charts already score best at 2 of 15, so no chart follow-up.)
2. I-164: restyle the remaining stock-looking parts (range buttons, switches, text boxes, drop-downs). Standard parts is now 3.
3. I-165: vary tape headings and small labels. Labels and headings did not move; pairs with the open I-154 and I-155, then re-score.
