/* Flow 01 onboarding CD-011..CD-016 — rebuild + plain-English copy pass */
var onbPage = figma.root.children.find(function (p) { return p.name === "03 - Flow 01: Auth, SSO, MFA & Onboarding"; });
await figma.setCurrentPageAsync(onbPage);
for (var oi = onbPage.children.length - 1; oi >= 0; oi--) {
  if (/^CD-01[1-6]/.test(onbPage.children[oi].name)) onbPage.children[oi].remove();
}

var ONB_STEPS = [
  "Create an API key",
  "Trigger your first run",
  "Start a worker",
  "Watch your run",
  "Connect a webhook"
];

function onbTopbar(root, step, isComplete) {
  brandLockup(root, 40, 18);
  var linkLabel = isComplete ? "Go to Runs" : "Skip setup";
  var leadLabel = isComplete ? "All 5 steps complete" : ("Step " + step + " of 5");
  var lt = txt(root, linkLabel, 0, 20, { size: 13, style: "Semi Bold", color: A.ink });
  lt.textDecoration = "UNDERLINE";
  lt.x = 1400 - lt.width;
  var ld = txt(root, leadLabel, 0, 20, { size: 13, color: A.ink2 });
  ld.x = lt.x - 10 - ld.width;
}

function onbSidebar(root, activeIdx, doneCount) {
  var s = frame(root, "Setup sidebar", 0, 64, 300, 836, { fill: A.panel });
  frame(s, "Sidebar border", 299, 0, 1, 836, { fill: A.hair });
  txt(s, "GET STARTED", 28, 26, { size: 11, style: "Semi Bold", color: A.muted, ls: 1.3 });
  txt(s, "Set up Cadelora", 28, 48, { size: 20, style: "Semi Bold", color: A.ink, ls: -0.3 });
  txt(s, "5 steps · about 3 minutes", 28, 78, { size: 12, color: A.muted });
  txt(s, doneCount + " of 5 complete", 0, 78, { size: 11, color: A.muted, w: 244, align: "RIGHT" }).x = 28;
  frame(s, "Progress track", 28, 104, 244, 2, { fill: A.hair, r: 1 });
  if (doneCount > 0) frame(s, "Progress fill", 28, 104, Math.round(244 * doneCount / 5), 2, { fill: A.ink, r: 1 });
  for (var i = 0; i < ONB_STEPS.length; i++) {
    var y = 140 + i * 54;
    var done = i < activeIdx;
    var on = i === activeIdx;
    var c = frame(s, "Step " + (i + 1), 28, y, 22, 22, {
      fill: done ? "#0E1B15" : (on ? A.ink : A.card),
      stroke: done ? "#1F4D38" : (on ? null : A.strong),
      r: 11
    });
    if (done) icon(c, "check", 5, 5, 12, A.success);
    else ctxt(c, String(i + 1), 0, 0, 22, 22, { size: 11, style: on ? "Bold" : "Semi Bold", color: on ? A.card : A.muted });
    txt(s, ONB_STEPS[i], 62, y + 2, { size: 13, style: on ? "Semi Bold" : "Regular", color: on ? A.ink : (done ? A.ink2 : A.muted) });
    if (i < ONB_STEPS.length - 1) frame(s, "Step connector", 38.5, y + 24, 1, 28, { fill: A.hair });
  }
  txt(s, "Need a hand?", 28, 776, { size: 12, color: A.muted });
  var q = txt(s, "Read the quickstart guide", 0, 776, { size: 12, style: "Medium", color: A.ink2 });
  q.textDecoration = "UNDERLINE";
  q.x = 28 + txtWidth("Need a hand?", 12) + 6;
}

function txtWidth(str, size) { return str.length * size * 0.52; }

