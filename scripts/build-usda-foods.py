"""Builds public/data/usda-foods.json from USDA FoodData Central "Survey Foods (FNDDS)" CSVs.

Usage: python3 -I scripts/build-usda-foods.py <unzipped FoodData_Central_survey_food_csv_DIR> <release-date>
Download: https://fdc.nal.usda.gov/download-datasets (Survey Foods, CSV). Public domain (CC0).
Each row: [name, kcal, protein g, carbs g, fat g, fiber g] per 100 g, then up to 5 [portion, grams] (workflow 65: everyday units first, tidied labels).
Steady IDs (workflow 63): `ids` (and `restaurantIds`) list each row's USDA FDC number, in row order; the app reads
them as "g<number>" (generic) and "r<number>" (restaurant). Rows themselves are unchanged, so older readers still work.

Restaurant foods (workflow 42): python3 -I scripts/build-usda-foods.py --restaurants <unzipped SR Legacy CSV DIR>
Download: https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip (public domain, CC0).
Adds the "Fast Foods" and "Restaurant Foods" categories to the existing file as a separate `restaurant` list
(same row format), with brand names tidied. The FNDDS `foods` list is left as it is.
"""
import collections, csv, json, os, re, sys

if len(sys.argv) > 1 and sys.argv[1] == '--restaurants':
    sr = sys.argv[2]
    BRANDS = {"McDONALD'S": "McDonald's", 'BURGER KING': 'Burger King', 'KFC': 'KFC', 'PIZZA HUT': 'Pizza Hut', 'POPEYES': 'Popeyes',
              "WENDY'S": "Wendy's", "WEND'YS": "Wendy's", "DENNY'S": "Denny's", 'TACO BELL': 'Taco Bell', 'SUBWAY': 'Subway',
              "APPLEBEE'S": "Applebee's", "DOMINO'S": "Domino's", 'CRACKER BARREL': 'Cracker Barrel', 'DIGIORNO': 'DiGiorno',
              "T.G.I. FRIDAY'S": "T.G.I. Friday's", 'LITTLE CAESARS': 'Little Caesars', 'ON THE BORDER': 'On The Border',
              'OLIVE GARDEN': 'Olive Garden', "CARRABBA'S ITALIAN GRILL": "Carrabba's Italian Grill", "PAPA JOHN'S": "Papa John's",
              'CHICK-FIL-A': 'Chick-fil-A', "ARBY'S": "Arby's"}
    KEEP_UPPER = {'BBQ', 'KFC', 'BLT'}
    KEEP_CAPITAL = {'Italian', 'Caesar', 'Buffalo', 'Alfredo', 'Parmesan', 'Cajun', 'Texas', 'Mexican', 'Philly', 'Hawaiian', 'Southern', 'Southwest', 'Original', 'Supreme'}

    def caps_word(w):
        """An all-caps product word in mixed case: BIG → Big, McGRIDDLES → McGriddles, M&M'S → M&M's, CROISSAN'WICH → Croissan'wich."""
        core = re.sub(r"[^A-Za-z]", '', w)
        if len(core) < 2 or not core.isupper() and not re.match(r"^Mc[A-Z]{2,}", w):
            return None
        if re.sub(r"[^A-Za-z]", '', w) in KEEP_UPPER:
            return w
        if '&' in w:
            return w.replace("'S", "'s")
        if w.startswith('Mc'):
            return 'Mc' + w[2].upper() + w[3:].lower()
        return w[0] + w[1:].lower()

    def tidy(name):
        # Generic chain rows: "Fast Foods, Fried Chicken, Breast, …" → "Fast foods, fried chicken, breast, …"
        name = re.sub(r'^Fast Foods?, (Fried Chicken|Pizza Chain), ([A-Z][a-z]+)?', lambda m: f'Fast foods, {m[1].lower()}, ' + (m[2] or '').lower(), name)
        brand = next((b for b in sorted(BRANDS, key=len, reverse=True) if name.startswith(b)), None)
        rest = name[len(brand):].lstrip(', ') if brand else name
        out = []
        for w in rest.split(' '):
            c = caps_word(w)
            if c is not None:
                out.append(c)
            elif brand and w[:1].isupper() and w[1:].islower() and re.sub(r"[^A-Za-z]", '', w) not in KEEP_CAPITAL:
                out.append(w.lower())
            else:
                out.append(w)
        rest = ' '.join(out)
        return f'{BRANDS[brand]}, {rest}' if brand else rest

    def label(amount, modifier):
        n = amount.rstrip('0').rstrip('.') if '.' in amount else amount
        m = modifier.strip()
        if m.startswith('serving '):
            return f'{n} serving ({m[8:]})'
        m = re.sub(r'^([a-z]+) \(?(\d[\d.]* oz)\)?$', r'\1 (\2)', m)  # "item 4.9 oz" → "item (4.9 oz)"
        return f'{n} {m}'

    WANT_SR = {'1008': 0, '1003': 1, '1005': 2, '1004': 3, '1079': 4}
    names = {r['fdc_id']: r['description'].strip() for r in csv.DictReader(open(os.path.join(sr, 'food.csv'), encoding='utf-8'))
             if r['food_category_id'] in ('21', '25')}
    nut = collections.defaultdict(lambda: [None] * 5)
    for r in csv.DictReader(open(os.path.join(sr, 'food_nutrient.csv'), encoding='utf-8')):
        i = WANT_SR.get(r['nutrient_id'])
        if i is not None and r['fdc_id'] in names:
            nut[r['fdc_id']][i] = float(r['amount'])
    portions = collections.defaultdict(list)
    for r in sorted(csv.DictReader(open(os.path.join(sr, 'food_portion.csv'), encoding='utf-8')), key=lambda r: int(r['seq_num'] or 0)):
        g = round(float(r['gram_weight'] or 0), 1)
        if r['fdc_id'] in names and g > 0 and r['modifier'].strip() and len(portions[r['fdc_id']]) < 4:
            portions[r['fdc_id']].append([label(r['amount'], r['modifier']), g])
    rows = []
    for fid, name in names.items():
        n = nut[fid]
        if n[0] is None:
            continue
        rows.append([tidy(name)] + [round(x or 0, 1) for x in n] + portions[fid] + [int(fid)])
    rows.sort(key=lambda r: r[0].lower())
    ids = [r.pop() for r in rows]
    assert len(set(ids)) == len(ids), 'duplicate FDC ids'
    for r in rows:
        assert r[0] and not any(b in r[0] for b in BRANDS if b != 'KFC'), r
        assert all(isinstance(x, (int, float)) and x >= 0 for x in r[1:6]), r
        assert all(p[0] and p[1] > 0 for p in r[6:]), r
    assert len(rows) > 400, len(rows)
    assert len({r[0] for r in rows}) == len(rows), 'duplicate names'
    path = 'public/data/usda-foods.json'
    data = json.load(open(path, encoding='utf-8'))
    data['restaurant'] = rows
    data['restaurantIds'] = ids
    data['restaurantSource'] = 'USDA FoodData Central, SR Legacy (2018), Fast Foods and Restaurant Foods'
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, separators=(',', ':'), ensure_ascii=False)
    print(len(rows), 'restaurant foods written')
    sys.exit(0)

