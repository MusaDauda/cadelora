// Shared queue detail helpers (CD-058 overview background)
function queueHeader(root, activeTab, title, chips, subtitle, actions) {
  detailHeader(root, "Queues", "q_" + title, title, chips, subtitle, actions);
  tabs(root, 236, 152, ["Overview", "Fair share", "Settings"], activeTab);
}

function chartSvg(w, h, series, maxY) {
  var baseY = h - 20;
  var topY = 18;
  var plotH = baseY - topY;
  var n = series[0].values.length;
  var s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">';
  var grids = [topY, (topY + baseY) / 2, baseY];
  for (var g = 0; g < grids.length; g++) {
    s += '<line x1="0" y1="' + grids[g] + '" x2="' + w + '" y2="' + grids[g] + '" stroke="#171717" stroke-width="1"/>';
  }
  for (var i = 0; i < series.length; i++) {
    var vals = series[i].values;
    var pts = [];
    for (var p = 0; p < vals.length; p++) {
      var px = p * (w / (n - 1));
      var py = baseY - (vals[p] / maxY) * plotH;
      pts.push(px.toFixed(1) + " " + py.toFixed(1));
    }
    if (series[i].fill) {
      s += '<path d="M 0 ' + baseY + ' L ' + pts.join(" L ") + ' L ' + w + ' ' + baseY + ' Z" fill="' + series[i].color + '" fill-opacity="0.10"/>';
    }
    s += '<polyline points="' + pts.join(" ") + '" fill="none" stroke="' + series[i].color + '" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>';
  }
  s += '</svg>';
  return figma.createNodeFromSvg(s);
}

