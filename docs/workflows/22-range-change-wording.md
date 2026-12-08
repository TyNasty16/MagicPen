# Workflow 22 — Range change wording and press-only chart details
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Built
Milestone: Follow-up to milestone 3 (Weight & measurements + charts), after workflow 21

## Ideas considered
See [docs/ideas/22-range-change-wording.md](../ideas/22-range-change-wording.md). Chosen: wording approach 3 (option name only, owner decision 2026-11-29) and I-114 approach 1 (pointer tracking plus forced-off Tooltip).

## Goal
The weight change line names the range option being viewed instead of the real span between weigh-ins. The weigh-in details box on the charts shows only while a finger or mouse button is pressed, so it no longer covers the graph.

## In scope
- `src/lib/weightChange.ts`: wording only, using the option's day count.
  - "−2.2 lb in the last 30 days"
  - "+0.6 kg in the last 7 days"
  - "No change in the last 90 days"
  - The number is still the change from the first to the last weigh-in in that period.
- `src/components/TrendChart.tsx` (used by Home, Weight and Body):
  - The details box (Tooltip) shows only while a pointer is pressed on the chart (tap, or press and slide). It hides on release or cancel.
  - A mouse hover may still show it.
  - Wrapper gets `touch-action: pan-y`, `user-select: none` and `-webkit-touch-callout: none`.
- Update the cases in `src/lib/notepad21.test.ts`.

## Out of scope
- Any other text change; the "only N days of weigh-ins" hint; showing the real span.
- Changing the maths, or when the line shows (still hidden on All and with fewer than 2 weigh-ins).
- Keeping the box for a moment after release; moving it to a fixed strip.
- Adding a per-weigh-in text table to the charts.

## Steps
1. In `weightChange.ts`, replace the `over N days` span with `in the last N days` from the range (7, 30, 90), with no suffix. Drop the now-unused `daysBetween` and update the comment.
2. Update `notepad21.test.ts` expectations (drop the "real span is named" case or recast it as "option is named"; no "(first to last weigh-in)").
3. In `TrendChart.tsx`, track pointer down, up, cancel and leave on the chart wrapper. Pass `active={false}` to Tooltip unless pressed (or hovered by mouse). Add the touch-action and selection styles to the wrapper.
4. Run the tests and typecheck.
5. Mocked iPhone check on Home and Body (see Tests).
6. Code review.

## Acceptance criteria
- 30d, 90 kg to 89 kg, imperial shows "−2.2 lb in the last 30 days".
- 7d gain shows "+0.6 kg in the last 7 days"; no change shows "No change in the last 90 days" on 90d.
- The line stays hidden on All and with fewer than 2 weigh-ins in the range.
- The days named never depend on the dates of the weigh-ins.
- On Home and Body charts, no details box is visible at rest.
- Touching the chart shows the box for the touched weigh-in; releasing, or Safari taking over a vertical scroll, hides it at once.
- A quick tap does not leave the box showing afterwards.
- Dragging up or down on the chart still scrolls the page. Long-press does not select text or open the iOS callout.

## Tests
- Automatic: updated `notepad21.test.ts` cases, including hidden cases.
- By hand: one mocked iPhone check: touch-tap shows the box, release hides it, and the line text is right.

## Risks & open questions
- Accessibility: the chart wrapper is `role="img"` with an `aria-label` summary (latest value, 7-day average, dose changes, BMI). There is no table of individual weigh-ins, so keyboard and screen-reader users never had per-point details, and this change does not add or remove any. Unchanged, but worth knowing.
- Recharts 2.15 drives Tooltip from mouse and touch events, so pointer events only gate visibility. Check that a touch slide still updates the box.
- Safari can fire a late synthetic mouse event after touch end, which could re-show the box; the quick-tap check covers this.
- Low risk otherwise: no data, privacy or cost impact. The screen-reader label for the change line uses the same string.
- Questions for the owner: none.

## Review checkpoints
- Token Steward: done — trims applied (one mocked check on Body only, since both charts share TrendChart; full test run once)
- Code Reviewer: done — 2 fixes applied
- Plain-Language Explainer: summary for owner

## In plain English

The weight-change line will name the time period you are viewing, such as "in the last 30 days", instead of the exact gap between your first and last weigh-in in that period. The numbers themselves do not change, only the wording. On the Home, Weight and Body charts, the small details box about a weigh-in will show only while your finger or mouse button is held on the chart, and it disappears as soon as you let go. That means the box no longer sits over the graph when you are just looking at it, and dragging up or down on the chart still scrolls the page. The weight-change line stays hidden on the "All" view and when there are fewer than two weigh-ins.

## Approval
- [x] Approved by owner — date: 2026-11-29 (drop "(first to last weigh-in)"; add I-114)

## Build notes
- Line: "−1.4 lb in the last 7 / 30 / 90 days"; none on All or with fewer than 2 weigh-ins (mocked check).
- Chart details: Tooltip, its cursor line and the highlighted dot show only while pressed or (mouse) hovered. Recharts only follows a finger once it moves, so touchstart sends one mousemove so the weigh-in under the finger shows at once; touchend sends a mouseout so the dot clears. `touch-pan-y` keeps up-down page scrolling.
- Mocked iPhone (Body): hidden at rest, shown on finger down and while sliding, hidden on release and after a quick tap; no errors.
- Code review fixes: the dot and line are gated on the same flag (a phone's late mouse events after a tap can't bring them back); the release event goes to a stable element. To check on the real iPhone: photo-dot taps still open the photo.
- Tests: 424 pass; build passes.
