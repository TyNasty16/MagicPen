# 49 — Home weight: move "lost" beside the weight

## Opening ideas — 6 Dec 2026

**The request, restated:** Fill the empty space to the right of the big weight on Home by moving the weight-lost number there.

### Approaches

**A. Since-start stacked to the right, "this week" stays below.** Right of "191.1 lb": the big green "−24.9 lb ↓" with a small "since start" under it. The small "−1.8 lb ↓ this week" line stays under the weight.
- Owner sees: weight on the left, the win on the right, one quiet line below.
- Pros: smallest change; fills the gap; this week stays a secondary detail.
- Cons: the right block is a second big number competing with the weight; needs a size step down from today's "big".
- Effort: S.

**B. Both change lines stacked to the right.** "−24.9 lb ↓ since start" on top, "−1.8 lb ↓ this week" beneath it, all in the right column. Nothing sits below the weight.
- Pros: one tidy hero row; the block gets shorter.
- Cons: the right column is crowded; most likely to run out of room at 320 px and with 3-digit weights.
- Effort: S–M.

**C. Same as A, but wraps below on narrow screens.** Beside the weight when there is room (about 360 px and up); otherwise it drops back to today's stacked layout.
- Pros: the safe version of A; 320 px phones and "245.6 lb" never squeeze or clip.
- Cons: two layouts to check; a phone close to the limit may flip between them.
- Effort: M.

**D. Weight smaller, change as a tilted pen note.** Shrink the weight a little (about 60 px) so both fit, and put the since-start as a hand-drawn tag with a slight tilt.
- Pros: fits more weights without wrapping; in keeping with the journal look.
- Cons: the weight, now the main number, gets smaller; the owner didn't ask for that.
- Effort: M.

**Recommended: C.** It is A's layout where it fits, with a guaranteed fallback. The widest case (245.6 lb at 72 px, about 250 px) plus a change block is tight even at 390 px, so a fallback is not optional.

### Ideas you may not have thought of (optional)
- Baseline-align the right block with the bottom of the weight digits so it reads as one line of handwriting.
- Show "since start" as a short date ("since Oct 14") instead of the word "start", so the number is anchored. Facts only.
- A small "from 216 lb" under the lost amount, so the start weight is visible.

### Watch-outs
- Fit: 320 px, a 3-digit weight with a decimal, and kg. Test these first.
- Gains stay red with "+" and an up arrow; sign and arrow must still carry the meaning without colour.
- No start weight set: nothing to move, so the weight keeps the full width and the "Add your start weight" link stays.
- No second weigh-in yet, so no "this week" line: the right block is just since-start.
- Screen-reader text is unchanged (the visual block stays hidden from it); the whole block is still one link to the chart.
- Text stays at 13px or larger. Wording is unchanged, so no new medical text. No cost or privacy impact.

## Owner decisions — 6 Dec 2026
- Chose option D: a pen ring around the since-start number beside a 60 px weight; "this week" stays below. On small phones the ring drops below the weight (the old option C became this fallback).
- Rejected: A (beside, no ring), B (both lines beside), and shrinking to fit on small phones.

## After-build ideas — 6 Dec 2026

**What landed:** weight at 60 px with a pen-drawn "lost" ring beside it, "this week" below, wrapping on small phones (commit 7ef5710).

- Hand-drawn SVG ring instead of the tilted CSS oval, for a more natural pen stroke (look only).
- Phone check at widths near the wrap point (about 340-380 px), with 3-digit weights and kg, so no phone flips awkwardly.
- A small test for the three ring states and the no-ring case when the start weight is 0.
- A gentle ring draw-in on opening, off when reduced motion is set.
