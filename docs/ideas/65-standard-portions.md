# 65 — Standard portions

## Opening ideas — 2026-12-14

**The request, restated:** Give every food in Steady a short, clean set of common portions (1 cup, 1 slice, 1 medium) so logging an amount is one tap, and so a later photo feature has sizes to work from.

### What the code already does (important)
- Portions are **not new**. `scripts/build-usda-foods.py` already copies up to 4 USDA household portions per food (from `food_portion.csv`) into each row, and `portionsOf` in `src/lib/foodSearch.ts` always adds "100 g". The Food sheet shows them as chips.
- So the real gap is **quality and coverage**, not existence: some foods probably have none (only "100 g"), labels can be odd ("1 cup, chopped" vs "Quantity..."), the cap of 4 may cut the useful one, and there is no ranking of "the one people actually use". Brand rows carry only their label serving.
- First job before any build: measure it (how many foods have only "100 g"; how many labels look odd).

### Approaches
1. **Tidy what USDA gives (build script only).** Better choice and order of the 4 portions: drop odd ones, put the most common first (cup, slice, piece, medium), clean the wording ("1 cup, sliced"), keep gram weights. Owner sees: better chips, same app. Pros: no new data source, public domain, size roughly unchanged. Cons: foods USDA has no portions for stay bare. Effort S–M.
2. **Fill gaps with category defaults.** For foods with no portion, give a standard by food type (bread: 1 slice; fruit: 1 medium; liquids: 1 cup) using USDA's own gram weights for similar foods. Pros: nearly every food gets a chip. Cons: a wrong default looks exact; must be tagged as "typical" and be easy to override. Effort M.
3. **Brand rows: add "1 serving" plus 100 g as a standard pair, and parse the label serving ("2 tbsp (30 g)") into grams.** Pros: brands become consistent with generic foods. Cons: label text is messy; size grows with 436k rows, so test carefully. Effort M.
4. **Learn your usual portion.** Remember the amount you last used per food and show it first ("Your usual: 1 slice"). Pros: tiny, private, fits the "grows with use" step. Cons: needs `db.ts` change and backup/restore check; does nothing for first-time foods. Effort M.

### Recommendation
**1, then 2 in the same change if the measurement shows many bare foods; 3 and 4 as later steps.** Reason: it improves what every user sees with no new data source and almost no size growth. Keep brands (large) untouched this time.

### Fresh ideas (optional)
- A small "photo size" field per food later: a plain-words size cue ("fist", "deck of cards") shown beside a portion. Needs sourced wording.
- Show the gram weight quietly next to each chip ("1 slice · 28 g") so the number is never hidden.
- Quick "½ / 1 / 1½" multiplier (already there for servings) applied to the chosen portion, so "1½ cups" is two taps.
- A build-time report listing foods still missing a portion, kept under `docs/` for the owner to scan.

### Open questions for the owner
1. Is a "typical" default for foods USDA has no portion for acceptable, if clearly tagged as typical?
2. Keep the cap at 4 portions per food, or allow up to 6 if size stays tiny?
3. Brands now or later? (They are most of the data size.)
4. Should "your usual portion" go in this change or the next?

### Watch-outs
- Logs only: no portion is ever a suggested amount to eat; wording stays "typical size", never "recommended".
- Any wording about portion sizes for GLP-1 eating needs sourced wording; none is proposed here.
- Gram weights are public-domain USDA; do not copy Open Food Facts rows (licence still unchecked, I-323).
- Size and $0: measure the deployed `usda-foods.json` before and after; fits the existing piece-by-piece loading.
- Changing the row format means bumping the format number and keeping old My Foods and logs readable; no database change in approaches 1–3.

## Measured (main session, 14 Dec)
- Generic list: 5,431 foods. 55 have no portion, and all of those are "as ingredient" or "for use on a sandwich" rows. 1,778 have only one portion (1,163 of them "1 cup"), 1,196 have two, 624 three, 1,778 four.
- Restaurant list: 421 foods; 4 have none, and the rest have exactly one ("1 serving").
- 258 foods offer only oz, cubic-inch or surface-inch measures (e.g. "1 cubic inch" cheese, "1 oz yields").
- Labels are messy: 1,046 different labels, such as "1 fl oz (no ice)", "1 miniature/slider", "1 cup, NFS", "1 oz yields".
- The cap of 4 cuts real portions. In FNDDS, 1,866 foods have 5 or more (193 have 10+), and "1 medium" or "1 slice" can fall past the cap. Most foods with one portion lost their second to the "Quantity not specified" filter.
- Conclusion: coverage is not the gap; choice and wording are. Approach 1 (tidy and pick the best portions in the build) covers almost everything. Approach 2 (typical defaults) would only add to the 55 ingredient rows and the 258 oz-only foods.
