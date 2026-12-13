# Workflow 62 — Smooth chart grow
Status: Live 13 Dec 2026 (PR #68; approved by owner 13 Dec 2026; brief stretch OK)
Milestone: Post-plan feature (owner feedback 13 Dec 2026 on live change 60: "It doesn't feel smooth. You have to scroll really slow for it to look smooth."; not in PLAN.md §5; related to Body charts, milestone 3)

## Ideas considered
[docs/ideas/62-smooth-chart-grow.md](../ideas/62-smooth-chart-grow.md). Chosen: approach 1 (a) in its hybrid form. While scrolling, the already-drawn chart is stretched with a GPU transform; it redraws at true size only when scrolling pauses and at the 224 and max end points. Existing code: `src/components/GrowTrack.tsx` and `src/components/TrendChart.tsx`.
- Why: it removes the per-frame SVG redraw, the real cause of the stutter.
- Why not pure (a): a crop would hide the axes at small size, while a brief stretch that is corrected on pause never crops text.

## Goal
The Body weight chart follows your scroll smoothly at normal scroll speed, instead of redrawing every frame.

## In scope
- During scrolling, `GrowTrack` sets only the frame height and a `scaleY` factor (from the last drawn height to the target). The SVG is not redrawn.
- The chart sits on its own layer (`will-change: transform`, `contain: layout paint`).
- Redraw at true size after about 120 ms with no scroll, and at the start (224) and max (cap) points, so axes and text are never left stretched.
- Tapping a point still hits the right point after a stretch (the chart redraws on pointer-down).

## Out of scope
- Reduce Motion behaviour (stays plain, normal-size scrolling), the cap, and the pin / hold / release track: all unchanged.
- Bigger steps or other stopgaps (idea approach 3), two-chart morph (approach 2).
- Easing the height behind the scroll, delaying the end-number layer.
- Any data, wording, product-rule or network change.

## Steps
1. `TrendChart.tsx` (one read): the chart body keeps a fixed drawn height from a new `--chart-drawn` variable instead of following `--chart-h` each frame; it sits inside a wrapper that gets `transform-origin: top`, `scaleY(var(--chart-scale))`, `will-change`, `contain`.
2. `GrowTrack.tsx`: on scroll, write `--chart-h` (frame height) and `--chart-scale` = target / drawn. No React state per frame.
3. `GrowTrack.tsx`: a 120 ms idle timer, and immediate action at 224 and at max, sets `--chart-drawn` = target and `--chart-scale` = 1, so the chart redraws once at true size.
4. Keep `still` (Reduce Motion), `growCap`, `trackHeight`, pin / hold / release code untouched.
5. Redraw at true size on pointer-down, so a tap mid-stretch hits the right point.
6. `npx tsc --noEmit -p . && npm test` once; add a small test in `src/lib/growProgress.test.ts` if a scale helper is added there.
7. Build once; one Playwright run on the production build with CPU throttling 4x: a fast scripted scroll through the grow zone, recording chart redraw count and frame times. Baseline: the current build, recorded once with the same script. The script stays in the scratchpad.
8. One diff-only code review (sonnet); fix what it finds, then rerun only the affected tests.

## Acceptance criteria
- During a fast scroll through the grow zone (4x CPU throttle), the chart redraws at most twice (once on pause or end), not once per step (about 28 now).
- Under the same run, frame times: at least 95% of frames under 20 ms, and no frame over 50 ms (compare with the current build's numbers, recorded first).
- About 120 ms after scrolling stops, the chart is drawn at true size: axes and text are sharp, scale is 1.
- At the start (224) and at max, the chart is drawn at true size.
- Reduce Motion: chart stays at normal size with plain scrolling, as today.
- The cap, the hold (about half a screen) and the release are unchanged.
- Tapping a point mid-grow, and after pausing, selects the tapped point.
- tsc and tests pass.

## Tests
- Automatic: step 6. Scripted: step 7.
- By hand on the owner's iPhone after deploy: a normal-speed scroll feels smooth; any stretch is brief and the chart looks sharp once you stop. A desktop browser will not show this stutter.

## Risks & open questions
- While scrolling, text and dots are briefly stretched (up to 2x vertically) until you pause (owner asked on the approval card).
- The page still reflows each frame (the frame height changes), though no longer redraws. Only if the iPhone check fails: reserve the full height up front, as a new change.
- `will-change` uses a little more memory on the phone; expected to be small for one chart.
- Judged by the numbers above, then by the owner's iPhone.

## Review checkpoints
- Token Steward: before start (trims applied)
- Code Reviewer: step 8
- Plain-Language Explainer: summary for owner

## In plain English
**What changes**
- The Body weight chart stutters when you scroll, because it redraws itself many times a second.
- The fix: while you scroll, the chart is stretched into place instead of redrawn. When you pause, it snaps back to sharp, normal size, about one-eighth of a second later.
- Tapping a point still selects the right one.

**What you will notice**
- Scrolling at normal speed should feel smooth.
- While you are moving, text and dots can look briefly stretched, up to twice as tall. They sharpen once you stop.
- Your data, the wording, and the reduced-motion setting do not change.

**What could go wrong**
- If it still feels rough on your iPhone after release, a further change would be needed.
- The chart uses a little more phone memory, expected to be small.

**You need to decide**
- Approve the plan. Nothing is built until you say yes.
- Is a brief stretch of the text and dots while scrolling OK? It sharpens as soon as you stop.

## Approval
- [x] Approved by owner — date: 13 Dec 2026 (brief stretch while scrolling OK)

## Build notes
- `TrendChart.tsx`: the chart is drawn at `--chart-drawn` inside a wrapper stretched with `scaleY(var(--chart-scale))` (origin top, `contain: paint`, on purpose: the tooltip stays inside). Measurements has no track, so the fallbacks give 224 px and scale 1, as before.
- `GrowTrack.tsx`: each scroll frame sets only the frame height and the stretch; the chart redraws at its true size 120 ms after scrolling stops and on a touch (pointer-down, capture phase). `GROW_STEP` is now 1 px (was 8), since steps no longer cost a redraw.
- Change from the plan: no immediate redraw at 224 and at full size. Measured, that redraw was the one slow frame mid-scroll; it now happens on the pause like the others.
- Smoothness (production build, 390×844, 4x CPU throttle, a fast scroll through the grow zone, 28 frames): before, 19 chart redraws, 32% of frames under 20 ms, worst 100–117 ms. After, 1 redraw (on the pause), 75–100% under 20 ms across runs, worst 17–33 ms.
- Change 60's scroll checks: 10/10 still pass. A tap mid-stretch redraws at true size and the details show.
- Code review (sonnet): no bugs. Applied: `contain: paint` only, with a comment; simpler `drawn`/`max`; capture-phase pointer-down.

## Follow-up fix — scroll-start glitch (13 Dec 2026)
Owner reported "a glitch when starting the scroll" after 62 went live, and chose "just fix it now" (no separate plan). A frame log of a touch scroll found:
- At each settle there was one frame with the box at full height but the chart still drawn short and no longer stretched: a flicker.
- The height trailed the scroll by a frame, because it waited for the next animation frame.
- Likely on iPhone too: the chart's layer was created at the first stretch, mid-scroll.

Fixes in `GrowTrack.tsx` and `TrendChart.tsx`:
- The stretch is always frame height ÷ the SVG's painted height. A mutation observer refits it the moment the redraw lands, and snaps it to exactly 1 at rest.
- The height updates in the scroll event itself.
- `will-change: transform` is set from page open, through `--chart-will`; Measurements is unaffected.

Checks (production build):
- No frame where the painted chart misses the box by more than 3 px across a touch scroll.
- Fast scroll at 4x throttle: 1 redraw, every frame under 20 ms.
- Change 60 checks: 10/10.
- A tap mid-stretch still picks the right point.
- 572 tests pass.

Code review (sonnet): no bugs. Applied: skip repeat work in the observer, snap to 1, simpler listener.
