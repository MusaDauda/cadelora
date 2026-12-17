await figma.loadFontAsync({ family: "Inter", style: "Regular" });
await figma.loadFontAsync({ family: "Inter", style: "Medium" });
await figma.loadFontAsync({ family: "Inter", style: "Semi Bold" });
await figma.loadFontAsync({ family: "Inter", style: "Bold" });
await figma.loadFontAsync({ family: "JetBrains Mono", style: "Regular" });
await figma.loadFontAsync({ family: "JetBrains Mono", style: "Medium" });

var page = figma.root.children.find(function (p) { return p.name === "06 - Flow 04: Batches"; });
await figma.setCurrentPageAsync(page);
cleanPage(page, ["CD-048", "CD-049", "CD-050", "CD-051"]);

/* ============================ CD-048 Batches list ============================ */
function build048(index) {
  var root = makeScreen(page, "CD-048 · Batches list", index);
  sidebar(root, "Batches");
  topbar(root, ["Acme Production", "Batches"]);
  pageHeader(root, "Batches", "Run one task across many inputs and track them as one batch.", [
    { label: "New batch", variant: "primary", w: 112, icon: "plus" }
  ]);

  kpiCard(root, 236, 124, 285, 62, "2", "Active batches · 1 running · 1 queued");
  kpiCard(root, 533, 124, 285, 62, "6,060", "Inputs in active batches");
  kpiCard(root, 830, 124, 285, 62, "98.7%", "Member success rate · last 30 days");
  kpiCard(root, 1127, 124, 285, 62, "28", "Failed items to review", { vcolor: C.failed });

  tabs(root, 236, 202, ["All 6", "Running 1", "Queued 1", "Completed 3", "Cancelled 1"], 0);

  var sf = frame(root, "Search", 236, 238, 250, 30, { fill: C.card, stroke: C.strong, r: 7 });
  icon(sf, "search", 9, 8, 14, C.muted);
  txt(sf, "Search batches or task…", 29, 8, { size: 11.5, color: C.muted });
  selectBox(root, 496, 238, 140, 30, "All tasks", { icon: null });
  selectBox(root, 646, 238, 140, 30, "All queues", { icon: null });
  rtxt(root, "Relative time ▾", 1412, 245, { size: 11, color: C.muted });

  var table = frame(root, "Batches table", 236, 280, 1176, 508, { fill: C.card, stroke: C.hair, r: 9 });
  tableHead(table, 0, 0, 1176, [
    { label: "BATCH", x: 44 },
    { label: "TASK", x: 322 },
    { label: "QUEUE", x: 470 },
    { label: "PROGRESS", x: 580 },
    { label: "STATUS", x: 830 },
    { label: "STARTED", x: 990 }
  ]);

  var rows = [
    { name: "January statements", id: "bat_7f3a…91c2", task: "send_invoice", queue: "payments", pct: 62, count: "2,988 of 4,820", tone: "running", status: "● Running", started: "12m ago", color: C.running },
    { name: "February prep — dunning emails", id: "bat_2c9e…40aa", task: "send_dunning_email", queue: "emails", pct: 0, count: "0 of 1,240", tone: "neutral", status: "◷ Queued", started: "4m ago", color: C.cancelled },
    { name: "December statements", id: "bat_5d18…c7b3", task: "send_invoice", queue: "payments", pct: 100, count: "4,500 of 4,500", tone: "success", status: "✓ Completed", started: "yesterday", color: C.success },
    { name: "Q4 usage reconciliation", id: "bat_9a4f…12d8", task: "aggregate_usage", queue: "reports", pct: 100, count: "3,200 of 3,200", tone: "success", status: "✓ Completed", started: "Dec 14", color: C.success },
    { name: "Backfill invoice PDFs", id: "bat_1b77…e9f0", task: "render_invoice_pdf", queue: "documents", pct: 41, count: "1,024 of 2,500", tone: "neutral", status: "⊘ Cancelled", started: "Dec 12", color: C.cancelled },
    { name: "November statements", id: "bat_6e20…a5f1", task: "send_invoice", queue: "payments", pct: 100, count: "4,310 of 4,310", tone: "success", status: "✓ Completed", started: "Dec 1", color: C.success }
  ];

  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var ry = 32 + i * 72;
    if (i % 2 === 1) { frame(table, "row-tint", 1, ry, 1174, 72, { fill: "#0C0C0C" }); }
    checkbox(table, 15, ry + 29, false);
    txt(table, r.name, 44, ry + 16, { size: 12.5, style: "Semi Bold" });
    txt(table, r.id, 44, ry + 35, { size: 10.5, color: C.muted, mono: true });
    txt(table, r.task, 322, ry + 28, { size: 11.5, color: C.ink2 });
    txt(table, r.queue, 470, ry + 28, { size: 11.5, color: C.muted });
    bar(table, 580, ry + 24, 140, 6, r.pct, r.color);
    txt(table, r.count, 580, ry + 36, { size: 10.5, color: C.muted });
    rtxt(table, r.pct + "%", 760, ry + 22, { size: 11.5, style: "Semi Bold", color: r.pct === 100 ? C.success : C.ink });
    chip(table, 830, ry + 25, r.status, r.tone);
    txt(table, r.started, 990, ry + 28, { size: 11, color: C.muted });
    txt(table, "⋯", 1140, ry + 24, { size: 14, style: "Bold", color: C.muted });
    hairline(table, 0, ry + 71, 1176);
  }

  hairline(table, 0, 464, 1176);
  txt(table, "Showing 6 of 6 batches", 14, 482, { size: 11, color: C.muted });
  rtxt(table, "Updated 4s ago · Auto-refresh every 10s ▾", 1162, 482, { size: 11, color: C.muted });

  icon(root, "info", 236, 806, 14, C.muted);
  txt(root, "Batches and their runs are kept for 30 days. Export results before they expire.", 258, 805, { size: 11, color: C.muted });
  rtxt(root, "Learn about batches ↗", 1412, 805, { size: 11, color: C.ink2 });
}

