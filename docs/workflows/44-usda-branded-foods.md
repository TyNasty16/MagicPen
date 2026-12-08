# Workflow 44 — USDA Branded Foods
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Approved (2026-12-06)
Milestone: Post-plan polish, Food search (follows workflow 42, restaurant foods)

## Ideas considered
[docs/ideas/44-usda-branded-foods.md](../ideas/44-usda-branded-foods.md). Chosen: approach 1 (pieces named by the first 2 letters of each word, built by the deploy workflow, split when large; barcode pieces by the first 4 digits). Rejected: a word index plus detail files (two-step fetch, more code), hashed buckets (typing a prefix cannot find the piece) and committing pieces to git (hundreds of MB of repo bloat).

## Goal
Add the USDA Branded Foods list (packaged US products with barcodes) to food search and barcode scan, fetched in small pieces as the owner searches and kept on the phone for offline use.

## In scope
- Owner decisions (2026-12-06): start it; pieces fetched as you search and kept for offline; no download-all button now; barcode scans check the USDA list on our own site first, then Open Food Facts.
- Build: `scripts/build-usda-branded.py` (stdlib Python, `python3 -I`) trims the USDA branded CSVs into name pieces `branded/<2 letters>.json` (split `-1`, `-2` over a size cap), barcode pieces `branded/upc/<4 digits>.json` and a small manifest. Keeps name, brand, kcal, protein, carbs, fat, fiber per 100 g, one serving plus "100 g", barcode; dedupes by barcode (newest wins), drops discontinued and no-calorie rows, tidies shouty names.
- Deploy builds the pieces (retries, cached by release id, last good data kept on failure). Search and scan read them; offline via Cache Storage, never precached.
- Wording and privacy: "USDA FoodData Central, Branded — labels change, check the pack"; privacy text says typed letter pairs and first 4 barcode digits reach our own GitHub Pages host. No new third party, no analytics, $0/month; `connect-src 'self'` already allows it.

## Out of scope
- A "download all" button, a "Food data on this phone" size line and Clear button (can follow).
- "Add to My Foods" after a double barcode miss; a scheduled twice-a-year rebuild; "last updated" per piece.
- Non-US barcodes (they still fall to Open Food Facts).
- Any dose advice. The app only logs.

## Steps
1. **Measuring gate.** Write the trimming script in `scripts/` and run it locally on the real download (the CSV zip only, `https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_branded_food_csv_2025-04-24.zip`, 443 MB; downloaded once and reused for all local runs). Unzip into its own empty folder; the script reads it by path. Report: item count, total size raw and gzipped, biggest piece, piece count; save these figures in the ideas file and reuse them for step 2 instead of re-running on the full archive. Check against GitHub Pages limits: 1 GB site, the soft 10-minute deploy, and the Pages artifact limit. **If it does not fit comfortably, stop and bring options to the owner before building further.** (Estimates range from about 40 MB to 300 MB; not measured yet.)
2. Tune the script to the size cap per piece (aim under 500 KB each, split when larger); add a small Python check for tidy-name, dedupe and unit rules.
3. `.github/workflows/deploy-pages.yml`: download with retries, cache by release id, build into `dist/data/branded/`, fall back to the last good data on failure. Measure the added deploy time from one run only.
4. `src/lib/brandedFoods.ts` (new): prefix to piece lookup, fetch, Cache Storage use, filter and rank; `src/lib/brandedFoods.test.ts`.
5. `src/lib/foodSearch.ts` and `src/components/FoodSheet.tsx`: merge branded results below My Foods, generic and restaurant; source label; "Searching…".
6. Barcode path: USDA piece first, then Open Food Facts; test with mocked fetches.
7. `vite.config.ts`: exclude branded files from precache; runtime cache rule; request persistent storage.
8. Privacy text and credit line updates (file named when found, likely Settings/About).
9. Run `npm test` and `tsc` once after steps 4–8 (no per-step runs).
10. Code-reviewer on the diff before commit; fix what it finds.

## Acceptance criteria
- Step 1 report is delivered, and the build proceeds only if the totals fit the Pages limits with room to spare.
- Typing "chob" shows Chobani products below My Foods and generic foods, each labelled "USDA Branded".
- After a search, the same search works with the phone offline.
- Scanning a US barcode in the USDA list shows it without calling Open Food Facts; an unknown barcode then tries Open Food Facts.
- No duplicate barcodes in results; names are mixed case; per-100 g and serving values match the USDA source for three spot-checked items.
- The installed app's precache does not grow (no branded files in it).
- If the USDA download fails in deploy, the site still deploys with the last good data.
- Privacy text states what reaches our host. No new third-party domain appears in the app.

## Tests
- Automatic: ranking, prefix lookup, split-piece lookup, barcode order (USDA then Open Food Facts), cache hit offline (mocked), script rules (dedupe, units, tidy names); existing suite and typecheck.
- By hand: size report; one deploy run for time. No screenshots; a short owner checklist after it is live: search, scan, then the same search in airplane mode.

## Risks & open questions
- Size is unmeasured and could be far larger than hoped; step 1 stops the work if so.
- Common prefixes ("co", "ba") may need many split pieces; typing slowly on mobile data may feel slow on the first search.
- A 443 MB download in deploy can time out; retries, cache and fallback are planned.
- Typed letters reach GitHub's server logs (not ours). Is plain wording in the privacy text enough? (yes/no)
- Is an installed-app storage of tens of MB, grown as you search, acceptable? (yes/no)
- If the trimmed data is over about 500 MB, do you want us to stop and pick a smaller list (for example, only popular brands)? (yes/no)
- Should the first release label branded rows with the USDA release date? (yes/no)

## Review checkpoints
- Token Steward: before start — done 2026-12-06, go with trims (applied: CSV zip only, downloaded once; size figures saved and reused; In scope shortened; one test run; one timed deploy; no screenshots)
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English

- **What you get:** Food search and barcode scanning also show packaged US products from the USDA (the US government's food database), with calories, protein, carbs, fat and fiber. Each is labelled "USDA Branded".
- **How it works on your phone:** The list is split into small pieces. As you type, your phone fetches only the piece it needs and keeps it, so a search you have already done works offline.
- **Barcode order:** A scanned barcode is checked against the USDA list on our own site first. Only if it is not there does the app try Open Food Facts, the free food database we already use.
- **Size check first:** Before anything is built, we measure the list. If it will not fit GitHub Pages (where the site is hosted) comfortably, the work stops and we bring you options.
- **What stays the same:** Still $0 a month, no new outside company, and the app only logs doses. It never recommends them.

You need to decide (yes or no):
- Is plain wording in the privacy text enough, given that the letters you type are recorded in GitHub's server logs (not ours)?
- Is it acceptable for the app to take up tens of MB on your phone, growing as you search?
- If the trimmed list is over about 500 MB, should we stop and pick a smaller list, such as only popular brands?
- Should the first release show the USDA release date on branded foods?

## Approval
- [x] Approved by owner — date: 2026-12-06. Answers: pieces as you search, with one plain privacy line (after discussing download-all and decoys); tens of MB on the phone is fine; if over 500 MB, ship it whole as long as it fits GitHub's limits; no release date on branded rows (label is just "USDA Branded").
