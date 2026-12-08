# Workflow 24 — Weight chart: tap to pin the details
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Built
Milestone: Follow-up to milestone 3 (Weight & measurements + charts), after workflow 22

## Ideas considered
See [docs/ideas/24-chart-tap-to-pin.md](../ideas/24-chart-tap-to-pin.md). Chosen: approach 1 (a pinned state in `TrendChart.tsx`). Builds on workflow 22's `pressed` and `hover` state.

## Goal
A tap on a chart opens the weigh-in details and keeps them open until you tap away, instead of hiding on release.

## In scope
- `src/components/TrendChart.tsx` only (Home, Weight and Body share it):
  - New `pinned` state; `details = pressed || hover || pinned` (the existing flag that gates Tooltip, its cursor, and both `activeDot`s).
  - Touch pointer-up pins and no longer sends the fake `mouseout` in `onTouchEnd`, so Recharts keeps the last point. Hold-and-slide follows the finger and stays on the last point at release; a tap elsewhere on the chart moves it.
  - A `document` pointerdown listener, active only while pinned, clears the pin when the tap is outside the chart wrapper (ref). Range buttons sit outside it, so they clear it too; a changed range prop also clears it.
  - Scrolling keeps the pin: `pointercancel` and touch `pointerleave` only clear `pressed`, never `pinned`.
  - A `keydown` Escape listener while pinned clears it.
  - One pin at a time: pinning dispatches a `window` event carrying a per-chart id; other charts clear on it.
  - A photo-dot pointerdown does not pin; its `onClick` (line 211) still opens the photo.
  - Mouse: hover still shows details; a mouse click pins. Mouse events within about 600 ms of a touch are ignored (iPhone's pretend click).

## Out of scope
- Details panel under the chart, close button, bigger pinned dot, arrow keys, live region (all in the ideas file).
- Unpin on rotate or tab switch; any text, maths, data or other-file change.

## Steps
1. Add `pinned`, a wrapper ref, a chart id and a last-touch time ref; extend `details`.
2. Pin on touch pointer-up (not on a photo dot); drop the `mouseout` dispatch in `onTouchEnd` while pinned; keep `touchstart` mousemove so slide and re-tap move the point.
3. Add the effect: outside pointerdown, Escape and the cross-chart event (listeners only while pinned); clear on range change.
4. Ignore mouse pointer events within 600 ms of a touch; mouse click pins.
5. Run tests and typecheck; mocked iPhone check; code review.

## Acceptance criteria
- A tap shows the details and they are still shown 2 s later.
- Hold and slide moves them with the finger; on release they stay on the last point.
- A tap on another spot of the chart moves them; a tap outside the chart hides them.
- Scrolling the page keeps them; a range button, or Escape, hides them.
- Pinning one chart hides the other's details.
- A photo-dot tap opens the photo.
- Desktop: hover shows details, a click pins, and moving away after a click keeps them.
- Page scroll by dragging on the chart still works.

## Tests
- Automatic: none new (browser-event behaviour; no pure logic added). Existing tests and build must pass.
- By hand: one mocked iPhone check: tap, wait 2 s, still shown; tap outside, hidden; slide, details follow.

## Risks & open questions
- Safari's late fake mouse events could unpin or re-show; the 600 ms guard and the wait-2-s check cover this.
- Recharts must keep its last active point without the `mouseout`; verify on the slide check.
- No data, privacy, cost or dose impact. Screen-reader access is unchanged from workflow 22.
- Q1: Does scrolling the page keep the details? Default: yes.
- Q2: Do range buttons clear the details? Default: yes, they clear.

## Review checkpoints
- Token Steward: done — one mocked pass after review; the two questions kept for the owner (their defaults are in scope)
- Code Reviewer: done — 3 fixes applied
- Plain-Language Explainer: summary for owner

## In plain English

On a chart, a tap now opens a day's weigh-in details and keeps them showing until you tap away, instead of hiding as soon as you lift your finger. Tapping another spot on the chart moves them to that day, and tapping outside the chart closes them. Scrolling the page keeps them open, while changing the time-range buttons or pressing Escape on a computer closes them. Only one chart shows details at a time, and tapping a photo marker still opens the photo as before. Your data, the numbers, and what is stored or shared stay exactly the same.

## Approval
- [x] Approved by owner — date: 2026-11-30 (scrolling keeps the details; range buttons clear them)

## Build notes
- `pinned` state in TrendChart: a tap (touchend) pins; a slide moves the point and it stays on release; a document pointerdown outside the chart or Escape clears it; a change of days (any range change, also by keyboard) clears it. Two charts: tapping one clears the other.
- Phones send "mouse left" events after a finger lifts, which made the chart drop the chosen point; these are ignored for 1 s after a touch.
- Mocked iPhone: shown 2 s after a tap; slide moves it and it stays; scroll keeps it; tap outside and range button clear it; a scroll swipe that starts on the chart does not pin. No errors.
- Code review fixes: a scroll that starts on the chart no longer pins; range changes by keyboard clear the pin. Change from plan: on a computer, hover shows the details but a click no longer pins (the chart drops its point when the mouse leaves, so a pin would be empty).
- Tests: 436 pass; build passes.
