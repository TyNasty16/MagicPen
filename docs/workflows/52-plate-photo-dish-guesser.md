# Workflow 52 — Plate photo dish guesser
Status: Tabled (2026-12-10) — approved, then tabled by the owner after the licence check came back unclear; nothing built
Milestone: Post-plan feature (owner request, not in PLAN.md §5)

## Ideas considered
[docs/ideas/52-plate-photo-nutrition.md](../ideas/52-plate-photo-nutrition.md). Owner chose approach 2 (on-phone dish guesser), 10 Dec 2026, after being told a photo cannot show portion size.

## Goal
Take a photo of a plate; a model on the phone suggests up to 3 dishes; the owner confirms the dish and sets the amount, and it logs like any other food. The photo never leaves the phone.

## In scope
- A "Photo" button in the Log food sheet (`src/components/FoodSheet.tsx`), next to the barcode scan. Camera or picker, then a shrunk copy is read in memory only.
- New lazy chunk (same pattern as the zxing barcode chunk) running onnxruntime-web (WASM), single thread, no worker.
- Food-101 classifier (EfficientNet-B0, ONNX, about 84% top-1 on single dishes) plus runtime files, about 20 MB in all, served from our own GitHub Pages site under `public/` and cached after first use.
- `src/lib/dishMap.ts`: each of the 101 labels maps to a default food from the existing generic (USDA) list with a typical serving, or to a search term that opens Log food search prefilled.
- Result card: "Check this: top 3 guesses" with "None of these" leading to normal search. Picking one fills the sheet; the owner sets amount with the existing Servings control.
- Photo discarded right after guessing. No storing of photos.

## Out of scope
- Any cloud call, Hugging Face or CDN fetch, or storing photos (idea 3).
- Portion-size estimates, several dishes on one plate, foods outside the 101 classes.
- Nutrition-label reading (idea 4), protein targets or any advice on what or how much to eat.
- Changing backups, reports or storage.

## Steps
1. Licence check (blocks the rest): weights, the base model and the Food-101 terms must allow bundling and redistribution. Record the result in this file. If unclear, stop and ask the owner (see open questions).
2. Add model and runtime files to `public/models/food101/` (model, wasm, `LICENSE-NOTES.md`). Pin versions and record a checksum in the notes.
3. `vite.config.ts`: put onnxruntime-web in its own chunk; add its chunk, `.onnx` and `.wasm` to `globIgnores` (so `maximumFileSizeToCacheInBytes` is never raised); add a CacheFirst runtime rule for `/models/` (same origin, status 200 only), like the branded pieces.
4. `src/lib/csp.ts`: add `'wasm-unsafe-eval'` to `script-src` (WASM compile needs it; no `unsafe-eval`, no new hosts). Update the header comment and `csp` test.
5. `src/lib/dishGuess.ts`: lazy-load runtime and model, resize to 224x224 on a canvas, run, return the top 3 with scores. Photo and canvas dropped afterwards.
6. `src/lib/dishMap.ts` plus labels list; map all 101 to a food or a search term.
7. `src/components/PlatePhoto.tsx`: capture, one-time "about 20 MB download, Wi-Fi advised" note, progress, result card, error states (offline on first use, camera denied, model failed). Wire into `FoodSheet.tsx`. Wording as written: "Looks like", "check this", never "is"; no advice text.
8. Run `tsc` and `npm test` once after the last edit; production build check of CSP, cache and sizes.
9. Code Reviewer (sonnet) on the diff; no other build subagents. Real-phone check by the owner after it is online (join I-143).

## Licence check result (step 1, 2026-12-10)
- Model (`LeooNic/food-101-classifier` Space, `models/efficientnet_b0_food101.onnx`, 15.77 MB): declared `license: mit`.
- Training data (Food-101, ETH Zurich): Hugging Face lists `license: unknown`; its agreement says the images belong to Foodspotting users and "any use beyond scientific fair use must be negotiated with the respective picture owners".
- No images would ship, only the trained weights. Whether the dataset terms reach the weights is not settled. Verdict: **unclear** → stopped and asked the owner, as agreed.

## Acceptance criteria
- First tap on Photo shows the download note; after that the guess works with no connection.
- A clear photo of a single dish (e.g. pizza) lists it among the top 3, each labelled "check this".
- Picking a guess fills the Log food sheet with its default food; changing Servings updates protein and the other numbers as for any food.
- "None of these" opens the normal search.
- The photo is never sent anywhere or saved; no new outside requests.
- App start and the rest of the app are no slower; the model loads only on first Photo use.

## Tests
- Automated: every one of the 101 labels has a mapping that resolves to a real food or a search term; top-3 ordering and tie handling; CSP test (step 4); a test that `dishGuess` code makes only same-origin requests.
- Scripted (Playwright, production build): the model loads from our site, nothing external is requested, and a sample image gives a plausible top 3.
- By hand (owner, real phone): camera capture, offline use after first download, wrong-guess flow, a mixed plate, memory behaviour on the phone.

## Risks
- Honest limits, also shown in the app: one dish per photo; many foods are not among the 101 (most home cooking, salads, sides); no portion size, so protein depends on the amount you set; mixed plates guess poorly; about 1 in 6 top guesses wrong even on clean photos; about 20 MB first-use download.
- Licence unverified (Food-101 is a research dataset; the weights' licence is unconfirmed).
- Threads or workers would need a looser CSP; the plan avoids them, and anything more comes back to you.
- Low-memory iPhones may fail to load the model; the error falls back to normal search.

## Questions for owner
1. Keep the ~20 MB model file in the repo (served by the site)? (yes / no)
2. Is a possible 1-in-6 wrong first guess acceptable with "check this" wording? (yes / no)
3. If the licence is unclear: stop, or try another permissively licensed model? (stop / fallback)
4. Photo button always shown, or only after you opt in on first use? (always / opt-in)

## In plain English

You tap a new "Photo" button when logging food and take a picture of your plate. The app guesses the dish and offers up to 3 choices, each marked "check this". You pick the right one, and the food fills in as usual. You set the amount yourself.

**What it can't do:**
- Tell how big the portion is.
- Handle a mixed plate, or most foods outside its list of 101 dish types (most home cooking, salads, sides).
- Avoid mistakes: about 1 in 6 first guesses are wrong, even with clear photos.

**Other facts:**
- The first use downloads about 20 MB, best on Wi-Fi. After that it works without internet.
- The photo never leaves your phone. It is thrown away right after the guess and never saved.
- Nothing can be built until the licence check passes (confirming the model may be included in the app). If it is unclear, the work stops and comes back to you.

**You need to decide:**
1. Keep the 20 MB model file in the app? (yes / no)
2. Is a wrong first guess about 1 time in 6 acceptable, with "check this" wording? (yes / no)
3. If the licence is unclear: stop, or try a different model that is clearly allowed? (stop / fallback)
4. Show the Photo button always, or only after you opt in on first use? (always / opt-in)

## Approval
- [x] Approved by owner — date: 2026-12-10. Answers: model file kept in the repo (yes, implied by approval); 1-in-6 with "check this" accepted; licence unclear → stop and ask; Photo button always shown, first tap explains the download and limits.
