# 44 — USDA Branded Foods

## Opening ideas — 2026-12-06

**The request, restated:** Bring the whole USDA Branded Foods list (packaged products with barcodes) into Steady's search, fetched in small pieces as you type, kept on the phone for offline use, with barcode scans checking our own USDA list before Open Food Facts.

Already decided by the owner: start it; fetch pieces on demand; no "download all" button yet; barcode looks in USDA first, then Open Food Facts.

### Approaches

1. **Pieces by 2-letter prefix of each word, built in CI (Recommended).** The deploy workflow downloads the USDA zip, trims it (name, brand, five numbers, serving, barcode) and writes files such as `branded/ch.json`. Typing "chob" fetches `ch` and filters on the phone. Owner sees the same search box, with branded items below generic ones. Pros: simple, predictable file names, easy to cache, big file never enters git. Cons: popular prefixes ("ch", "co", "ba") are large; needs a size cap and a split into `ch-1`, `ch-2`. Effort L.
2. **Word index plus separate detail files.** A small index maps each word to item ids; details are fetched in blocks. Pros: smallest transfers, best ranking. Cons: two-step fetch, more code, harder to test offline. Effort L+.
3. **Hashed buckets (e.g. 4,096 pieces by hash of the word).** Even sizes. Pros: no giant "ch" file. Cons: files have no readable names; prefix typing ("chob") cannot work without a full word, so it feels worse while typing. Effort L.
4. **Commit trimmed pieces to git.** Pros: no CI download risk. Cons: pieces are hundreds of MB, repo bloat for ever, each refresh is a huge diff. Not advised.

**Recommended: approach 1**, with the barcode index in the same build: pieces keyed by the first 4 digits of the barcode (about 10,000 possible, far fewer in use). Scan fetches one small piece, then falls back to Open Food Facts (OFF).

### Details to settle in the plan
- **Size and site limit:** trimmed data is likely 150–300 MB raw, 40–80 MB gzipped. The Pages limit is about 1 GB, so measure early. Drop unused columns, brands-only items without calories, and obvious duplicates.
- **Service worker:** exclude `/data/branded/**` from precache; use a runtime rule. Store fetched pieces in Cache Storage (simple, works with fetch, and the browser handles it) rather than IndexedDB. Ask for persistent storage so the phone does not clear them.
- **CSP:** `connect-src 'self'` already covers our own site, so no change is needed (checked in `src/lib/csp.ts`).
- **Ranking:** My Foods first, then generic (SR Legacy), then restaurant, then branded; within branded, exact word starts beat contains, shorter names beat longer. Label the source on each row.
- **Dedupe:** the same barcode appears in several data versions; keep the newest. Skip items USDA marks discontinued if the field is present; collapse identical name + brand + numbers.
- **Servings:** USDA gives a household serving text plus grams. Keep it as `[label, grams]` and always keep "100 g". Some rows have no serving; show per-100 g only.
- **Unit cleanup:** USDA numbers are per 100 g or 100 ml; check the unit field and convert.
- **Wording:** "USDA FoodData Central, Branded, [release date]. Labels change — check the pack." This is our wording, not medical.

### Ideas you may not have thought of (optional)
- Show "Last updated Dec 2026" per piece so staleness is visible.
- Settings line "Food data on this phone: 38 MB" with a Clear button.
- After a barcode miss in both lists, offer "Add to My Foods" with the barcode pre-filled.
- A scheduled CI check twice a year that rebuilds only if USDA published a new release.

### Watch-outs
- Product rules fine: logging only, no new outside calls (our own site), no analytics, $0. Pieces are fetched by the typed letters, so the site log (GitHub's, not ours) could in theory see prefixes. Mention it plainly in Settings or the privacy text; it is much less than what OFF search already sends.
- CI risk: a 443 MB download can fail or time out. Add retries, cache by release id, and keep the last good data if the download fails so a deploy never ships a half list.
- Build time and size need measuring before commit to the design; set a hard cap.
- First-search latency on mobile data: a 200–500 KB piece is fine; keep pieces under that and show "Searching…".
- Search quality: branded names are shouty and messy ("CHOBANI GREEK YOGURT, VANILLA"); tidy case, drop codes.
- Credit USDA in the credit line; the data is public domain.
- Data covers US products; barcodes from elsewhere will still fall to OFF.

## Measured (step 1, 2026-12-06)
USDA release 2026-10-29 (CSV zip 452 MB). After trimming: 436,297 foods (436,204 with a barcode).
- 2-letter keys: 329 MB name pieces + 52 MB barcode pieces; biggest piece "ch" 16.8 MB. Too slow for a first search.
- 3-letter keys (chosen): about 385 MB raw, 105 MB gzipped, 6,389 files; biggest piece "che" 6.4 MB (about 1.5 MB to download). Build: 95 s.
- Fits GitHub Pages (1 GB). Search picks the smallest piece among typed words of 3+ letters.

## After the build — 2026-12-06

**What landed:** 436,297 USDA branded foods (release 2026-10-29) in 3-letter pieces built in the deploy workflow, runtime-cached, with barcode scans trying USDA before Open Food Facts. Pushed, not online yet.

1. **Version the cache name** (e.g. include the release id) and delete the old one on activate, so old-release pieces do not linger on the phone. Quick win; pairs with I-213.
2. **Skip the big first piece:** typing "cho..." fetches the 6 MB "cho" piece before a smaller second word is known. Wait about half a second after the last keystroke, or prefer the longest word's piece. Quick win.
3. **Drinks listed in grams** (e.g. Fairlife 240 g): when the label gives ml, show ml, or at least a "1 cup (240 g)" style portion. Check with the owner; no ml-to-g guessing.
4. **Shorten the privacy line** under the food sheet to one short sentence; the full text can sit behind a "more" tap or in Settings (I-60).
5. **Barcode miss in both lists:** offer "Add to My Foods" with the number filled in (I-214), now that USDA is tried first.
6. **Real-phone check** of first-search speed on mobile data and offline repeat search (join I-143).

**Felt off:** the privacy line is the longest text on the sheet and competes with the search box; the "Brand · USDA Branded" row label is accurate but two sources on one row can read busy.
