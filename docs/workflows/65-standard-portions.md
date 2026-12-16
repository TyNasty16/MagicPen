# Workflow 65 — Standard portions
Status: Built (16 Dec 2026, not yet online; approved by owner 16 Dec 2026; cap 5; tidy labels: yes; keep best oz-only measure: yes)
Milestone: Post-plan feature (owner request 14 Dec 2026, "the next step toward photo macros"; follows workflows 63 and 64; not in PLAN.md §5; related to the built-in food list)

## Ideas considered
[docs/ideas/65-standard-portions.md](../ideas/65-standard-portions.md). Chosen: approach 1 (better choice and wording of USDA portions, in the build script only). Measured on 14 Dec: coverage is fine (55 of 5,431 generic foods have none); choice and wording are the gap. Typical defaults (2), brand serving parsing (3) and "your usual portion" (4) are follow-ups. Existing code: `scripts/build-usda-foods.py`, `src/lib/foodSearch.ts` (`portionsOf`), `src/components/FoodSheet.tsx`.

## Goal
Each built-in generic food offers its most useful everyday portions ("1 medium", "1 slice", "1 cup") with clean labels, instead of the first four USDA happened to list.

## In scope
- `scripts/build-usda-foods.py`, generic (FNDDS) path: choose portions by usefulness, not `seq_num` order.
  - Prefer everyday units: medium, large, small, slice, piece, cup, tablespoon, teaspoon, each. Rank cubic inch, surface inch and "oz yields" last, and keep them only if nothing better exists.
  - Drop portions whose gram weight repeats one already kept.
  - Keep the cap of 4 (see open question 1).
- A small label rewrite table in the script: remove "(NFS)", "NFS" and "yields", tidy spacing, e.g. "1 cup, NFS" becomes "1 cup".
- Rebuild `public/data/usda-foods.json` with the same row format, same `ids` array, same row order.

## Out of scope
- Typical defaults for foods with no portion, brand serving parsing, "your usual portion", a "photo size" cue, showing grams on chips (all ideas-file follow-ups).
- Restaurant (SR Legacy) rows and brand rows: restaurant foods already carry one "1 serving"; brands are untouched.
- Any change to the app UI, row format, format number, database or backups.
- Any wording about how much to eat. Portions stay "typical size", never a recommendation.

## Steps
1. Measure first: in the scratchpad, run the current build and record the file size (raw and gzip, about 132.6 KB gzipped now) and the count of distinct labels. Use the CSVs already in the scratchpad (`usda/fndds`, `usda/sr`); read only the portion code in the build script and `portionsOf`.
2. `scripts/build-usda-foods.py`: collect all valid portions per food (keep the existing skips for zero weight, "not specified", "Guideline"), then score each by unit (everyday first, then other, then cubic/surface inch and "oz yields"), keep `seq_num` order as the tie-break, drop repeated weights, and keep the top 5 (owner chose 5).
3. Same file: add `LABEL_FIXES`, a short list of regex rewrites applied to each kept label. Assert no kept label still contains "NFS" or "yields".
4. Rebuild the generic list (`python3 -I scripts/build-usda-foods.py <FNDDS dir> <release>`), then re-run `--restaurants <SR Legacy dir>`, because the generic build rewrites the whole file and drops the `restaurant` lists otherwise.
5. Compare against the old file with a throwaway script: same food count, same names in the same order, same `ids`, same nutrient numbers; only portions differ. Report the new gzipped size and the before/after counts (foods with a cubic/surface-inch or "yields" portion, distinct labels).
6. While iterating, run `src/lib/steadyIds63.test.ts` alone; rebuild only after the scoring is written. Then `npx tsc --noEmit -p . && npm test` once before review. `src/lib/steadyIds63.test.ts` (search order) must pass unedited. Add one test (in an existing foods-data test file) that no portion label contains "NFS" or "yields" and no food repeats a gram weight.
7. One sonnet code review of the diff (script and test; the JSON is checked by step 5, not read). Fix what it finds.

## Acceptance criteria
- A food with "1 medium" or "1 slice" beyond USDA's fourth listing now shows it (spot-check banana, bread, apple, cheese).
- No portion label contains "NFS" or "yields"; no food has two portions with the same grams.
- A food that has any everyday portion shows no cubic-inch or surface-inch portion before it.
- Cheese and other foods that only had "cubic inch" or "oz" keep at least their best remaining portion; no food that had a portion ends with none.
- Row count, names, order, `ids`, `restaurant`, `restaurantIds` and nutrient values are identical to before.
- `usda-foods.json` grows by no more than 5 KB gzipped (before: about 132.6 KB).
- The 100 g chip is still added by `portionsOf`; the first chip (the default pick) is the food's best portion.
- tsc and tests pass, including `steadyIds63.test.ts` unedited.

