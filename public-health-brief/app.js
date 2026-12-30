(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const stations = ['Brighton', 'Melbourne CBD'];
  const mean = values => values.length
    ? (values.reduce((sum, v) => sum + Math.round(v * 1000), 0) / (1000 * values.length)).toFixed(2)
    : null;
  let reviewNote = '';
  function render() {
    const date = $('date').value;
    const label = $('date').selectedOptions[0].textContent;
    const matched = document.querySelector('[name=mode]:checked').value === 'matched';
    const rows = stations.map(site => observations.filter(r => r[0].split('_')[0] === site && r[2].startsWith(date)));
    const shared = rows[0].map((r, i) => r[3] !== null && rows[1][i][3] !== null);
    const n = shared.filter(Boolean).length;
    const raw = rows.map(site => site.map(r => r[3]).filter(v => v !== null));
    const common = rows.map(site => site.filter((r, i) => shared[i]).map(r => r[3]));
    const selected = matched ? common : raw;
    const [b, c] = common.map(mean);
    const [allB, allC] = raw.map(mean);
    const first = rows[0][0][1], last = rows[0][23][1];
    const full = n === 24;
    const empty = n === 0;
    const hours = full ? '00:00 to 23:00' : '15:00 to 23:00';
    const trace = 'Brighton_10007 and Melbourne CBD_10239, rows ' + first + '–' + last + ', columns B and E.';
    const units = 'µg/m³';
    $('chart').replaceChildren();
    const descriptions = [];
    rows.forEach((row, k) => {
      const avg = mean(selected[k]);
      const result = (avg === null ? 'No average' : avg + ' ' + units) + ' · ' + selected[k].length + ' of 24 hours';
      descriptions.push(stations[k] + ', ' + result + '.');
      const keys = document.createElement('div');
      keys.className = 'keys';
      keys.innerHTML = '<strong>' + stations[k] + '</strong><span>' + result + '</span>';
      const plot = document.createElement('div');
      plot.className = 'plot';
      row.forEach((item, i) => {
        const mark = document.createElement('span');
        const v = item[3];
        mark.className = v === null ? 'gap' : (matched && !shared[i] ? 'bar excluded' : 'bar');
        if (v !== null) mark.style.setProperty('--h', (100 * v / 25) + '%');
        mark.title = item[2].slice(11,16) + ' · ' + (v === null ? 'No reading' : v.toFixed(3) + ' ' + units);
        plot.append(mark);
      });
      const ticks = document.createElement('div');
      ticks.className = 'ticks';
      for (const hour of [0, 4, 8, 12, 16, 20, 23]) {
        const cell = document.createElement('span');
        cell.style.gridColumnStart = hour + 1;
        cell.textContent = String(hour).padStart(2, '0');
        ticks.append(cell);
      }
      $('chart').append(keys, plot, ticks);
    });
    $('missing').hidden = full;
    $('unused').hidden = !matched || full;
    $('description').textContent = 'Hourly PM2.5 on ' + label + ', in micrograms per cubic metre. ' +
      descriptions.join(' ') + ' Both sites reported ' + n + ' matching hours. Exact readings follow in the table.';
    $('caption').textContent = label + ' · PM2.5 in ' + units;
    $('readings').replaceChildren();
    rows[0].forEach((item, i) => {
      const tr = document.createElement('tr');
      const td = cell => cell[3] === null ? '<td><span aria-hidden="true">—</span><span class="sr">No reading</span></td>' : '<td>' + cell[3].toFixed(3) + '</td>';
      tr.innerHTML = '<th scope="row">' + item[2].slice(11,16) + '</th>' + td(item) + td(rows[1][i]) + '<td>' + item[1] + '</td>';
      $('readings').append(tr);
    });
    let title, explanation;
    if (full) {
      title = 'All 24 hours match on ' + label + '.';
      explanation = 'Both views give the same result. The Brighton station averaged ' + b + ' ' + units + ' and Melbourne CBD averaged ' + c + ' ' + units + '. The difference describes these two monitors on one date.';
    } else if (empty) {
      title = 'There are no shared readings on ' + label + '.';
      explanation = 'Brighton averaged ' + allB + ' ' + units + ' over 24 hours. The CBD column is blank for the entire day. A blank cannot be treated as zero, so there is no comparison to report.';
    } else if (matched) {
      title = 'Melbourne CBD had the higher average in the nine shared hours.';
      explanation = 'For the hours labelled 15:00 to 23:00, the CBD averaged ' + c + ' ' + units + ' and Brighton averaged ' + b + ' ' + units + '. The earlier Brighton readings are greyed out. The missing CBD hours leave the full-day comparison unresolved.';
    } else {
      title = 'Brighton appears higher, but the two averages cover different hours.';
      explanation = 'The comparison puts Brighton’s 24 hours (' + allB + ' ' + units + ') alongside just nine in the CBD (' + allC + ' ' + units + '). Select “Hours in common” to see what changes when the times match.';
    }
    $('finding').innerHTML = '<p>' + title + '</p><p>' + explanation + '</p>';
    const summary = empty ? 'The two monitors cannot be compared on ' + label + '.'
      : 'On ' + label + ', the ' + n + ' matching hourly readings averaged ' + b + ' ' + units + ' in Brighton and ' + c + ' ' + units + ' in Melbourne CBD.';
    const messages = {
      public: empty ? ['What did the monitors record on ' + label + '?', 'The Brighton monitor recorded fine particles throughout the day, averaging ' + allB + ' micrograms per cubic metre. The Melbourne CBD record has no readings for this date, so we cannot say which monitor had the higher average.']
        : ['What did the two monitors record on ' + label + '?', 'Fine particle levels averaged ' + c + ' micrograms per cubic metre in Melbourne CBD and ' + b + ' in Brighton ' + (full ? 'across all 24 hours. These readings describe conditions at the two monitors on that day.' : 'across nine hourly readings, the first labelled 3 pm and the last 11 pm. Earlier readings are missing from the CBD record, so we can’t compare the full day.')],
      executive: [empty ? 'Leave the comparison out of the briefing.' : full ? 'Report the date and both station names.' : 'Limit the comparison to the nine shared hours.',
        summary + (empty ? ' The CBD station has no reported values. The 24 Brighton readings averaged ' + allB + ' ' + units + '.' : full ? ' Both station records cover the full day. One day cannot establish a trend.' : ' The CBD record has no values before 15:00. A statement about the whole day would go beyond the evidence.')],
      technical: ['PM2.5 · ' + label + ' · local time', 'Brighton reported ' + raw[0].length + '/24 hourly values and Melbourne CBD reported ' + raw[1].length + '/24. ' +
        (empty ? 'No timestamps can be paired. Brighton’s unpaired mean is ' + allB + ' ' + units + '. Do not impute the missing CBD series.' : 'Restricting both means to the ' + n + ' common timestamps (' + hours + ') gives ' + b + ' ' + units + ' at Brighton and ' + c + ' ' + units + ' at Melbourne CBD.') + ' ' + trace]
    };
    const [headline, body] = messages[$('reader').value];
    $('copy').innerHTML = '<p>' + headline + '</p><p>' + body + '</p>';
    const review = empty ? 'Check with the data custodian whether a revised CBD record exists. Hold the comparison until matching data are available.'
      : full ? 'Check the date, units and both station names. Keep the claim local to the monitors and this day.'
      : 'Check the nine time labels against both station sheets. Keep the time window in any headline or excerpt. Leave the reason for the missing hours open.';
    $('review').textContent = 'Before release, ask a technical reviewer to verify the source. ' + review;
    reviewNote = [
      'Independent work sample · draft for review · no approval recorded', $('reader').selectedOptions[0].textContent,
      '', headline, body, '', 'Review notes', review,
      'Technical review, owner and date ____________________',
      'Communications review, owner and date ____________________',
      'Authorised release decision and date ____________________',
      '', 'Evidence', 'PM2.5, ' + label + ', local time. Shared hours: ' + n + ' of 24.',
      'Brighton: ' + raw[0].length + ' readings. Melbourne CBD: ' + raw[1].length + ' readings.',
      trace, 'Environment Protection Authority Victoria. Validated 2024 Air Watch hourly averages.',
      'https://discover.data.vic.gov.au/dataset/epa-air-watch-all-sites-air-quality-hourly-averages-yearly',
      'Adapted under CC BY 4.0 · https://creativecommons.org/licenses/by/4.0/',
      'Independent historical summary by Cathy Liu, with AI assistance. No EPA endorsement or health advice.'
    ].join('\n');
  }
  document.querySelectorAll('select, input[name=mode]').forEach(el => el.addEventListener('change', render));
  $('export').addEventListener('click', () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([reviewNote], {type:'text/plain;charset=utf-8'}));
    link.download = 'air-brief-' + $('date').value + '-' + $('reader').value + '.txt';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  });
  render();
})();