/* ============================ CD-049 New batch — task & inputs ============================ */
function build049(index) {
  var root = makeScreen(page, "CD-049 · New batch — task & inputs", index);
  sidebar(root, "Batches");
  topbar(root, ["Acme Production", "Batches", "New batch"]);
  var b = txt(root, "← Batches", 236, 64, { size: 11.5, style: "Semi Bold", color: C.ink2 });
  txt(root, "/", 236 + Math.round(b.width) + 10, 64, { size: 11.5, color: C.muted });
  txt(root, "New batch", 236 + Math.round(b.width) + 24, 64, { size: 11.5, color: C.muted });
  txt(root, "New batch", 236, 88, { size: 19, style: "Bold" });
  txt(root, "Run one task across many inputs. Each input becomes its own run.", 236, 118, { size: 12, color: C.muted });
  btn(root, 1330, 86, 82, 30, "Cancel", "secondary");
  stepper(root, 152, 0);

  var card = frame(root, "Task and inputs card", 236, 232, 776, 580, { fill: C.card, stroke: C.hair, r: 10 });
  txt(card, "Task", 20, 18, { size: 11.5, style: "Semi Bold" });
  selectBox(card, 20, 40, 728, 36, "send_invoice", { icon: "runs" });
  txt(card, "Version 14 (active) · defined in your payments project", 20, 84, { size: 10.5, color: C.muted });
  hairline(card, 20, 100, 728);

  txt(card, "Input source", 20, 110, { size: 11.5, style: "Semi Bold" });
  var opt1 = frame(card, "Input source option", 20, 132, 356, 64, { fill: "#0F0F0F", stroke: C.ink, r: 8 });
  icon(opt1, "upload", 16, 15, 20, C.ink);
  txt(opt1, "Upload CSV or JSONL", 46, 12, { size: 12, style: "Semi Bold" });
  txt(opt1, "Up to 10,000 rows · 10 MiB", 46, 31, { size: 10.5, color: C.muted });
  var ok1 = frame(opt1, "selected", 322, 23, 18, 18, { fill: C.ink, r: 99 });
  icon(ok1, "check", 3, 3, 12, "#0A0A0A");

  var opt2 = frame(card, "Input source option", 392, 132, 356, 64, { fill: C.sunken, stroke: C.hair, r: 8 });
  icon(opt2, "file", 16, 15, 20, C.ink2);
  txt(opt2, "Paste rows", 46, 12, { size: 12, style: "Semi Bold", color: C.ink2 });
  txt(opt2, "Paste JSON or CSV text · up to 1,000 rows", 46, 31, { size: 10.5, color: C.muted });

  var fileRow = frame(card, "Uploaded file", 20, 208, 728, 56, { fill: C.sunken, stroke: C.hair, r: 8 });
  var fbox = frame(fileRow, "file-icon", 11, 11, 34, 34, { fill: C.card, stroke: C.hair, r: 7 });
  icon(fbox, "file", 9, 9, 16, C.ink2);
  txt(fileRow, "invoice_inputs_jan.csv", 58, 10, { size: 12, style: "Semi Bold" });
  txt(fileRow, "4,820 rows · 612 KB · uploaded 2m ago", 58, 28, { size: 10.5, color: C.muted });
  chip(fileRow, 548, 17, "✓ 4,820 valid", "success");
  btn(fileRow, 650, 14, 64, 28, "Remove", "ghost");

  txt(card, "Column mapping", 20, 278, { size: 11.5, style: "Semi Bold" });
  rtxt(card, "Auto-mapped 3 of 3 columns", 748, 279, { size: 10.5, color: C.success });
  var map = frame(card, "Column mapping table", 20, 298, 728, 122, { fill: C.sunken, stroke: C.hair, r: 8 });
  frame(map, "head", 1, 1, 726, 25, { fill: "#070707" });
  txt(map, "CSV COLUMN", 12, 9, { size: 9.5, style: "Semi Bold", color: C.muted, ls: 0.6 });
  txt(map, "TASK FIELD", 250, 9, { size: 9.5, style: "Semi Bold", color: C.muted, ls: 0.6 });
  txt(map, "FIRST ROW VALUE", 470, 9, { size: 9.5, style: "Semi Bold", color: C.muted, ls: 0.6 });
  var mapRows = [["customer_id", "input.customer_id", "cus_1042"], ["invoice_id", "input.invoice_id", "inv_8821"], ["amount_cents", "input.amount_cents", "2400"]];
  for (var m = 0; m < mapRows.length; m++) {
    var my = 26 + m * 32;
    if (m > 0) { hairline(map, 0, my, 728); }
    txt(map, mapRows[m][0], 12, my + 9, { size: 11, color: C.ink2, mono: true });
    txt(map, "→", 214, my + 9, { size: 11, color: C.muted });
    txt(map, mapRows[m][1], 250, my + 9, { size: 11, color: C.ink, mono: true });
    txt(map, mapRows[m][2], 470, my + 9, { size: 11, color: C.muted, mono: true });
  }

  txt(card, "Preview first 3 rows", 20, 434, { size: 11.5, style: "Semi Bold" });
  rtxt(card, "Showing 3 of 4,820 rows", 748, 435, { size: 10.5, color: C.muted });
  var prev = frame(card, "Preview table", 20, 454, 728, 104, { fill: C.sunken, stroke: C.hair, r: 8 });
  frame(prev, "head", 1, 1, 726, 23, { fill: "#070707" });
  var pcols = [["customer_id", 12], ["invoice_id", 190], ["amount_cents", 350], ["due_date", 510]];
  for (var p = 0; p < pcols.length; p++) { txt(prev, pcols[p][0], pcols[p][1], 8, { size: 9.5, style: "Medium", color: C.muted, ls: 0.4, mono: true }); }
  var prow = [["cus_1042", "inv_8821", "2400", "2026-01-31"], ["cus_2210", "inv_8840", "8900", "2026-01-31"], ["cus_3311", "inv_8852", "12500", "2026-01-31"]];
  for (var pr = 0; pr < prow.length; pr++) {
    var py = 24 + pr * 26;
    if (pr > 0) { hairline(prev, 0, py, 728); }
    for (var pc = 0; pc < pcols.length; pc++) { txt(prev, prow[pr][pc], pcols[pc][1], py + 7, { size: 10.5, color: C.ink2, mono: true }); }
  }

  // right column
  var help = frame(root, "How batches work", 1028, 232, 384, 330, { fill: C.card, stroke: C.hair, r: 10 });
  txt(help, "How batches work", 16, 16, { size: 12, style: "Semi Bold" });
  var tips = [
    ["One task, many inputs", "Each input row becomes its own run with its own retries and logs."],
    ["One atomic start", "All 4,820 runs start together when you press Start."],
    ["Track as one", "Watch progress, retry only failed items, and export results."]
  ];
  for (var t = 0; t < tips.length; t++) {
    var ty = 50 + t * 56;
    var num = frame(help, "step", 16, ty + 1, 22, 22, { fill: C.sunken, stroke: C.hair, r: 99 });
    ctxt(num, String(t + 1), 0, 0, 22, 22, { size: 10.5, style: "Semi Bold", color: C.ink2 });
    txt(help, tips[t][0], 50, ty, { size: 12, style: "Semi Bold" });
    txt(help, tips[t][1], 50, ty + 18, { size: 10.5, color: C.muted, w: 316, h: 28 });
  }
  hairline(help, 16, 230, 352);
  txt(help, "INPUT LIMITS", 16, 244, { size: 9.5, style: "Semi Bold", color: C.muted, ls: 0.6 });
  var lims = [["Max inputs per batch", "10,000"], ["Max file size", "10 MiB"], ["Accepted formats", "CSV · JSONL · paste"]];
  for (var l = 0; l < lims.length; l++) {
    var ly = 264 + l * 20;
    txt(help, lims[l][0], 16, ly, { size: 11, color: C.muted });
    rtxt(help, lims[l][1], 368, ly, { size: 11, style: "Medium", color: C.ink2 });
  }

  var tpl = frame(root, "Templates", 1028, 574, 384, 238, { fill: C.card, stroke: C.hair, r: 10 });
  txt(tpl, "Start from a template", 16, 16, { size: 12, style: "Semi Bold" });
  var tpls = [
    ["Invoice statement run", "send_invoice · 4,820 inputs"],
    ["Dunning email sweep", "send_dunning_email · 1,240 inputs"]
  ];
  for (var q = 0; q < tpls.length; q++) {
    var trow = frame(tpl, "template", 16, 48 + q * 62, 352, 54, { fill: C.sunken, stroke: C.hair, r: 8 });
    icon(trow, "file", 12, 18, 16, C.ink2);
    txt(trow, tpls[q][0], 38, 10, { size: 11.5, style: "Semi Bold" });
    txt(trow, tpls[q][1], 38, 27, { size: 10.5, color: C.muted });
    icon(trow, "chevronRight", 322, 19, 16, C.muted);
  }
  txt(tpl, "Templates prefill the task, queue and concurrency. You can change anything before starting.", 16, 184, { size: 10.5, color: C.muted, w: 344, h: 32 });

  footerBar(root, 828, "Step 1 of 3 · Task & inputs", [
    { label: "Cancel", variant: "secondary", w: 82 },
    { label: "Continue", variant: "primary", w: 110, icon: "arrowRight" }
  ]);
}

