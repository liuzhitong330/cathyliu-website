"""Rebuild the public exhibit from the Zenodo metadata ZIP, using Python 3.9+."""
from collections import Counter, defaultdict
from csv import DictReader, writer
from hashlib import sha256
from io import TextIOWrapper
from json import dumps
from pathlib import Path
from sys import argv
from zipfile import ZipFile

SOURCE = 'https://zenodo.org/records/21797920/files/TQA_BreastIHC_manifest_bundle.zip?download=1'
DIGEST = 'f794c407e3a0f77a4e6d407304d6ff88433999e000e376d9ae6c4c38fc1dd0ec'
ROOT = Path(__file__).resolve().parent
ORDER = ['H&E', 'ER', 'PR', 'HER2', 'Ki-67']
EXAMPLES = ['2R5P', 'KHLK', 'E5VP', 'PIRQ']


def check(condition, message):
    if not condition:
        raise ValueError(message)


def read(bundle, name):
    with TextIOWrapper(bundle.open(name), encoding='utf8') as f:
        return list(DictReader(f))


def save(name, header, rows):
    with (ROOT / name).open('w', newline='', encoding='utf8') as f:
        out = writer(f)
        out.writerow(header)
        out.writerows(rows)


def main(path):
    check(sha256(path.read_bytes()).hexdigest() == DIGEST, 'Unexpected archive. Review the version.')
    with ZipFile(path) as bundle:
        fields = read(bundle, 'patch_manifest.csv')
        published = read(bundle, 'case_marker_counts.csv')
    counts = defaultdict(Counter)
    selected = []
    all_ids = set()
    for line, row in enumerate(fields, 2):
        group, item, label = (row[key] for key in ('case_alias', 'patch_alias', 'marker'))
        check(group.startswith('TQA_BC_') and item.startswith('TQA_PATCH_'), 'Check aliases')
        check(item not in all_ids and label in ORDER, 'Check field identity and label')
        all_ids.add(item)
        counts[group][label] += 1
        if group[7:11] in EXAMPLES:
            selected.append([line, group, item, label])
    reference = {(r['case_alias'], r['marker']): int(r['patch_count']) for r in published}
    observed = {(k, marker): n for k, c in counts.items() for marker, n in c.items()}
    check(len(reference) == len(published) and observed == reference, 'Source tables disagree')
    check(len(counts) == 51 and len(fields) == 1901, 'Unexpected dimensions')
    check(len({k[7:11] for k in counts}) == 51 and len(selected) == 52, 'Check example codes')
    profiles = [[k, *[counts[k][m] for m in ORDER]] for k in sorted(counts)]
    for signature in (lambda r: sum(r[1:]), lambda r: tuple(r[1:])):
        freq = Counter(map(signature, profiles))
        print(sum(n for n in freq.values() if n > 1), 'groups share a signature')
    save('groups.csv', ['case_alias', *ORDER], profiles)
    save('fields.csv', ['source_line', 'case_alias', 'patch_alias', 'marker'], selected)
    data = dict(markers=ORDER, groups=profiles, fields=selected)
    (ROOT / 'data.js').write_text('const archive = ' + dumps(data, separators=(',', ':')) + ';\n', encoding='utf8')


if __name__ == '__main__':
    if len(argv) != 2:
        raise SystemExit('Pass a local copy of ' + SOURCE)
    main(Path(argv[1]))
