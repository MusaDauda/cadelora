await figma.loadFontAsync({ family: "Inter", style: "Regular" });
await figma.loadFontAsync({ family: "Inter", style: "Medium" });
await figma.loadFontAsync({ family: "Inter", style: "Semi Bold" });
await figma.loadFontAsync({ family: "Inter", style: "Bold" });
await figma.loadFontAsync({ family: "JetBrains Mono", style: "Regular" });
await figma.loadFontAsync({ family: "JetBrains Mono", style: "Medium" });

var page = figma.root.children.find(function (p) { return p.name === "07 - Flow 05: Queues"; });
await figma.setCurrentPageAsync(page);
cleanPage(page, ["CD-057", "CD-058", "CD-059"]);

/* ============================ CD-057 Queues overview ============================ */
function build057(index) {
  var root = makeScreen(page, "CD-057 · Queues overview", index);
  sidebar(root, "Queues");
  topbar(root, ["Acme Production", "Queues"]);
  pageHeader(root, "Queues", "Queue health and fair share. Runs start in trigger order as capacity allows.", [
    { label: "Fair share settings", variant: "secondary", w: 150 },
    { label: "New queue", variant: "primary", w: 112, icon: "plus" }
  ]);

  kpiCard(root, 236, 124, 285, 62, "6", "Queues · 3 active · 3 need attention");
  kpiCard(root, 533, 124, 285, 62, "74", "Runs waiting across all queues");
  kpiCard(root, 830, 124, 285, 62, "17", "Running now");
  kpiCard(root, 1127, 124, 285, 62, "40s", "Typical wait · payments queue");

  tabs(root, 236, 202, ["All 6", "Active 3", "Paused 1", "Needs attention 2"], 0);

  var sf = frame(root, "Search", 236, 238, 250, 30, { fill: C.card, stroke: C.strong, r: 7 });
  icon(sf, "search", 9, 8, 14, C.muted);
  txt(sf, "Search queues…", 29, 8, { size: 11.5, color: C.muted });
  selectBox(root, 496, 238, 160, 30, "All customers");
  rtxt(root, "Sort: Busiest first ▾", 1412, 245, { size: 11, color: C.muted });

  var queues = [
    { name: "payments", id: "q_payments", workers: "6 workers connected", chip: "● Active", tone: "running", waiting: "14", running: "8", failed: "3", rate: "412/min", slots: "38 of 48 slots used", pct: 79, oldest: "Oldest waiting 12s · typical wait 40s", bars: [12, 14, 10, 18, 22, 16, 20, 26, 24, 30, 22, 28, 32, 26, 30, 34, 28, 36], color: C.running, flat: false },
    { name: "emails", id: "q_emails", workers: "4 workers connected", chip: "● Active", tone: "running", waiting: "3", running: "4", failed: "0", rate: "96/min", slots: "9 of 16 slots used", pct: 56, oldest: "Oldest waiting 2s · typical wait 6s", bars: [8, 10, 9, 12, 11, 14, 12, 10, 13, 15, 12, 14, 16, 13, 15, 17, 14, 16], color: C.running, flat: false },
    { name: "reports", id: "q_reports", workers: "2 workers connected", chip: "❚❚ Paused", tone: "paused", waiting: "37", running: "0", failed: "5", rate: "0/min", slots: "0 of 8 slots used", pct: 0, oldest: "Paused by you · 2h ago · new runs wait until resumed", bars: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3], color: "#2C2C2C", flat: true },
    { name: "exports", id: "q_exports", workers: "3 workers connected", chip: "● Active", tone: "running", waiting: "6", running: "2", failed: "0", rate: "34/min", slots: "5 of 12 slots used", pct: 42, oldest: "Oldest waiting 18s · typical wait 1m 12s", bars: [6, 8, 7, 9, 10, 8, 12, 11, 14, 10, 13, 15, 12, 14, 16, 13, 15, 17], color: C.running, flat: false },
    { name: "webhooks", id: "q_webhooks", workers: "5 workers connected", chip: "↻ Rate limited", tone: "retry", waiting: "12", running: "3", failed: "1", rate: "140/min", slots: "6 of 20 slots used", pct: 30, oldest: "Rate limited. 512 of 600 starts/min. Retrying automatically.", bars: [16, 18, 22, 20, 26, 24, 28, 30, 26, 32, 28, 34, 30, 36, 32, 34, 30, 36], color: C.retry, flat: false },
    { name: "documents", id: "q_documents", workers: "0 workers connected", chip: "! No workers", tone: "failed", waiting: "2", running: "0", failed: "0", rate: "0/min", slots: "0 of 12 slots used", pct: 0, oldest: "No workers connected · 2 runs waiting for 4m", bars: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3], color: "#2C2C2C", flat: true }
  ];

  for (var i = 0; i < queues.length; i++) {
    var q = queues[i];
    var col = i % 3;
    var row = Math.floor(i / 3);
    var cx = 236 + col * 396;
    var cy = 280 + row * 228;
    var card = frame(root, "Queue card — " + q.name, cx, cy, 384, 216, { fill: C.card, stroke: C.hair, r: 10 });
    txt(card, q.name, 16, 14, { size: 14, style: "Bold" });
    var ch = chip(card, 0, 13, q.chip, q.tone);
    ch.x = 368 - ch.width;
    txt(card, q.id + " · " + q.workers, 16, 36, { size: 10.5, color: C.muted, mono: true });
    var nums = [[q.waiting, "Waiting"], [q.running, "Running"], [q.failed, "Failed · 24h"], [q.rate, "Throughput"]];
    for (var n = 0; n < nums.length; n++) {
      var nx = 16 + n * 90;
      txt(card, nums[n][0], nx, 62, { size: 20, style: "Bold" });
      txt(card, nums[n][1], nx, 90, { size: 10, color: C.muted });
    }
    for (var b = 0; b < q.bars.length; b++) {
      var bh = q.bars[b];
      var isRecent = b >= q.bars.length - 4;
      frame(card, "spark-bar", 16 + b * 20, 164 - bh, 10, bh, { fill: q.color, opacity: q.flat ? 1 : (isRecent ? 1 : 0.55), r: 2 });
    }
    hairline(card, 16, 176, 352);
    txt(card, q.oldest, 16, 188, { size: 10.5, color: q.tone === "failed" ? C.failed : (q.tone === "retry" ? C.retry : C.muted) });
    rtxt(card, "Open →", 368, 188, { size: 10.5, color: C.ink2 });
  }

  var states = frame(root, "Queue states", 236, 740, 1176, 100, { fill: C.card, stroke: C.hair, r: 10 });
  txt(states, "Queue states", 16, 14, { size: 11.5, style: "Semi Bold" });
  var st = [
    ["play", C.success, "Active", "Runs start in trigger order as capacity allows."],
    ["pause", C.ink2, "Paused", "New runs wait safely. Nothing starts until you resume."],
    ["alert", C.retry, "Needs attention", "Rate limited. Retrying automatically. No workers waits for a worker to connect."]
  ];
  for (var s = 0; s < st.length; s++) {
    var sx = 16 + s * 388;
    icon(states, st[s][0], sx, 46, 16, st[s][1]);
    txt(states, st[s][2], sx + 26, 44, { size: 11.5, style: "Semi Bold" });
    txt(states, st[s][3], sx + 26, 62, { size: 10.5, color: C.muted, w: 340, h: 28 });
  }
}

