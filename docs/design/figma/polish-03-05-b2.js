/* Batch 2 — Page 03: CD-009..CD-016 workspace, invites, onboarding */
var page = figma.root.children.find(function (p) { return p.name === '03 - Flow 01: Auth, SSO, MFA & Onboarding'; });
await figma.setCurrentPageAsync(page);
await loadFonts();

/* ============================ CD-009 · Create your workspace ============================ */
(function () {
  var root = newScreen(page, 'CD-009 · Create your workspace', 8);
  authBrand(root, 56, 40);
  authHelperTop(root, 'Signed in as musa@acme.io', 'Switch account');
  authEyebrow(root, 140, 112, 'NEW WORKSPACE');
  T(root, 140, 134, 'Create your workspace', { size: 32, fw: 'sb', color: C.ink, ls: -0.6, lh: 40 });
  T(root, 140, 184, 'Workspaces keep runs, schedules, and billing separate for each team or customer.', { size: 13, color: C.ink2, lh: 20, w: 440 });
  authField(root, 140, 232, 440, 'Workspace name', 'Acme Production', { name: 'Input · Workspace name' });
  T(root, 140, 304, 'You can rename this later.', { size: 11, color: C.muted, lh: 16 });
  fieldLabel(root, 140, 344, 'Region', { color: C.ink2 });
  var regions = [
    ['US East (Virginia)', '~20 ms from US East · lowest latency', true],
    ['EU West (Ireland)', '~25 ms from EU West · EU data residency', false],
    ['Asia Pacific (Singapore)', '~30 ms from APAC · APAC data residency', false]
  ];
  for (var i = 0; i < regions.length; i++) {
    var y = 368 + i * 72;
    var on = regions[i][2];
    var c = card(root, 140, y, 440, 64, { fill: on ? '#101010' : C.card, border: on ? C.ink : C.strong, r: 10 });
    var radio = circle(c, 16, 24, 16, null, { stroke: on ? C.ink : '#5E5E5E', sw: 1.5 });
    if (on) circle(c, 21, 29, 6, C.ink);
    T(c, 44, 12, regions[i][0], { size: 13, fw: 'sb', color: C.ink, lh: 20 });
    T(c, 44, 34, regions[i][1], { size: 11, color: C.muted, lh: 16 });
    if (on) { var tg = tag(c, 0, 22, 'Lowest latency', { icon: 'check' }); tg.x = 440 - 14 - tg.width; }
  }
  svgIcon(root, 'lock', 140, 608, 14, C.muted);
  T(root, 160, 607, 'Runs and files stay in this region. You can\'t change it after creation.', { size: 11, color: C.muted, lh: 16 });
  btn(root, 140, 644, 'Create workspace', { h: 48, v: 'primary', w: 440, size: 14, lh: 20, r: 10 });
  authFooter(root, { right: 'SOC 2 Type II · Status' });

  var p = authSplit(root);
  authEyebrow(p, 64, 104, 'WORKSPACE PREVIEW');
  T(p, 64, 126, 'A clean home for Acme Production.', { size: 30, fw: 'sb', color: C.ink, ls: -0.5, lh: 36 });
  T(p, 64, 172, 'Invite your team, connect a queue, and start running tasks in minutes.', { size: 14, color: C.ink2, lh: 22, w: 540 });
  var pc = card(p, 64, 248, 592, 320, { fill: C.card, border: '#242424', r: 14 });
  wsTile(pc, 24, 24, 44, 'AP', { fs: 16 });
  T(pc, 84, 22, 'Acme Production', { size: 18, fw: 'sb', color: C.ink, lh: 24 });
  T(pc, 84, 48, 'acme-production.cadelora.dev', { size: 12, mono: true, color: C.muted, lh: 16 });
  var tr = tag(pc, 0, 26, 'Free trial · 14 days', { icon: 'clock' });
  tr.x = 592 - 24 - tr.width;
  hline(pc, 24, 88, 544, C.hair);
  var rows = [['Region', 'US East (Virginia)'], ['Members', '1 owner · 0 invited'], ['Plan', 'Free trial · 14 days left']];
  for (var r = 0; r < rows.length; r++) {
    var ry = 104 + r * 44;
    T(pc, 24, ry, rows[r][0], { size: 12, color: C.muted, lh: 16 });
    T(pc, 0, ry, rows[r][1], { size: 12, fw: 'm', color: C.ink, w: 544, align: 'RIGHT', lh: 16 });
    if (r < 2) hline(pc, 24, ry + 28, 544, C.hair);
  }
  hline(pc, 24, 240, 544, C.hair);
  svgIcon(pc, 'users', 24, 264, 16, C.ink2);
  T(pc, 48, 263, 'You can invite teammates on the next step.', { size: 12, color: C.ink2, lh: 16 });
  var feats = ['Isolated runs, queues, and API keys', 'Usage and spend limits per workspace', 'Switch workspaces from the top bar'];
  for (var f = 0; f < feats.length; f++) {
    svgIcon(p, 'check-circle', 64, 612 + f * 34, 16, C.success);
    T(p, 90, 612 + f * 34, feats[f], { size: 13, color: C.ink2, lh: 16 });
  }
})();

