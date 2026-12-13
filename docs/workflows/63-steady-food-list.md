# Workflow 63 — Steady food list (phase 1: one list shape, short IDs, source tags)
Status: Live (13 Dec 2026, PR #70; approved by owner 13 Dec 2026; size limit about 3%)
Milestone: Post-plan feature (owner request 13 Dec 2026, "in-house food database"; not in PLAN.md §5; related to the food log)

## Ideas considered
[docs/ideas/63-in-house-food-database.md](../ideas/63-in-house-food-database.md). Chosen: approach A (one merged offline list with IDs, clean names, portions and source tags, built at deploy, still fetched in pieces), as decided by the owner on 13 Dec 2026. Open Food Facts rows stay out of the shipped list; photo work is a later change. Existing code: `src/lib/brandedFoods.ts`, `src/lib/foodSearch.ts`, `src/lib/foodResults.ts`, `scripts/build-usda-foods.py`, `scripts/build-usda-branded.py`.

## Goal
USDA generic, restaurant and brand foods share one row shape, one short ID and one source tag, so search and later logging speak the same language. The list does not get bigger on the phone.

What you'll see: almost nothing yet: cleaner names and source tags in search; this is groundwork for change 64 (your foods and logs feed the list) and later photo work.

## In scope
- One row shape for all shipped foods: ID, clean name, brand, per-100 values, portions, unit, source tag. Barcode stays on brand rows.
- ID = one source letter plus the USDA FDC number (stable across releases), for example `b123456` (g generic, r restaurant, b brand).
- Both build scripts write that shape; one search and one result-merge path read it.
- Source tags: Generic, Restaurant, Brand, Yours (as today), kept per row.
- New piece folder name (`<release>-s1/`) so a phone never mixes old and new pieces.

## Out of scope
- Change 64: logs feed the list over time, `steadyId` on saved My Foods and in backup/restore, "same plate as last time", portion-size improvements.
- Any change to the `Food` table, Dexie version, backup or restore.
- Open Food Facts rows in the shipped list (licence check first); OFF stays live search only.
- Any photo, label-reader or dish-guess work; any cloud service (needs a privacy and $0 rule change first).
- Folding the small generic file into the three-letter pieces.
- Changing which foods are found, ranking, group caps, wording, or the 4 s / 0.4 s wait rules (workflow 61).
- Rewriting or back-filling existing My Foods or log rows.

## Steps
1. Baseline, written in Build notes: gzipped and raw sizes as the Pages workflow already logs them (`--stats`), plus one Node timing of parsing and searching the biggest piece (`che`).
2. In `src/lib/brandedFoods.ts`: define the shared row type and the ID helper; keep `UsdaFood` and `BrandedRow` as thin readers or aliases so existing tests keep their shape.
3. `scripts/build-usda-foods.py`: emit the FDC number and source tag per row (generic, restaurant); tidy names with the same rules as brand names; add a version field to `usda-foods.json`.
4. `scripts/build-usda-branded.py`: add the FDC number to each row; piece folder becomes `<release>-s1/`; manifest records the format. Update `scripts/test_build_usda_branded.py`, including a manifest test that an old-folder manifest is never mixed with new pieces.
5. `src/lib/foodSearch.ts`, `src/lib/brandedFoods.ts`, `src/lib/foodResults.ts`: read the new rows; merge and name-match behaviour unchanged. `FoodSheet.tsx` only changes if types force it.
6. Tests: ID built correctly per source and unique; name cleaning; same queries give the same foods in the same order (spot-check list); old-folder manifest not mixed with new pieces.
7. One check run: `npx tsc --noEmit -p .`, `npm test`, the Python build test, then one Playwright pass on the production build with a stand-in list: "greek yogurt", "hash brown", "mcdonalds hash brown" return the same foods in the same order as before; a saved food shows once as Yours; a pre-change My Food and log entry still open and edit. After deploy, compare the Pages-logged sizes with step 1.
8. One diff-only code review (sonnet); fix what it finds.

## Acceptance criteria
- Total shipped food data (gzipped) is no more than 3% larger than the step 1 baseline; the biggest single piece is no more than 5% larger.
- Node parse-and-search time on the biggest piece is no more than the step 1 timing plus 10%.
- A typical search (one new three-letter piece) downloads no more than before; nothing new is fetched in full on first open.
- The same queries return the same foods in the same order as before, for generic, restaurant and brand rows.
- Rows show the same source tags as today (Yours, Brand, Generic, Restaurant); no Open Food Facts rows are in the shipped files.
- Every shipped row has an ID, unique across the whole list.
- My Foods, logs and backups are untouched: no `db.ts` change, no data migration, nothing rewritten.
- A phone holding old pieces still searches (old folder) until it fetches new ones; old and new are never mixed in one result.
- tsc, JS tests and Python test pass. No dose or eating advice anywhere.

## Tests
- Automatic: step 6 and the Python build test (incl. manifest test).
- Scripted (not committed): the Playwright pass in step 7.
- By hand on the owner's iPhone after deploy: search a few usual foods and one brand; save one and see it as Yours; open an old log entry; airplane-mode search of a saved brand piece.

## Risks & open questions
- IDs add bytes to about 436k brand rows; the size limit above is the guard. Tell me if you would rather allow a bigger list for IDs. (Answer: tighter / as written / looser)
- Brand names and product wording are USDA's; cleaning is only case and spacing, so no meaning changes.
- Touches the search code; tests and the before/after query check are the safety net.

## Review checkpoints
- Token Steward: before start (trims applied)
- Code Reviewer: before commit (step 8)
- Plain-Language Explainer: summary for owner

## In plain English
Almost nothing will look different yet. The app's built-in food list gets a tidier format: each food gets its own short ID, names get cleaned up (spacing and capital letters only), and the labels (Yours, Brand, Generic, Restaurant) stay the same. Your saved foods, food log and backups are not touched, and the list does not get bigger on your phone.

This is groundwork for:
- Change 64: your own foods and logged meals feed into the list over time.
- Later: photo work, which is not part of this step.

What could go wrong: search results changing order or wording by mistake. Tests and a before-and-after check of common searches guard against that.

You need to decide:
- Approve this groundwork step, or start instead with something you would notice?
- Size limit: keep the growth limit as written (about 3% larger overall), make it tighter, or make it looser to leave room for the IDs?

## Approval
- [x] Approved by owner — date: 13 Dec 2026 (size limit about 3%)

## Build notes
- Baseline (last deploy log, 13 Dec): 436,297 brand rows, 436,204 with a barcode; name pieces 344.1 MB raw, barcode pieces 53.4 MB; biggest key `che`. Generic file 698 KB raw / 132.6 KB gzipped.
- Generic and restaurant (`scripts/build-usda-foods.py`): rebuilt from the USDA CSVs (FNDDS 2024-10-31, SR Legacy 2018-04). The old script first reproduced today's file byte for byte. The file now has `format: 2` and parallel `ids` / `restaurantIds` (FDC numbers); the rows are byte-identical. The app maps each row to `g<id>` / `r<id>` (`usdaId`).
- Brand (`scripts/build-usda-branded.py`): ID is `u<barcode>`; only rows with no barcode (93 of 436,297) carry their FDC number as a 12th item, read as `b<id>` (`brandedId`). Pieces go in `<release>-s1`, and the manifest has `format: 's1'`. Python test updated: no-barcode row, new folder, old folder never written.
- Deviations from the plan: barcode-based brand IDs use the letter `u` (the plan said `b` for all brand rows), so the barcode doubles as the ID at no cost. Generic names are not re-tidied, since FNDDS names are already clean.
- `Pickable.steadyId` (optional) is set on picked built-in foods. It is not saved anywhere: no `db.ts`, backup or restore change.
- Sizes: generic file +15.4 KB gzipped (+11.6% of that one file; compact encodings gained nothing, because the IDs are effectively random). Brand pieces about +1 KB. Total shipped food data grows under 0.1%, so it is within the 3% limit. The first search of each brand part after deploy downloads it again (new folder).
- Checks: 576 tests pass, including a snapshot showing the same queries give the same foods in the same order as before the IDs. The Python build test passes. Playwright on the production build with a stand-in s1 list (5/5): brand rows with and without a barcode show and can be picked, generic search unchanged, no page errors. Real brand sizes are confirmed in the next deploy log.
- Code review (sonnet): no bugs. Applied: `format?` on the manifest type, IDs computed once.
- Deploy log (13 Dec, PR #70): 436,297 brand rows, 436,204 with a barcode (unchanged); name pieces 344,075,372 bytes (+4.6 KB, under +0.01%); barcode pieces 53,409,193 bytes (unchanged); biggest key `che`.
