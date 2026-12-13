"""Builds the USDA Branded Foods pieces for Steady's food search (workflow 44).

Usage: python3 -I scripts/build-usda-branded.py <FoodData_Central_branded_food_csv_*.zip> <out dir> <YYYY-MM-DD release> [--stats]
Download: https://fdc.nal.usda.gov/download-datasets (Branded Foods, CSV). Public domain (CC0).
Reads the zip directly (no unzip). Writes into <out dir>:
  manifest.json                                 {release, count, pieces: {key: [parts, bytes]}, upc: [keys]}
  <release>/<3 letters>.json (or -1, -2 …)      name pieces: every food under each word's first 3 letters
  <release>/upc/<3 digits>.json                 barcode pieces, keyed by digits 2–4 from the end of the barcode
The release date is in the piece paths, so a phone never mixes pieces from two releases.
Each row: [name, brand, kcal, protein g, carbs g, fat g, fiber g, barcode, serving label, serving amount, 'g' or 'ml']
(values per 100 g, or per 100 ml for drinks), plus the USDA FDC number as a 12th item on rows with no barcode.
Steady IDs (workflow 63): "u<barcode>", or "b<FDC number>" when there is no barcode, so most rows carry no extra bytes.
Pieces go in "<release>-s1" (format s1), so a phone holding older pieces never mixes them with these. Discontinued and no-calorie rows are dropped;
one row per barcode (newest wins).
"""
import csv, io, json, os, re, sys, zipfile

PIECE_CAP = 450_000  # bytes per name piece before it is split (aim: under ~500 KB each)
NUTRIENTS = {'1008': 0, '1003': 1, '1005': 2, '1004': 3, '1079': 4}  # kcal, protein, carbs, fat, fiber
SKIP_WORDS = {'with', 'and', 'the', 'of', 'in', 'for', 'or', 'to', 'a', 'an', 'on', 'oz', 'lb', 'ct', 'pk', 'g', 'ml'}
SMALL = {'and', 'or', 'of', 'with', 'in', 'the', 'a', 'an', 'for', 'on', 'to'}
csv.field_size_limit(10_000_000)


def rows(z, suffix):
    name = next(n for n in z.namelist() if n.endswith('/' + suffix) or n == suffix)
    with z.open(name) as f:
        yield from csv.DictReader(io.TextIOWrapper(f, encoding='utf-8', newline=''))


def title_brand(s):
    """'CHOBANI' → 'Chobani'; mixed-case brands are kept as written ('DiGiorno')."""
    s = re.sub(r'\s+', ' ', s).strip()
    if not s or not s.isupper():
        return s
    return ' '.join(w.lower() if i and w.lower() in SMALL else w[:1] + w[1:].lower() for i, w in enumerate(s.split(' ')))


def tidy_name(s):
    """Shouty USDA descriptions in sentence case: 'GREEK YOGURT, VANILLA' → 'Greek yogurt, vanilla'."""
    s = re.sub(r'\s+', ' ', s).strip()
    s = re.sub(r'(?<=[A-Za-z])- (?=[A-Za-z])', '-', s)  # "Non- Fat" → "Non-Fat"
    if s.isupper():
        s = s.lower()
        s = s[:1].upper() + s[1:]
    return s


def serving_label(house, size, unit):
    """'1 container (128g)' stays as it is (it already states 128 g); '1 cup' becomes '1 cup (240 ml)'."""
    amount = f'{size:g} {unit}'
    if not house or house == amount:
        return amount
    if re.search(rf'(^|[^\d.]){re.escape(f"{size:g}")}\s*{unit}\b', house):
        return house
    return f'{house} ({amount})'


def num(v):
    try:
        x = float(v)
    except ValueError:
        return None
    return x if x >= 0 else None


def r1(x):
    return round(x, 1) if x is not None else 0


def norm_upc(v):
    d = re.sub(r'\D', '', v or '').lstrip('0')
    return d if 6 <= len(d) <= 14 else ''


def upc_key(d):
    return d.zfill(4)[-4:-1]


FORMAT = 's1'  # row format; bump it when the row shape changes, so phones fetch fresh pieces
KEY_LEN = 3  # 3 letters keep the biggest piece ("che") near 6 MB; 2 letters made "ch" 17 MB (measured 2026-12-06)


def word_keys(*texts):
    keys = set()
    for t in texts:
        for w in re.findall(r"[a-z0-9]+", t.lower()):
            if len(w) >= KEY_LEN and w not in SKIP_WORDS:
                keys.add(w[:KEY_LEN])
    return keys


