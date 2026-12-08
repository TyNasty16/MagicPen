# Workflow 42 — Restaurant foods
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Approved (2026-12-05)
Milestone: Post-plan polish, built-in food search

## Ideas considered
[docs/ideas/42-restaurant-foods.md](../ideas/42-restaurant-foods.md). Chosen: approach 1 (merge into the existing list, with a source tag per row). Rejected: a second file (extra fetch and join), a "Restaurants" chip (extra tap, would not have found the hash brown by typing), a hand-picked top 30 (upkeep, misses items).

## Goal
Let the built-in food search find fast-food and restaurant items, such as the McDonald's hash brown that could not be logged this morning, with no new outside calls.

## In scope
- Merge USDA SR Legacy 2018 "Fast Foods" (category 21) and "Restaurant Foods" (25): 421 foods, public domain (CC0), into `public/data/usda-foods.json`.
- `scripts/build-usda-foods.py`: optional SR Legacy folder argument. Nutrient ids 1008 / 1003 / 1005 / 1004 / 1079 (kcal, protein, carbs, fat, fibre; missing fibre = 0). Portions from `food_portion.csv`, always ending with "100 g". The script header documents the download URL: https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip (CSVs are not committed).
- Per-row source tag. Restaurant picks show a short note, proposed wording: "USDA 2018 — menus change". Credit line and file header also credit USDA FoodData Central SR Legacy (2018-04).
- Tidy brand names: "McDONALD'S, Hash Brown" becomes "McDonald's, hash brown" (a fixed mixed-case map for the brands in the data, e.g. McDonald's, KFC, Burger King, Wendy's; sentence case for the rest).
- Search check in `src/lib/foodSearch.ts` (`words`, `matches`, `searchFoods`). By reading, "mcdonald hash brown", "mcdonalds hash brown" and "McDonald's hash brown" should all match, since names split at the apostrophe and a typed plural matches the singular. A tests-first check confirms it; only if one fails, a small alias/apostrophe fix.

## Out of scope
- New outside services or calls. Starbucks, Dunkin or other data not in SR Legacy.
- Ideas I-201 to I-203.
- A "Restaurants" chip, a second data file, extra aliases ("mcds", "bk"), "add to My Foods" link.

## Steps
1. `scripts/build-usda-foods.py`: add the optional SR Legacy folder argument; read categories 21 and 25, the five nutrient ids and `food_portion.csv`; tidy names with a fixed brand map; add the source tag; update header and credit text. Run it once on the already-downloaded CSVs at `/tmp/claude-0/s/229681673314/scratchpad/sr/` (no re-download) and record the new file size (raw and gzipped).
2. Data checks in one test file run by `npm test`: 421 added rows, no duplicates, every row has all five numbers and a "100 g" portion, no raw upper-case brand names left, kcal roughly matches macros (4/4/9, loose tolerance).
3. `src/lib/foodSearch.ts` tests: the three hash-brown spellings each find the McDonald's hash brown, plus one generic search that still ranks as before. Run only this test file while iterating; fix only if a test fails.
4. Show the source note under restaurant picks and in the credit line (food picker component and the USDA file type, found with one grep). Wording as approved by the owner (one yes/no at approval).
5. Run `npm test` and `tsc` once, after all edits.
6. Code-reviewer (sonnet) on the diff, before commit.
7. One mocked iPhone screenshot of a search for "mcdonald hash brown", showing the note, after code review. Send to the owner.

## Acceptance criteria
- Typing "mcdonald hash brown", "mcdonalds hash brown" or "McDonald's hash brown" lists the McDonald's hash brown.
- Picking it shows kcal, protein, carbs, fat and fibre and a sensible portion (for example 1 item), and it can be logged.
- Restaurant items show "USDA 2018 — menus change" (final wording as approved); ordinary foods look unchanged.
- Existing food searches return the same top results as before.
- Works offline; no new network request; no change to app size beyond the new rows (about 10 KB gzipped, to confirm).

## Tests
- Automatic: search tests for the three spellings; data checks on the built file; existing suite and typecheck (`npm test`, `tsc`).
- By hand (screenshot): the "mcdonald hash brown" search on a mocked iPhone, including the source note.

## Risks & open questions
- Values come from 2018 recipes and may differ from today's menus; the note says so. Is the wording "USDA 2018 — menus change" fine? (yes/no, or give your own)
- Brand name style: "McDonald's, hash brown". OK? (yes/no)
- No Starbucks or Dunkin items; I-27 stays partly open. Accept? (yes/no)
- If the file size is much larger than expected (over about 30 KB gzipped extra), stop and ask.

## Review checkpoints
- Token Steward: before start — done 2026-12-05, go with trims (applied: steps merged, fixed brand map, one test file, screenshot once after review, no re-download)
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English
- **What you'll be able to do:** search for fast-food and restaurant items and log them. For example, typing "mcdonald hash brown" should find the hash brown you couldn't log this morning.
- **Where the numbers come from:** the USDA (the US government's food database) 2018 records. Each restaurant item shows a short note, "USDA 2018 — menus change," because today's menus may differ.
- **Chains covered:** McDonald's (45 items), KFC (22), Burger King (18), Pizza Hut (18), Popeyes (13), Denny's (12), Wendy's (12), Applebee's (11), Subway (11), Taco Bell (11), Domino's (10), and a few others. No Starbucks or Dunkin.
- **Cost and privacy:** it works without internet, costs nothing, and sends nothing new off your phone.
- **The screenshot** of the search comes after it's built.

**You need to decide**
- Is the note "USDA 2018 — menus change" fine? (yes/no, or give your own wording)
- Is the spelling "McDonald's, hash brown" OK? (yes/no)
- Are you OK with no Starbucks or Dunkin items for now? (yes/no)

## Approval
- [x] Approved by owner — date: 2026-12-05 (note wording, name style and no Starbucks/Dunkin as written)

## Build notes (2026-12-05)
- `scripts/build-usda-foods.py --restaurants <SR Legacy dir>` adds a separate `restaurant` list (421 rows, same row format) to `public/data/usda-foods.json`; the FNDDS list is untouched. Brand names tidied with a fixed map ("McDONALD'S, Hash Brown" → "McDonald's, hash brown"); portions like "1 item (4.9 oz)" and "1 serving (1 patty)". File: 650 → 698 KB raw, 123 → 134 KB gzipped.
- `foodSearch.ts`: `combineFoods` tags restaurant rows; `fromUsda` adds the note "USDA 2018 — menus change"; ranking puts generic foods before restaurant items on ties, so "hash brown" still lists generic foods first, while "mcdonald hash brown" puts the McDonald's item first. `FoodSheet.tsx` shows the note in results and above the portion chips; credit line says "restaurant items from 2018".
- Tests: new `src/lib/restaurant42.test.ts` (data checks and the three spellings). `npm test` 504 passed; `tsc` clean.
- Code review: no bugs. Applied: generic "Fast Foods, Fried Chicken, …" rows lower-cased, comment on the row tags, row count asserted as > 400, safe argument check in the script.
- Screenshot: "mcdonald hash brown" → McDonald's, hash brown, 1 patty (53 g) = 144 kcal.
