"""Extract the three case studies from the 2024 AirWatch workbook. Python 3.9+, openpyxl."""
import csv
import hashlib
import json
import sys
from datetime import datetime
from decimal import Decimal
from pathlib import Path
from openpyxl import load_workbook

URL = 'https://apps.epa.vic.gov.au/datavic/Data_Vic/AirWatch/2024_All_sites_air_quality_hourly_avg_AIR-I-F-V-VH-O-S1-DB-M2-4-0.xlsx'
PUBLISHED = '354980c237b222a49d1072b15d3837fab228e4506430c905a969ba0a6e786bcd'
SHEETS = ['Brighton_10007', 'Melbourne CBD_10239']
DATES = ['2024-05-19', '2024-05-22', '2024-05-24']
HERE = Path(__file__).resolve().parent


def require(condition, message):
    if not condition:
        raise ValueError(message)


def main(source):
    digest = hashlib.sha256(source.read_bytes()).hexdigest()
    if digest != PUBLISHED:
        print('Source file has changed. Do not replace the extract without review.', file=sys.stderr)
    wb = load_workbook(source, read_only=True, data_only=True)
    require(wb['Data Info Panel']['B15'].value == 'Validated data', 'Check validation status')
    m = next(r for r in wb['Metadata'].values if r[0] == 'SBPM25')
    require(m[1] == 'PM2.5' and m[5] == 'ug/m3', 'Check units and parameter')
    rows = []
    for sheet in SHEETS:
        stream = wb[sheet].values
        headers = next(stream)
        require(headers == ('datetime_AEST', 'datetime_local', 'location_id', 'location_name', 'SBPM25'), 'Check station columns')
        seen = set()
        for n, (standard, local, code, name, value) in enumerate(stream, 2):
            if str(local)[:10] not in DATES:
                continue
            when = datetime.fromisoformat(str(local))
            require(when.minute == when.second == 0 and str(local) == str(standard), 'Check local time')
            require(str(local) not in seen and f'{name}_{code}' == sheet, 'Duplicate or mismatched site')
            seen.add(str(local))
            if value is not None:
                v = Decimal(str(value))
                require(v.is_finite() and 0 <= v <= 25 and v*1000 == int(v*1000), 'Check precision or display range')
            rows.append([sheet, n, str(local), value])
        require(len(seen) == len(DATES)*24, 'Check coverage of source rows')
    wb.close()
    rows.sort(key=lambda r: (r[2], r[0]))
    raw = json.dumps(rows, ensure_ascii=False, separators=(',', ':'))
    script = 'const observations = ' + raw + ';\n'
    if digest != PUBLISHED:
        require((HERE/'data.js').read_text() == script, 'Selected readings changed')
    (HERE/'data.js').write_text(script)
    with (HERE/'observations.csv').open('w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow(['worksheet', 'source_row', 'datetime_local', 'SBPM25_ug_per_m3'])
        writer.writerows(rows)
    print('Wrote', len(rows), 'station-hour rows. Workbook SHA-256', digest)


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit('Pass the downloaded 2024 workbook as the only argument. Source: ' + URL)
    main(Path(sys.argv[1]))
