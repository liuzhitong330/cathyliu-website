(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const source = fieldRecords.map(([season, label, species, island], i) =>
    ({ season, label, species, island, row: i + 1 }));
  const labels = [...new Set(source.map(r => r.label))].sort((a,b) => a.localeCompare(b, 'en', {numeric:true}));
  const counting = new Map(labels.map(k => [k, source.filter(r => r.label === k).length]));
  for (const label of labels) {
    const n = counting.get(label);
    $('label').add(new Option(label + ' · ' + n + (n === 1 ? ' row' : ' rows'), label));
  }
  $('label').value = 'N38A1';
  let groups, manifest, bySeason, changed, keyOf;
  function group() {
    bySeason = $('key').value === 'season';
    changed = $('scenario').value === 'swap';
    keyOf = r => bySeason ? r.season + '/' + r.label : r.label;
    manifest = source.slice();
    if (changed) manifest[78] = source[166];
    const map = new Map();
    const bucket = r => {
      const key = keyOf(r);
      if (!map.has(key)) map.set(key, { key, expected: [], actual: [] });
      return map.get(key);
    };
    source.forEach(r => bucket(r).expected.push(r));
    manifest.forEach((r,i) => bucket(r).actual.push(i + 1));
    groups = [...map.values()];
    for (const g of groups) {
      const n = g.expected.length, m = g.actual.length;
      g.status = n !== m ? 'exception' : n > 1 ? 'ambiguous' : 'unique';
      g.message = n > m ? 'Missing' : n < m ? 'Repeated' : n > 1 ? 'Ambiguous' : 'One to one';
      g.priority = {exception:1, ambiguous:2, unique:3}[g.status];
    }
    groups.sort((a,b) => a.priority - b.priority || a.expected[0].row - b.expected[0].row);
    const totals = {exception:0, ambiguous:0, unique:0};
    $('strip').replaceChildren();
    for (const r of source) {
      const g = map.get(keyOf(r));
      totals[g.status]++;
      const mark = document.createElement('i');
      mark.className = g.status;
      $('strip').append(mark);
    }
    $('tally').innerHTML = '<span class="exception">' + totals.exception + ' unequal counts</span>' +
      '<span class="ambiguous">' + totals.ambiguous + ' ambiguous</span><span>' + totals.unique + ' one to one</span>';
    let head, note;
    if (totals.exception) {
      head = 'Two records need a closer look.';
      note = 'PAL0809 / N38A1 is missing. PAL0708 / N38A1 appears twice. Check dispatch lines 79 and 167 against the original register.';
    } else if (totals.ambiguous) {
      head = 'All 190 label counts agree. Only 76 rows match uniquely.';
      note = (changed ? 'The replacement passes this check. ' : 'Even the exact copy leaves the same uncertainty. ') +
        'Include the season to distinguish the 268 entries that share a label.';
    } else {
      head = 'All 344 entries match one to one.';
      note = 'The exact copy agrees on every season and label. Use the altered manifest to test whether the same rule finds the replacement.';
    }
    $('result').innerHTML = '<p>' + head + '</p><p class="small">' + note + '</p>';
    $('exportNote').textContent = groups.length + ' keys · all 344 register rows';
    inspect();
  }
  function inspect() {
    const label = $('label').value;
    const selected = groups.filter(g => g.expected.some(r => r.label === label));
    const rows = source.filter(r => r.label === label);
    const text = selected.map(g =>
      '<tr class="' + (g.status === 'exception' ? 'flag' : '') + '"><td>' + g.expected.map(r =>
        r.season + '<span>Row ' + r.row + '</span>').join('') + '</td><td>' +
        (g.actual.join(', ') || 'None') + '</td><td>' + g.message + '</td></tr>').join('');
    const note = rows.map(r => 'Row ' + r.row + ' · ' + r.species.replace('Adelie','Adélie') + ', ' + r.island).join(' &nbsp; / &nbsp; ');
    const explanation = bySeason ? 'Each season is checked separately.' : 'The matching rule ignores season, so only the combined count is checked.';
    $('details').innerHTML = '<table aria-label="Register and dispatch comparison for ' + label +
      '"><thead><tr><th>Register</th><th>Dispatch lines</th><th>Result</th></tr></thead><tbody>' + text +
      '</tbody></table><p class="small">' + explanation + '</p><p class="small">' + note + '</p>';
  }
  function download() {
    const data = [['simulated_manifest','match_rule','priority','key','result','register_count','dispatch_count','register_rows','dispatch_lines','source_seasons','source_label','recommended_review']];
    for (const g of groups) {
      data.push([changed ? 'replace_line_79_with_167' : 'exact_copy', bySeason ? 'season_and_label' : 'label_only',
        g.priority, g.key, g.message, g.expected.length, g.actual.length, g.expected.map(r => r.row).join('|'),
        g.actual.join('|'), g.expected.map(r => r.season).join('|'), g.expected[0].label,
        g.status === 'exception' ? 'Reconcile original and dispatch records' :
        g.status === 'ambiguous' ? 'Include season before linking' : 'Counts agree at selected key']);
    }
    const csv = data.map(row => row.map(v => '"' + String(v).replaceAll('"','""') + '"').join(',')).join('\r\n') + '\r\n';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
    a.download = 'handoff-' + $('scenario').value + '-' + $('key').value + '.csv';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  $('label').addEventListener('change', inspect);
  $('key').addEventListener('change', group);
  $('scenario').addEventListener('change', group);
  $('export').addEventListener('click', download);
  group();
  $('interactive').hidden = false;
})();
