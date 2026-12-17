await figma.loadFontAsync({ family: "Inter", style: "Regular" });
await figma.loadFontAsync({ family: "Inter", style: "Medium" });
await figma.loadFontAsync({ family: "Inter", style: "Semi Bold" });
await figma.loadFontAsync({ family: "Inter", style: "Bold" });
await figma.loadFontAsync({ family: "JetBrains Mono", style: "Regular" });
await figma.loadFontAsync({ family: "JetBrains Mono", style: "Medium" });

var page = figma.root.children.find(function (p) { return p.name === "06 - Flow 04: Batches"; });
await figma.setCurrentPageAsync(page);
cleanPage(page, ["CD-052", "CD-053", "CD-054", "CD-055", "CD-056"]);

function polarPt(cx, cy, r, deg) {
  var rad = (deg - 90) * Math.PI / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function donutSvg(size, r, sw, segs) {
  var cx = size / 2, cy = size / 2;
  var angles = [];
  var total = 0;
  for (var i = 0; i < segs.length; i++) {
    var a = segs[i].pct > 0 ? segs[i].pct * 3.6 : 0;
    if (a > 0 && a < 2.6) { a = 2.6; }
    angles.push(a);
    total += a;
  }
  var scale = total > 0 ? 360 / total : 1;
  var s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '">';
  s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#161616" stroke-width="' + sw + '"/>';
  var start = 0;
  for (var j = 0; j < segs.length; j++) {
    var sweep = angles[j] * scale;
    if (sweep <= 0) { continue; }
    var a0 = start;
    var a1 = start + sweep;
    if (a1 > 360) { a1 = 360; }
    var p0 = polarPt(cx, cy, r, a0);
    var p1 = polarPt(cx, cy, r, a1);
    var large = (a1 - a0) > 180 ? 1 : 0;
    s += '<path d="M ' + p0[0].toFixed(2) + ' ' + p0[1].toFixed(2) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2) + '" fill="none" stroke="' + segs[j].color + '" stroke-width="' + sw + '"/>';
    start = a1;
  }
  s += '</svg>';
  return figma.createNodeFromSvg(s);
}

