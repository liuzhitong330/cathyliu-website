"""Rebuild data.js from a pinned CC0 source. Python 3, standard library."""
import csv
import hashlib
import io
import json
import pathlib
import sys
import urllib.request
from collections import Counter

REV = '8957207b78d6ccd1b4654a9dd9c9041b657478ab'
URL = f'https://raw.githubusercontent.com/allisonhorst/palmerpenguins/{REV}/inst/extdata/penguins_raw.csv'
raw = pathlib.Path(sys.argv[1]).read_bytes() if len(sys.argv) > 1 else urllib.request.urlopen(URL, timeout=45).read()
assert hashlib.sha256(raw).hexdigest() == '144f623143c9360fd77322a4f86acb06dc198814dbd2669724c63e6457b907bd'
source = list(csv.DictReader(io.StringIO(raw.decode())))
rows = [[r['studyName'], r['Individual ID'], r['Species'].split()[0], r['Island']] for r in source]
assert len(rows) == 344 and all(all(v not in ('', 'NA') for v in row) for row in rows)
assert Counter(Counter(r[1] for r in rows).values()) == {1: 76, 2: 74, 3: 40}
assert len({tuple(r[:2]) for r in rows}) == 344
assert [i for i, r in enumerate(rows, 1) if r[1] == 'N38A1'] == [79, 167, 271]
dispatch = rows.copy()
dispatch[78] = rows[166]
assert Counter(r[1] for r in rows) == Counter(r[1] for r in dispatch)
assert Counter(tuple(r[:2]) for r in rows) - Counter(tuple(r[:2]) for r in dispatch) == {('PAL0809','N38A1'): 1}
assert Counter(tuple(r[:2]) for r in dispatch) - Counter(tuple(r[:2]) for r in rows) == {('PAL0708','N38A1'): 1}
pathlib.Path(__file__).with_name('data.js').write_text('const fieldRecords = ' + json.dumps(rows, separators=(',', ':')) + ';\n')
print('344 rows, 190 labels, 344 season-label pairs. Simulated omission and repeat confirmed.')
