"""Small checks for scripts/build-usda-branded.py (workflow 44). Run: python3 -I scripts/test_build_usda_branded.py"""
import csv, importlib.util, io, json, os, sys, tempfile, zipfile

spec = importlib.util.spec_from_file_location('b', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build-usda-branded.py'))
b = importlib.util.module_from_spec(spec)
spec.loader.exec_module(b)

assert b.tidy_name('GREEK YOGURT, VANILLA') == 'Greek yogurt, vanilla'
assert b.tidy_name('Greek Yogurt') == 'Greek Yogurt'  # mixed case left alone
assert b.tidy_name('Plain Non- Fat Yogurt - 32 oz') == 'Plain Non-Fat Yogurt - 32 oz'
assert b.title_brand('CHOBANI') == 'Chobani' and b.title_brand('BEN AND JERRY') == 'Ben and Jerry' and b.title_brand('DiGiorno') == 'DiGiorno'
assert b.serving_label('1 container (128g)', 128, 'g') == '1 container (128g)'
assert b.serving_label('1 cup', 240, 'ml') == '1 cup (240 ml)'
assert b.serving_label('', 30, 'g') == '30 g'
assert b.norm_upc('00818290012289') == '818290012289' and b.upc_key('818290012289') == '228'
assert b.word_keys('Greek yogurt, vanilla', 'Chobani') == {'gre', 'yog', 'van', 'cho'}


def table(rows):
    out = io.StringIO()
    w = csv.DictWriter(out, fieldnames=list(rows[0]))
    w.writeheader()
    w.writerows(rows)
    return out.getvalue()


bf = lambda fid, upc, date, disc='': {'fdc_id': fid, 'brand_owner': 'X', 'brand_name': 'ACME', 'gtin_upc': upc, 'serving_size': '100',
                                      'serving_size_unit': 'ml', 'household_serving_fulltext': '', 'available_date': date, 'modified_date': '', 'discontinued_date': disc}
with tempfile.TemporaryDirectory() as d:
    z = os.path.join(d, 'FoodData_Central_branded_food_csv_2026-10-29.zip')
    with zipfile.ZipFile(z, 'w') as zf:
        zf.writestr('x/branded_food.csv', table([bf('1', '0012345678905', '2020-01-01'), bf('2', '12345678905', '2024-01-01'), bf('3', '999999999993', '2024-01-01', '2025-01-01'), bf('4', '', '2024-01-01')]))
        zf.writestr('x/food.csv', table([{'fdc_id': i, 'description': f'OAT DRINK {i}'} for i in '1234']))
        zf.writestr('x/food_nutrient.csv', table([{'fdc_id': i, 'nutrient_id': n, 'amount': a} for i in '1234' for n, a in (('1008', '50'), ('1003', '1.04'))]))
    out = os.path.join(d, 'out')
    sys.argv = ['b', z, out, '2026-10-29']
    b.main()
    m = json.load(open(os.path.join(out, 'manifest.json')))
    # Newest per barcode kept; discontinued dropped. Pieces in "<release>-s1" (workflow 63), never the old folder.
    assert m['release'] == '2026-10-29-s1' and m['format'] == 's1' and m['count'] == 2, m
    assert not os.path.exists(os.path.join(out, '2026-10-29')), 'old-format folder must not be written'
    rows = json.load(open(os.path.join(out, '2026-10-29-s1', 'oat.json')))
    # A row with a barcode is unchanged (its ID is the barcode); a row without one carries its FDC number.
    assert rows == [['Oat drink 2', 'Acme', 50, 1.0, 0, 0, 0, '12345678905', '100 ml', 100.0, 'ml'],
                    ['Oat drink 4', 'Acme', 50, 1.0, 0, 0, 0, '', '100 ml', 100.0, 'ml', 4]], rows
    assert json.load(open(os.path.join(out, '2026-10-29-s1', 'upc', '890.json')))[0][7] == '12345678905'
print('build-usda-branded checks passed')