src, release = sys.argv[1], sys.argv[2]
# FNDDS food_nutrient uses the legacy nutrient numbers.
WANT = {'208': 0, '203': 1, '205': 2, '204': 3, '291': 4}

foods = {r['fdc_id']: r['description'].strip() for r in csv.DictReader(open(os.path.join(src, 'food.csv'), encoding='utf-8'))}
nut = collections.defaultdict(lambda: [None] * 5)
for r in csv.DictReader(open(os.path.join(src, 'food_nutrient.csv'), encoding='utf-8')):
    i = WANT.get(r['nutrient_id'])
    if i is not None and r['fdc_id'] in foods:
        nut[r['fdc_id']][i] = float(r['amount'])
# Portions (workflow 65): keep the 5 most useful per food, everyday units first, with tidied labels.
MAX_PORTIONS = 5
LABEL_FIXES = [  # (pattern, replacement), applied in order; grams never change.
    (re.compile(r',? \(NFS\)|, NFS\b|\bNFS, '), ''),
    (re.compile(r', (dry|raw|in shell)\b'), r' \1'),
    (re.compile(r'^(.+?),? yields (.+)$'), r'\2 (from \1)'),  # "1 tablespoon dry yields 8 fl oz" → "8 fl oz (from 1 tablespoon dry)"
    # "1 oz yields" is what 1 oz becomes once prepared (about 20 g for raw meat), so it must not read as "1 oz".
    (re.compile(r'^(.+?),? yields$'), r'as eaten, from \1'),
]
ODD = re.compile(r'cubic inch|surface inch|linear inch|\byield|^as eaten|\(from |\bpots?\b', re.I)  # last resort
MEASURE = re.compile(r'^[\d/. -]+ ?(fl oz|oz|cups?|tablespoons?|teaspoons?|tbsp|tsp|pints?|quarts?|gallons?|ml|liters?|lbs?|pounds?)\b', re.I)