/* ============================ CD-052 Batch progress (running) ============================ */
function draw052(root) {
  sidebar(root, "Batches");
  topbar(root, ["Acme Production", "Batches", "January statements"]);
  detailHeader(root, "Batches", "bat_7f3a…91c2", "January statements", { label: "● Running", tone: "running" },
    "send_invoice · payments · started 12m ago by ada@acme.dev · 4,820 inputs", [
      { label: "Export results", variant: "secondary", w: 118 },
      { label: "Cancel batch", variant: "danger", w: 108 }
    ]);

  kpiCard(root, 236, 152, 285, 70, "2,988", "Processed · 62% of 4,820", { suffix: "/ 4,820" });
  kpiCard(root, 533, 152, 285, 70, "2,960", "Succeeded", { vcolor: C.success });
  kpiCard(root, 830, 152, 285, 70, "28", "Failed · view failed items →", { vcolor: C.failed });
  kpiCard(root, 1127, 152, 285, 70, "1,832", "Running & waiting · 12 running · 1,820 queued");

  // progress card
  var pc = frame(root, "Progress card", 236, 238, 776, 318, { fill: C.card, stroke: C.hair, r: 10 });
  txt(pc, "Progress", 16, 14, { size: 12, style: "Semi Bold" });
  ellipse(pc, "live-dot", 610, 21, 6, 6, { fill: C.running });
  rtxt(pc, "Live · updates every 2s", 760, 16, { size: 10.5, color: C.muted });
  var dn = donutSvg(176, 68, 16, [
    { pct: 61.41, color: C.success },
    { pct: 0.58, color: C.failed },
    { pct: 0.25, color: C.running },
    { pct: 37.76, color: "#8A8A8A" }
  ]);
  dn.name = "Progress donut";
  pc.appendChild(dn);
  dn.x = 24; dn.y = 54;
  ctxt(pc, "62%", 24, 118, 176, 28, { size: 22, style: "Bold" });
  ctxt(pc, "processed", 24, 148, 176, 14, { size: 10.5, color: C.muted });

  var legend = [
    ["Succeeded", "2,960", "61.4%", C.success],
    ["Failed", "28", "0.6%", C.failed],
    ["Running", "12", "0.2%", C.running],
    ["Queued", "1,820", "37.8%", "#8A8A8A"]
  ];
  for (var i = 0; i < legend.length; i++) {
    var ly = 66 + i * 38;
    ellipse(pc, "legend-dot", 228, ly + 5, 8, 8, { fill: legend[i][3] });
    txt(pc, legend[i][0], 246, ly, { size: 11.5, color: C.ink2 });
    rtxt(pc, legend[i][1], 704, ly - 1, { size: 12.5, style: "Semi Bold" });
    rtxt(pc, legend[i][2], 752, ly, { size: 11, color: C.muted });
    if (i < legend.length - 1) { hairline(pc, 228, ly + 26, 524, "#121212"); }
  }
  txt(pc, "Runs processed", 24, 244, { size: 10.5, color: C.muted });
  txt(pc, "2,988 of 4,820", 24, 260, { size: 11.5, style: "Semi Bold" });
  rtxt(pc, "About 7 min remaining · 68 runs/min", 752, 256, { size: 11, color: C.muted });
  frame(pc, "segmented track", 24, 284, 728, 8, { fill: C.hair, r: 99 });
  frame(pc, "seg succeeded", 24, 284, 447, 8, { fill: C.success, r: 99 });
  frame(pc, "seg failed", 471, 284, 4, 8, { fill: C.failed });
  frame(pc, "seg running", 475, 284, 2, 8, { fill: C.running });
  // fix: remaining queued segment drawn over track
  frame(pc, "seg queued", 477, 284, 275, 8, { fill: "#3A3A3A", r: 99 });

  // live activity card
  var la = frame(root, "Live activity", 1028, 238, 384, 318, { fill: C.card, stroke: C.hair, r: 10 });
  txt(la, "Live activity", 16, 14, { size: 12, style: "Semi Bold" });
  chip(la, 314, 10, "● Live", "running");
  txt(la, "68 runs/min", 16, 46, { size: 20, style: "Bold" });
  txt(la, "throughput · last 15 min", 16, 74, { size: 10.5, color: C.muted });
  var heights = [14, 18, 16, 22, 26, 24, 30, 28, 34, 32, 38, 36, 40, 38, 44];
  for (var b = 0; b < heights.length; b++) {
    var bh = heights[b];
    frame(la, "bar", 16 + b * 24, 140 - bh, 16, bh, { fill: b < 10 ? "#2C4466" : C.running, r: 2 });
  }
  hairline(la, 16, 140, 352);
  var acts = [
    ["run_8d21…77be succeeded", "cus_1042 · inv_8821 · 14.2s · 12s ago", C.success],
    ["run_66e2…1b4d failed", "cus_2210 · inv_8840 · card declined · 31s ago", C.failed],
    ["run_9f3k…c21a running", "cus_3311 · inv_8852 · attempt 2 of 5 · now", C.running],
    ["run_4a02…d9e1 succeeded", "cus_5104 · inv_8867 · 15.1s · 44s ago", C.success]
  ];
  for (var a = 0; a < acts.length; a++) {
    var ay = 158 + a * 38;
    ellipse(la, "act-dot", 16, ay + 5, 6, 6, { fill: acts[a][2] });
    txt(la, acts[a][0], 30, ay, { size: 11, style: "Medium", color: C.ink });
    txt(la, acts[a][1], 30, ay + 16, { size: 10, color: C.muted });
  }

  // latest runs table
  var tbl = frame(root, "Latest runs", 236, 572, 1176, 280, { fill: C.card, stroke: C.hair, r: 10 });
  txt(tbl, "Latest runs in this batch", 16, 14, { size: 12, style: "Semi Bold" });
  rtxt(tbl, "View all 4,820 runs →", 1160, 15, { size: 11, color: C.ink2 });
  tableHead(tbl, 0, 42, 1176, [
    { label: "STATUS", x: 44 },
    { label: "RUN", x: 190 },
    { label: "INPUT", x: 350 },
    { label: "ATTEMPTS", x: 560 },
    { label: "DURATION", x: 660 },
    { label: "WORKER", x: 770 },
    { label: "STARTED", x: 880 },
    { label: "RESULT", x: 1000 }
  ]);
  var runs = [
    ["✓ Succeeded", "success", "run_8d21…77be", "cus_1042 · inv_8821", "1/5", "14.2s", "w-07", "12s ago", "200 OK", C.ink2],
    ["✕ Failed", "failed", "run_66e2…1b4d", "cus_2210 · inv_8840", "5/5", "18.4s", "w-03", "31s ago", "Card declined", C.failed],
    ["● Running", "running", "run_9f3k…c21a", "cus_3311 · inv_8852", "2/5", "—", "w-07", "12s ago", "—", C.muted],
    ["✓ Succeeded", "success", "run_4a02…d9e1", "cus_5104 · inv_8867", "1/5", "15.1s", "w-12", "44s ago", "200 OK", C.ink2],
    ["✓ Succeeded", "success", "run_7b91…e3c0", "cus_6233 · inv_8870", "2/5", "16.8s", "w-05", "1m ago", "200 OK", C.ink2],
    ["✓ Succeeded", "success", "run_1c55…90fa", "cus_7741 · inv_8872", "1/5", "13.9s", "w-09", "1m ago", "200 OK", C.ink2]
  ];
  for (var r = 0; r < runs.length; r++) {
    var ry = 74 + r * 34;
    var rr = runs[r];
    chip(tbl, 44, ry + 6, rr[0], rr[1]);
    txt(tbl, rr[2], 190, ry + 9, { size: 11, color: C.ink, mono: true });
    txt(tbl, rr[3], 350, ry + 9, { size: 11, color: C.ink2, mono: true });
    txt(tbl, rr[4], 560, ry + 9, { size: 11, color: C.ink2, mono: true });
    txt(tbl, rr[5], 660, ry + 9, { size: 11, color: C.ink2 });
    txt(tbl, rr[6], 770, ry + 9, { size: 11, color: C.muted, mono: true });
    txt(tbl, rr[7], 880, ry + 9, { size: 11, color: C.muted });
    txt(tbl, rr[8], 1000, ry + 9, { size: 11, color: rr[9] });
    if (r < runs.length - 1) { hairline(tbl, 0, ry + 33, 1176); }
  }
}