/* ============================ CD-010 · Invite teammates ============================ */
(function () {
  var root = newScreen(page, 'CD-010 · Invite teammates', 9);
  authBrand(root, 56, 40);
  authHelperTop(root, 'Signed in as musa@acme.io', 'Switch account');
  authEyebrow(root, 140, 112, 'INVITE TEAMMATES');
  T(root, 140, 134, 'Invite your teammates', { size: 32, fw: 'sb', color: C.ink, ls: -0.6, lh: 40 });
  T(root, 140, 184, 'Add the people who will run tasks and review results. You can invite more later.', { size: 13, color: C.ink2, lh: 20, w: 460 });
  fieldLabel(root, 140, 232, 'Email addresses', { color: C.ink2 });
  var invites = [['priya@acme.io', 'Admin'], ['dana@acme.io', 'Member']];
  for (var i = 0; i < invites.length; i++) {
    var y = 256 + i * 48;
    inputField(root, 140, y, 280, invites[i][0], { h: 40, name: 'Input · Invite email' });
    selectField(root, 428, y, 120, invites[i][1], { h: 40 });
    iconBtn(root, 556, y + 4, 'x', { size: 32, iconSize: 16, color: C.muted });
  }
  btn(root, 140, 356, 'Add another email', { h: 32, v: 'ghost', icon: 'plus', size: 12 });
  T(root, 140, 404, 'Admins manage members and billing. Members can run tasks and view runs.', { size: 11, color: C.muted, lh: 16, w: 460 });
  T(root, 140, 432, '5 of 10 seats used · 5 available', { size: 12, color: C.ink2, lh: 16 });
  btn(root, 140, 472, 'Send 2 invites', { h: 48, v: 'primary', w: 460, size: 14, lh: 20, icon: 'mail', r: 10 });
  btn(root, 140, 536, 'Skip for now', { h: 40, w: 460, size: 12 });
  authFooter(root, { right: 'SOC 2 Type II · Status' });

  var p = authSplit(root);
  authEyebrow(p, 64, 104, 'ACME PRODUCTION');
  T(p, 64, 126, 'Who\'s on your team.', { size: 30, fw: 'sb', color: C.ink, ls: -0.5, lh: 36 });
  T(p, 64, 172, '4 members · 2 invited · 5 seats available.', { size: 14, color: C.ink2, lh: 22 });
  var rc = card(p, 64, 236, 592, 460, { fill: C.card, border: '#242424', r: 14 });
  T(rc, 20, 18, 'Members', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  var cnt = countBadge(rc, 20 + 76, 19, '4');
  var members = [
    ['MO', 'Musa Okafor', 'musa@acme.io', 'Owner', ['#5B7CFA', '#A855F7']],
    ['AC', 'Alex Chen', 'alex@acme.io', 'Admin', null],
    ['JL', 'Jordan Lee', 'jordan@acme.io', 'Member', null],
    ['SP', 'Sam Patel', 'sam@acme.io', 'Member', null]
  ];
  for (var m = 0; m < members.length; m++) {
    var my = 56 + m * 56;
    if (m > 0) hline(rc, 20, my, 552, C.hair);
    avatar(rc, 20, my + 14, 28, members[m][0], members[m][4] ? { grad: members[m][4] } : {});
    T(rc, 60, my + 10, members[m][1], { size: 13, fw: 'sb', color: C.ink, lh: 20 });
    T(rc, 60, my + 30, members[m][2], { size: 11, color: C.muted, lh: 16 });
    var rtag = tag(rc, 0, my + 18, members[m][3], {});
    rtag.x = 592 - 20 - rtag.width;
  }
  hline(rc, 0, 288, 592, C.hair);
  T(rc, 20, 302, 'Pending invites', { size: 11, fw: 'sb', color: C.muted, ls: 0.6, lh: 16 });
  var pending = [['PR', 'Priya Raman', 'priya@acme.io', 'Admin'], ['DW', 'Dana Whitfield', 'dana@acme.io', 'Member']];
  for (var q = 0; q < pending.length; q++) {
    var py = 328 + q * 56;
    if (q > 0) hline(rc, 20, py, 552, C.hair);
    avatar(rc, 20, py + 14, 28, pending[q][0], {});
    T(rc, 60, py + 8, pending[q][1], { size: 13, fw: 'sb', color: C.ink, lh: 20 });
    T(rc, 60, py + 28, pending[q][2], { size: 11, color: C.muted, lh: 16 });
    var ic = chip(rc, 0, py + 17, 'Invited', 'retry', { icon: 'clock', h: 24 });
    ic.x = 592 - 20 - 66 - ic.width;
    var rl = tag(rc, 0, py + 19, pending[q][3], {});
    rl.x = 592 - 20 - rl.width;
  }
  T(p, 64, 724, 'Invited members get an email link that expires in 7 days.', { size: 12, color: C.muted, lh: 16 });
})();

/* ============================ CD-011 · Onboarding 1 — Create API key ============================ */
(function () {
  var root = newScreen(page, 'CD-011 · Onboarding 1 — Create API key', 10);
  var c = onbShell(root, 1, 1, 664);
  T(c, 32, 28, 'STEP 1 OF 5 · API KEY', { size: 11, fw: 'sb', color: C.muted, ls: 0.8, lh: 16 });
  T(c, 32, 48, 'Create your API key', { size: 28, fw: 'sb', color: C.ink, ls: -0.5, lh: 34 });
  T(c, 32, 96, 'Your workers and SDKs use this key to talk to Cadelora. Copy it now — you won\'t see it again.', { size: 13, color: C.ink2, lh: 20, w: 516 });
  var ok = card(c, 32, 150, 516, 64, { fill: mix(C.success, C.card, 0.08), border: mix(C.success, C.card, 0.30), r: 10 });
  svgIcon(ok, 'check-circle', 14, 22, 18, C.success);
  T(ok, 40, 12, 'API key created', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  T(ok, 40, 32, 'Copy this key now. You won\'t see it again.', { size: 11, color: C.ink2, lh: 16 });
  fieldLabel(c, 32, 240, 'Key name', { color: C.ink2 });
  inputField(c, 32, 262, 516, 'Production worker', { h: 40, name: 'Input · Key name' });
  fieldLabel(c, 32, 318, 'Secret key', { color: C.ink2 });
  var sec = card(c, 32, 340, 516, 44, { fill: C.sunken, border: '#242424', r: 8 });
  T(sec, 14, 13, 'cdlr_live_9f2k7x4n8p1q3r5t7v9w2y4z', { size: 12, mono: true, color: C.ink2, lh: 16 });
  var cp = btn(sec, 0, 8, 'Copy', { h: 28, icon: 'copy', iconSize: 12, size: 11, lh: 16, gap: 4, padX: 8 });
  cp.x = 516 - 10 - cp.width;
  T(c, 32, 392, 'Store it as CADELORA_API_KEY in your environment.', { size: 11, color: C.muted, lh: 16 });
  T(c, 32, 426, 'Test it in your terminal', { size: 13, fw: 'sb', color: C.ink, lh: 20 });
  codeBlock(c, 32, 452, 516, 108, [
    'curl -X POST https://api.cadelora.dev/v1/runs \\',
    '  -H "Authorization: Bearer $CADELORA_API_KEY" \\',
    '  -d \'{"task":"send_invoice","input":{"id":"inv_1"}}\''
  ], { header: 'bash', size: 12, lh: 20 });
  btn(c, 32, 588, 'Continue to trigger a run', { h: 44, v: 'primary', w: 516, size: 13, lh: 20, icon: 'arrow-right', r: 10 });
  onbAside(root, 108, 'What this key can do', ['Run tasks and read run status', 'Cancel runs and replay failed runs', 'Manage webhooks and schedules'], { icon: 'key' });
  onbAside(root, 316, 'Keep it safe', [{ t: 'Shown once', d: 'Rotate or revoke keys in Settings, under API keys. Keys are stored as a hash, not plain text.' }], { icon: 'shield-check' });
})();

/* ============================ CD-012 · Onboarding 2 — Trigger first run ============================ */
(function () {
  var root = newScreen(page, 'CD-012 · Onboarding 2 — Trigger first run', 11);
  var c = onbShell(root, 2, 1, 664);
  T(c, 32, 28, 'STEP 2 OF 5 · FIRST RUN', { size: 11, fw: 'sb', color: C.muted, ls: 0.8, lh: 16 });
  T(c, 32, 48, 'Trigger your first run', { size: 28, fw: 'sb', color: C.ink, ls: -0.5, lh: 34 });
  T(c, 32, 96, 'Pick a task and send a small input. You can edit the JSON before you start.', { size: 13, color: C.ink2, lh: 20, w: 516 });
  fieldLabel(c, 32, 150, 'Task', { color: C.ink2 });
  selectField(c, 32, 172, 516, 'send_invoice · v2.4.1', { h: 40, hint: 'Queue payments' });
  fieldLabel(c, 32, 230, 'Input', { color: C.ink2 });
  codeBlock(c, 32, 252, 516, 176, [
    '{',
    '  "invoice_id": "inv_8821",',
    '  "recipient": "ada@acme.dev",',
    '  "amount": 420.00,',
    '  "currency": "USD"',
    '}'
  ], { header: 'JSON', size: 12, lh: 20 });
  svgIcon(c, 'info', 32, 446, 14, C.muted);
  T(c, 54, 445, 'Runs start as capacity allows. You can edit the input before starting.', { size: 11, color: C.muted, lh: 16 });
  btn(c, 32, 488, 'Run task', { h: 44, v: 'primary', w: 516, size: 13, lh: 20, icon: 'play', r: 10 });
  btn(c, 32, 548, 'Back', { h: 32, v: 'ghost', icon: 'arrow-left', size: 12 });
  T(c, 0, 556, 'Next: start a worker to pick up the run.', { size: 11, color: C.muted, w: 548, align: 'RIGHT', lh: 16 });
  onbAside(root, 108, 'What happens when you run', [
    { t: '1 · Run is queued', d: 'It waits in payments until a worker is free.' },
    { t: '2 · Worker picks it up', d: 'The task runs and streams its logs.' },
    { t: '3 · Result is stored', d: 'You can replay from the same input later.' }
  ], { icon: 'play-circle' });
  onbAside(root, 352, 'Safe to retry', [{ t: 'Same input, same result', d: 'Duplicate protection stops the same invoice from being charged twice if you replay it.' }], { icon: 'shield-check' });
})();

/* ============================ CD-013 · Onboarding 3 — Start worker ============================ */
(function () {
  var root = newScreen(page, 'CD-013 · Onboarding 3 — Start worker', 12);
  var c = onbShell(root, 3, 3, 664);
  T(c, 32, 28, 'STEP 3 OF 5 · WORKER', { size: 11, fw: 'sb', color: C.muted, ls: 0.8, lh: 16 });
  T(c, 32, 48, 'Start a worker', { size: 28, fw: 'sb', color: C.ink, ls: -0.5, lh: 34 });
  T(c, 32, 96, 'Workers take runs from the queue and report results. Start one on your machine or in your own cloud.', { size: 13, color: C.ink2, lh: 20, w: 516 });
  segmented(c, 32, 150, ['Long-lived worker', 'Ephemeral'], 'Long-lived worker', { equal: 250 });
  codeBlock(c, 32, 200, 516, 140, [
    'export CADELORA_API_KEY="cdlr_live_9f2k7x4n8p1q3r5t7v9w2y4z"',
    'cadelora worker start \\',
    '  --queue payments \\',
    '  --concurrency 4'
  ], { header: 'Terminal', size: 12, lh: 20 });
  var ok = card(c, 32, 360, 516, 76, { fill: mix(C.success, C.card, 0.08), border: mix(C.success, C.card, 0.30), r: 10 });
  var st = card(ok, 16, 22, 32, 32, { fill: mix(C.success, C.card, 0.16), border: mix(C.success, C.card, 0.30), r: 8 });
  svgIcon(st, 'server', 8, 8, 16, C.success);
  T(ok, 60, 14, 'Worker w-07 connected', { size: 13, fw: 'sb', color: C.ink, lh: 20 });
  T(ok, 60, 38, 'Queue payments · takes up to 4 runs at a time', { size: 11, color: C.ink2, lh: 16 });
  var ch = chip(ok, 0, 26, 'Connected', 'success', { icon: 'check-circle' });
  ch.x = 516 - 16 - ch.width;
  T(c, 32, 458, 'Runs stay queued until a worker connects. Nothing is lost while you wait.', { size: 11, color: C.muted, lh: 16 });
  btn(c, 32, 498, 'Continue to watch your run', { h: 44, v: 'primary', w: 516, size: 13, lh: 20, icon: 'arrow-right', r: 10 });
  btn(c, 32, 558, 'Back', { h: 32, v: 'ghost', icon: 'arrow-left', size: 12 });
  T(c, 0, 566, 'Step 3 of 5 · 3 of 5 complete', { size: 11, color: C.muted, w: 548, align: 'RIGHT', lh: 16 });
  onbAside(root, 108, 'Long-lived or ephemeral?', [
    { t: 'Long-lived', d: 'Stays connected and takes runs continuously. Best for steady queues.' },
    { t: 'Ephemeral', d: 'Starts for one run, then exits. Best for bursty or isolated work.' }
  ], { icon: 'server' });
  onbAside(root, 328, 'Run it in your cloud', [{ t: 'Deploy anywhere', d: 'Use Modal, Fly.io, or E2B to run workers close to your data.' }], { icon: 'box' });
  var lt = onbAside(root, 492, 'Provider images', [], { icon: 'globe', h: 116 });
  logoTile(lt, 'modal', 20, 66, 28, { glyphSize: 16 });
  logoTile(lt, 'flydotio', 58, 66, 28, { glyphSize: 16 });
  logoTile(lt, 'e2b', 96, 66, 28, { glyphSize: 16 });
  T(lt, 138, 72, 'Modal · Fly.io · E2B', { size: 12, color: C.ink2, lh: 16 });
})();

/* ============================ CD-014 · Onboarding 4 — Watch first run ============================ */
(function () {
  var root = newScreen(page, 'CD-014 · Onboarding 4 — Watch first run', 13);
  var c = onbShell(root, 4, 3, 664);
  T(c, 32, 28, 'STEP 4 OF 5 · LIVE OUTPUT', { size: 11, fw: 'sb', color: C.muted, ls: 0.8, lh: 16 });
  T(c, 32, 48, 'Watch your first run', { size: 28, fw: 'sb', color: C.ink, ls: -0.5, lh: 34 });
  T(c, 32, 96, 'Runs stream their logs while they work. This one finished in 1.2 seconds.', { size: 13, color: C.ink2, lh: 20, w: 516 });
  var head = card(c, 32, 150, 516, 72, { fill: C.card, border: C.strong, r: 10 });
  var tile = card(head, 16, 20, 32, 32, { fill: mix(C.success, C.card, 0.12), border: mix(C.success, C.card, 0.30), r: 8 });
  svgIcon(tile, 'check', 8, 8, 16, C.success);
  T(head, 60, 12, 'Send invoice · run_9f3k2a', { size: 13, fw: 'sb', color: C.ink, lh: 20 });
  T(head, 60, 36, 'payments · v2.4.1 · finished 10:42:18 UTC', { size: 11, color: C.muted, lh: 16 });
  var sc = chip(head, 0, 24, 'Succeeded', 'success', { icon: 'check-circle' });
  sc.x = 516 - 16 - sc.width;
  var logs = [
    '10:42:17.002  worker w-07  picked up run_9f3k2a',
    '10:42:17.104  task send_invoice  loading invoice inv_8821',
    '10:42:17.512  stripe  created payment intent pi_3Q8x',
    '10:42:17.980  stripe  payment succeeded',
    '10:42:18.012  email  sent receipt to ada@acme.dev',
    '10:42:18.180  run_9f3k2a  result stored (1 file)',
    '10:42:18.204  run_9f3k2a  succeeded in 1.2s'
  ];
  var lb = codeBlock(c, 32, 238, 516, 204, logs, { header: 'Logs', copy: false, numbers: true, size: 12, lh: 20 });
  T(lb, 0, 10, '7 lines', { size: 11, color: C.muted, w: 500, align: 'RIGHT', lh: 16 });
  var strip = card(c, 32, 458, 516, 60, { fill: C.sunken, border: '#242424', r: 10 });
  var cols = [['Attempts', '1 of 1'], ['Duration', '1.2s'], ['Files', '1']];
  for (var i = 0; i < cols.length; i++) {
    if (i > 0) vline(strip, i * 172, 14, 32, C.hair);
    T(strip, 16 + i * 172, 10, cols[i][0], { size: 11, color: C.muted, lh: 16 });
    T(strip, 16 + i * 172, 28, cols[i][1], { size: 13, fw: 'sb', color: C.ink, lh: 20 });
  }
  btn(c, 32, 538, 'Continue to connect a webhook', { h: 44, v: 'primary', w: 516, size: 13, lh: 20, icon: 'arrow-right', r: 10 });
  btn(c, 32, 598, 'Back', { h: 32, v: 'ghost', icon: 'arrow-left', size: 12 });
  T(c, 0, 606, 'Step 4 of 5 · 3 of 5 complete', { size: 11, color: C.muted, w: 548, align: 'RIGHT', lh: 16 });
  onbAside(root, 108, 'What the log shows', ['Each line has a timestamp and source', 'Logs stream while the run is active', 'Output is kept for 30 days on Free'], { icon: 'terminal' });
  onbAside(root, 300, 'Replay any run', [{ t: 'From the same input', d: 'Open the run and choose Replay run. The original run stays unchanged.' }], { icon: 'rotate-ccw' });
})();

/* ============================ CD-015 · Onboarding 5 — Connect webhook ============================ */
(function () {
  var root = newScreen(page, 'CD-015 · Onboarding 5 — Connect webhook', 14);
  var c = onbShell(root, 5, 4, 692);
  T(c, 32, 28, 'STEP 5 OF 5 · WEBHOOK', { size: 11, fw: 'sb', color: C.muted, ls: 0.8, lh: 16 });
  T(c, 32, 48, 'Connect a webhook', { size: 28, fw: 'sb', color: C.ink, ls: -0.5, lh: 34 });
  T(c, 32, 96, 'Get a message when a run finishes. Send events to Slack or any HTTPS endpoint.', { size: 13, color: C.ink2, lh: 20, w: 516 });
  fieldLabel(c, 32, 150, 'Endpoint URL', { color: C.ink2 });
  inputField(c, 32, 172, 516, 'https://hooks.acme.dev/cadelora', { h: 40, name: 'Input · Endpoint URL' });
  T(c, 32, 220, 'We send a POST request with the run result.', { size: 11, color: C.muted, lh: 16 });
  fieldLabel(c, 32, 254, 'Signing secret', { color: C.ink2 });
  var sec = card(c, 32, 276, 516, 44, { fill: C.sunken, border: '#242424', r: 8 });
  T(sec, 14, 13, 'whsec_••••••••••••••••••••7f3k', { size: 12, mono: true, color: C.ink2, lh: 16 });
  svgIcon(sec, 'eye', 516 - 120, 14, 16, C.muted);
  var cp = btn(sec, 0, 8, 'Copy', { h: 28, icon: 'copy', iconSize: 12, size: 11, lh: 16, gap: 4, padX: 8 });
  cp.x = 516 - 10 - cp.width;
  T(c, 32, 328, 'Use this to verify that events came from Cadelora.', { size: 11, color: C.muted, lh: 16 });
  var ev = card(c, 32, 360, 516, 120, { fill: C.card, border: C.strong, r: 10 });
  T(ev, 16, 12, 'Send events for', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  var opts = [['Run succeeded', true, 16, 44], ['Run failed', true, 272, 44], ['Run retried', true, 16, 78], ['Run cancelled', false, 272, 78]];
  for (var i = 0; i < opts.length; i++) checkbox(ev, opts[i][2], opts[i][3], opts[i][1], opts[i][0]);
  var sl = card(c, 32, 496, 516, 60, { fill: C.card, border: '#242424', r: 10 });
  logoTile(sl, 'slack', 14, 16, 28, { glyphSize: 16 });
  T(sl, 54, 12, 'Also post to Slack', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  T(sl, 54, 32, 'Connect #ops-alerts after setup', { size: 11, color: C.muted, lh: 16 });
  toggle(sl, 516 - 16 - 36, 20, false);
  btn(c, 32, 584, 'Save webhook', { h: 44, v: 'primary', w: 516, size: 13, lh: 20, icon: 'check', r: 10 });
  btn(c, 32, 644, 'Back', { h: 32, v: 'ghost', icon: 'arrow-left', size: 12 });
  T(c, 0, 652, 'Step 5 of 5 · 4 of 5 complete', { size: 11, color: C.muted, w: 548, align: 'RIGHT', lh: 16 });
  onbAside(root, 108, 'Test before you rely on it', [{ t: 'Send a test event', d: 'After saving, choose Send test event on the webhook row to see the exact payload.' }], { icon: 'webhook' });
  onbAside(root, 268, 'What you can change later', ['Add more endpoints', 'Rotate the signing secret', 'Pause delivery per endpoint'], { icon: 'sliders' });
})();

/* ============================ CD-016 · Onboarding complete ============================ */
(function () {
  var root = newScreen(page, 'CD-016 · Onboarding complete', 15);
  var c = onbShell(root, 6, 5, 692);
  T(c, 32, 28, 'SETUP COMPLETE', { size: 11, fw: 'sb', color: C.success, ls: 0.8, lh: 16 });
  T(c, 32, 48, 'You\'re ready to run', { size: 28, fw: 'sb', color: C.ink, ls: -0.5, lh: 34 });
  T(c, 32, 96, 'Your key is active, a worker is connected, and your first run succeeded.', { size: 13, color: C.ink2, lh: 20, w: 516 });
  var hero = card(c, 32, 150, 516, 88, { fill: mix(C.success, C.card, 0.08), border: mix(C.success, C.card, 0.30), r: 10 });
  var ht = card(hero, 16, 24, 40, 40, { fill: mix(C.success, C.card, 0.16), border: mix(C.success, C.card, 0.30), r: 10 });
  svgIcon(ht, 'check-circle', 10, 10, 20, C.success);
  T(hero, 68, 18, 'First run succeeded', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(hero, 68, 44, 'send_invoice · run_9f3k2a · finished in 1.2s', { size: 12, color: C.ink2, lh: 16 });
  var sum = card(c, 32, 254, 516, 264, { fill: C.card, border: C.strong, r: 10 });
  T(sum, 16, 14, 'What you set up', { size: 13, fw: 'sb', color: C.ink, lh: 20 });
  var rows = [
    ['API key', 'cdlr_live_…w2y4z'],
    ['First run', 'run_9f3k2a · succeeded'],
    ['Worker', 'w-07 · connected'],
    ['Live output', '7 log lines watched'],
    ['Webhook', 'hooks.acme.dev/cadelora']
  ];
  for (var i = 0; i < rows.length; i++) {
    var y = 48 + i * 40;
    if (i > 0) hline(sum, 16, y, 484, C.hair);
    svgIcon(sum, 'check-circle', 16, y + 12, 16, C.success);
    T(sum, 42, y + 12, rows[i][0], { size: 12, color: C.ink2, lh: 16 });
    T(sum, 0, y + 12, rows[i][1], { size: 11, mono: i < 2, color: C.muted, w: 484, align: 'RIGHT', lh: 16 });
  }
  btn(c, 32, 546, 'Go to Runs', { h: 44, v: 'primary', w: 516, size: 13, lh: 20, icon: 'arrow-right', r: 10 });
  btn(c, 32, 606, 'Open setup guide', { h: 40, v: 'secondary', w: 516, size: 12, icon: 'book-open' });
  onbAside(root, 108, 'What to do next', ['Invite your team', 'Create your first schedule', 'Set a monthly spend limit'], { icon: 'zap' });
  onbAside(root, 300, 'Need help?', [{ t: 'Quickstart and API reference', d: 'Docs cover tasks, retries, replays, and webhooks. Support replies within one business day.' }], { icon: 'life-buoy' });
})();