def tidy_label(d):
    for pat, rep in LABEL_FIXES:
        d = pat.sub(rep, d)
    return d.strip()

def rank(d):
    """0: things you count (1 banana, 1 medium, 1 slice); 1: kitchen measures (cup, fl oz, oz); 2: odd measures."""
    return 2 if ODD.search(d) else 1 if MEASURE.match(d) else 0

found = collections.defaultdict(list)
for r in csv.DictReader(open(os.path.join(src, 'food_portion.csv'), encoding='utf-8')):
    g, d = round(float(r['gram_weight'] or 0), 1), r['portion_description'].strip()
    # Skip unusable portions: zero weight after rounding, "Quantity not specified", recipe "Guideline amount" rows.
    if g > 0 and d and 'not specified' not in d.lower() and not d.startswith('Guideline'):
        found[r['fdc_id']].append((int(r['seq_num'] or 0), tidy_label(d), g))
portions = collections.defaultdict(list)
for fid, ps in found.items():
    seen, keep = set(), []
    for _, d, g in sorted(ps, key=lambda p: (rank(p[1]), p[0])):
        # Same label, or same weight in the same group ("1 fl oz (no ice)" / "1 fl oz (with ice)"), adds nothing.
        if d.lower() not in seen and (rank(d), g) not in seen:
            seen.update([d.lower(), (rank(d), g)]); keep.append([d, g])
    best = keep[:MAX_PORTIONS]
    # Always offer one kitchen measure (cup, fl oz, tablespoon...) when USDA has one, so drinks keep "1 cup".
    measure = min((p for p in keep if rank(p[0]) == 1), key=lambda p: ' cup' not in p[0], default=None)
    if measure and measure not in best:
        best[-1] = measure
    portions[fid] = best

rows = []
for fid, name in foods.items():
    n = nut[fid]
    if n[0] is None:
        continue
    rows.append([name] + [round(x or 0, 1) for x in n] + portions[fid] + [int(fid)])
rows.sort(key=lambda r: r[0].lower())
ids = [r.pop() for r in rows]
assert len(set(ids)) == len(ids), 'duplicate FDC ids'

# Validate before writing: a bad file must never ship.
for r in rows:
    assert r[0], r
    assert all(isinstance(x, (int, float)) and x >= 0 for x in r[1:6]), r
    assert all(p[0] and p[1] > 0 for p in r[6:]), r
    assert len(r) - 6 <= MAX_PORTIONS and len({p[0].lower() for p in r[6:]}) == len(r) - 6, r
    assert not any(re.search(r'\bNFS\b|yields', p[0]) for p in r[6:]), r
assert len(rows) > 1000, len(rows)

out = {'source': 'USDA FoodData Central, Survey Foods (FNDDS)', 'release': release, 'license': 'Public domain (CC0 1.0)', 'format': 2, 'foods': rows, 'ids': ids}
with open('public/data/usda-foods.json', 'w', encoding='utf-8') as f:
    json.dump(out, f, separators=(',', ':'), ensure_ascii=False)
print(len(rows), 'foods written')
