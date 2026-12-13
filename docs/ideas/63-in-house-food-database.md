# 63 — In-house food database (and photo to macros later)

## Opening ideas — 2026-12-13

**The request, restated:** Build Steady's own food database that the app owns and controls, as the base for a later "upload a picture, get macros" feature.

### What "in-house food database" could mean
Today food comes from four places that do not know each other: the built-in USDA generic list, USDA Branded pieces (built at deploy, about 105 MB gzipped on the site, fetched in small pieces), My Foods (your own saves), and Open Food Facts (online). The same food can appear in several, with different names, portions and IDs. "In-house" could be:
- **A. One Steady food list**: every source mapped into one shape with Steady's own IDs, one clean name, standard portions, and a "source" tag. Duplicates merged. Still built at deploy, still pieces.
- **B. A list that grows from your logs**: foods you log or scan are kept (already partly true via My Foods and Recent), cleaned, and get a Steady ID.
- **C. A curated "Steady foods" set**: a few hundred to a few thousand foods you check by hand (your usual meals, GLP-1-friendly staples as plain facts), shipped with the app.

### How it feeds photo to macros later
A photo can only suggest "what" (a dish or food name). The macros then come from this database times a portion. So the database must have clean names, per-100 g values and typical portions (a cup, a slice, a palm-sized piece) before any photo feature is worth building. A photo guess is an estimate. Wording must stay factual ("Looks like: ... — confirm food and amount"), never "you ate X g of protein".

### Phased path
1. **Foundation (database first):** approach A, with B feeding it. No photo.
2. **Portions and "usual":** standard portions per food, "same plate as last time" (I-257), photo kept with the meal (I-254).
3. **Label reader (I-255):** exact numbers from a nutrition label photo, saved into the database.
4. **Photo guess:** on-phone dish or "looks like your usual" suggestions (I-256, I-259), always confirmed. Only after the licence check, or in the App Store version (I-258).

### Approaches
1. **Merged offline Steady list (A), built at deploy. Recommended.** Owner sees: the same search, fewer duplicates, better portions, source tags. Pros: fits all rules, $0, the base every later step needs. Cons: size on phone must stay controlled (keep the piece-by-piece download, no full download); merging 436k brand rows needs matching rules; merged names may hide which source a number came from (keep the tag). Effort M–L (split into two changes).
2. **Grow from your logs only (B).** Owner sees: your list gets better the more you use it. Pros: tiny, private, no licence questions. Cons: slow to be useful; no help for new foods; your own typing errors stay. Effort S–M.
3. **Hand-curated "Steady foods" (C).** Owner sees: a small trusted set at the top of search. Pros: highest accuracy, calm, small. Cons: your time to check values; limited coverage. Effort M, ongoing.
4. **Cloud-built database and cloud vision.** A server holds foods and reads photos. Pros: best photo guesses. Cons: breaks the data-on-device, $0 and third-party rules. Not recommended.

### Honest trade-offs
- **Licences (needs checking before build):** USDA FoodData Central is US public domain, so merging it is fine. Open Food Facts data is under the Open Database Licence (credit and share-alike) and its photos are separate; copying its rows into our own shipped database is different from searching it live, so check before doing that. Likely safest: keep OFF as live search and only save items you pick (as today).
- **Size:** the generic list is small; branded is large. Merging should shrink, not grow, what is downloaded.
- **Photo accuracy:** portion size is the weak point of any photo method; expect rough estimates, confirmed by you.
- **Privacy and $0:** all of A–C stay on GitHub Pages and the phone. Photos stay on the phone.

### Ideas you may not have thought of (optional)
- A "report a wrong value" note on any food that turns it into a My Foods fix you own.
- Show where each number came from (USDA, label, your entry) as a quiet tag.
- Export your own foods as a file you keep (no account).

### Owner decisions needed
1. Is "in-house" mainly cleaner search (A), your own growing list (B), or a trusted small set (C)? Recommended: A, with B feeding it.
2. Allow a cloud vision service for photos later? That would change the privacy and $0 rules. Recommended: no; keep photos on the phone.
3. OK to ship one Steady food list built at deploy, with source tags, and to check the Open Food Facts licence before copying any of its rows?
4. Are you still happy to table the Food-101 dish guesser until the licence check passes or the App Store version exists?

### Watch-outs
- No dose or eating advice; photo results are estimates and read "to confirm".
- Any text on eating with GLP-1s needs sourced wording.
- Reuse: `public/data/usda-foods.json`, `src/lib/brandedFoods.ts`, `src/lib/foodSearch.ts`, My Foods in Dexie, `scripts/build-usda-branded.py`.
- Plans kept: `docs/ideas/52-plate-photo-nutrition.md`, `53-own-food-photo-inventory.md`, `docs/workflows/52-plate-photo-dish-guesser.md`.

## Owner decisions — 13 Dec 2026
- First step: one merged Steady list (approach A), fed by your own logs over time.
- Photo → macros later: "consider a cloud service later". Nothing changes now; it needs its own decision to change the privacy and $0 rules before any photo leaves the phone.
- Open Food Facts rows stay out of the merged list for now (live search only; picked foods saved) until the licence is checked.
- The Food-101 dish guesser stays tabled.

## After build — 2026-12-13

**What landed:** every built-in food (generic, restaurant, brand) now has a Steady ID; search, order and source tags are unchanged; total food data grew under 0.1%. Built and pushed, not yet online.

1. **Change 64 should be the "grows with use" step (I-325, I-326).** Save the Steady ID (`steadyId`) on My Foods and carry it in the backup and restore, then let foods and meals you log feed the list so a repeat food shows once as Yours. This is the first change that touches `db.ts` and backups, so it needs its own migration test and an old-backup restore check.
2. **Still open from the plan:** merging duplicates and standard portions (I-319 second half, I-322). The barcode-based `u` IDs make matching a picked Open Food Facts food to its USDA row easy (I-327); keep OFF rows out of shipped files until the licence is checked (I-323).
3. **Check the deploy log.** The first search of each brand part re-downloads it (new folder). Confirm the real brand sizes against the +1 KB estimate, and add the real-phone airplane-mode check to I-143.