/* ============================ CD-058 Queue detail — Overview ============================ */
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

function build058(index) {
  var root = makeScreen(page, "CD-058 · Queue detail — Overview", index);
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

/* ============================ CD-059 Queue detail — Fair share ============================ */
function build059(index) {
  var root = makeScreen(page, "CD-059 · Queue detail — Fair share", index);
  sidebar(root, "Queues");
  topbar(root, ["Acme Production", "Queues", "payments"]);
  queueHeader(root, 1, "payments", [{ label: "● Active", tone: "running" }, { label: "Fair share on", tone: "neutral" }],
    "6 workers connected · 48 slots · created Oct 2, 2025 · updated 2d ago", [
      { label: "Pause queue", variant: "secondary", w: 112, icon: "pause" },
      { label: "Edit settings", variant: "secondary", w: 112 }
    ]);

  var explain = frame(root, "Fair share explainer", 236, 190, 1176, 88, { fill: C.card, stroke: C.hair, r: 10 });
  var eic = frame(explain, "icon", 20, 24, 40, 40, { fill: C.sunken, stroke: C.hair, r: 99 });
  icon(eic, "scale", 10, 10, 20, C.ink2);
  txt(explain, "Fair share is on for payments", 74, 20, { size: 13, style: "Semi Bold" });
  txt(explain, "Each customer gets a turn at the queue based on its weight. When a customer falls behind, its next runs go first.", 74, 42, { size: 11.5, color: C.ink2 });
  toggle(explain, 1044, 28, true);
  txt(explain, "On", 1086, 31, { size: 11.5, style: "Medium" });
  rtxt(explain, "How fair share works ↗", 1156, 54, { size: 10.5, color: C.ink2 });

  kpiCard(root, 236, 294, 285, 70, "3", "Workspaces sharing this queue");
  kpiCard(root, 533, 294, 285, 70, "62%", "Top share · Acme Production · last 1,000 dispatches");
  kpiCard(root, 830, 294, 285, 70, "0", "Customers waiting more than 2 turns");
  kpiCard(root, 1127, 294, 285, 70, "30s", "Average round length");

  var wsCard = frame(root, "Workspaces", 236, 380, 776, 252, { fill: C.card, stroke: C.hair, r: 10 });
  txt(wsCard, "Workspaces", 16, 14, { size: 12, style: "Semi Bold" });
  rtxt(wsCard, "Weight sets each customer's share of turns", 760, 15, { size: 10.5, color: C.muted });
  frame(wsCard, "head-bg", 0, 42, 776, 28, { fill: C.sunken });
  txt(wsCard, "WORKSPACE", 16, 50, { size: 9.5, style: "Semi Bold", color: C.muted, ls: 0.6 });
  txt(wsCard, "WEIGHT", 250, 50, { size: 9.5, style: "Semi Bold", color: C.muted, ls: 0.6 });
  txt(wsCard, "WAITING", 330, 50, { size: 9.5, style: "Semi Bold", color: C.muted, ls: 0.6 });
  txt(wsCard, "RUNNING", 414, 50, { size: 9.5, style: "Semi Bold", color: C.muted, ls: 0.6 });
  txt(wsCard, "SHARE", 500, 50, { size: 9.5, style: "Semi Bold", color: C.muted, ls: 0.6 });
  txt(wsCard, "STATUS", 650, 50, { size: 9.5, style: "Semi Bold", color: C.muted, ls: 0.6 });
  hairline(wsCard, 0, 70, 776);

  var wss = [
    ["Acme Production", "This customer", "5", "6", "5", 62, "● Fair", "success", C.ink],
    ["Acme Staging", "Workspace · staging", "2", "1", "1", 18, "● Fair", "success", C.running],
    ["Partner Sandbox", "External partner", "3", "7", "2", 20, "Behind — next turn", "retry", C.retry]
  ];
  for (var w = 0; w < wss.length; w++) {
    var wy = 70 + w * 52;
    if (w > 0) { hairline(wsCard, 0, wy, 776); }
    txt(wsCard, wss[w][0], 16, wy + 10, { size: 12, style: "Semi Bold" });
    txt(wsCard, wss[w][1], 16, wy + 28, { size: 10, color: C.muted });
    txt(wsCard, wss[w][2], 250, wy + 18, { size: 11.5, color: C.ink2, mono: true });
    txt(wsCard, wss[w][3], 330, wy + 18, { size: 11.5, color: C.ink2 });
    txt(wsCard, wss[w][4], 414, wy + 18, { size: 11.5, color: C.ink2 });
    bar(wsCard, 500, wy + 21, 90, 5, wss[w][5], wss[w][8]);
    txt(wsCard, wss[w][5] + "%", 600, wy + 16, { size: 11.5, style: "Semi Bold" });
    chip(wsCard, 644, wy + 15, wss[w][6], wss[w][7]);
  }
  txt(wsCard, "Turns are recalculated after every dispatch. A customer that misses a turn carries it forward.", 16, 232, { size: 10.5, color: C.muted });

  var turns = frame(root, "Next turns", 1028, 380, 384, 252, { fill: C.card, stroke: C.hair, r: 10 });
  txt(turns, "Next turns", 16, 14, { size: 12, style: "Semi Bold" });
  rtxt(turns, "Live", 368, 15, { size: 10.5, color: C.running });
  txt(turns, "Who gets the next worker slots", 16, 36, { size: 10.5, color: C.muted });
  var nt = [
    ["Partner Sandbox", "Behind by 2 turns — served first", C.retry],
    ["Acme Production", "On target — 62% of recent turns", C.ink2],
    ["Acme Staging", "Ahead by 1 turn — waits for the next round", C.muted]
  ];
  for (var t = 0; t < nt.length; t++) {
    var ty = 62 + t * 46;
    var nc = frame(turns, "turn", 16, ty, 22, 22, { fill: C.sunken, stroke: C.hair, r: 99 });
    ctxt(nc, String(t + 1), 0, 0, 22, 22, { size: 10.5, style: "Semi Bold", color: C.ink2 });
    txt(turns, nt[t][0], 46, ty - 1, { size: 11.5, style: "Semi Bold" });
    txt(turns, nt[t][1], 46, ty + 16, { size: 10.5, color: nt[t][2] });
  }
  txt(turns, "A round is one pass through customers with runs waiting. The next round starts in ~12s.", 16, 208, { size: 10.5, color: C.muted, w: 344, h: 30 });

  var share = frame(root, "Share over time", 236, 648, 776, 204, { fill: C.card, stroke: C.hair, r: 10 });
  txt(share, "Share over the last hour", 16, 14, { size: 12, style: "Semi Bold" });
  var leg = [["Acme Production", 440, C.ink], ["Acme Staging", 556, C.running], ["Partner Sandbox", 660, C.retry]];
  for (var l = 0; l < leg.length; l++) {
    ellipse(share, "lg-dot", leg[l][1], 20, 7, 7, { fill: leg[l][2] });
    txt(share, leg[l][0], leg[l][1] + 12, 16, { size: 10.5, color: C.ink2 });
  }
  var buckets = [[58, 20, 22], [52, 22, 26], [48, 24, 28], [46, 24, 30], [48, 24, 28], [62, 18, 20]];
  var labels = ["-60m", "-50m", "-40m", "-30m", "-20m", "now"];
  hairline(share, 24, 160, 708);
  for (var b2 = 0; b2 < buckets.length; b2++) {
    var bx = 24 + b2 * 124;
    var base = 160;
    var h1 = 96 * buckets[b2][0] / 100;
    var h2 = 96 * buckets[b2][1] / 100;
    var h3 = 96 * buckets[b2][2] / 100;
    frame(share, "bar-a", bx, base - h1, 88, h1, { fill: C.ink });
    frame(share, "bar-b", bx, base - h1 - h2, 88, h2, { fill: C.running });
    frame(share, "bar-c", bx, base - h1 - h2 - h3, 88, h3, { fill: C.retry, r: 2 });
    ctxt(share, labels[b2], bx, 168, 88, 14, { size: 10, color: b2 === 5 ? C.ink2 : C.muted });
  }

  var how = frame(root, "How turns are decided", 1028, 648, 384, 204, { fill: C.card, stroke: C.hair, r: 10 });
  txt(how, "How turns are decided", 16, 14, { size: 12, style: "Semi Bold" });
  var steps = [
    "Each customer gets a turn per round based on its weight.",
    "A customer that couldn't run carries its turn forward.",
    "The next free slot goes to the customer that has waited longest."
  ];
  for (var s2 = 0; s2 < steps.length; s2++) {
    var sy2 = 46 + s2 * 44;
    var sc = frame(how, "step", 16, sy2, 18, 18, { fill: C.sunken, stroke: C.hair, r: 99 });
    ctxt(sc, String(s2 + 1), 0, 0, 18, 18, { size: 9.5, style: "Semi Bold", color: C.ink2 });
    txt(how, steps[s2], 44, sy2 - 1, { size: 10.5, color: C.ink2, w: 320, h: 30 });
  }
  txt(how, "Changes take effect within one round (~30s).", 16, 178, { size: 10, color: C.muted });
}

build057(0);
build058(1);
build059(2);
return "built 057-059, page children: " + page.children.length;
