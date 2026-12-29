(() => {
  "use strict";
  const el = id => document.getElementById(id);
  const rows = massChecks.map(([date, value, sd], i) => ({id: i + 1, date, value, sd}));
  const pretty = (v, places = 5) => v.toFixed(places).replace("-", "−");
  const list = a => a.map(r => r.id).join(" and ");
  const mode = () => document.querySelector('input:checked').value;
  let downloadUrl, current;

  function compare(n, rule) {
    const base = rows.slice(0,n);
    const centre = base.reduce((s,r) => s+r.value,0)/n;
    const spread = Math.sqrt(base.reduce((s,r) => s+(r.value-centre)**2,0)/(n-1));
    const low = centre-3*spread, high = centre+3*spread;
    const review = rows.slice(n).map(r => ({...r, flag: r.value < low || r.value > high}));
    const groups = new Map();
    review.forEach(r => {
      if (!groups.has(r.date)) groups.set(r.date, []);
      groups.get(r.date).push(r);
    });
    groups.forEach(group => group.forEach((r,i) => {
      r.keep = rule === "all" || (rule === "first" ? i === 0 : i === group.length-1);
      r.count = group.length;
    }));
    return {n, rule, centre, spread, low, high, review, groups};
  }

  function chart() {
    const {review,low,high,centre} = current;
    const w = el("chart").clientWidth, h = w < 490 ? 254 : 278;
    const left = 56, right = w-13, bottom = h-50;
    const x = id => left+(id-review[0].id)/(review.length-1)*(right-left);
    const y = v => 29+(-19.355-v)/0.235*(bottom-29);
    const line = (x1,y1,x2,y2,color,dash="") =>
      '<line x1="'+x1+'" x2="'+x2+'" y1="'+y1+'" y2="'+y2+'" stroke="'+color+'" stroke-dasharray="'+dash+'"/>';
    const label = (x,y,text,anchor="start") => '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+text+'</text>';
    let s = label(0,13,"Check value (µg)");
    for (const v of [high,centre,low]) {
      s += line(left,y(v),right,y(v),v===centre ? "#aaa" : "#888",v===centre ? "" : "4 4");
      s += label(left-7,y(v)+4,pretty(v,2),"end");
    }
    s += line(left,bottom,right,bottom,"#ccc");
    for (const i of [review[0].id,140,165,190,217]) {
      s += label(x(i),bottom+19,i,"middle");
    }
    s += label(right,bottom+39,"Source row","end");
    const group = current.groups.get(el("date").value);
    const lo = x(group[0].id)-4, hi = x(group[group.length-1].id)+4;
    s += '<rect x="'+lo+'" y="29" width="'+(hi-lo)+'" height="'+(bottom-29)+'" fill="#006b63" opacity=".11"/>';
    for (const r of review) {
      const a = x(r.id), b = y(r.value), ink = r.flag ? "#006b63" : "#505050";
      s += '<g><title>Row '+r.id+' · '+pretty(r.value)+' µg · '+(r.keep?"retained":"omitted")+'</title>';
      if (r.flag) {
        s += '<circle cx="'+a+'" cy="'+b+'" r="6.4" fill="white" stroke="'+ink+'" stroke-width="1.8"/>';
        s += label(a,b-12,r.id,"middle");
      }
      if (r.keep) s += '<circle cx="'+a+'" cy="'+b+'" r="'+(w<490?2.2:2.9)+'" fill="'+ink+'"/>';
      else s += '<path d="M'+(a-3)+' '+(b-3)+'l6 6m0 -6l-6 6" fill="none" stroke="'+ink+'" stroke-width="1.45"/>';
      s += "</g>";
    }
    el("chart").innerHTML = '<svg role="img" aria-label="Check values in source order. Rows 154 and 179 exceed the upper limit. The shaded band marks the selected date. Import outcome follows." viewBox="0 0 '+w+' '+h+'">'+s+'</svg>';
  }

  function detail() {
    const group = current.groups.get(el("date").value);
    const entries = group.map(r =>
      '<tr><td>'+r.id+'</td><td>'+pretty(r.value)+'</td><td class="'+(r.flag?"flag":"")+'">'+
      (r.flag?"Above":"Within")+'</td><td>'+(r.keep?"Kept":"Omitted")+'</td></tr>').join("");
    const dropped = group.filter(r => !r.keep);
    const warning = dropped.some(r => r.flag);
    const note = warning ? "Row 154 exceeds the upper limit. A reviewer looking only at the imported value would miss it." :
      dropped.length ? "The import omits "+(dropped.length===1?"row ":"rows ")+dropped.map(r=>r.id).join(", ")+
      ". Check the original run identifiers before treating these results as duplicates." :
      "All "+group.length+" source records remain available for comparison. A date alone cannot distinguish them.";
    el("detail").innerHTML = '<table aria-label="Individual source records for '+group[0].date+'"><thead><tr><th>Row</th><th>Value (µg)</th><th>Limits</th><th>Import</th></tr></thead><tbody>'+entries+'</tbody></table><p>'+note+'</p>';
    chart();
  }

  function update() {
    current = compare(Number(el("baseline").value),mode());
    const {n,rule,review,groups,centre,spread,low,high} = current;
    const date = el("date").value || "86.511";
    el("date").replaceChildren(...[...groups].filter(([,g])=>g.length>1).map(([key,g])=>
        new Option(key+" · rows "+g[0].id+"–"+g[g.length-1].id,key)));
    el("date").value = date;
    const kept = review.filter(r=>r.keep), flagged = kept.filter(r=>r.flag);
    el("headline").textContent = rule==="first" ? "Only one of two flags survives the import" :
      rule==="last" ? "Both flags survive, but 18 rows are missing" : "Both flagged results are traceable";
    el("summary").textContent = rule==="all" ?
      "All "+kept.length+" review records are present. Rows "+list(flagged)+" sit above the upper limit." :
      kept.length+" of "+review.length+" review records remain. "+
      (rule==="first"?"Row 179 is visible. Row 154 drops out because row 153 has the same date.":"Rows 154 and 179 are visible. Counting flags alone would miss the lost records.");
    el("limits").textContent = "Mean "+pretty(centre)+" µg, sample standard deviation "+pretty(spread)+" µg. Review limits "+pretty(low)+" to "+pretty(high)+" µg.";
    const csv = ["source_row,file_line,reported_date,standard_id,balance_id,design_id,check_ug,residual_sd_ug,rows_at_date,baseline_n,lower_ug,upper_ug,rule,retained,outside_limits",
      ...review.map(r=>[r.id,r.id+25,r.date,41,12,41,r.value.toFixed(5),r.sd.toFixed(4),r.count,n,low.toFixed(10),high.toFixed(10),rule,r.keep,r.flag].join(","))];
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    downloadUrl = URL.createObjectURL(new Blob([csv.join("\r\n")+"\r\n"],{type:"text/csv;charset=utf-8"}));
    el("download").href = downloadUrl;
    el("download").download = "nist-review-"+n+"-"+rule+".csv";
    detail();
  }
  document.querySelectorAll("input, #baseline").forEach(input=>input.addEventListener("change", update));
  el("date").addEventListener("change",detail);
  update();
  new ResizeObserver(chart).observe(el("chart"));
})();