function build052(index) {
  var root = makeScreen(page, "CD-052 · Batch progress (running)", index);
  draw052(root);
}

/* ============================ CD-053 Batch progress — failed items ============================ */
function build053(index) {
  var root = makeScreen(page, "CD-053 · Batch progress — failed items", index);
  sidebar(root, "Batches");
  topbar(root, ["Acme Production", "Batches", "January statements"]);
  detailHeader(root, "January statements", "bat_7f3a…91c2", "Failed items", { label: "✕ 28 failed", tone: "failed" },
    "28 of 4,820 runs failed in January statements. Succeeded runs are not re-run when you retry.", [
      { label: "Export failed items", variant: "secondary", w: 152 },
      { label: "Retry 28 failed", variant: "primary", w: 136, icon: "replay" }
    ]);

  tabs(root, 236, 152, ["Overview", "Failed items 28", "All runs 4,820"], 1);

  kpiCard(root, 236, 190, 285, 62, "14", "Card declined", { vcolor: C.failed });
  kpiCard(root, 533, 190, 285, 62, "8", "Customer not found", { vcolor: C.failed });
  kpiCard(root, 830, 190, 285, 62, "6", "Invalid amount", { vcolor: C.failed });
  kpiCard(root, 1127, 190, 285, 62, "0", "Other errors");

  var sf = frame(root, "Search", 236, 268, 250, 30, { fill: C.card, stroke: C.strong, r: 7 });
  icon(sf, "search", 9, 8, 14, C.muted);
  txt(sf, "Search run, customer or invoice…", 29, 8, { size: 11.5, color: C.muted });
  selectBox(root, 496, 268, 170, 30, "All error classes");
  selectBox(root, 676, 268, 130, 30, "Last hour");
  rtxt(root, "28 failed runs · sorted by most recent", 1412, 275, { size: 11, color: C.muted });

  var tbl = frame(root, "Failed items table", 236, 308, 1176, 544, { fill: C.card, stroke: C.hair, r: 9 });
  tableHead(tbl, 0, 0, 1176, [
    { label: "STATUS", x: 44 },
    { label: "RUN", x: 150 },
    { label: "INPUT", x: 290 },
    { label: "ERROR", x: 470 },
    { label: "ATTEMPTS", x: 770 },
    { label: "FAILED AT", x: 860 }
  ]);
  checkbox(tbl, 15, 9, false);

  var rows = [
    ["run_66e2…1b4d", "cus_2210 · inv_8840", "Card declined", "The card was declined.", "5/5", "31s ago"],
    ["run_71a0…9c33", "cus_4108 · inv_8891", "Customer not found", "Customer not found.", "5/5", "2m ago"],
    ["run_5b19…e7d2", "cus_5502 · inv_8903", "Invalid amount", "Amount must be positive.", "1/1", "3m ago"],
    ["run_2c8f…44ab", "cus_6233 · inv_8920", "Upstream timeout", "Billing API timed out after 30s", "5/5", "4m ago"],
    ["run_9d40…17fe", "cus_7741 · inv_8934", "Card declined", "The card was declined.", "5/5", "5m ago"],
    ["run_3e77…a0c1", "cus_8012 · inv_8955", "Invalid amount", "Amount must be positive.", "1/1", "6m ago"],
    ["run_8a12…6f90", "cus_9120 · inv_8968", "Upstream timeout", "Billing API timed out after 30s", "5/5", "7m ago"],
    ["run_c4d9…2b18", "cus_9987 · inv_8971", "Customer not found", "Customer not found.", "5/5", "8m ago"]
  ];
  for (var i = 0; i < rows.length; i++) {
    var ry = 32 + i * 56;
    var r = rows[i];
    if (i % 2 === 1) { frame(tbl, "row-tint", 1, ry, 1174, 56, { fill: "#0C0C0C" }); }
    checkbox(tbl, 15, ry + 21, false);
    chip(tbl, 44, ry + 17, "✕ Failed", "failed");
    txt(tbl, r[0], 150, ry + 20, { size: 11, color: C.ink, mono: true });
    txt(tbl, r[1], 290, ry + 20, { size: 11, color: C.ink2, mono: true });
    txt(tbl, r[2], 470, ry + 11, { size: 11.5, style: "Semi Bold" });
    txt(tbl, r[3], 470, ry + 29, { size: 10.5, color: C.muted });
    txt(tbl, r[4], 770, ry + 20, { size: 11, color: C.ink2, mono: true });
    txt(tbl, r[5], 860, ry + 20, { size: 11, color: C.muted });
    btn(tbl, 1066, ry + 15, 62, 26, "Retry", "ghost");
    txt(tbl, "⋯", 1140, ry + 16, { size: 14, style: "Bold", color: C.muted });
    hairline(tbl, 0, ry + 55, 1176);
  }
  hairline(tbl, 0, 480, 1176);
  txt(tbl, "Showing 8 of 28 failed runs", 14, 496, { size: 11, color: C.muted });
  txt(tbl, "Retrying creates new runs for these 28 inputs only. 4,792 succeeded runs stay untouched.", 14, 516, { size: 10.5, color: C.muted });
  var pages = ["‹", "1", "2", "3", "4", "›"];
  for (var p = 0; p < pages.length; p++) {
    var px = 962 + p * 34;
    var active = p === 1;
    var pf = frame(tbl, "page", px, 494, 26, 26, { fill: active ? C.ink : C.card, stroke: active ? null : C.hair, r: 6 });
    ctxt(pf, pages[p], 0, 0, 26, 26, { size: 11, style: "Semi Bold", color: active ? "#0A0A0A" : (p === 0 ? C.strong : C.ink2) });
  }
}

