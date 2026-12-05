# 42 — Restaurant foods

## Opening ideas — 2026-12-05

**The request, restated:** Let the built-in food search find branded fast-food and restaurant items (the McDonald's hash brown that was missing this morning) from USDA's SR Legacy data, with no new outside calls.

### Approaches

1. **Merge into the existing file, with a source tag per item.** Build script adds the 421 SR Legacy foods (categories 21 and 25) to `usda-foods.json`; each row gets a small source/year marker. Owner sees one search box, brand items mixed in. Pros: no new loading code, one cache entry, works offline already. Cons: row format changes a little; the build script must handle two sources. Effort S–M.
2. **Second file, `usda-restaurant.json`, loaded alongside the first.** Owner sees the same thing. Pros: the FNDDS file is untouched and the restaurant list can be refreshed on its own; the note "USDA 2018" lives in the file header. Cons: second fetch to cache; search must join two lists. Effort M.
3. **Restaurant results only after a "Restaurants" chip is tapped.** Pros: generic searches stay clean. Cons: extra tap; the owner would not have found the hash brown by typing. Effort M.
4. **Hand-add only a short "top 30" list.** Pros: tiny. Cons: needs picking and upkeep; misses things. Effort S.

**Recommended: approach 1.** Same box, same offline path, and 421 rows is small (roughly 30–40 KB raw, about 10 KB gzipped, to be confirmed at build).

### Details to settle in the plan
- **Nutrient mapping (checked):** `nutrient.csv` confirms legacy numbers 208 energy (id 1008), 203 protein (1003), 205 carbs (1005), 204 fat (1004), 291 fibre (1079). Use these ids in `food_nutrient.csv`; missing fibre becomes 0 as the FNDDS build does.
- **Portions:** SR Legacy keeps them in `food_portion.csv` (e.g. "1 item", "1 sandwich"); copy them as `[label, grams]`, always keep the "100 g" fallback.
- **Name tidying:** "McDONALD'S, Hash Brown" becomes "McDonald's hash brown" (brand mixed-case map for about 15 brands, rest sentence case; drop trailing "NFY"-style codes if present). Brand first, so it ranks first.
- **Search:** the typed-plural rule already makes "mcdonalds" find "McDonald's". "kfc" works as is. Optional aliases: "mcds", "bk", "taco bell". Skip "mickey d's".
- **Source note:** show "USDA 2018 — menus change, check the label" under restaurant picks (and in the credit line). The wording is ours and factual, not medical.
- **Gaps to say plainly:** no Starbucks or Dunkin; some items are old recipes.

### Ideas you may not have thought of (optional)
- Tiny "restaurant" tag on those results so they are easy to tell apart.
- A "Not in the list? Add it to My Foods" link after an empty search.
- A test that every brand row has all five numbers and a sane kcal-to-macro match (pairs with I-25).

### Watch-outs
- Product rules fine: logging only, data stays on the device, no new outside calls, $0.
- Source is CC0, but still credit USDA FoodData Central SR Legacy (2018-04) in the file header and credit line.
- Values are old; never present them as current menu facts.
- Does not cover Starbucks-type items, so I-27 stays partly open.

## After-build ideas — 2026-12-05

**What landed:** 421 USDA 2018 fast-food and restaurant items are now in the built-in search, tagged "USDA 2018 — menus change"; "mcdonald hash brown" finds the hash brown (1 patty, 144 kcal). File grew 123 to 134 KB gzipped.

**Quick wins**
- Coffee chains (Starbucks, Dunkin) are still missing. The "Add to My Foods" link after an empty search (I-202) is the simplest way round, with no new source.
- Tidy the School Lunch rows that came in with the fast-food category; they are not restaurant items (I-205).
- You could check a few real McDonald's figures against a wrapper or the chain's own page (I-206).

**Follow-ups**
- Newer menu items will not be found. There is no free current source, so My Foods stays the answer; the "menus change" note says so.
- The separate "restaurant" tag (I-201) may be unneeded now the note shows on those rows.

**Felt off:** nothing serious. Kcal in some old recipes may differ from today's menus, which the note already says. "Menus change" does not say "check the label"; consider adding it if you want the stronger hint.
