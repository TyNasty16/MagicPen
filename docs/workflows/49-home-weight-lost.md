# Workflow 49 — Home: weight lost beside the weight
Status: Live (2026-12-06, PR #59)
Milestone: Post-plan polish (owner request, not in PLAN.md §5), Home screen (small UI change)

## Ideas considered
[docs/ideas/49-home-weight-lost.md](../ideas/49-home-weight-lost.md). Mockups: `docs/ideas/mockups/49-*.png`. Chosen by the owner: option D (pen circle). Rejected: A and B (plain block beside the weight), C (fallback only, kept as the narrow-phone behaviour). Owner request (6 Dec 2026): "There is empty space next to the weight. Can you move the weight lost over there?"

## Goal
Fill the empty space right of the big weight on Home by showing the "since start" change there, circled in a hand-drawn pen ring.

## In scope
- `WeightTile` and `ChangeLine` (big variant) in `src/pages/Home.tsx`.
- The weight shrinks from 72 px to about 60 px. The since-start amount (e.g. "−24.9 lb ↓", 36 px) over "since start" (22 px) sits to its right, inside an irregular ellipse border (2 px, current colour, `border-radius: 46% 54% 50% 48%`, padding 10px 16px, tilted −4°).
- "this week" stays on its own line below.
- If it does not fit beside the weight, the circle wraps below it (flex-wrap), as today.
- Kept as is: colours (green loss, red gain, pen for no change, including "same as start"), no start weight means no circle, the whole block is one link, screen-reader text unchanged.

## Out of scope
- Start date or "from 216 lb" under the amount, baseline alignment tweaks (ideas file, suggestions only).
- Any other Home tile, the Weight page, wording changes.

## Steps
1. `src/pages/Home.tsx`: make the weight row a wrapping flex row (weight 60 px, then the circled since-start block); give `ChangeLine` a circled variant for the since-start line (all three states: loss, gain, no change); leave the "this week" line below.
2. Run `tsc` and `npm test` once, after the last edit.
3. Screenshots for the owner: 390 px with a loss, and 320 px with a 3-digit weight.
4. Code-reviewer on the diff only (one pass); fix what it finds.

## Acceptance criteria
- At 390 px with a loss, "−24.9 lb ↓ / since start" sits in a tilted pen circle to the right of the weight, in green.
- A gain shows "+" and an up arrow in red; no change shows "same as start" in pen colour, circled.
- At 320 px or with a 3-digit weight, nothing is clipped: the circle drops below the weight if needed.
- No start weight: no circle, and "Add your start weight" still shows.
- "this week" is unchanged and below.
- Tapping anywhere in the block opens the chart; screen-reader text is the same as before.

## Tests
- `tsc` + `npm test` once (no new test unless cheap); screenshots checked by eye.

## Risks & open questions
- Phones near the fit limit may flip between beside and below; checked at 320 and 390 px.
- Kg and 3-digit weights are the widest cases; covered by the screenshots.

## Review checkpoints
- Token Steward: done 2026-12-06, go with trims (2 screenshots, no repeated risk, diff-only review, no re-reading ideas or mockups)
- Code Reviewer: done 2026-12-06, no bugs; small fixes applied
- Plain-Language Explainer: summary for owner

## In plain English

What changes on the Home screen:
- The "weight lost" number moves to the right of your current weight, inside a hand-drawn ring.
- Your current weight is shown a little smaller to make room.
- "this week" stays on its own line underneath.
- On small phones, the ring drops below the weight so nothing is cut off.

What stays the same:
- The colours: green for loss, red for gain, and the ink colour for no change.
- Tapping the block still opens your chart.
- Screen readers say the same things as before.
- The app still costs $0, and nothing leaves your phone.

## Approval
- [x] Approved by owner — date: 2026-12-06. Option D (pen circle beside the weight), drops below on small phones.

## Build notes
- `src/pages/Home.tsx`: the weight (now 60 px) and a new `SinceStartCircle` sit in one wrapping row; the ring is a 2 px border in the change's colour (green loss, red gain, pen for "same as start"), slightly lopsided and tilted −4°. `ChangeLine` keeps only the small "this week" form.
- Code review: no bugs. Applied: a little side margin so the tilted ring's corners never clip; no ring for a start weight of 0. Not done: a hand-drawn SVG ring instead of the CSS oval (owner chose this look from the mockup); a component test (the numbers come from `change()`, already tested).
- Checks: `tsc` clean, 541 tests pass. Screenshots: `docs/ideas/mockups/49-built-390.png`, `49-built-320-heavy.png`.
