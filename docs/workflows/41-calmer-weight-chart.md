# Workflow 41 — Calmer weight chart
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Approved (2026-12-05)
Milestone: Post-plan polish, weight chart only

## Ideas considered
[docs/ideas/41-calmer-weight-chart.md](../ideas/41-calmer-weight-chart.md). Chosen: approach 1 (quiet everything except the trend curve). Approach 3 (paper halo under the curve) only if the after-build screenshots still look busy. Approach 2 (drop the joining line) rejected: owner chose to keep it, thin and soft.

## Goal
Make the trend curve the one clear line on the weight chart by quieting the dots, joining line, lost patch and dose lines, and remove the "you" label.

## In scope
- File: `src/components/TrendChart.tsx` (style values only, plus removing the "you" end label and its now-unused code).
- Curve: a little thicker (about 1.8 to 2.5 px) and darker.
- Weigh-in dots: smaller and lighter, no paper ring. Photo badge and tap area unchanged in size.
- BMI-coloured joining line: kept, thin (about 1 px) and soft, clearly weaker than the curve. Colours unchanged.
- Hatched lost patch fainter. Dose lines thinner. Stems kept, may be lighter.
- "you" label removed.

## Out of scope
- Text above the chart, bottom dates, goal-date maths, new tap features, wording, data.
- Removing the joining line or moving BMI colour onto dots only.
- Optional extras from the ideas file (fading dots by range, larger pinned dot).

## Steps
1. In `src/components/TrendChart.tsx`: raise curve width and darken it; shrink and lighten dots (`ValueDot`), keeping the invisible tap area and photo badge as they are.
2. Same file: thin and soften the BMI joining line; lighten the patch hatch; thin dose lines; lighten stems.
3. Same file: remove the "you" `ReferenceDot` and `EndLabel` if nothing else uses it (check with one grep, not by reading whole files). Update any test that mentions the label (none found in current tests).
4. Run `npm test` and `tsc` once, after all edits.
5. Mocked iPhone screenshots on 30d and 90d: reuse the "before" shots already taken; shoot "after" once. The same pass checks dot and photo-badge taps and colour-blind readability. Send both to the owner.
6. Only if that one after pass still looks busy: add a paper-coloured halo under the curve (approach 3). Re-shoot only if the owner asks.
7. Code-reviewer (sonnet) on the `TrendChart.tsx` diff only, before commit.

## Acceptance criteria
- On 30d and 90d the curve is the most prominent line; the joining line is visibly thinner and softer than the curve.
- Dots are smaller and lighter; the hatched patch and dose lines are visibly quieter.
- No "you" text appears on the chart.
- BMI categories are still tellable apart, including without colour (I-86).
- Photo badges still show and can be tapped; tap-to-pin and sliding still work on dots.
- No change to text above the chart, dates, goal date, wording or data.

## Tests
- Automatic: existing suite and typecheck pass (`npm test`, `tsc`). No chart-drawing tests are planned, as the change is style only.
- By hand (screenshots): 30d and 90d before and after; tap a dot and a photo badge in the mocked run; check the colour-blind readability.

## Risks & open questions
- A thin joining line makes BMI colour harder to see. Is the owner happy to judge this from the screenshots? (yes/no)
- Halo (step 6) is only added if needed. Fine to decide after the screenshots? (yes/no)
- The tap area may need to stay larger than the smaller dots; kept as is.

## Review checkpoints
- Token Steward: before start — done 2026-12-05, go with trims (applied to steps 3–7)
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English
**What changes on the weight graph**
- The main trend line gets a little thicker and darker, so it is the one clear line.
- The weigh-in dots get smaller and paler, with no outline ring.
- The coloured line joining the dots gets thinner and softer, but keeps its colours.
- The shaded "lost" area, the dose lines and the short lines from each dot to the curve become fainter.
- The "you" label is removed.

**What stays the same**
- The text above the chart, the dates along the bottom, the goal date, all wording, and all your data.
- The size of the photo badges and tap areas. Tapping dots and photos, and sliding along the chart, still work.

**What you'll see after it's built**
- Before-and-after pictures of the 30-day and 90-day views on a simulated iPhone, so you can compare them before anything goes online.

**You need to decide**
- Are you happy to judge from those pictures whether the weight-category colours are still easy to tell apart? (yes/no)
- Can we decide after seeing the pictures whether to add a soft backing behind the trend line, only if the chart still looks busy? (yes/no)

## Approval
- [x] Approved by owner — date: 2026-12-05 (after the before/after mockup; no halo needed)

## Build notes (2026-12-05)
- Built as in the approved mockup, all in `src/components/TrendChart.tsx`: curve 2.8 px in a darker ink blue (`TREND_STRONG`); dots r 2.6 at 60% with no paper ring; joining lines 1 px at 45%; lost-patch hatch and edge about half as strong; stems 30%; dose lines 1 px at 55%. The "you" label, `EndLabel` and the `ReferenceDot` import are removed. No halo (step 6 not needed).
- `npm test` (495) and `tsc` pass. After shots on 30d and 90d match the mockup.
- Code review: no bugs. Suggestions left for the owner: if BMI colours are too faint on the phone, raise the joining line to about 60% and dots to r 3; the latest weigh-in could get a slightly stronger dot now that "you" is gone.
