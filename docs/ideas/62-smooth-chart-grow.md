# 62 — Smooth chart grow

## Opening ideas — 13 Dec 2026

**The request, restated.** The Body weight chart grows while you scroll, but it stutters unless you scroll very slowly. Make it feel smooth at normal scroll speed.

**What I found (read in code).** `GrowTrack.tsx` writes `--chart-h` every scroll frame (8 px steps, up to about 28 steps). `TrendChart.tsx` sizes its div from that variable (line 211), and `ResponsiveContainer` re-measures and redraws the whole SVG each time. The page also reflows each step, because the block's height changes. Both costs land on the main thread during scrolling, which is why fast scrolling drops frames.

### Approaches

1. **Draw once at full size, reveal with a transform (a).** The chart is drawn at its biggest height once. The frame height changes by scroll, and the chart is clipped or slid so it appears to grow. Nothing is redrawn while scrolling.
   - Owner sees: the same growing chart, but it follows the finger smoothly. Text and lines stay sharp and never stretch.
   - Pros: removes the real cost. Reduce Motion stays at normal size and does not need this path.
   - Cons: the chart's top and bottom edges must be treated as a crop, not a squeeze. The weight scale at small size would show only part of the plot unless the drawing is arranged for it. The page height still changes each step unless the track reserves the full height up front. Medium work, and it needs a phone check.
   - Effort: M.

2. **Two sizes, scale between them (b).** Draw at small and at big size, then fade and scale between the two with `transform: scale`.
   - Owner sees: a quick morph. Pros: cheap to run. Cons: scaling stretches text and dots mid-grow, and two charts means double the drawing at load. It looks less calm. Not recommended.
   - Effort: M.

3. **Keep the current method, redraw less (c).** Bigger steps, a debounced `ResponsiveContainer`, memoised layers.
   - Pros: smallest change, lowest risk. Cons: the chart still redraws and still reflows, so it gets better but not smooth. Large steps also make the growth look jumpy, which swaps one stutter for another.
   - Effort: S.

**Recommended: approach 1**, built so the chart is drawn at full height once and only a GPU-friendly property changes on scroll. It is the only option that fixes the cause. If a phone test shows the crop looks wrong, fall back to a small version of 3 (bigger steps plus memoised layers) as a stopgap.

### Fresh ideas (optional)
- Ease the growth, so the height catches up to the scroll a little behind it (a short smoothing), which hides tiny jumps.
- Add `will-change` and `contain: layout paint` on the pinned block, so the browser treats it as its own layer.
- Draw the end-number layer after scrolling stops rather than during it.
- Keep a quick on-phone frame-rate check as part of the real-phone round (I-303).

### Watch-outs
- No product rule is touched: layout and motion only, no data or medical wording, no new calls, $0.
- Reduce Motion must still give the normal-size chart.
- Tapping a point mid-grow must still hit the right point after the change (I-303).
- Judge on a real iPhone. A desktop browser will not show this stutter.

## After build — 13 Dec 2026

**What landed.** The chart is stretched by a GPU transform while you scroll and redrawn sharp about 120 ms after you stop or touch it. In the 4x CPU test, redraws fell from 19 to 1 and the worst frame from 100-117 ms to 17-33 ms.

1. **Quick win: sharpen sooner.** A shorter pause (about 80 ms) or a soft fade-in of the sharp chart would shorten the time the text looks stretched (I-315).
2. **Follow-up: reserve the full height.** The page still reflows each frame. If the iPhone still feels rough, reserve the full height up front as a new change (I-314).
3. **Follow-up: keep the check.** The redraw-count and frame-time script is only in the scratchpad. Saving it with the I-306 growing-chart test would catch a later slowdown.

**Felt off / honest note.** The 75-100% under-20 ms range is wide between runs, so the desktop number is not proof. Only the iPhone decides (I-303). I-311 is half done: `contain: paint` yes, `will-change` no.