/* ============================ CD-054 Batch complete summary ============================ */
function draw054(root) {
  sidebar(root, "Batches");
  topbar(root, ["Acme Production", "Batches", "January statements"]);
  detailHeader(root, "Batches", "bat_7f3a…91c2", "January statements", { label: "! Completed with failures", tone: "retry" },
    "send_invoice · payments · completed in 17m 42s · started by ada@acme.dev", [
      { label: "Export results", variant: "secondary", w: 124, icon: "download" },
      { label: "Retry 28 failed", variant: "primary", w: 138, icon: "replay" }
    ]);

  var banner = frame(root, "Completion banner", 236, 152, 1176, 76, { fill: "#0E1B15", stroke: "#1F4D38", r: 10 });
  var bic = frame(banner, "banner-icon", 20, 20, 36, 36, { fill: "#12241C", stroke: "#1F4D38", r: 99 });
  icon(bic, "check", 9, 9, 18, C.success);
  txt(banner, "Batch finished — 4,792 of 4,820 runs succeeded", 70, 17, { size: 13, style: "Semi Bold" });
  txt(banner, "28 inputs failed and were skipped. Succeeded runs are kept — retrying failed items only creates runs for those 28 inputs.", 70, 39, { size: 11, color: C.ink2 });
  btn(banner, 1034, 23, 122, 30, "View failed items", "secondary");

  kpiCard(root, 236, 244, 285, 70, "17m 42s", "Total duration · 4,820 runs");
  kpiCard(root, 533, 244, 285, 70, "4,792", "Succeeded · 99.4%", { vcolor: C.success });
  kpiCard(root, 830, 244, 285, 70, "28", "Failed · 0.6%", { vcolor: C.failed });
  kpiCard(root, 1127, 244, 285, 70, "$18.42", "Final cost · 1,228 worker-minutes");

  var oc = frame(root, "Outcome card", 236, 330, 776, 286, { fill: C.card, stroke: C.hair, r: 10 });
  txt(oc, "Outcome", 16, 14, { size: 12, style: "Semi Bold" });
  rtxt(oc, "Completed 11:00:15 UTC", 760, 15, { size: 10.5, color: C.muted });
  var dn = donutSvg(160, 62, 15, [
    { pct: 99.42, color: C.success },
    { pct: 0.58, color: C.failed }
  ]);
  dn.name = "Outcome donut";
  oc.appendChild(dn);
  dn.x = 24; dn.y = 54;
  ctxt(oc, "99.4%", 24, 110, 160, 28, { size: 22, style: "Bold" });
  ctxt(oc, "succeeded", 24, 140, 160, 14, { size: 10.5, color: C.muted });
  var leg = [
    ["Succeeded", "4,792", "99.4%", C.success],
    ["Failed", "28", "0.6%", C.failed],
    ["Total inputs", "4,820", "100%", C.muted]
  ];
  for (var i = 0; i < leg.length; i++) {
    var ly = 66 + i * 40;
    ellipse(oc, "legend-dot", 220, ly + 5, 8, 8, { fill: leg[i][3] });
    txt(oc, leg[i][0], 238, ly, { size: 11.5, color: C.ink2 });
    rtxt(oc, leg[i][1], 704, ly - 1, { size: 12.5, style: "Semi Bold" });
    rtxt(oc, leg[i][2], 752, ly, { size: 11, color: C.muted });
    if (i < leg.length - 1) { hairline(oc, 220, ly + 27, 532, "#121212"); }
  }
  txt(oc, "Runs processed", 24, 230, { size: 10.5, color: C.muted });
  rtxt(oc, "4,820 of 4,820 · 100%", 752, 230, { size: 11, style: "Medium", color: C.ink2 });
  frame(oc, "track", 24, 254, 728, 8, { fill: C.success, r: 99 });

  var cost = frame(root, "Cost card", 1028, 330, 384, 286, { fill: C.card, stroke: C.hair, r: 10 });
  txt(cost, "Cost & usage", 16, 16, { size: 12, style: "Semi Bold" });
  var cr = [["Worker-minutes", "1,228"], ["Rate", "$0.015 / minute"], ["Estimate", "$18.60"], ["Final cost", "$18.42"]];
  for (var c = 0; c < cr.length; c++) {
    var cy = 50 + c * 28;
    var bold = c === 3;
    txt(cost, cr[c][0], 16, cy, { size: 11, color: bold ? C.ink : C.muted });
    rtxt(cost, cr[c][1], 368, cy, { size: bold ? 13 : 11.5, style: bold ? "Bold" : "Medium", color: C.ink });
  }
  icon(cost, "check", 16, 170, 14, C.success);
  txt(cost, "You came in $0.18 under the estimate.", 36, 170, { size: 10.5, color: C.success });
  hairline(cost, 16, 198, 352);
  txt(cost, "Spend limit", 16, 212, { size: 11, style: "Medium", color: C.ink2 });
  rtxt(cost, "$258.42 of $500 used this month", 368, 212, { size: 10.5, color: C.muted });
  bar(cost, 16, 236, 352, 6, 51.7, C.ink);
  txt(cost, "This batch used 3.7% of your monthly limit.", 16, 250, { size: 10.5, color: C.muted });

  var failed = frame(root, "Failed preview", 236, 632, 776, 220, { fill: C.card, stroke: C.hair, r: 10 });
  txt(failed, "Failed items (28)", 16, 14, { size: 12, style: "Semi Bold" });
  rtxt(failed, "View all 28 →", 760, 15, { size: 11, color: C.ink2 });
  var fr = [
    ["run_66e2…1b4d", "cus_2210 · inv_8840", "Card declined"],
    ["run_71a0…9c33", "cus_4108 · inv_8891", "Customer not found"],
    ["run_5b19…e7d2", "cus_5502 · inv_8903", "Invalid amount"]
  ];
  for (var f = 0; f < fr.length; f++) {
    var fy = 44 + f * 44;
    hairline(failed, 0, fy, 776);
    chip(failed, 16, fy + 11, "✕ Failed", "failed");
    txt(failed, fr[f][0], 110, fy + 15, { size: 11, color: C.ink, mono: true });
    txt(failed, fr[f][1], 244, fy + 15, { size: 11, color: C.ink2, mono: true });
    txt(failed, fr[f][2], 414, fy + 15, { size: 11.5, style: "Medium", color: C.ink2 });
    btn(failed, 682, fy + 9, 62, 26, "Retry", "ghost");
  }
  hairline(failed, 0, 176, 776);
  txt(failed, "Failed runs keep their logs and input for 30 days. Retry only the items you need.", 16, 190, { size: 10.5, color: C.muted });

  var next = frame(root, "Next steps", 1028, 632, 384, 220, { fill: C.card, stroke: C.hair, r: 10 });
  txt(next, "What you can do now", 16, 16, { size: 12, style: "Semi Bold" });
  var acts = [
    ["replay", "Retry 28 failed items", "Only failed inputs get new runs"],
    ["download", "Export results", "CSV or JSONL · 4,820 rows"],
    ["eye", "View all runs in this batch", "Open the runs list filtered to this batch"]
  ];
  for (var n = 0; n < acts.length; n++) {
    var ny = 46 + n * 56;
    var row = frame(next, "action", 16, ny, 352, 48, { fill: C.sunken, stroke: C.hair, r: 8 });
    icon(row, acts[n][0], 12, 16, 16, C.ink2);
    txt(row, acts[n][1], 38, 8, { size: 11.5, style: "Semi Bold" });
    txt(row, acts[n][2], 38, 25, { size: 10, color: C.muted });
    icon(row, "chevronRight", 324, 17, 14, C.muted);
  }
}

