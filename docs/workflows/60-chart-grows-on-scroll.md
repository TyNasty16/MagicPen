# Workflow 60 — Weight chart grows as you scroll
Status: Live 13 Dec 2026 (PR #67; approved by owner 13 Dec 2026)
Milestone: Post-plan feature (owner request, not in PLAN.md §5; related to milestone 3, weight charts)

## Ideas considered
[docs/ideas/60-chart-grows-on-scroll.md](../ideas/60-chart-grows-on-scroll.md); mockup `docs/ideas/mockups/60-frames.png` (approved). Chosen: idea approach 2 (scroll listener + requestAnimationFrame, works on every iPhone), as a spacer-based sticky "scroll track", growing the real chart height (not the scale trick) to keep taps simple. Existing code: `src/pages/Weight.tsx` (section `body-trend`) and `src/components/TrendChart.tsx` (`h-56` wrapper).

## Goal
On Body, the whole Trend block pins at the top; as you keep scrolling, the chart grows smoothly from 224 px to up to 448 px, holds for about half a screen, then releases so the Weigh-ins calendar scrolls up. Scrolling back up reverses it.

## In scope
- Pin the whole Trend block (Tape heading, range buttons, trend notes, legend/chart, footnote) at the top of the Body page.
- Chart height is a function of scroll position: 1x to 2x over about one chart height of scrolling, then a hold of about 0.5 screen, then release.
- Short phones: cap the growth so the pinned block fits above the bottom tab bar (anywhere from 1x up to 2x).
- Top offset and safe area under any sticky header; iOS address-bar resize handled.
- Reduced Motion behaviour, range switching, taps on the chart, BMI hint and "+ log weight" still reachable after the block.

## Out of scope
- Growing anything but the chart (range buttons and notes stay their size).
- The extra ideas (one-line "weight now" strip, more dose labels at 2x, "scroll to see calendar" cue).
- Other pages or charts; any change to chart data, wording or colours.
- Scale-trick rendering (idea approach 3) and the two-step snap (approach 4).

## Steps
1. Add `src/lib/growProgress.ts`: pure helper returning progress 0..1 and the chart height, rounded to 8 px steps (cuts chart redraws), clamped for rubber-band scrolling and the short-phone cap. Sticky CSS does the pinning. Tests in `src/lib/growProgress.test.ts`.
2. Add `src/components/GrowTrack.tsx`: a wrapper whose height = block height + grow distance + hold (about 0.5 viewport); inside, the block is `position: sticky` at the top offset. A passive scroll listener, throttled with `requestAnimationFrame`, sets the chart height through a CSS variable or a prop. Measures at load and on orientation change only, not on every scroll.
3. Change `src/pages/Weight.tsx`: wrap the `body-trend` section in `GrowTrack`; the Weigh-ins calendar follows the wrapper.
4. Change `src/components/TrendChart.tsx`: replace the fixed `h-56` with a height from the track (default 224 px elsewhere). No extra tap handling unless the check shows a real problem.
5. Short-phone cap: max height = viewport height − top offset − tab bar − the rest of the block, never below 1x and never above 2x.
6. Reduced Motion: no growth and no pinning. The block scrolls normally and the chart stays at normal size (1x). Confirmed at approval.
7. `npx tsc --noEmit -p . && npm test` once.
8. One production-build Playwright script covering both screen sizes, Reduced Motion and the frames screenshot (`docs/ideas/mockups/60-built-frames.png`); after a fix, rerun only what it touches.
9. One diff-only code review (sonnet); fix what it finds.

## Acceptance criteria
- At 390×844, with the block at the top, the chart is 224 px; about 1.5x (336 px) at the halfway scroll point; 448 px once grown.
- At 375×667 (SE) the chart stops growing at the cap, so the pinned block's bottom edge sits above the tab bar.
- The block's top stays at the same y position through growing and holding.
- After the hold the block scrolls away and the Weigh-ins calendar is visible, with the BMI hint and "+ log weight" reachable.
- Scrolling back up shrinks the chart to 224 px at the original position; the page never traps.
- Range buttons switch ranges while pinned; a tap on a chart point works when still.
- No sideways scroll at 375 and 390 px.
- With Reduced Motion on, the chart stays 224 px, nothing is pinned, and all content is reachable.
- tsc and tests pass.

## Tests
- Automatic: unit tests for `growProgress` (before start, mid-grow, at 2x, past the end, negative scroll, cap below 2x, 8 px steps).
- Playwright on the production build (run by hand, not committed) at 390×844 and 375×667: heights at several scroll points, pinned top fixed, calendar visible after, scroll back restores 1x, reduced-motion emulation, no sideways scroll, plus the frames screenshot.
- By hand on the owner's iPhone after deploy: smoothness while scrolling (chart redraw each frame) and the address-bar collapse.

## Risks & open questions
- Redrawing Recharts every frame may stutter on older iPhones. Heights move in 8 px steps from the start to keep redraws down.
- iOS address bar changes the viewport mid-scroll; thresholds use measured element positions, with `innerHeight` read at load.
- A 448 px pinned block takes most of a short screen; the cap makes "double" smaller on an SE.
- Reduced Motion: chart stays normal size with no pinning (asked at approval). Hold is about half a screen, as the owner chose.

## Review checkpoints
- Token Steward: before start
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English
- On the Body page, the weight trend block sticks to the top of the screen as you scroll.
- While it stays stuck, the chart grows smoothly to about twice its size, then holds for about half a screen.
- After that, it lets go and the weigh-in calendar scrolls up into view. Scrolling back up shrinks the chart again.
- Buttons, notes, taps on the chart, and the "+ log weight" button all still work. On small phones the chart stops growing early so it fits above the bottom menu.
- Could go wrong: older iPhones may look slightly jerky while the chart grows, and the chart does not change any of your data.

You need to decide:
- Approve this plan. It is still a draft, and nothing gets built until you do.
- Confirm what people with the iPhone "Reduced Motion" setting (a setting that cuts back on movement on screen) should see. The plan keeps the chart normal size and does not stick it to the top for them.

## Approval
- [x] Approved by owner — date: 13 Dec 2026 (Reduce Motion: normal size, no pin)

## Build notes
- New `src/lib/growProgress.ts` (cap, height and track arithmetic, 5 tests) and `src/components/GrowTrack.tsx` (the scroll track). The chart reads its height from the `--chart-h` CSS variable, so scrolling never re-renders the chart. `TrendChart` uses `h-[var(--chart-h,224px)]`; Measurements is unchanged.
- Code review fixes: the pin offset is read from the always-sticky block (it was read as 0 before sticky applied, which could push the chart under the tab bar on a home-screen iPhone); no track when there is no chart; no flash back to normal size on a range switch; the track is cleared when Reduce Motion is on; re-measure only on a width change (rotation), so the iOS address bar can't shift the track; track arithmetic now tested.
- Known item, not fixed: with a keyboard or switch control, a focused control below the chart could sit behind the pinned block while it holds. Noted as a follow-up.
- Checks (production build, Playwright): 390 wide grows 224 → 336 → 448 with the block's top steady at 8, stays above the tab bar, releases to the calendar, returns to 224 on scroll back, range switch works while pinned; 375×667 capped at 345 and fits above the tab bar; Reduce Motion: no growth, no pin; no sideways scroll. `npm test`: 568 passed. Frames: `docs/ideas/mockups/60-built-frames.png`.