function onbCard(root, step, title, subtitle, h) {
  var c = frame(root, "Setup card", 420, 112, 600, h || 600, { fill: A.card, stroke: A.hair, r: 14 });
  txt(c, "STEP " + step + " OF 5 · " + ["API KEY", "FIRST RUN", "WORKER", "LIVE RUN", "WEBHOOK"][step - 1], 28, 24, { size: 11, style: "Semi Bold", color: A.muted, ls: 1.3 });
  txt(c, title, 28, 44, { size: 28, style: "Semi Bold", color: A.ink, ls: -0.5, lh: 34, w: 540, h: 40 });
  txt(c, subtitle, 28, 86, { size: 14, color: A.ink2, lh: 21, w: 540, h: 44 });
  return c;
}

function codeBlock(parent, x, y, w, h, lines, opts) {
  opts = opts || {};
  var b = frame(parent, opts.name || "Code block", x, y, w, h, { fill: A.panel, stroke: A.hair, r: 10 });
  for (var i = 0; i < lines.length; i++) {
    txt(b, lines[i], 16, 14 + i * (opts.lh || 20), { size: opts.size || 11.5, color: opts.color || A.ink2, mono: true });
  }
  return b;
}

function build011() {
  var root = makeScreen(onbPage, "CD-011 · Onboarding 1 — Create API key", 10);
  onbTopbar(root, 1, false);
  onbSidebar(root, 0, 0);
  var c = onbCard(root, 1, "Create your API key", "Your workers and SDKs use this key to talk to Cadelora. Name this key.", 640);
  inputField(c, 28, 146, 544, "Production worker", { name: "Input · Key name" });
  button(c, 28, 208, 544, 46, "Create key", "primary");
  var warn = callout(c, 28, 274, 544, 72, {
    icon: "alert",
    iconColor: A.retry,
    title: "Copy this key now. You will not see it again.",
    text: "Store it as CADELORA_API_KEY in your environment.",
    textH: 20
  });
  var secret = frame(c, "Secret", 28, 362, 544, 40, { fill: A.panel, stroke: A.hair, r: 9 });
  txt(secret, "cdlr_live_9f2k7x4n8p1q3r5t7v9w2y4z6b8d0c1a", 14, 12, { size: 11.5, mono: true, color: A.ink2 });
  txt(secret, "Copy", 0, 12, { size: 12, style: "Medium", color: A.ink2, w: 60, align: "RIGHT" }).x = 470;
  txt(c, "Test it in your terminal", 28, 426, { size: 13, style: "Medium", color: A.ink });
  codeBlock(c, 28, 450, 544, 88, [
    "curl -X POST https://api.cadelora.dev/v1/runs \\",
    "  -H \"Authorization: Bearer $CADELORA_API_KEY\" \\",
    "  -d '{\"task\":\"send_invoice\",\"input\":{\"id\":\"inv_1\"}}'"
  ], { size: 11 });
  button(c, 28, 566, 544, 44, "Continue", "secondary");
  return root;
}

function build012() {
  var root = makeScreen(onbPage, "CD-012 · Onboarding 2 — Trigger first run", 11);
  onbTopbar(root, 2, false);
  onbSidebar(root, 1, 1);
  var c = onbCard(root, 2, "Trigger your first run", "Pick a task and run it. You can edit the input first.", 640);
  txt(c, "TASK", 28, 144, { size: 10, style: "Semi Bold", color: A.muted, ls: 0.9 });
  var sel = frame(c, "Task select", 28, 162, 544, 48, { fill: A.panel, stroke: A.inputBorder, r: 10 });
  txt(sel, "send_invoice", 16, 14, { size: 14, mono: true, color: A.ink });
  txt(sel, "Queue payments · v12", 0, 15, { size: 12, color: A.muted, w: 220, align: "RIGHT" }).x = 308;
  icon(sel, "chevronDown", 512, 16, 16, A.muted);
  txt(c, "INPUT", 28, 230, { size: 10, style: "Semi Bold", color: A.muted, ls: 0.9 });
  codeBlock(c, 28, 250, 544, 132, [
    "{",
    "  \"invoice_id\": \"inv_8821\",",
    "  \"recipient\": \"ada@acme.dev\",",
    "  \"amount\": 420.00",
    "}"
  ], { size: 12 });
  txt(c, "Runs start as capacity allows. You can edit the input before starting.", 28, 400, { size: 12, color: A.muted, w: 544, lh: 18 });
  button(c, 28, 452, 544, 46, "Run task", "primary");
  button(c, 28, 514, 544, 40, "Use the API instead", "ghost", { size: 13 });
  return root;
}