## Tests
- Automatic: existing `steadyIds63.test.ts` (search order and IDs); the new label and duplicate-weight test (step 6).
- Automatic (build-time asserts): no "NFS" or "yields" label; every portion has a name and weight above 0.
- By the build script's comparison (step 5): rows identical except portions; size report.
- By hand on the iPhone after deploy: search banana, bread, cheddar and rice; chips read cleanly and wrap on one or two lines. No Playwright run, because the app UI is unchanged.

## Risks & open questions
- The chip row already wraps (`flex-wrap`), so 4 portions plus "100 g" is 5 chips, which is two lines on a phone at most. Raising the cap to 5 adds about 1,800 more chips on the longest lists for roughly 3 to 4 KB gzipped (estimate; step 1 and 5 will measure). Better choice should matter more than a higher cap.
- Rebuilding the generic list wipes the restaurant lists unless step 4's second command is run; step 5 checks it.
- Rewording a label changes what an old log entry's portion text matches? Logs store the amount in grams, so nothing breaks, but a saved food's remembered portion label may no longer match a chip and fall back to the first. Step 5's comparison script lists any label that changed, so the review stays on the diff.
- Questions for the owner:
  1. Portion cap: keep 4, or raise to 5? (4 / 5)
  2. May a label be reworded, e.g. "1 cup, NFS" shown as "1 cup"? (yes/no)
  3. When a food has only "oz" or "cubic inch" measures, keep the best one rather than show only 100 g? (yes/no)

## Review checkpoints
- Token Steward: before start
- Code Reviewer: before commit (one sonnet review)
- Plain-Language Explainer: summary for owner

## In plain English
- **What you will notice in Log food:** Each food will offer more useful portion choices, such as "1 medium" for a banana or "1 slice" for bread, instead of odd measures like "1 cubic inch". Labels will read more cleanly, without database leftovers like "NFS" or "yields".
- **Search results stay the same:** The foods you find, their names and their order do not change. Only the portion choices change.
- **Small cost:** The built-in food list file grows by at most about 5 KB, from about 133 KB now. You should not notice it.
- **Next step:** This is a step toward estimating nutrition from photos. It does not add the photo feature itself.

Open questions for you:
- Show 4 portions per food, or 5? (4 / 5)
- May labels be reworded, for example "1 cup, NFS" shown as "1 cup"? (yes / no)
- If a food only has "oz" or "cubic inch" measures, keep the best one rather than showing only 100 g? (yes / no)

## Approval
- [x] Approved by owner — date: 16 Dec 2026 (cap 5; tidy labels yes; oz-only keep best yes)

## Build notes
- `scripts/build-usda-foods.py` (generic list only; the restaurant path is unchanged): portions are ranked: things you count first ("1 banana", "1 medium", "1 slice"), then kitchen measures (cup, fl oz, tablespoon), then odd ones (cubic, surface or linear inch, "yields", pots). Ties keep USDA order. Up to 5 are kept (your choice). One kitchen measure is always kept, preferring a cup. Repeated labels are dropped, and so are repeated weights within the same group.
- Labels tidied by `LABEL_FIXES`: "NFS" removed; ", dry" becomes " dry". Deviation from the approval card: "1 oz yields" is the prepared weight from 1 oz (about 20 g for raw meat, more for dry rice), so it is shown as "as eaten, from 1 oz", not "1 oz", which would mean 28 g. "1 tablespoon dry yields 8 fl oz" becomes "8 fl oz (from 1 tablespoon dry)". Grams never change.
- Results (compared with the old file by script): same 5,431 foods, names, nutrients, IDs and restaurant list. Foods whose first portion is an odd measure: 262 → 7. Distinct labels: 1,046 → 979. Foods that lost every "1 cup": 0. Size: raw 744.8 → 766.9 KB; gzip (level 9) 148.0 → 139.5 KB, so it is smaller, within the +5 KB limit.
- Examples: Banana now offers "1 banana, 1 slice, 1 cup, 1 cup mashed, 1 linear inch" (it led with "1 linear inch"). Coffee: "1 small, 1 medium, 1 large, 1 fl oz, 1 cup (8 fl oz)". Cola: "1 can (12 fl oz)" first.
- No app code change: `portionsOf` reads any number of portions, and the chips wrap.
- Checks: tsc clean, 585 tests pass, including the new `src/lib/portions65.test.ts`. `steadyIds63.test.ts` passes unedited. Two milestone tests once timed out under machine load; they pass on rerun and in the full run.
- Code review (sonnet): no bugs. Applied: the kitchen-measure pattern now also catches plurals and fractions ("2 cups", "1 1/2 cup"), and the tests pin exact food names.