function build054(index) {
  var root = makeScreen(page, "CD-054 · Batch complete summary", index);
  draw054(root);
}

/* ============================ CD-055 Cancel batch confirm ============================ */
function build055(index) {
  var root = makeScreen(page, "CD-055 · Cancel batch confirm", index);
  draw052(root);
  modalScrim(root);

  var m = frame(root, "Modal", 460, 230, 520, 440, { fill: C.card, stroke: C.strong, r: 12 });
  icon(m, "close", 484, 22, 16, C.muted);
  var wic = frame(m, "warning icon", 28, 24, 36, 36, { fill: "#1C1810", stroke: "#5A4618", r: 99 });
  icon(wic, "alert", 9, 9, 18, C.retry);
  txt(m, "Cancel this batch?", 78, 24, { size: 17, style: "Bold" });
  txt(m, "January statements is still running", 78, 50, { size: 11.5, color: C.muted });
  txt(m, "1,832 runs have not finished yet. Succeeded runs are kept; running runs stop within a few seconds and queued runs are cancelled.", 28, 78, { size: 12, color: C.ink2, w: 464, h: 40 });

  var box = frame(m, "Impact summary", 28, 132, 464, 136, { fill: C.sunken, stroke: C.hair, r: 8 });
  var imp = [
    ["2,960", "succeeded", "Kept as-is", C.success],
    ["12", "running", "Stopped within a few seconds", C.running],
    ["1,820", "queued", "Cancelled · never started", "#8A8A8A"],
    ["28", "failed", "Kept for retry", C.failed]
  ];
  for (var i = 0; i < imp.length; i++) {
    var iy = 12 + i * 28;
    ellipse(box, "dot", 14, iy + 6, 7, 7, { fill: imp[i][3] });
    txt(box, imp[i][0], 30, iy, { size: 11.5, style: "Semi Bold" });
    txt(box, imp[i][1], 70, iy, { size: 11, color: C.ink2 });
    rtxt(box, imp[i][2], 450, iy, { size: 10.5, color: C.muted });
    if (i < imp.length - 1) { hairline(box, 14, iy + 21, 436, "#121212"); }
  }

  txt(m, "Type the batch name to confirm", 28, 286, { size: 11.5, style: "Semi Bold" });
  inputBox(m, 28, 308, 464, 38, "January statements", { placeholder: true });
  txt(m, "Type January statements exactly to enable cancel. This can't be undone.", 28, 354, { size: 10.5, color: C.muted });

  hairline(m, 28, 376, 464);
  btn(m, 28, 390, 124, 34, "Keep running", "secondary");
  btn(m, 368, 390, 124, 34, "Cancel batch", "dangerSolid");
}

