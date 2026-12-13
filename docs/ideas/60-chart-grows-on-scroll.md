# 60 — Weight chart grows as you scroll

## Opening ideas — 13 Dec 2026

**The request, restated:** On the Body tab, as you scroll down the weight chart gets taller, up to double its size, holds there, and then the weigh-in calendar scrolls up beneath it.

**Today:** the chart box is a fixed 224 px tall (`h-56` in `TrendChart.tsx`) inside a Recharts `ResponsiveContainer`. Double is about 448 px, which is most of an iPhone's visible height, so the stop point matters.

**What "double" could mean:** (a) chart height only, same width (taller, more room for the curve and dose labels); (b) the whole Trend section (range choice and notes grow too). Recommend (a): the other parts are text and would only look odd scaled.

### Approaches

1. **Pinned chart that grows, then releases (CSS scroll-driven).** The Trend section scrolls up until the chart reaches the top, then it sticks. Its height is tied to scroll progress by a CSS scroll-timeline animation, 1x to 2x. At full size it stays pinned for a short stretch, then the calendar slides over/under it. Owner sees: smooth, no stutter. Pros: runs off the main thread, no JavaScript per frame. Cons: scroll-driven animations only reached Safari in 26; older iPhones get nothing unless a fallback exists. Animating height forces Recharts to resize every frame (see risks). Effort M.
2. **Same, driven by a scroll listener + requestAnimationFrame.** Works on every iPhone. Pros: reliable everywhere, easy to respect reduced motion. Cons: more code; must be throttled; height changes still redraw the chart. Effort M.
3. **Grow with `transform: scale`, redraw only at the end.** The chart is drawn once at 2x size and shrunk visually to 1x at rest; scrolling just scales it up. Pros: very smooth, no Recharts redraw while moving. Cons: text and lines are slightly soft mid-scroll (settle sharp at the end), tap points need coordinate care, the layout space must be reserved separately. Effort M.
4. **Two steps, not a glide ("snap").** Past a scroll threshold the chart eases from 1x to 2x in about 250 ms and stays; scrolling back above the threshold eases it down. One redraw per step. Pros: simplest, least jank, easy to read on a small phone, reduced motion = instant switch. Cons: less "alive" than a glide; threshold can flicker at the boundary (needs a small dead zone). Effort S.

**Recommended: 2 as the base (works on all iPhones), with the grow done by scaling the chart (3) during the glide and a single real resize when it settles.** Reason: smooth on every phone and Recharts redraws once, not every frame. If the owner prefers simple over glide, take 4.

### Stopping point, scroll back up, taps
- **Stop:** the chart reaches 2x after about one chart-height of scrolling, then stays pinned for about half a screen, then releases so the calendar scrolls normally. Sticks below the page header, above the tab bar.
- **Scrolling back up:** reverse the same glide (the chart is a function of scroll position, not a one-way event). Never trap the page.
- **Tapping while it grows:** ignore taps on points while the size is changing; a tap is only read when the chart is still. Pinned details close if the chart resizes, to avoid a stale label.

### Ideas the owner may not have thought of (optional)
- Show a one-line "weight now / change" strip on top of the pinned chart so the numbers stay in view.
- While pinned at 2x, show the first/last numbers and dose labels with more room (they already crowd on 90 days, see I-192).
- A tiny "scroll to see calendar" cue at the end of the pinned stretch.

### Watch-outs and risks
- **Rules:** no medical wording involved; nothing leaves the phone; $0. Style: calm, so a gentle ease, no bounce.
- **Reduced motion:** with the setting on, skip the glide: either always 1x, or snap with no animation. Never lock content behind motion.
- **Jank:** animating real height makes Recharts re-layout every frame; avoid, or throttle and redraw once at the end.
- **iOS Safari:** the address bar collapsing changes the viewport during scroll and can shift the thresholds; use element positions, not viewport height. Rubber-band overscroll at the top can fire the scroll listener with negative values.
- **Sticky + tab bar:** a 448 px pinned chart on a small iPhone (SE) leaves little room; cap at the visible height minus header and tab bar, which may mean "double" is really 1.6x on short screens.
- **Accessibility:** the page must still scroll with VoiceOver; the pinned chart must not hide the range buttons or notes for keyboard users; the chart's text summary stays.
- **Layout:** the Trend notes and range choice sit above the chart; decide if they scroll away or pin with it.

### Open questions for the owner
1. Is "double" just the chart taller, or do you want the whole Trend block (range buttons, notes) to stay with it?
2. Smooth glide as you scroll, or a quick two-step (small, then big)?
3. How long should the big chart stay pinned before the calendar moves up: briefly, or about half a screen?
4. On a short phone, should it still go all the way to double if that covers most of the screen, or cap lower?

## After-build ideas — 13 Dec 2026

**What landed:** On Body, the whole Trend block pins and the chart grows from 224 to 448 px (capped on short phones), holds about half a screen, then releases; Reduce Motion keeps it normal size.

**Quick wins**
- Keyboard or switch control: a focused control below the chart can sit behind the pinned block while it holds. Add scroll padding equal to the pinned height (I-304).
- Keep the scripted check as a committed test so later Body changes cannot break it quietly (I-306).

**Follow-ups**
- On an SE the chart tops out near 1.5x (345 px). Tucking the footnote or notes away while pinned could let it grow closer to double (I-305).
- The earlier optional ideas (weight strip I-300, dose-label row I-301, calendar cue I-302) were left out of scope and stay open.

**Felt off / still unchecked:** Nobody has judged the glide by eye on a real iPhone. Smoothness while the chart redraws, and the address-bar collapse, are the two things to watch (I-303).
