# Workflow 48 — 7-day graph: label only the first and last weigh-in
Status: Draft
Milestone: Post-plan polish (owner request, not in PLAN.md §5), Weight page (small UI change)

## Ideas considered
[docs/ideas/48-week-chart-labels.md](../ideas/48-week-chart-labels.md). Chosen: approach 1, label the first and last weigh-in only (recommended), with the placement rules from that file. Rejected: adding high and low labels (brings overlap back), moving the numbers into the header line. Owner request (6 Dec 2026): "only show the first weigh-in number and the last weigh-in number on the 7-day graph".

## Goal
Make the 7-day weight graph easy to read by writing a number beside only the first and the last weigh-in, instead of every dot.

## In scope
- In `ValueDot` (`src/components/TrendChart.tsx`), the weight text shows only on the first and last weigh-in of the shown week. Same size and colour as now.
- First label: above and to the right of its dot (as now). Last label: above and to the left, right-aligned, so it does not clip at the right margin or sit on the dotted guess.
- Both places that draw `ValueDot` with `weight` (the plain value line and the BMI-colour lines) use the same rule. "First" and "last" are decided by the weigh-in date, not by which line draws the dot.
- One weigh-in only: one label. Two weigh-ins fewer than 3 day columns apart: keep the last label only.
- Tapping a dot still shows every day's value in the details, unchanged.

## Out of scope
- High and low labels, bolder end labels, weekday in the labels, header-line numbers (ideas file, left as suggestions).
- The 30-day and longer views (they show no numbers) and the Measurements page (no trend, no labels).
- Changing the curve, patch, guess, photo badge, or the screen-reader summary.

## Steps
1. `src/components/TrendChart.tsx`, in one pass: work out the first and last weigh-in dates from `rows`; pass `weight` (and an `end` side flag) to `ValueDot` only for those, from both call sites (lines 252 and 262). In `ValueDot`, anchor the last label with `textAnchor="end"` at `cx - 7`. Apply the close-together rule (under 3 day columns apart: drop the first label). If the rule is a small pure helper, add a test for it (one weigh-in, two close, many); if it is inline, no test.
2. Run `tsc` and `npm test` once, after the last edit.
3. One screenshot of the 7-day graph with several weigh-ins, for the owner.
4. Code-reviewer on the diff only (no test re-run); fix what it finds.

## Acceptance criteria
- With 5 weigh-ins in the 7 days, only the first and last show a number; the other dots are bare.
- The last number sits left of and above its dot, fully visible, not on the dotted guess.
- One weigh-in shows one number; two weigh-ins a day apart show only the last.
- With BMI colours on, the same two numbers show, once each, even where the dot colour changes.
- The camera badge on a photo day is not covered by a label.
- Tapping any dot still shows that day's value in the details.
- The 30-day view and Measurements are unchanged.

## Tests
- `tsc` + `npm test` once; screenshot; tap a bare dot and see its value.

## Risks & open questions
- The label can differ from the "−1.3 this week" patch text by a tenth, because the patch uses the curve. This is normal.
- A photo badge on the first or last day sits above the dot at cy−20; checked by screenshot.
- Weekday in the end labels (for example "Mon 82.4"): not included (default no); the date row already sits above each column.

## Review checkpoints
- Token Steward: done 2026-12-06, go with trims (one edit pass, test only if a helper, one screenshot, reviewer on the diff only, Tests cut to one line, weekday settled as no)
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English

- **What changes on screen:** On the 7-day weight graph, only the first and last weigh-ins of the week get a number. The other dots are plain.
- **The last number** sits above and to the left of its dot, so it stays fully on screen.
- **One weigh-in in the week:** it gets one number.
- **Two weigh-ins within 2 days of each other:** only the latest number shows, so the two numbers don't overlap.
- **What stays the same:** the dots stay. Tapping any dot still shows that day's value. The 30-day view and other ranges are unchanged. Nothing about cost or privacy changes: it stays free ($0 a month), and nothing leaves the phone.
- **You need to decide:** approve this plan, or ask for changes (see "Approval" at the bottom).

## Approval
- [ ] Approved by owner — date:
