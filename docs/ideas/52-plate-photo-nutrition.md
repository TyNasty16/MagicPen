# 52 — Plate photo to nutrition

## Opening ideas — 2026-12-10

**The request, restated:** Can the app look at a photo of my plate and tell me protein and other nutrition, without breaking the privacy rules?

### Feasibility verdict
- **Accurate protein grams from a photo alone: not possible today at $0 and on-device.** A photo shows what the food looks like, not how much there is or how it was cooked. Even paid cloud AI is typically off by a wide margin on portions.
- **A guess at the dish, which you confirm: possible**, on the phone, but heavy and often wrong on mixed plates.
- **Photos of packaged-food labels: very doable** on the phone, and numbers are exact.
- **Cloud AI would work best but breaks three rules** (photo leaves the phone, paid key, extra third party).

### Approaches
1. **Cloud AI vision.** Owner sees: snap, wait, get a full estimate. Pros: best guesses. Cons: photo leaves the phone, monthly cost, a secret key cannot be hidden on a static site, new third party. Effort L. Needs an explicit owner rule change; not advised.
2. **On-device dish recognizer** (small Food-101-style model in the browser, lazy-loaded like the barcode scanner). Owner sees: "Looks like: grilled chicken, rice?" with suggested foods to pick and a portion to confirm. Pros: photo stays on the phone, $0. Cons: tens of MB download, only about 100 dish types, weak on mixed plates, no portion size, so protein still depends on the owner's amount. Effort L.
3. **Photo-assisted logging.** Take or pick a photo, keep it with the meal on the phone only (never in backups or reports), then choose foods from the existing search, My Foods and recents. Pros: works with today's data, tiny, fits the rules, a photo helps memory later. Cons: no automatic numbers. Effort S–M.
4. **Nutrition label reader** (on-device text reading such as Tesseract.js, lazy-loaded). Owner sees: photo of the facts panel fills protein, calories and so on, to confirm and save into My Foods. Pros: exact numbers, covers items the barcode search misses. Cons: lighting and layout errors (always confirm); several MB of language data. Effort M.
5. **Wait for the App Store version**, where Apple's on-device vision tools may help. Pros: free, private, better quality. Cons: not available now; depends on the App Store plan. Effort: none now.

**Recommended: 3 now, then 4 as a follow-up.** Both are honest, private and $0. Revisit 2 or 5 only if the owner still wants guessing.

### Ideas you may not have thought of (optional)
- Photo as a reminder: keep a plate photo, then log it later with the "recent foods" shortcut.
- A "same plate as last time" copy button for repeat meals, which gets most of the benefit of recognition.
- Photo-based quick portions: compare against a saved photo of a measured portion in My Foods.

### Watch-outs
- **Privacy:** photos are health data. They stay in on-device storage, are excluded from encrypted backups and doctor reports, and are deletable. Storage space on iPhone needs a size cap (shrink the photo on save).
- **Rules:** any approach must show estimates as "to confirm", never as advice on what or how much to eat.
- **Cost and third parties:** only 1 and a model host could break these; GitHub Pages can hold model files at $0.
- **Medical wording:** none needed; if protein targets are ever shown, that text needs sourced wording.
- **Reuse:** barcode scanner lazy-load pattern (`src/components/BarcodeScanner.tsx`), `src/pages/Food.tsx`, `src/components/FoodSheet.tsx`, My Foods and `src/lib/recentFoods.ts`.