function draw058(root) {
  sidebar(root, "Queues");
  topbar(root, ["Acme Production", "Queues", "payments"]);
  queueHeader(root, 0, "payments", [{ label: "● Active", tone: "running" }, { label: "Fair share on", tone: "neutral" }],
    "6 workers connected · 48 slots · created Oct 2, 2025 · updated 2d ago", [
      { label: "Pause queue", variant: "secondary", w: 112, icon: "pause" },
      { label: "Edit settings", variant: "secondary", w: 112 }
    ]);

  kpiCard(root, 236, 190, 285, 70, "14", "Waiting · oldest 12s");
  kpiCard(root, 533, 190, 285, 70, "8", "Running now · 38 of 48 slots used");
  kpiCard(root, 830, 190, 285, 70, "412/min", "Throughput · last 24h");
  kpiCard(root, 1127, 190, 285, 70, "40s", "Typical wait · target under 60s");

  var depth = frame(root, "Depth over time", 236, 276, 776, 318, { fill: C.card, stroke: C.hair, r: 10 });
  txt(depth, "Depth over time", 16, 14, { size: 12, style: "Semi Bold" });
  ellipse(depth, "lg-w", 132, 20, 7, 7, { fill: C.running });
  txt(depth, "Waiting", 144, 16, { size: 10.5, color: C.ink2 });
  ellipse(depth, "lg-r", 202, 20, 7, 7, { fill: C.success });
  txt(depth, "Running", 214, 16, { size: 10.5, color: C.ink2 });
  rtxt(depth, "Last 24 hours ▾", 760, 16, { size: 10.5, color: C.muted });

  var chart = chartSvg(700, 150, [
    { values: [8, 10, 9, 12, 14, 11, 13, 16, 18, 15, 12, 14, 17, 19, 22, 20, 18, 16, 19, 21, 17, 15, 13, 14], color: C.running, fill: true },
    { values: [4, 5, 4, 6, 7, 5, 6, 8, 9, 8, 6, 7, 8, 9, 10, 9, 8, 7, 9, 10, 8, 7, 6, 8], color: C.success, fill: true }
  ], 40);
  chart.name = "Depth chart";
  depth.appendChild(chart);
  chart.x = 52; chart.y = 52;
  txt(depth, "40", 24, 64, { size: 10, color: C.muted });
  txt(depth, "20", 24, 120, { size: 10, color: C.muted });
  txt(depth, "0", 30, 176, { size: 10, color: C.muted });
  txt(depth, "00:00", 52, 208, { size: 10, color: C.muted });
  txt(depth, "06:00", 227, 208, { size: 10, color: C.muted });
  txt(depth, "12:00", 402, 208, { size: 10, color: C.muted });
  txt(depth, "18:00", 577, 208, { size: 10, color: C.muted });
  rtxt(depth, "now", 752, 208, { size: 10, color: C.muted });

  var dbox = frame(depth, "Depth breakdown", 24, 236, 728, 54, { fill: C.sunken, stroke: C.hair, r: 8 });
  var depths = [["Waiting", "14", C.running], ["Running", "8", C.running], ["Delayed", "2", C.retry], ["Failed · 24h", "3", C.failed], ["Completed · 24h", "1,204", C.success]];
  var dxs = [16, 158, 298, 430, 566];
  for (var d = 0; d < depths.length; d++) {
    ellipse(dbox, "dot", dxs[d], 14, 6, 6, { fill: depths[d][2] });
    txt(dbox, depths[d][0], dxs[d] + 12, 8, { size: 10, color: C.muted });
    txt(dbox, depths[d][1], dxs[d] + 12, 24, { size: 12.5, style: "Semi Bold" });
  }

  var health = frame(root, "Queue health", 1028, 276, 384, 318, { fill: C.card, stroke: C.hair, r: 10 });
  txt(health, "Queue health", 16, 16, { size: 12, style: "Semi Bold" });
  ellipse(health, "dot-workers", 288, 56, 6, 6, { fill: C.success });
  kvRow(health, 16, 50, 352, "Workers", "6 connected", { valueRight: true });
  kvRow(health, 16, 84, 352, "Slots in use", "38 of 48 used", { valueRight: true });
  bar(health, 16, 108, 352, 6, 79, C.running);
  hairline(health, 16, 120, 352, "#121212");
  kvRow(health, 16, 128, 352, "Oldest waiting", "12s", { valueRight: true });
  hairline(health, 16, 152, 352, "#121212");
  kvRow(health, 16, 162, 352, "Fair share", "On · 3 customers", { valueRight: true });
  hairline(health, 16, 186, 352, "#121212");
  kvRow(health, 16, 196, 352, "Rate limit", "600 starts/min", { valueRight: true });
  hairline(health, 16, 220, 352, "#121212");
  kvRow(health, 16, 230, 352, "Default retries", "5 attempts", { valueRight: true });
  hairline(health, 16, 254, 352, "#121212");
  kvRow(health, 16, 264, 352, "Last changed", "Dec 14 · ada@acme.dev", { valueRight: true });

  var recent = frame(root, "Recent runs", 236, 610, 776, 242, { fill: C.card, stroke: C.hair, r: 10 });
  txt(recent, "Recent runs", 16, 14, { size: 12, style: "Semi Bold" });
  rtxt(recent, "View all runs →", 760, 15, { size: 11, color: C.ink2 });
  tableHead(recent, 0, 38, 776, [
    { label: "STATUS", x: 16 },
    { label: "RUN", x: 110 },
    { label: "TASK", x: 244 },
    { label: "ATTEMPTS", x: 388 },
    { label: "DURATION", x: 468 },
    { label: "WORKER", x: 560 },
    { label: "STARTED", x: 660 }
  ]);
  var rr = [
    ["✓ Succeeded", "success", "run_8d21…77be", "send_invoice", "1/5", "14.2s", "w-07", "12s ago"],
    ["● Running", "running", "run_9f3k…c21a", "send_invoice", "2/5", "—", "w-07", "12s ago"],
    ["✕ Failed", "failed", "run_66e2…1b4d", "send_invoice", "5/5", "18.4s", "w-03", "31s ago"],
    ["✓ Succeeded", "success", "run_4a02…d9e1", "charge_card", "1/5", "2.1s", "w-12", "44s ago"],
    ["✓ Succeeded", "success", "run_7b91…e3c0", "send_receipt", "2/5", "3.4s", "w-05", "1m ago"]
  ];
  for (var r = 0; r < rr.length; r++) {
    var ry = 70 + r * 32;
    chip(recent, 16, ry + 5, rr[r][0], rr[r][1]);
    txt(recent, rr[r][2], 110, ry + 9, { size: 10.5, color: C.ink, mono: true });
    txt(recent, rr[r][3], 244, ry + 9, { size: 11, color: C.ink2 });
    txt(recent, rr[r][4], 388, ry + 9, { size: 10.5, color: C.ink2, mono: true });
    txt(recent, rr[r][5], 468, ry + 9, { size: 11, color: C.ink2 });
    txt(recent, rr[r][6], 560, ry + 9, { size: 10.5, color: C.muted, mono: true });
    txt(recent, rr[r][7], 660, ry + 9, { size: 11, color: C.muted });
    if (r < rr.length - 1) { hairline(recent, 0, ry + 31, 776, "#121212"); }
  }

  var fair = frame(root, "Fair share snapshot", 1028, 610, 384, 242, { fill: C.card, stroke: C.hair, r: 10 });
  txt(fair, "Fair share snapshot", 16, 14, { size: 12, style: "Semi Bold" });
  rtxt(fair, "Open →", 368, 15, { size: 10.5, color: C.ink2 });
  txt(fair, "Share of turns over the last 1,000 dispatches", 16, 36, { size: 10.5, color: C.muted });
  var fs = [["Acme Production", "62%", C.ink], ["Acme Staging", "18%", C.running], ["Partner Sandbox", "20%", C.retry]];
  for (var f = 0; f < fs.length; f++) {
    var fy = 66 + f * 40;
    txt(fair, fs[f][0], 16, fy, { size: 11.5, style: "Medium" });
    rtxt(fair, fs[f][1], 368, fy, { size: 11.5, style: "Semi Bold", color: fs[f][2] });
    bar(fair, 16, fy + 20, 352, 5, parseInt(fs[f][1], 10), fs[f][2]);
  }
  ellipse(fair, "dot", 16, 202, 6, 6, { fill: C.retry });
  txt(fair, "Partner Sandbox is next in line.", 28, 198, { size: 10.5, color: C.retry });
}


function build058(index) {
  var root = makeScreen(page, "CD-058 · Queue detail — Overview", index);
  draw058(root);
}