/* ============================ CD-050 New batch — queue & concurrency ============================ */
function build050(index) {
  var root = makeScreen(page, "CD-050 · New batch — queue & concurrency", index);
  sidebar(root, "Batches");
  topbar(root, ["Acme Production", "Batches", "New batch"]);
  var b = txt(root, "← Batches", 236, 64, { size: 11.5, style: "Semi Bold", color: C.ink2 });
  txt(root, "/", 236 + Math.round(b.width) + 10, 64, { size: 11.5, color: C.muted });
  txt(root, "New batch", 236 + Math.round(b.width) + 24, 64, { size: 11.5, color: C.muted });
  txt(root, "New batch", 236, 88, { size: 19, style: "Bold" });
  txt(root, "Choose where the runs go and how many can run at once.", 236, 118, { size: 12, color: C.muted });
  btn(root, 1330, 86, 82, 30, "Cancel", "secondary");
  stepper(root, 152, 1);

  var card = frame(root, "Queue and concurrency card", 236, 232, 776, 580, { fill: C.card, stroke: C.hair, r: 10 });
  txt(card, "Queue", 20, 18, { size: 11.5, style: "Semi Bold" });
  selectBox(card, 20, 38, 728, 36, "payments", { icon: "queues" });
  ellipse(card, "dot", 20, 86, 6, 6, { fill: C.success });
  txt(card, "6 workers connected · 48 slots · 14 runs waiting · fair share on", 32, 82, { size: 10.5, color: C.muted });
  hairline(card, 20, 104, 728);

  txt(card, "Concurrency", 20, 116, { size: 11.5, style: "Semi Bold" });
  rtxt(card, "Max runs at once", 748, 117, { size: 10.5, color: C.muted });
  var step = frame(card, "Stepper input", 20, 138, 150, 36, { fill: C.sunken, stroke: C.strong, r: 7 });
  ctxt(step, "−", 0, 0, 42, 36, { size: 14, style: "Medium", color: C.muted });
  ctxt(step, "25", 44, 0, 62, 36, { size: 13, style: "Semi Bold" });
  ctxt(step, "+", 108, 0, 42, 36, { size: 14, style: "Medium", color: C.ink2 });
  txt(card, "Runs wait in the queue once 25 are running.", 186, 149, { size: 10.5, color: C.muted });
  frame(card, "Slider track", 20, 200, 728, 4, { fill: C.hair, r: 99 });
  frame(card, "Slider fill", 20, 200, 182, 4, { fill: C.ink, r: 99 });
  ellipse(card, "Slider knob", 195, 195, 14, 14, { fill: C.ink });
  txt(card, "1", 20, 212, { size: 10, color: C.muted });
  txt(card, "25 runs", 170, 212, { size: 10, style: "Medium", color: C.ink2, w: 50, align: "CENTER" });
  rtxt(card, "100", 748, 212, { size: 10, color: C.muted });
  hairline(card, 20, 240, 728);

  txt(card, "Rate limit", 20, 252, { size: 11.5, style: "Semi Bold" });
  rtxt(card, "Optional", 748, 253, { size: 10.5, color: C.muted });
  var rl = inputBox(card, 20, 274, 200, 36, "120", { mono: true });
  rtxt(rl, "runs / min", 188, 11, { size: 10.5, color: C.muted });
  txt(card, "Leave empty for no limit. The queue allows up to 600 starts per minute.", 236, 285, { size: 10.5, color: C.muted });
  hairline(card, 20, 328, 728);

  txt(card, "Failure handling", 20, 340, { size: 11.5, style: "Semi Bold" });
  var fo1 = frame(card, "Failure option", 20, 362, 728, 54, { fill: "#0F0F0F", stroke: C.strong, r: 8 });
  radio(fo1, 16, 19, true);
  txt(fo1, "Continue on failure", 44, 9, { size: 12, style: "Semi Bold" });
  txt(fo1, "Failed inputs are listed at the end so you can retry only those.", 44, 27, { size: 10.5, color: C.muted });
  chip(fo1, 624, 16, "Recommended", "success");
  var fo2 = frame(card, "Failure option", 20, 422, 728, 54, { fill: C.sunken, stroke: C.hair, r: 8 });
  radio(fo2, 16, 19, false);
  txt(fo2, "Stop batch on first failure", 44, 9, { size: 12, style: "Semi Bold", color: C.ink2 });
  txt(fo2, "Queued inputs are cancelled as soon as any run fails.", 44, 27, { size: 10.5, color: C.muted });
  hairline(card, 20, 490, 728);

  txt(card, "Retries", 20, 502, { size: 11.5, style: "Semi Bold" });
  selectBox(card, 20, 522, 340, 34, "Workspace default (5 attempts)");
  txt(card, "Applies to each run individually. A task-level policy overrides it.", 376, 532, { size: 10.5, color: C.muted });

  // right column
  var sum = frame(root, "Batch so far", 1028, 232, 384, 250, { fill: C.card, stroke: C.hair, r: 10 });
  txt(sum, "Batch so far", 16, 16, { size: 12, style: "Semi Bold" });
  var kvs = [
    ["Task", "send_invoice"],
    ["Queue", "payments"],
    ["Inputs", "4,820 rows"],
    ["File", "invoice_inputs_jan.csv", true],
    ["Max runs", "25 running at once"],
    ["On failure", "Continue on failure"],
    ["Retries", "5 attempts"]
  ];
  for (var i = 0; i < kvs.length; i++) {
    kvRow(sum, 16, 48 + i * 26, 352, kvs[i][0], kvs[i][1], { valueRight: true, mono: kvs[i][2], vsize: kvs[i][2] ? 10.5 : 11.5 });
  }

  var cap = frame(root, "Capacity", 1028, 494, 384, 216, { fill: C.card, stroke: C.hair, r: 10 });
  txt(cap, "Capacity right now", 16, 16, { size: 12, style: "Semi Bold" });
  chip(cap, 302, 12, "● Active", "running");
  txt(cap, "payments · 6 workers · 48 slots", 16, 42, { size: 10.5, color: C.muted });
  frame(cap, "capacity track", 16, 66, 352, 8, { fill: C.hair, r: 99 });
  frame(cap, "in use", 16, 66, 117, 8, { fill: C.running, r: 99 });
  frame(cap, "this batch", 133, 66, 183, 8, { fill: C.ink, r: 99 });
  ellipse(cap, "lg1", 16, 88, 6, 6, { fill: C.running });
  txt(cap, "16 in use", 28, 84, { size: 10.5, color: C.ink2 });
  ellipse(cap, "lg2", 104, 88, 6, 6, { fill: C.ink });
  txt(cap, "25 for this batch", 116, 84, { size: 10.5, color: C.ink2 });
  ellipse(cap, "lg3", 238, 88, 6, 6, { fill: C.strong });
  txt(cap, "7 free", 250, 84, { size: 10.5, color: C.ink2 });
  txt(cap, "This batch can use up to 25 of the 32 free slots.", 16, 114, { size: 11, color: C.ink2 });
  txt(cap, "Runs beyond that wait in the queue. Fair share still applies.", 16, 136, { size: 10.5, color: C.muted, w: 344, h: 30 });
  txt(cap, "Capacity updates live as workers connect or disconnect.", 16, 184, { size: 10.5, color: C.muted });

  var note = frame(root, "Tip", 1028, 722, 384, 90, { fill: C.card, stroke: C.hair, r: 10 });
  icon(note, "info", 16, 16, 16, C.muted);
  txt(note, "You can change concurrency after the batch starts", 40, 15, { size: 11.5, style: "Semi Bold" });
  txt(note, "The new limit applies to runs that have not started yet. Running runs are not interrupted.", 40, 34, { size: 10.5, color: C.muted, w: 320, h: 32 });

  footerBar(root, 828, "Step 2 of 3 · Queue & concurrency", [
    { label: "Back", variant: "secondary", w: 82 },
    { label: "Continue", variant: "primary", w: 110, icon: "arrowRight" }
  ]);
}

/* ============================ CD-051 New batch — estimate & start ============================ */
function build051(index) {
  var root = makeScreen(page, "CD-051 · New batch — estimate & start", index);
  sidebar(root, "Batches");
  topbar(root, ["Acme Production", "Batches", "New batch"]);
  var b = txt(root, "← Batches", 236, 64, { size: 11.5, style: "Semi Bold", color: C.ink2 });
  txt(root, "/", 236 + Math.round(b.width) + 10, 64, { size: 11.5, color: C.muted });
  txt(root, "New batch", 236 + Math.round(b.width) + 24, 64, { size: 11.5, color: C.muted });
  txt(root, "New batch", 236, 88, { size: 19, style: "Bold" });
  txt(root, "Review the estimate, then start all 4,820 runs together.", 236, 118, { size: 12, color: C.muted });
  btn(root, 1330, 86, 82, 30, "Cancel", "secondary");
  stepper(root, 152, 2);

  var card = frame(root, "Estimate card", 236, 232, 776, 580, { fill: C.card, stroke: C.hair, r: 10 });
  txt(card, "Batch name", 20, 18, { size: 11.5, style: "Semi Bold" });
  inputBox(card, 20, 38, 728, 36, "January statements", { style: "Semi Bold" });
  txt(card, "Shown in the batches list, run history and exports.", 20, 80, { size: 10.5, color: C.muted });
  hairline(card, 20, 102, 728);

  txt(card, "Review", 20, 114, { size: 11.5, style: "Semi Bold" });
  rtxt(card, "Edit steps above to change", 748, 115, { size: 10.5, color: C.muted });
  var rev = [
    ["Task", "send_invoice · version 14"],
    ["Inputs", "4,820 rows · invoice_inputs_jan.csv (612 KB)"],
    ["Queue & concurrency", "payments · up to 25 running · 120 starts/min"],
    ["Failure handling", "Continue on failure · 5 attempts per run"]
  ];
  for (var i = 0; i < rev.length; i++) {
    var ry = 136 + i * 36;
    txt(card, rev[i][0], 20, ry + 10, { size: 11, color: C.muted });
    txt(card, rev[i][1], 168, ry + 9, { size: 11.5, style: "Medium" });
    if (i < rev.length - 1) { hairline(card, 20, ry + 36, 728); }
  }
  hairline(card, 20, 288, 728);

  txt(card, "Estimate", 20, 300, { size: 11.5, style: "Semi Bold" });
  rtxt(card, "Based on the last 30 days of send_invoice runs", 748, 301, { size: 10.5, color: C.muted });
  var tiles = [
    ["~18 min", "Estimated duration", "4,820 runs at 25 running"],
    ["1,240", "Worker-minutes", "median 15.4s per run"],
    ["$18.60", "Estimated cost", "$0.015 per worker-minute"],
    ["4,820", "Runs created", "all started at once"]
  ];
  for (var t = 0; t < tiles.length; t++) {
    var tx = 20 + t * 184;
    var tile = frame(card, "estimate tile", tx, 324, 176, 86, { fill: C.sunken, stroke: C.hair, r: 8 });
    txt(tile, tiles[t][0], 12, 10, { size: 20, style: "Bold" });
    txt(tile, tiles[t][1], 12, 40, { size: 10.5, style: "Medium", color: C.ink2 });
    txt(tile, tiles[t][2], 12, 58, { size: 9.5, color: C.muted });
  }
  txt(card, "You are only charged for runs that execute. Estimates are usually within 10% of the final cost.", 20, 424, { size: 10.5, color: C.muted });

  var spend = frame(card, "Spend limit", 20, 452, 728, 108, { fill: C.sunken, stroke: C.hair, r: 8 });
  txt(spend, "Spend limit", 14, 12, { size: 11.5, style: "Semi Bold" });
  rtxt(spend, "$240 of $500 used this month", 714, 12, { size: 11, color: C.ink2 });
  frame(spend, "track", 14, 40, 700, 6, { fill: C.hair, r: 99 });
  frame(spend, "fill", 14, 40, 336, 6, { fill: C.ink, r: 99 });
  frame(spend, "tick70", 504, 36, 1, 14, { fill: C.strong });
  frame(spend, "tick85", 609, 36, 1, 14, { fill: C.strong });
  txt(spend, "70%", 496, 56, { size: 9, color: C.muted });
  txt(spend, "85%", 601, 56, { size: 9, color: C.muted });
  txt(spend, "This batch is estimated at $18.60. After it runs you'll have $241.40 left under your monthly limit.", 14, 76, { size: 10.5, color: C.muted });

  // right column
  var next = frame(root, "What happens next", 1028, 232, 384, 292, { fill: C.card, stroke: C.hair, r: 10 });
  txt(next, "What happens next", 16, 16, { size: 12, style: "Semi Bold" });
  var steps = [
    ["4,820 runs are created", "All 4,820 runs start together."],
    ["Runs start as capacity allows", "Up to 25 running on payments. The rest wait in the queue."],
    ["Progress opens live", "Processed counts, failures and throughput update as runs finish."],
    ["Retry or export at the end", "Only failed items can be retried. Export CSV or JSONL any time."]
  ];
  for (var s = 0; s < steps.length; s++) {
    var sy = 52 + s * 62;
    if (s < steps.length - 1) { frame(next, "connector", 26, sy + 24, 1, 38, { fill: C.hair }); }
    var num = frame(next, "step", 16, sy, 22, 22, { fill: C.sunken, stroke: C.hair, r: 99 });
    ctxt(num, String(s + 1), 0, 0, 22, 22, { size: 10.5, style: "Semi Bold", color: C.ink2 });
    txt(next, steps[s][0], 50, sy, { size: 12, style: "Semi Bold" });
    txt(next, steps[s][1], 50, sy + 18, { size: 10.5, color: C.muted, w: 316, h: 28 });
  }

  var checks = frame(root, "Before you start", 1028, 536, 384, 276, { fill: C.card, stroke: C.hair, r: 10 });
  txt(checks, "Before you start", 16, 16, { size: 12, style: "Semi Bold" });
  var cl = [
    "Spend limit covers the estimate",
    "4,820 inputs is within the 10,000 limit",
    "payments has 6 workers and 32 free slots",
    "Succeeded runs are kept if you cancel"
  ];
  for (var c = 0; c < cl.length; c++) {
    icon(checks, "check", 16, 49 + c * 28, 14, C.success);
    txt(checks, cl[c], 38, 48 + c * 28, { size: 11.5, color: C.ink2 });
  }
  var infoBox = frame(checks, "Atomic note", 16, 172, 352, 86, { fill: C.sunken, stroke: C.hair, r: 8 });
  icon(infoBox, "info", 12, 13, 16, C.muted);
  txt(infoBox, "Starting is atomic", 36, 12, { size: 11.5, style: "Semi Bold" });
  txt(infoBox, "All 4,820 runs start together. If the batch can't start, nothing is charged and you can try again.", 36, 30, { size: 10.5, color: C.muted, w: 300, h: 44 });

  footerBar(root, 828, "Step 3 of 3 · Estimate & start", [
    { label: "Back", variant: "secondary", w: 82 },
    { label: "Start batch · 4,820 runs", variant: "primary", w: 196, icon: "play" }
  ]);
}

build048(0);
build049(1);
build050(2);
build051(3);
return "built 048-051, page children: " + page.children.length;