/* ============================ CD-056 Export batch results ============================ */
function build056(index) {
  var root = makeScreen(page, "CD-056 · Export batch results", index);
  draw054(root);
  modalScrim(root);

  var m = modal(root, 450, 165, 540, 570, "Export results", "January statements · 4,820 runs");
  txt(m, "Format", 28, 84, { size: 11.5, style: "Semi Bold" });
  var fmt1 = frame(m, "Format CSV", 28, 104, 236, 68, { fill: "#0F0F0F", stroke: C.ink, r: 8 });
  icon(fmt1, "file", 14, 15, 18, C.ink);
  txt(fmt1, "CSV", 40, 11, { size: 12.5, style: "Semi Bold" });
  txt(fmt1, "One row per run", 40, 30, { size: 10.5, color: C.muted });
  var fc1 = frame(fmt1, "selected", 202, 25, 18, 18, { fill: C.ink, r: 99 });
  icon(fc1, "check", 3, 3, 12, "#0A0A0A");
  var fmt2 = frame(m, "Format JSONL", 276, 104, 236, 68, { fill: C.sunken, stroke: C.hair, r: 8 });
  icon(fmt2, "file", 14, 15, 18, C.ink2);
  txt(fmt2, "JSONL", 40, 11, { size: 12.5, style: "Semi Bold", color: C.ink2 });
  txt(fmt2, "One JSON object per line", 40, 30, { size: 10.5, color: C.muted });

  txt(m, "Include", 28, 190, { size: 11.5, style: "Semi Bold" });
  var inc = [["All runs (4,820)", true], ["Failed runs only (28)", false], ["Succeeded runs only (4,792)", false]];
  for (var i = 0; i < inc.length; i++) {
    var iy = 212 + i * 26;
    radio(m, 28, iy, inc[i][1]);
    txt(m, inc[i][0], 52, iy - 1, { size: 11.5, style: inc[i][1] ? "Medium" : "Regular", color: inc[i][1] ? C.ink : C.ink2 });
  }
  hairline(m, 28, 300, 484);

  txt(m, "Options", 28, 314, { size: 11.5, style: "Semi Bold" });
  var opts = [
    ["Include input data", true],
    ["Include error messages", true],
    ["Include run logs (can be large)", false],
    ["Email a copy to ada@acme.dev", false]
  ];
  for (var o = 0; o < opts.length; o++) {
    var oy = 338 + o * 26;
    checkbox(m, 28, oy, opts[o][1]);
    txt(m, opts[o][0], 52, oy - 1, { size: 11.5, color: C.ink2 });
  }
  var ib = frame(m, "Retention note", 28, 446, 484, 44, { fill: C.sunken, stroke: C.hair, r: 8 });
  icon(ib, "info", 12, 14, 16, C.muted);
  txt(ib, "Exports are kept for 7 days and respect your workspace's data retention policy.", 36, 14, { size: 10.5, color: C.muted });

  hairline(m, 28, 502, 484);
  btn(m, 28, 516, 84, 34, "Cancel", "secondary");
  btn(m, 380, 516, 132, 34, "Export CSV", "primary", { icon: "download" });
}

build052(4);
build053(5);
build054(6);
build055(7);
build056(8);
return "built 052-056, page children: " + page.children.length;
