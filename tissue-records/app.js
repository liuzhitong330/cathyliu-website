(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const {fields, groups, markers} = archive;
  const examples = {'2R5P':'KHLK', 'E5VP':'PIRQ'};
  const subset = code => fields.filter(r => r[1].slice(7,11) === code);
  const key = r => JSON.stringify(r.slice(1));
  const code = r => r[1].slice(7,11);
  const counts = rows => markers.map(m => rows.filter(r => r[3] === m).length);
  const line = row => row.join(' | ');
  const node = (tag, value) => {
    const el = document.createElement(tag);
    if (value !== undefined) el.textContent = value;
    return el;
  };
  let report;
  function render() {
    const chosen = $('request').value;
    const scenario = $('reply').value;
    const requested = subset(chosen);
    const returned = {
      swap: subset(examples[chosen]),
      repeat: [requested[0], requested[0], ...requested.slice(2)],
      missing: requested.slice(1),
      reverse: [...requested].reverse()
    }[scenario];
    const pending = new Map(requested.map(r => [key(r), r]));
    const seen = new Set();
    const exact = [], issues = [], ok = [];
    returned.forEach((r, i) => {
      const id = key(r);
      if (pending.delete(id)) {
        exact.push(r);
        ok.push(['Matched', r, i+1]);
      } else {
        issues.push([seen.has(id) ? 'Repeated in reply' : 'Outside request', r, i+1]);
      }
      seen.add(id);
    });
    for (const r of pending.values()) issues.push(['Absent from reply', r, null]);
    const current = $('exceptions').checked ? issues : [...issues,...ok];
    const groupsDiffer = requested[0][1] !== returned[0][1];
    const repeated = issues.filter(t => t[0] === 'Repeated in reply');
    const a = counts(requested), b = counts(returned), c = counts(exact);
    const profilesAgree = a.every((v,i) => v === b[i]);
    let summary, note, question;
    if (groupsDiffer) {
      summary = 'The totals agree. None of the requested IDs came back.';
      note = profilesAgree ? 'Even the five stain counts agree. The entire reply belongs to group ' + code(returned[0]) + ' instead of ' + chosen + '.'
        : 'The reply lists four H&E and three HER2 fields. The request lists three H&E and four HER2 fields. All the identifiers belong to a different group.';
      question = 'I requested group ' + chosen + ' and received group ' + code(returned[0]) + '. Could you confirm which group the reply was meant to cover?';
    } else if (repeated.length) {
      summary = 'One repeated identifier hides a missing field.';
      note = 'The stain counts still agree. Source row ' + repeated[0][1][0] + ' appears twice in the reply and row ' + issues.at(-1)[1][0] + ' is missing.';
      question = 'For group ' + chosen + ', could you check the first two entries against the original list? ' + note.split('. ')[1];
    } else if (pending.size) {
      summary = 'One requested field is missing from the reply.';
      note = 'The other identifiers match. The absent entry is an H&E field on source row ' + issues[0][1][0] + '.';
      question = 'For group ' + chosen + ', could you confirm whether the H&E field on source row ' + issues[0][1][0] + ' was left out intentionally?';
    } else {
      summary = 'Every identifier matches once, in a different order.';
      note = 'The check uses the full identifier and stain label, so reversing the list leaves every match intact.';
      question = 'I found all ' + exact.length + ' requested records for group ' + chosen + ' exactly once. The order changed, so there is no identifier discrepancy to query.';
    }
    $('result').textContent = summary + ' ' + exact.length + ' of ' + requested.length + ' fields match.';
    $('nExpected').textContent = requested.length;
    $('nReceived').textContent = returned.length;
    $('nMatch').textContent = exact.length;
    $('interpretation').textContent = note;
    $('question').textContent = question;
    $('chart').replaceChildren();
    markers.forEach((m,i) => {
      const tr = node('tr'), th = node('th',m);
      th.scope = 'row'; tr.append(th);
      for(const n of [a[i],b[i],c[i]]) {
        const td = node('td'), run = node('div');
        run.className = 'run'; run.append(node('b',n));
        for(let j=0;j<n;j++) run.append(node('i'));
        td.append(run); tr.append(td);
      }
      $('chart').append(tr);
    });
    $('aliases').textContent = 'Requested group ' + requested[0][1] + '. Returned group ' + returned[0][1] + '.';
    $('tally').textContent = current.length ? 'Showing ' + current.length + ' entries. A field outside the request and a requested field absent from the reply each have their own entry.' : 'No discrepancies. Clear the filter to inspect the matches.';
    $('trace').replaceChildren();
    for(const [status,r,i] of current) {
      const el = node('div'); el.className = 'entry';
      el.append(node('strong',status + ' · ' + r[3]), node('span', 'Group ' + code(r) + ' · source row ' + r[0] + (i ? ' · reply position ' + i : '')), node('code',r[2]));
      $('trace').append(el);
    }
    report = [
      'Illustrative record review · independent work sample by Cathy Liu',
      'No real request, patient information, release decision or clinical use.',
      'Example: ' + $('reply').selectedOptions[0].textContent,
      'Requested: ' + requested.length + ' · Returned: ' + returned.length + ' · Exact matches: ' + exact.length,
      summary, note, '', 'Draft for the coordinator', question,
      '', 'Discrepancies · reply position, where relevant, followed by source row, group, field and stain',
      ...issues.map(([status,r,i]) => status + (i ? ' at ' + i : '') + ' | ' + line(r)),
      ...(issues.length ? [] : ['None found.']),
      '', 'Illustrative request · source row | group | field | stain', ...requested.map(line),
      '', 'Illustrative reply · source row | group | field | stain', ...returned.map(line),
      '', 'Field records from patch_manifest.csv, header counted as row 1.',
      'Carlos Farkas, TumorQuantAI breast cancer image dataset v1.0, https://doi.org/10.5281/zenodo.21797920',
      'Adapted under CC BY 4.0 https://creativecommons.org/licenses/by/4.0/',
      'Only the archive metadata are real. The selection, request, reply and review are illustrative. AI assistance used.'
    ].join('\n');
  }
  for(const id of ['request','reply','exceptions']) $(id).addEventListener('change',render);
  $('export').addEventListener('click',()=>{
    const a = node('a');
    a.href = URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));
    a.download = 'record-check-' + $('request').value + '-' + $('reply').value + '.txt';
    document.body.append(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  });
  for(const [label,signature] of [
    ['Same total', r=>r.slice(1).reduce((s,n)=>s+n,0)],
    ['Same counts for every stain',r=>r.slice(1).join(',')]
  ]){
    const keys = groups.map(signature);
    const shared = keys.map(k=>keys.filter(x=>x===k).length>1);
    const p = node('p',label); p.append(node('strong',shared.filter(Boolean).length+' of '+groups.length));
    const plot = node('div'); plot.className = 'marks'; plot.setAttribute('aria-hidden','true');
    shared.forEach((yes,i)=>{
      const mark = node('span'); if(yes) mark.className='shared';
      mark.title = groups[i][0] + (yes ? ' · shared' : ' · unique');
      plot.append(mark);
    });
    $('coverage').append(p,plot);
  }
  render();
})();
