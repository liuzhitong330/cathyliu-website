"""Regenerate data.js using Python 3.8+ and reproduce the key audit findings."""
import hashlib
import json
import sys
from collections import defaultdict
from pathlib import Path
from statistics import mean, stdev
from urllib.request import Request, urlopen

url = "https://www.itl.nist.gov/div898/handbook/datasets/MASS.DAT"
if len(sys.argv) > 1:
    raw = Path(sys.argv[1]).read_bytes()
else:
    req = Request(url, headers={"User-Agent": "NIST-record-review/1.0 (educational data check)"})
    with urlopen(req, timeout=30) as response:
        raw = response.read()
# Accept a transport change between CRLF and LF, but no changes to the data.
normal = raw.replace(b"\r\n", b"\n").replace(b"\n", b"\r\n")
assert hashlib.sha256(normal).hexdigest() == "a6af3a1bcc44ef189dcd184ccef3d36c2d0bdfc5b5a44e6d02ce31f27e0260d5"
rows = []
for i, line in enumerate(raw.decode("ascii").splitlines()[25:], 1):
    date, check_id, value, balance, residual_sd, design = line.split()
    assert (check_id, balance, design) == ("41.", "12.", "41.")
    assert float(residual_sd) > 0
    rows.append([date, float(value), float(residual_sd)])
assert len(rows) == 217
assert sorted(rows, key=lambda r: r[0]) == rows
assert sum(float(r[0]) < 85 for r in rows) == 99
for n in (99, 117):
    baseline = [r[1] for r in rows[:n]]
    centre, spread = mean(baseline), stdev(baseline)
    groups = defaultdict(list)
    flagged = []
    for i, (date, value, _) in enumerate(rows[n:], n+1):
        groups[date].append(i)
        if abs(value - centre) > 3 * spread:
            flagged.append(i)
    assert flagged == [154, 179]
    assert groups["86.511"] == [153, 154]
    assert sum(len(v) > 1 for v in groups.values()) == 15
    assert len(rows)-n-len(groups) == 18
    assert set(flagged).intersection(g[0] for g in groups.values()) == {179}
    assert set(flagged).intersection(g[-1] for g in groups.values()) == {154,179}
    print(n, centre, spread, flagged, len(groups))
out = "const massChecks = " + json.dumps(rows, separators=(",", ":")) + ";\n"
Path(__file__).with_name("data.js").write_text(out, encoding="utf-8")
