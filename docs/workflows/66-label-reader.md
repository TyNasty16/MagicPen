# Workflow 66 — Nutrition-label reader
Status: Draft
Milestone: Post-plan feature (owner request 16 Dec 2026, I-255, step 3 of the photo-macros path after workflows 63 to 65; not in PLAN.md §5; related to My Foods and the food-search scanner)

## Ideas considered
[docs/ideas/66-label-reader.md](../ideas/66-label-reader.md). Chosen: approach 1 (Tesseract.js, self-hosted, on the phone) with approach 3 (photo beside the form) as the built-in fallback. Text reading and number parsing are separate, so Apple Vision can replace the reader in the App Store version. Browser text detection is rejected (not in Safari). Existing code: `src/components/BarcodeScanner.tsx` (lazy-load pattern), `src/components/FoodSheet.tsx` (fields to pre-fill), `src/lib/csp.ts`, `vite.config.ts` (precache ignores).

## Goal
Photograph a US Nutrition Facts label, have the phone read the numbers, then check and save them as a My Food. The photo never leaves the phone.

## In scope
- "Scan label" entry in the add-food flow: take or pick a still photo (file input), read it on the phone, open a confirm screen.
- Self-hosted Tesseract.js (Apache 2.0): worker, wasm core and English "fast" data in `public/tesseract/`, no CDN. Downloaded on first use only, then cached; excluded from the service-worker precache (like zxing).
- `src/lib/labelParser.ts`: pure function, label text in, numbers out (serving text and grams, calories, protein, carbs, fat, fiber). No DOM, no Tesseract import.
- Confirm screen: each number in its own editable field, the photo beside it (zoomable), unsure fields marked, then the usual save to My Foods.
- Calorie-math check (4 × protein + 4 × carbs + 9 × fat vs calories, about 15 % allowed) with a calm "These numbers don't quite add up, please check against the label." No auto-correct. Missing fields and values above plausible bounds flag the same way.
- Photo discarded after reading by default (held in memory only).
- Deliberate CSP change in `src/lib/csp.ts` (`'wasm-unsafe-eval'` in `script-src`; `blob:` in `worker-src` only if self-hosted workers prove not to avoid it), with `src/lib/security11.test.ts` updated and a short security note beside `docs/sources/05c`.
- If reading fails or is weak, the photo stays beside the empty form so the owner can type the numbers.

## Out of scope
- Saving the label photo (default is discard; see question 4).
- Two-column "per 100 g" labels, "as prepared" columns, non-English labels (see question 5).
- Barcode-miss shortcut, storing a barcode on the new food, Apple Vision, plate-photo guessing, quick repeats.
- Live-video scanning; any cloud reader; any analytics.
- Reading sodium, sugars, vitamins or anything beyond the six fields.
- Any advice wording. The app only reads and logs.

## Steps
1. Record the current build size and precache list (sizes of the Tesseract files are taken with `stat` / `gzip -c | wc -c` while copying them in step 4; never open the binary files).
2. Mockup: a static HTML mockup of the entry, "reading..." state, confirm screen (photo beside fields, flagged field, "doesn't add up" note) and the failed-read fallback. Send to the owner and wait for a yes or changes before any UI code.
3. `src/lib/labelParser.ts` and `src/lib/labelParser.test.ts`: write the parser against sample label text (see Tests; 8 label texts plus the calorie cases, no more). Includes the calorie-math check as a separate exported function.
4. `public/tesseract/` plus a short `public/tesseract/LICENSE-NOTICE.md`: add the self-hosted worker, wasm core and English "fast" data, and the Apache 2.0 notice and the model data licence (checked in step 1).
5. `src/lib/labelReader.ts`: lazy-load tesseract.js, point `workerPath`, `corePath` and `langPath` to the same site, return text. Photo is downscaled and held in memory only. One failure path returns "could not read".
6. `src/lib/csp.ts`: add only what step 5 proves is needed. Update `src/lib/security11.test.ts` to pin the new strings exactly. Add the security note.
7. `vite.config.ts`: add `**/tesseract/**` to `globIgnores` and keep Tesseract in its own chunk (as for zxing). Check the built precache list has no Tesseract files.
8. `src/components/LabelScanner.tsx` (new) and a small change in `src/components/FoodSheet.tsx` or its caller: build the approved mockup. Wording in `src/lib/` strings file used by neighbours.
9. `npx tsc --noEmit -p . && npm test`, then write and run once one Playwright check with a sample label image (scratchpad script, as for earlier changes): open Scan label, supply the image, expect the confirm screen with the known numbers.
10. One sonnet code review (only this one; no per-module reviews) of the diff (parser, reader, CSP change, precache change). Fix what it finds.

