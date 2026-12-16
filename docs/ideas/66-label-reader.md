# 66 — Nutrition-label reader (I-255)

## Opening ideas — 2026-12-16

**The request, restated:** photograph a package's Nutrition Facts panel, let the phone read the numbers, then you check them and save to My Foods. Step 3 of the photo-macros path (`63-in-house-food-database.md`); earlier plans in `52-plate-photo-nutrition.md`.

### What the code shows
- **Scanner:** `BarcodeScanner.tsx` lazy-loads zxing, uses `getUserMedia` (live video). Its chunk is skipped by the service worker (`globIgnores zxing-*.js`) and needs a connection on first use. Same pattern fits here.
- **CSP (`src/lib/csp.ts`):** `script-src 'self'` has no `'wasm-unsafe-eval'`, so any WebAssembly reader is blocked today. `worker-src 'self'` excludes `blob:`, and Tesseract.js starts workers from a blob by default (there is a setting to avoid it). `img-src` already allows `blob:`. `connect-src` stays unchanged if model files are self-hosted. The CSP test (`security11.test.ts`) pins these strings and would need a deliberate update.
- **FoodSheet:** already has protein, calories, carbs, fat, fiber (optional), plus serving text. A reader only needs to pre-fill these fields. The owner then sees the same form they already trust.
- **Service worker:** precache globs include `json` and `js`. Model and wasm files must be excluded (like zxing) and cached on first use only.

### Approaches

1. **Tesseract.js, self-hosted (Apache 2.0).** Words read on the phone; core wasm about 3–4 MB plus English data about 2–4 MB (the "fast" model); downloaded from our own Pages site on first use, then kept. iPhone Safari: works (iOS 16+; wasm and workers are fine). Pros: free, private, works on any photo, same on Android and desktop. Cons: slower (3–10 s), weaker on curved, glossy or tilted labels; needs the CSP change. Effort M–L.
2. **Browser text detection (`TextDetector`/Shape Detection).** Zero download. Not in Safari at all; Chrome only on some platforms, behind flags. Cannot be the main path. Effort S, but unusable for an iPhone owner. Not recommended.
3. **"Photo beside the form" helper.** Take or pick a photo, show it pinned above the FoodSheet fields (zoomable), you type the numbers. No reading, no download, no CSP change, no licence. Pros: 100% accurate by construction, tiny, ships fast. Cons: not "reads for you". Effort S. Good as the fallback inside option 1 when reading fails.
4. **Apple Vision (App Store version, later).** Native on-device text recognition, no download, best accuracy on iPhone. Only exists once the app is wrapped natively; leave as a later swap behind the same "label text in, numbers out" parser.

**Recommended:** build option 1 with option 3 as its built-in fallback (the photo stays visible next to the confirm screen either way). Write the parser separately from the reader, so Apple Vision can replace Tesseract later. Reason: it is the only route that works on iPhone Safari today, stays on the phone, and costs $0.

### Parsing US Nutrition Facts
- Find lines by label words: "Serving size", "Calories", "Total Fat", "Total Carbohydrate", "Dietary Fiber", "Protein"; take the first number after each. "Calories" is a big bare number, often on its own line.
- Serving size: capture the text ("2/3 cup (55g)") and the gram weight in brackets. Store the text as the serving description.
- "Servings per container" read but only offered as a hint (not needed for My Foods).
- Per serving vs. per 100 g: US labels are per serving. Many non-US labels show two columns ("per 100 g | per serving"). Default to the per-serving column and show which column was used; let the owner flip it. "Per 100 g" fits Steady's 100 g base.
- Typical misreads: 0/O, 1/l/I, 5/S, "g" read as 9, "mg" values (sodium) mistaken for grams, "Includes Xg Added Sugars" confused with carbs. Only read the six lines above and ignore the rest.
- Pitfalls: dual-column "as packaged / as prepared", "<1 g", "less than 1 g" (treat as unknown, ask), "Trace".

### Accuracy safeguards
- Nothing saves without a confirm screen: each number in its own field, the cropped photo beside it, uncertain fields marked.
- Calorie-math check: 4 × protein + 4 × carbs + 9 × fat should land near the calories (label rounding allows about 10–15 %, fiber and alcohol shift it). Outside that, show a calm "These numbers don't quite add up, please check against the label". No auto-correct.
- Calories above plausible per-serving bounds, protein over the serving weight in grams, or a missing field all flag the same way.
- Wording is about reading, never advice. No medical text needed.

### Fresh ideas (optional)
- Barcode miss then "scan the label instead", with the barcode saved on the new My Food (pairs with I-202).
- "Per 100 g" mode: store the label's gram weight so any portion can be logged by grams.
- Keep the label photo only if the owner ticks "keep photo" (on the phone; ties to I-254).
- Test set: 10 real labels from the owner's pantry before shipping, to see the real hit rate.

### Watch-outs
- Product rules: a new download from our own site only; no third-party CDN (tesseract.js defaults to jsdelivr, which the CSP would block, so paths must be set to self-hosted files).
- Privacy: photos are processed in memory and discarded; not saved unless the owner chooses.
- CSP loosening (`wasm-unsafe-eval`, maybe `blob:` workers) is a real security change; needs a code-review pass and an updated security note like `docs/sources/05c`.
- Repo size: the data file is committed; keep it small ("fast" English only) and note its licence (Apache 2.0, include notice).
- Camera: a still photo via file input with `capture` is simpler and more reliable on iPhone than live video.

### Open questions for the owner
1. Is a 6–8 MB one-time download on first use acceptable?
2. Is a slower read (several seconds) fine, if every number is shown to confirm?
3. May the CSP allow WebAssembly for this one feature?
4. Keep the label photo on the phone, or discard after saving?
5. US labels only, or also the two-column "per 100 g" labels?

## After-build ideas — 2026-12-16

**What landed:** a "Label" button beside Scan reads a US Nutrition Facts photo on the phone (Tesseract, about 3.5 MB once), fills the Log food form to check, flags numbers that don't add up, and discards the photo.

### Improvements
1. **Real-iPhone check (quick win, owner).** Only a sample image has been read so far. Try 10 pantry labels with the camera (glare, angle, curved cans) and note the hit rate (I-345).
2. **Keep typed edits when switching serving / 100 g (quick win).** Today the switch puts the label's numbers back over anything typed. A small "edited" flag per field would stop that (I-349).
3. **Crop and contrast before reading (follow-up).** Only if step 1 shows misses on glossy or tilted photos; a drag-box round the panel and a grey-and-sharpen pass, all in memory (I-347).
4. **Two-column / per 100 g labels, and the barcode from the same photo (follow-ups).** The first widens what can be read; the second saves a second scan when a barcode lookup finds nothing (I-348, I-350, with I-343).
5. **Next photo step.** B (same plate as last time) is small and safe. C (plate guess) first needs your decision on reading photos on the phone or in the cloud, which touches the privacy and $0 rules (I-351).

### Felt off
- The first scan shows "Getting the label reader (about 3.5 MB, once)" with no way to cancel; on mobile data that is a surprise worth a "Wi-Fi?" thought.
- With no real-camera test, "reads in about 1.1 s" is a best case; the plan said 3–10 s, so expect slower on a phone.
- The 15 % / 20 kcal calorie check is a judgement setting; it may nag on fibre-heavy or alcohol foods. Watch how often it fires in real use.