def main():
    zpath, out = sys.argv[1], sys.argv[2]
    args = [a for a in sys.argv[3:] if not a.startswith('--')]
    release = re.fullmatch(r'\d{4}-\d{2}-\d{2}', args[0]) if args else None
    if not release:
        sys.exit('Give the USDA release date (YYYY-MM-DD): it names the piece folder, which phones keep for good.')
    z = zipfile.ZipFile(zpath)

    # 1. Branded details: keep the newest live row per barcode.
    best = {}  # upc → (date, fdc_id, row-start)
    for r in rows(z, 'branded_food.csv'):
        if (r.get('discontinued_date') or '').strip():
            continue
        upc = norm_upc(r.get('gtin_upc'))
        brand = title_brand(r.get('brand_name') or r.get('brand_owner') or '')
        unit = (r.get('serving_size_unit') or '').strip().lower()
        size = num(r.get('serving_size') or '')
        house = re.sub(r'\s+', ' ', (r.get('household_serving_fulltext') or '')).strip().lower()
        serving = None
        if size and unit in ('g', 'grm', 'ml', 'mlt'):
            u = 'ml' if unit in ('ml', 'mlt') else 'g'
            serving = [serving_label(house, size, u), round(size, 1), u]
        date = r.get('available_date') or r.get('modified_date') or ''
        key = upc or f"id{r['fdc_id']}"
        prev = best.get(key)
        if prev is None or (date, r['fdc_id']) > (prev[0], prev[1]):
            best[key] = (date, r['fdc_id'], brand, upc, serving)
    keep = {v[1]: v for v in best.values()}

    # 2. Names.
    names = {}
    for r in rows(z, 'food.csv'):
        if r['fdc_id'] in keep:
            names[r['fdc_id']] = tidy_name(r.get('description') or '')

    # 3. Nutrients per 100 g / 100 ml.
    vals = {}
    for r in rows(z, 'food_nutrient.csv'):
        i = NUTRIENTS.get(r['nutrient_id'])
        if i is None or r['fdc_id'] not in keep:
            continue
        v = num(r.get('amount') or '')
        if v is None:
            continue
        vals.setdefault(r['fdc_id'], [None] * 5)[i] = v

    # 4. Rows, deduped on identical name + brand + numbers.
    seen, out_rows = set(), []
    for fid, (_, _, brand, upc, serving) in keep.items():
        n, v = names.get(fid), vals.get(fid)
        if not n or not v or v[0] is None or v[0] > 950:
            continue
        row = [n, brand, round(v[0]), r1(v[1]), r1(v[2]), r1(v[3]), r1(v[4]), upc] + (serving or ['', 0, 'g']) + ([] if upc else [int(fid)])
        sig = (n.lower(), brand.lower(), tuple(row[2:7]))
        if sig in seen and not upc:
            continue
        seen.add(sig)
        out_rows.append(row)
    out_rows.sort(key=lambda r: (r[0].lower(), r[1].lower()))

    # 5. Pieces, in a folder named after the release.
    rel = release[0] + '-' + FORMAT
    top, out = out, os.path.join(out, rel)
    os.makedirs(os.path.join(out, 'upc'), exist_ok=True)
    by_key, by_upc = {}, {}
    for row in out_rows:
        for k in word_keys(row[0], row[1]):
            by_key.setdefault(k, []).append(row)
        if row[7]:
            by_upc.setdefault(upc_key(row[7]), []).append(row)
    dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    pieces, total = {}, 0
    for k, rs in sorted(by_key.items()):
        parts, cur, size = [], [], 0
        for row in rs:
            b = len(dump(row).encode()) + 1
            if cur and size + b > PIECE_CAP:
                parts.append(cur); cur, size = [], 0
            cur.append(row); size += b
        parts.append(cur)
        nbytes = 0
        for i, p in enumerate(parts):
            data = dump(p).encode()
            nbytes += len(data)
            with open(os.path.join(out, f'{k}.json' if len(parts) == 1 else f'{k}-{i + 1}.json'), 'wb') as f:
                f.write(data)
        pieces[k] = [len(parts), nbytes]
        total += nbytes
    upc_total = 0
    for k, rs in sorted(by_upc.items()):
        data = dump(rs).encode()
        upc_total += len(data)
        with open(os.path.join(out, 'upc', f'{k}.json'), 'wb') as f:
            f.write(data)
    manifest = {'release': rel, 'format': FORMAT, 'count': len(out_rows), 'pieces': pieces, 'upc': sorted(by_upc)}
    with open(os.path.join(top, 'manifest.json'), 'w') as f:
        f.write(dump(manifest))

    if '--stats' in sys.argv:
        biggest = max(pieces.items(), key=lambda kv: kv[1][1])
        print(json.dumps({'items': len(out_rows), 'name_pieces_bytes': total, 'upc_bytes': upc_total,
                          'files': sum(p[0] for p in pieces.values()) + len(by_upc) + 1,
                          'keys': len(pieces), 'biggest_key': biggest[0], 'biggest_key_parts_bytes': biggest[1],
                          'with_barcode': sum(1 for r in out_rows if r[7])}, indent=1))


if __name__ == '__main__':
    main()
