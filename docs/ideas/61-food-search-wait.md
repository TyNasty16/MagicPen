# 61 — Food search wait

## Opening ideas — 2026-12-13

**The request, restated:** make the food search feel quicker and lighter: stop fetching big brand-food parts for half-typed words, skip the 4-second wait when offline, test the wait rule, and stop the Scan button saying "Wait…" for an unrelated search.

**What the code does today** (`src/components/FoodSheet.tsx`, `src/lib/brandedFoods.ts`): every keystroke recomputes the piece key (first 3 letters of the word with the smallest piece). It fetches that piece at once. The list is held back until the piece arrives or `BRAND_WAIT_MS` (4 s) passes. Offline, a new key waits the full 4 s ("Searching…"). The Scan button shares `coolingDown` with Search online.

### Approaches
1. **Small fixes in place.** Add a ~400 ms pause after the last keystroke before fetching. Skip the wait when `navigator.onLine` is false and the piece is not cached. Scan ignores the cooldown. Owner sees: fewer big downloads, instant offline rows. Pros: tiny, low risk. Cons: wait logic stays tangled in the component, so I-227 stays hard to test. Effort S.
2. **Pull the wait rule out, then fix.** Move "wait / gave up / failed / offline" into one small function in `brandedFoods.ts` (or a hook). Test it: waiting, gave up, failed, offline. Then add the pause, the offline skip and the Scan fix on top. Owner sees the same as (1). Pros: covers I-218, I-229, I-227 and I-230 together, and later tweaks are safe. Cons: touches the trickiest code, so the diff is bigger. Effort M. **Recommended:** the test is the safety net for the other two changes.
3. **Prefer the longest word.** When two words are typed, fetch only the piece for the longest word, not the smallest. Pros: avoids the 6 MB "cho" piece when "chocolate" follows. Cons: can pick a bigger piece than today, and the pause already covers most cases. Effort S. Not needed if the pause lands.

### Ideas you may not have thought of (optional)
- Show My Foods and generic rows at once, with brand foods "arriving" as a quiet line. This reverses the owner decision from workflow 46 (nothing jumps), so only if you want it.
- Skip the brand fetch on mobile data-saver or when the connection type is slow (browser hint).
- Start the pause shorter after 5+ letters, since the word is likely finished.
- Quietly pre-fetch the small pieces for the foods you log most (kept offline already).

### Watch-outs
- No product-rule issue. The pause only delays the same requests to our own site, so privacy is unchanged (still the first three letters of a word).
- The 4-second wait is an owner decision (workflow 46). Keep it online; change it only offline.
- `navigator.onLine` can say "online" on a dead link, so the 4 s fallback must stay.
- Wording such as "Brand foods need a connection…" already exists and is not new medical text.

## After build — 2026-12-13

**What landed:** a 0.4 s typing pause before brand parts are fetched, a 0.5 s offline wait, a tested `brandWaitState` rule, and a Scan button that never says "Wait…". Built and pushed, not yet online.

1. **Offline check against the saved list (I-316).** The 0.5 s offline wait is a guess; asking the cache directly would make saved parts answer at once and unsaved ones show the note, with no flash on a slow phone.
2. **Scan "one moment" line (I-317).** Scan now waits quietly out the rest of the 3 s gap; a short line after about 1 s would stop a tap feeling ignored.
3. **Real-phone check (I-318).** The browser run used a stand-in brand list; confirm on the iPhone that typing feels no slower and airplane mode feels quick.

**Felt off:** offline is "about 0.5 s", not "at once" as the plan said, so the plan's wording was slightly generous. The online wait also starts at the keystroke, so a fetch gets about 3.6 s.