function build013() {
  var root = makeScreen(onbPage, "CD-013 · Onboarding 3 — Start worker", 12);
  onbTopbar(root, 3, false);
  onbSidebar(root, 2, 2);
  var c = onbCard(root, 3, "Start a worker", "Workers run your tasks. Start one with Docker in about 10 seconds.", 640);
  txt(c, "1 · RUN THE WORKER", 28, 146, { size: 10, style: "Semi Bold", color: A.muted, ls: 0.9 });
  codeBlock(c, 28, 168, 544, 128, [
    "docker run -d \\",
    "  -e CADELORA_TOKEN=cdlr_live_9f2k…c1a \\",
    "  -e CADELORA_WORKER_POOL=default \\",
    "  ghcr.io/cadelora/worker:latest"
  ], { size: 11.5, lh: 22 });
  txt(c, "2 · WATCH IT CONNECT", 28, 316, { size: 10, style: "Semi Bold", color: A.muted, ls: 0.9 });
  var wait = frame(c, "Waiting card", 28, 338, 544, 104, { fill: A.panel, stroke: A.hair, r: 10 });
  ellipse(wait, "Pulse", 16, 20, 8, 8, { fill: A.ink2 });
  txt(wait, "Waiting for your first worker…", 32, 14, { size: 13.5, style: "Semi Bold", color: A.ink });
  txt(wait, "Keep this page open. We'll update it as soon as a worker checks in.", 16, 42, { size: 12, color: A.muted, w: 500, lh: 18 });
  txt(wait, "Pool: default · 0 connected", 16, 74, { size: 11.5, mono: true, color: A.muted });
  button(c, 28, 470, 544, 46, "I will start a worker later", "secondary");
  return root;
}

function build014() {
  var root = makeScreen(onbPage, "CD-014 · Onboarding 4 — Watch first run", 13);
  onbTopbar(root, 4, false);
  onbSidebar(root, 3, 3);
  var c = onbCard(root, 4, "Watch your first run", "Updates automatically as the worker reports back.", 640);
  var run = frame(c, "Run card", 28, 146, 544, 122, { fill: A.panel, stroke: A.hair, r: 10 });
  txt(run, "run_9f3k…c21a", 16, 16, { size: 12, mono: true, color: A.ink });
  chip(run, 392, 14, "Running", "success", { h: 22, size: 10.5 });
  txt(run, "send_invoice · payments · worker w-07", 16, 42, { size: 12, color: A.ink2 });
  frame(run, "Progress track", 16, 72, 512, 3, { fill: A.hair, r: 2 });
  frame(run, "Progress fill", 16, 72, 330, 3, { fill: A.ink, r: 2 });
  txt(run, "Attempt 1 of 5 · started 4s ago", 16, 88, { size: 11, color: A.muted });
  txt(c, "LIVE OUTPUT", 28, 288, { size: 10, style: "Semi Bold", color: A.muted, ls: 0.9 });
  codeBlock(c, 28, 308, 544, 112, [
    "10:42:03  task send_invoice started",
    "10:42:04  loading invoice inv_8821",
    "10:42:05  calling billing provider… ok",
    "10:42:06  writing receipt file"
  ], { size: 11.5, lh: 22 });
  button(c, 28, 446, 544, 46, "View run details", "primary");
  button(c, 28, 508, 544, 40, "Continue setup", "ghost", { size: 13 });
  return root;
}