## Acceptance criteria
- A sample label reading "Calories 230, Total Fat 8g, Total Carbohydrate 37g, Dietary Fiber 4g, Protein 3g, Serving size 2/3 cup (55g)" gives calories 230, fat 8, carbs 37, fiber 4, protein 3, serving "2/3 cup (55g)" with 55 g.
- That example passes the calorie check; changing fat to 28 g shows the "don't quite add up" note and still lets the owner save after checking.
- "<1 g" and "Trace" leave the field empty and marked, not guessed.
- Nothing saves without the confirm screen; every field is editable.
- No request leaves the site while reading (check network tab: only our own `/tesseract/` files on first use).
- The photo is not stored: no entry in the database, localStorage or backup after saving.
- A fresh install's precache holds no Tesseract file; the first scan needs a connection, later scans work offline.
- The CSP differs from today only by the listed additions; `security11.test.ts` pins them.
- Barcode scanning, food search and the existing My Foods save still work.
- tsc and all tests pass.

## Tests
- Automatic (unit): `labelParser.test.ts` on at least 8 sample label texts: clean, calories on its own line, misread characters (O for 0, l for 1, 9 for g), "<1 g", "Includes Xg Added Sugars" not taken as carbs, missing serving grams, a sodium mg line not taken as grams, and a mislabelled line. Calorie-check cases: pass, fail, missing field.
- Automatic (unit): updated `security11.test.ts`.
- Automatic (Playwright, one): sample label image, confirm screen shows expected numbers. This exercises the reader, so it is slow (about 10 s); run once, not in the loop.
- By hand on the iPhone after deploy: 10 real pantry labels, count how many read right; glossy and curved ones; offline after first use; confirm the photo is gone after saving.

## Risks & open questions
- Size cost (estimates, step 1 will measure): core wasm about 3 to 4 MB, English "fast" data about 2 to 4 MB, worker and library under 1 MB. About 6 to 8 MB one-time download on first scan, none for people who never scan. The repo grows by the same raw amount; the app's normal load and precache do not change.
- Licence: Tesseract.js and Tesseract core are Apache 2.0 (notice file included). The "fast" English model data is also Apache 2.0 (tessdata_fast); step 1 confirms against the files actually copied.
- CSP loosening is a real security change. `'wasm-unsafe-eval'` allows WebAssembly only, not `eval` of strings. Step 6 adds `blob:` for workers only if needed. The code review looks at this first.
- Reading is slower (3 to 10 s) and weaker on curved, glossy or tilted labels; the fallback keeps the photo beside the form.
- Questions for the owner:
  1. Is a 6 to 8 MB one-time download on first scan acceptable? (yes/no)
  2. Is a read taking several seconds fine, if every number is shown to confirm? (yes/no)
  3. May the CSP allow WebAssembly for this one feature? (yes/no)
  4. After reading, discard the photo (recommended), or keep it on the phone with the food? (discard/keep)
  5. US labels only, or also two-column "per 100 g" labels? (US only/both)

## Review checkpoints
- Token Steward: before start
- Code Reviewer: before commit (one sonnet review)
- Plain-Language Explainer: summary for owner

## In plain English
- **What you do:** Tap "Scan label", photograph the Nutrition Facts panel, check the filled-in numbers, then save to My Foods. Nothing saves until you do.
- **Where it runs:** Entirely on your phone. The photo is never sent anywhere, and by default it is thrown away after reading.
- **One-time download:** The first scan fetches about 6 to 8 MB of reading software. After that, scans work offline.
- **Speed:** A read takes about 3 to 10 seconds. If it fails, the photo stays beside an empty form so you can type the numbers.
- **Security:** One narrow change to the app's security settings, only as far as the reader needs, so the phone can run it.
- **Next step:** You see a simple mockup first. Nothing is built until you approve it.

**You need to decide:**
1. Is a one-time 6 to 8 MB download on your first scan acceptable? (yes / no)
2. Is a read taking several seconds fine, if you check every number? (yes / no)
3. May the security settings allow this one reader feature? (yes / no)
4. After reading, throw the photo away (recommended) or keep it with the food? (discard / keep)
5. Read US labels only, or also two-column "per 100 g" labels? (US only / both)

## Approval
- [ ] Approved by owner — date:
