await figma.loadFontAsync({ family: "Inter", style: "Regular" });
await figma.loadFontAsync({ family: "Inter", style: "Medium" });
await figma.loadFontAsync({ family: "Inter", style: "Semi Bold" });
await figma.loadFontAsync({ family: "Inter", style: "Bold" });
await figma.loadFontAsync({ family: "JetBrains Mono", style: "Regular" });
await figma.loadFontAsync({ family: "JetBrains Mono", style: "Medium" });

var page = figma.root.children.find(function (p) { return p.name === "07 - Flow 05: Queues"; });
await figma.setCurrentPageAsync(page);
cleanPage(page, ["CD-060", "CD-061", "CD-062"]);

/* ============================ CD-060 Queue detail — Settings ============================ */
function build060(index) {
  var root = makeScreen(page, "CD-060 · Queue detail — Settings", index);
  sidebar(root, "Queues");
  topbar(root, ["Acme Production", "Queues", "payments"]);
  queueHeader(root, 2, "payments", [{ label: "● Active", tone: "running" }, { label: "Fair share on", tone: "neutral" }],
    "6 workers connected · 48 slots · created Oct 2, 2025 · updated 2d ago", [
      { label: "Pause queue", variant: "secondary", w: 112, icon: "pause" }
    ]);

  var card = frame(root, "Queue settings card", 236, 190, 776, 596, { fill: C.card, stroke: C.hair, r: 10 });
  txt(card, "General", 20, 18, { size: 12, style: "Semi Bold" });
  txt(card, "Queue name", 20, 50, { size: 11, style: "Medium", color: C.ink2 });
  inputBox(card, 20, 70, 356, 36, "payments", { style: "Semi Bold" });
  txt(card, "Queue ID", 396, 50, { size: 11, style: "Medium", color: C.ink2 });
  var idBox = frame(card, "Queue ID", 396, 70, 360, 36, { fill: C.sunken, stroke: C.hair, r: 7 });
  txt(idBox, "q_payments", 12, 10, { size: 11.5, color: C.ink2, mono: true });
  icon(idBox, "copy", 330, 10, 16, C.muted);
  txt(card, "Shown in run details and the API.", 20, 112, { size: 10.5, color: C.muted });
  txt(card, "Description", 20, 146, { size: 11, style: "Medium", color: C.ink2 });
  inputBox(card, 20, 166, 736, 36, "Billing, invoicing and receipt runs");
  hairline(card, 20, 226, 736);

  txt(card, "Concurrency & rate", 20, 240, { size: 12, style: "Semi Bold" });
  txt(card, "Max runs at once", 20, 268, { size: 11, style: "Medium", color: C.ink2 });
  var mif = inputBox(card, 20, 288, 356, 36, "48", { mono: true });
  rtxt(mif, "runs", 344, 10, { size: 10.5, color: C.muted });
  txt(card, "Across all customers. 6 workers currently provide 48 slots.", 20, 330, { size: 10.5, color: C.muted });
  txt(card, "Max starts per minute", 396, 268, { size: 11, style: "Medium", color: C.ink2 });
  var msp = inputBox(card, 396, 288, 360, 36, "600", { mono: true });
  rtxt(msp, "runs / min", 348, 10, { size: 10.5, color: C.muted });
  txt(card, "Applies to the queue as a whole.", 396, 330, { size: 10.5, color: C.muted });
  hairline(card, 20, 358, 736);

  txt(card, "Retries", 20, 372, { size: 12, style: "Semi Bold" });
  txt(card, "Default max attempts", 20, 400, { size: 11, style: "Medium", color: C.ink2 });
  selectBox(card, 20, 420, 356, 36, "5 attempts");
  txt(card, "Retry delay", 396, 400, { size: 11, style: "Medium", color: C.ink2 });
  var seg = frame(card, "Backoff segmented", 396, 420, 240, 36, { fill: C.sunken, stroke: C.strong, r: 7 });
  frame(seg, "active", 2, 2, 76, 32, { fill: C.ink, r: 5 });
  ctxt(seg, "Exponential", 0, 0, 80, 36, { size: 10.5, style: "Semi Bold", color: "#0A0A0A" });
  ctxt(seg, "Linear", 80, 0, 80, 36, { size: 10.5, style: "Medium", color: C.ink2 });
  ctxt(seg, "Fixed", 160, 0, 80, 36, { size: 10.5, style: "Medium", color: C.ink2 });
  txt(card, "Starts at 30s and doubles after each attempt.", 396, 462, { size: 10.5, color: C.muted });
  hairline(card, 20, 490, 736);

  txt(card, "Fair share", 20, 504, { size: 12, style: "Semi Bold" });
  toggle(card, 20, 530, true);
  txt(card, "Share this queue fairly across customers", 64, 528, { size: 11.5, style: "Medium" });
  txt(card, "Turns are weighted per customer. When one falls behind, its next runs go first.", 64, 546, { size: 10.5, color: C.muted });
  rtxt(card, "Configure fair share →", 756, 530, { size: 11, color: C.ink2 });

  // right column
  var sum = frame(root, "Queue summary", 1028, 190, 384, 252, { fill: C.card, stroke: C.hair, r: 10 });
  txt(sum, "Queue summary", 16, 16, { size: 12, style: "Semi Bold" });
  var kvs = [
    ["Status", "Active"],
    ["Workers", "6 connected"],
    ["Slots", "38 of 48 used"],
    ["Fair share", "On · 3 customers"],
    ["Rate limit", "600 starts/min"],
    ["Default retries", "5 attempts"],
    ["Last saved", "Dec 14 · 09:12 UTC"]
  ];
  for (var i = 0; i < kvs.length; i++) {
    kvRow(sum, 16, 48 + i * 28, 352, kvs[i][0], kvs[i][1], { valueRight: true, vsize: 11.5 });
  }

  var changes = frame(root, "Recent changes", 1028, 456, 384, 196, { fill: C.card, stroke: C.hair, r: 10 });
  txt(changes, "Recent changes", 16, 16, { size: 12, style: "Semi Bold" });
  var chg = [
    ["Rate limit changed 480 → 600", "ada@acme.dev · 2d ago"],
    ["Fair share enabled", "ada@acme.dev · Dec 2, 2026"],
    ["Retries changed 3 → 5", "marcus@acme.dev · Nov 18, 2026"]
  ];
  for (var c = 0; c < chg.length; c++) {
    var cy = 46 + c * 48;
    ellipse(changes, "dot", 16, cy + 5, 6, 6, { fill: C.running });
    txt(changes, chg[c][0], 30, cy, { size: 11.5, style: "Medium" });
    txt(changes, chg[c][1], 30, cy + 17, { size: 10, color: C.muted });
  }

  var warn = frame(root, "Pause note", 1028, 668, 384, 118, { fill: C.card, stroke: C.hair, r: 10 });
  var wic = frame(warn, "icon", 16, 16, 32, 32, { fill: "#1C1810", stroke: "#5A4618", r: 99 });
  icon(wic, "pause", 8, 8, 16, C.retry);
  txt(warn, "Pausing stops new runs from starting", 58, 16, { size: 11.5, style: "Semi Bold" });
  txt(warn, "Running runs keep going. Waiting runs stay queued until you resume.", 58, 34, { size: 10.5, color: C.muted, w: 310, h: 30 });
  btn(warn, 16, 78, 112, 28, "Pause queue", "secondary");

  footerBar(root, 812, "Last saved Dec 14, 2026 at 09:12 UTC by ada@acme.dev", [
    { label: "Discard", variant: "secondary", w: 84 },
    { label: "Save changes", variant: "primary", w: 116 }
  ]);
}

/* ============================ CD-061 Pause queue confirm ============================ */
function build061(index) {
  var root = makeScreen(page, "CD-061 · Pause queue confirm", index);
  draw058(root);
  modalScrim(root);

  var m = frame(root, "Modal", 470, 224, 500, 452, { fill: C.card, stroke: C.strong, r: 12 });
  icon(m, "close", 464, 22, 16, C.muted);
  var wic = frame(m, "warning icon", 28, 24, 36, 36, { fill: "#1C1810", stroke: "#5A4618", r: 99 });
  icon(wic, "pause", 9, 9, 18, C.retry);
  txt(m, "Pause payments queue?", 78, 24, { size: 17, style: "Bold" });
  txt(m, "Runs stay queued until you resume", 78, 50, { size: 11.5, color: C.muted });
  txt(m, "New runs stay queued until you resume. Running runs finish normally.", 28, 78, { size: 12, color: C.ink2, w: 444, h: 40 });

  var box = frame(m, "Impact summary", 28, 130, 444, 112, { fill: C.sunken, stroke: C.hair, r: 8 });
  var imp = [
    ["14 runs waiting", "Stay queued", "#8A8A8A"],
    ["8 runs running", "Finish normally", C.running],
    ["6 workers", "Stay connected", C.success]
  ];
  for (var i = 0; i < imp.length; i++) {
    var iy = 12 + i * 28;
    ellipse(box, "dot", 14, iy + 6, 7, 7, { fill: imp[i][2] });
    txt(box, imp[i][0], 30, iy, { size: 11.5, style: "Medium" });
    rtxt(box, imp[i][1], 430, iy, { size: 10.5, color: C.muted });
    if (i < imp.length - 1) { hairline(box, 14, iy + 21, 416, "#121212"); }
  }

  txt(m, "Reason (optional)", 28, 260, { size: 11.5, style: "Semi Bold" });
  inputBox(m, 28, 282, 444, 38, "e.g. Billing provider maintenance window", { placeholder: true });
  txt(m, "Shown in the audit log and the queue header.", 28, 326, { size: 10.5, color: C.muted });
  checkbox(m, 28, 356, false);
  txt(m, "Resume automatically after 1 hour", 50, 355, { size: 11.5, color: C.ink2 });

  hairline(m, 28, 388, 444);
  btn(m, 28, 402, 154, 34, "Keep queue running", "secondary");
  btn(m, 348, 402, 124, 34, "Pause queue", "warnSolid");
}

/* ============================ CD-062 Queue — no workers state ============================ */
function build062(index) {
  var root = makeScreen(page, "CD-062 · Queue — no workers state", index);
  sidebar(root, "Queues");
  topbar(root, ["Acme Production", "Queues", "documents"]);
  detailHeader(root, "Queues", "q_documents", "documents", [{ label: "! No workers", tone: "failed" }, { label: "Fair share on", tone: "neutral" }],
    "0 workers connected · 12 slots · created Nov 4, 2025 · last worker seen 3d ago", [
      { label: "Edit settings", variant: "secondary", w: 112 },
      { label: "Add worker", variant: "primary", w: 124, icon: "plus" }
    ]);
  tabs(root, 236, 152, ["Overview", "Fair share", "Settings"], 0);

  var banner = frame(root, "No workers alert", 236, 190, 1176, 88, { fill: "#160F10", stroke: "#5A2A2A", r: 10 });
  var bic = frame(banner, "banner-icon", 20, 24, 40, 40, { fill: "#241416", stroke: "#5A2A2A", r: 99 });
  icon(bic, "alert", 10, 10, 20, C.failed);
  txt(banner, "No workers are connected to documents", 74, 20, { size: 13, style: "Semi Bold" });
  txt(banner, "2 runs are waiting and will not start until a worker connects to this queue. Runs stay queued — nothing is lost.", 74, 42, { size: 11.5, color: C.ink2 });
  btn(banner, 1032, 29, 124, 30, "View setup guide", "secondary");

  kpiCard(root, 236, 294, 285, 70, "2", "Waiting · oldest 4m 10s");
  kpiCard(root, 533, 294, 285, 70, "0", "Running now");
  kpiCard(root, 830, 294, 285, 70, "0/min", "Throughput · no workers connected");
  kpiCard(root, 1127, 294, 285, 70, "4m 10s", "Oldest waiting · starts on connect", { vcolor: C.retry });

  var conn = frame(root, "Connect a worker", 236, 380, 776, 280, { fill: C.card, stroke: C.hair, r: 10 });
  txt(conn, "Connect a worker to documents", 16, 14, { size: 12, style: "Semi Bold" });
  txt(conn, "Choose how this queue takes runs.", 16, 36, { size: 10.5, color: C.muted });

  var opt1 = frame(conn, "Option long-lived worker", 16, 62, 360, 184, { fill: "#0F0F0F", stroke: C.strong, r: 8 });
  txt(opt1, "Run a long-lived worker", 14, 12, { size: 12, style: "Semi Bold" });
  var rec = chip(opt1, 0, 11, "Recommended", "success");
  rec.x = 346 - rec.width;
  txt(opt1, "Best for steady traffic. Keeps 12 slots available for documents.", 14, 32, { size: 10.5, color: C.muted, w: 332, h: 28 });
  var cmd1 = frame(opt1, "command", 14, 70, 332, 52, { fill: "#050505", stroke: C.hair, r: 6 });
  txt(cmd1, "curl -fsSL https://get.cadelora.dev/worker | sh", 10, 10, { size: 9.5, color: C.ink2, mono: true });
  txt(cmd1, "cadelora worker --queue documents", 10, 28, { size: 9.5, color: C.ink2, mono: true });
  icon(cmd1, "copy", 306, 10, 14, C.muted);
  txt(opt1, "Takes about 2 minutes. Requires a workspace token.", 14, 136, { size: 10.5, color: C.muted, w: 332, h: 28 });

  var opt2 = frame(conn, "Option ephemeral executor", 400, 62, 360, 184, { fill: C.sunken, stroke: C.hair, r: 8 });
  txt(opt2, "Start an ephemeral executor", 14, 12, { size: 12, style: "Semi Bold", color: C.ink2 });
  txt(opt2, "Best for short bursts. Starts, claims up to 4 runs, then exits.", 14, 32, { size: 10.5, color: C.muted, w: 332, h: 28 });
  var cmd2 = frame(opt2, "command", 14, 70, 332, 52, { fill: "#050505", stroke: C.hair, r: 6 });
  txt(cmd2, "cadelora exec --queue documents --max-runs 4", 10, 19, { size: 9.5, color: C.ink2, mono: true });
  icon(cmd2, "copy", 306, 18, 14, C.muted);
  txt(opt2, "Good for CI jobs and one-off backfills.", 14, 136, { size: 10.5, color: C.muted, w: 332, h: 28 });

  var health = frame(root, "Queue health", 1028, 380, 384, 280, { fill: C.card, stroke: C.hair, r: 10 });
  txt(health, "Queue health", 16, 16, { size: 12, style: "Semi Bold" });
  txt(health, "Workers", 16, 50, { size: 11, color: C.muted });
  ellipse(health, "dot-workers", 290, 56, 6, 6, { fill: C.failed });
  rtxt(health, "0 connected", 368, 50, { size: 11.5, style: "Medium", color: C.failed });
  kvRow(health, 16, 84, 352, "Slots in use", "0 of 12 used", { valueRight: true });
  bar(health, 16, 108, 352, 6, 0, C.running);
  hairline(health, 16, 120, 352, "#121212");
  txt(health, "Oldest waiting", 16, 128, { size: 11, color: C.muted });
  rtxt(health, "4m 10s", 368, 128, { size: 11.5, style: "Medium", color: C.retry });
  hairline(health, 16, 152, 352, "#121212");
  kvRow(health, 16, 162, 352, "Fair share", "On · 3 customers", { valueRight: true });
  hairline(health, 16, 186, 352, "#121212");
  kvRow(health, 16, 196, 352, "Rate limit", "600 starts/min", { valueRight: true });
  hairline(health, 16, 220, 352, "#121212");
  kvRow(health, 16, 230, 352, "Last worker seen", "w-11 · 3d ago", { valueRight: true });

  var wait = frame(root, "Waiting runs", 236, 676, 776, 176, { fill: C.card, stroke: C.hair, r: 10 });
  txt(wait, "Runs waiting for a worker", 16, 14, { size: 12, style: "Semi Bold" });
  rtxt(wait, "2 runs · stored safely", 760, 15, { size: 10.5, color: C.muted });
  tableHead(wait, 0, 40, 776, [
    { label: "STATUS", x: 16 },
    { label: "RUN", x: 110 },
    { label: "TASK", x: 260 },
    { label: "ATTEMPTS", x: 420 },
    { label: "QUEUED FOR", x: 500 },
    { label: "CREATED", x: 600 }
  ]);
  var wr = [
    ["run_4f2a…8b1c", "render_invoice_pdf", "0/5", "4m 10s", "10:38:02 UTC"],
    ["run_8c1d…2e40", "archive_contract", "0/5", "3m 52s", "10:38:20 UTC"]
  ];
  for (var w = 0; w < wr.length; w++) {
    var wy = 72 + w * 34;
    chip(wait, 16, wy + 6, "◷ Queued", "neutral");
    txt(wait, wr[w][0], 110, wy + 9, { size: 10.5, color: C.ink, mono: true });
    txt(wait, wr[w][1], 260, wy + 9, { size: 11, color: C.ink2 });
    txt(wait, wr[w][2], 420, wy + 9, { size: 10.5, color: C.ink2, mono: true });
    txt(wait, wr[w][3], 500, wy + 9, { size: 11, color: C.retry });
    txt(wait, wr[w][4], 600, wy + 9, { size: 10.5, color: C.muted, mono: true });
  }
  hairline(wait, 0, 140, 776);
  txt(wait, "Queued runs start automatically as soon as a worker connects. Nothing is lost.", 16, 152, { size: 10.5, color: C.muted });

  var still = frame(root, "What still works", 1028, 676, 384, 176, { fill: C.card, stroke: C.hair, r: 10 });
  txt(still, "What still works", 16, 14, { size: 12, style: "Semi Bold" });
  var sw = [
    "Triggering new runs — they queue safely",
    "Viewing and exporting queued runs",
    "Editing queue settings and fair share"
  ];
  for (var s = 0; s < sw.length; s++) {
    icon(still, "check", 16, 45 + s * 26, 14, C.success);
    txt(still, sw[s], 38, 44 + s * 26, { size: 11.5, color: C.ink2 });
  }
  txt(still, "Only claiming and running runs needs a connected worker.", 16, 128, { size: 10.5, color: C.muted, w: 344, h: 28 });
}

build060(3);
build061(4);
build062(5);
return "built 060-062, page children: " + page.children.length;