function build015() {
  var root = makeScreen(onbPage, "CD-015 · Onboarding 5 — Connect webhook", 14);
  onbTopbar(root, 5, false);
  onbSidebar(root, 4, 4);
  var c = onbCard(root, 5, "Connect a webhook", "We'll send a signed POST to your endpoint whenever a run succeeds or fails.", 640);
  txt(c, "ENDPOINT URL", 28, 144, { size: 10, style: "Semi Bold", color: A.muted, ls: 0.9 });
  inputField(c, 28, 164, 544, "https://api.acme.dev/hooks/cadelora", { name: "Input · Endpoint URL", mono: true, size: 12 });
  txt(c, "EVENTS", 28, 232, { size: 10, style: "Semi Bold", color: A.muted, ls: 0.9 });
  var evs = ["run.succeeded", "run.failed", "run.cancelled"];
  for (var i = 0; i < evs.length; i++) {
    var y = 256 + i * 36;
    var cb = frame(c, "Checkbox", 28, y, 16, 16, { fill: A.ink, r: 4 });
    icon(cb, "check", 2, 2, 12, "#0A0A0A");
    txt(c, evs[i], 54, y - 1, { size: 12.5, mono: true, color: A.ink2 });
  }
  codeBlock(c, 28, 376, 544, 92, [
    "POST https://api.acme.dev/hooks/cadelora",
    "cadelora-signature: t=1734429962,v1=8f2a91c4…",
    "content-type: application/json"
  ], { size: 11 });
  button(c, 28, 490, 544, 46, "Send test event", "primary");
  button(c, 28, 548, 544, 38, "Skip for now", "ghost", { size: 13 });
  return root;
}

function build016() {
  var root = makeScreen(onbPage, "CD-016 · Onboarding complete", 15);
  onbTopbar(root, 5, true);
  onbSidebar(root, 5, 5);
  var c = frame(root, "Setup complete card", 420, 112, 600, 600, { fill: A.card, stroke: A.hair, r: 14 });
  var tile = frame(c, "Complete tile", 28, 28, 48, 48, { fill: "#0E1B15", stroke: "#1F4D38", r: 12 });
  icon(tile, "checkCircle", 12, 12, 24, A.success);
  txt(c, "STEP 5 OF 5 · COMPLETE", 28, 94, { size: 11, style: "Semi Bold", color: A.muted, ls: 1.3 });
  txt(c, "Setup complete", 28, 116, { size: 28, style: "Semi Bold", color: A.ink, ls: -0.5, lh: 34, w: 540, h: 40 });
  txt(c, "Here's what you configured.", 28, 158, { size: 14, color: A.ink2, lh: 21, w: 540, h: 24 });
  var done = [
    ["API key", "Production worker · cdlr_live_7f3k…c21a"],
    ["First run", "send_invoice · succeeded in 3.2s"],
    ["Worker", "worker-07 · connected"],
    ["Webhook", "api.acme.dev/hooks/cadelora · test delivered"]
  ];
  for (var i = 0; i < done.length; i++) {
    var y = 206 + i * 62;
    var ic = frame(c, "Done icon", 28, y, 22, 22, { fill: "#0E1B15", stroke: "#1F4D38", r: 11 });
    icon(ic, "check", 5, 5, 12, A.success);
    txt(c, done[i][0], 64, y - 2, { size: 13, style: "Semi Bold", color: A.ink });
    txt(c, done[i][1], 64, y + 18, { size: 12, color: A.muted, w: 480 });
  }
  button(c, 28, 488, 544, 46, "Go to Runs", "primary", { rightIcon: "arrowRight" });
  var guide = txt(c, "Read the 5-minute guide", 28, 552, { size: 12.5, style: "Medium", color: A.ink2 });
  guide.textDecoration = "UNDERLINE";
  return root;
}

build011(); build012(); build013(); build014(); build015(); build016();
return "Built CD-011..CD-016, page children=" + onbPage.children.length;
