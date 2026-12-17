/* Batch 4 — Page 04: CD-021..CD-024 Partial, Stale, Limit reached, Forbidden */
var page = figma.root.children.find(function (p) { return p.name === '04 - Flow 02: Runs & Run detail'; });
await figma.setCurrentPageAsync(page);
await loadFonts();

/* ============================ CD-021 · Runs — Partial ============================ */
(function () {
  var root = newScreen(page, 'CD-021 · Runs — Partial', 4);
  runsShell(root, [{ label: 'Export', icon: 'download', w: 96 }, { label: 'Run a task', icon: 'play', v: 'secondary', w: 122 }]);
  banner(root, 236, 148, 1176, {
    tone: 'info', icon: 'info', h: 84,
    title: 'Showing 1–4 of 1,200 loaded runs',
    body: '1,284 runs match these filters. 84 older runs are still loading from the archive.',
    actionW: 180,
    actions: [{ label: 'Load remaining', v: 'primary', icon: 'download', w: 166 }]
  });
  tabs(root, 236, 248, [{ label: 'All', count: 1284 }, { label: 'Running', count: 18 }, { label: 'Needs attention', count: 37 }, { label: 'Succeeded', count: 1211 }], 'All');
  var rows = [
    { id: 'run_9f3k2a', meta: 'Started 1m ago', task: 'Send invoice', ver: 'v2.4.1', queue: 'payments', tone: 'running', status: 'Running', attempt: '1 of 3', dur: '1m 44s', started: '10:40:16' },
    { id: 'run_4e77a0', meta: 'Started 2m ago', task: 'Index customer files', ver: 'v0.8.3', queue: 'storage', tone: 'running', status: 'Running', attempt: '1 of 2', dur: '2m 02s', started: '10:39:58' },
    { id: 'run_8c1d04', meta: 'Failed 3m ago', task: 'Sync Stripe payouts', ver: 'v1.9.0', queue: 'payments', tone: 'failed', status: 'Failed', attempt: '3 of 3', dur: '4.8s', started: '10:38:41' },
    { id: 'run_7b22e1', meta: 'Finished 4m ago', task: 'Export usage report', ver: 'v3.1.2', queue: 'reports', tone: 'success', status: 'Succeeded', attempt: '1 of 1', dur: '12.4s', started: '10:37:19' },
    { sk: true }, { sk: true }, { sk: true }, { sk: true }
  ];
  var tc = card(root, 236, 294, 1176, 536, { fill: C.card, border: C.hair, r: 10, clip: true });
  rect(tc, 0, 0, 1176, 36, C.sunken); hline(tc, 0, 36, 1176, C.hair);
  checkbox(tc, 20, 10, false, null);
  var heads = [['Run', 56], ['Task', 292], ['Queue', 500], ['Status', 604]];
  for (var h = 0; h < heads.length; h++) T(tc, heads[h][1], 10, heads[h][0], { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(tc, 764, 10, 'Attempt', { size: 11, fw: 'sb', color: C.muted, w: 76, align: 'RIGHT', lh: 16 });
  T(tc, 884, 10, 'Duration', { size: 11, fw: 'sb', color: C.muted, w: 76, align: 'RIGHT', lh: 16 });
  T(tc, 990, 10, 'Started (UTC)', { size: 11, fw: 'sb', color: C.muted, w: 100, align: 'RIGHT', lh: 16 });
  function sk(x, y, w, hh, r) { return rect(tc, x, y, w, hh, '#171717', { r: r === undefined ? 4 : r }); }
  for (var i = 0; i < 8; i++) {
    var ry = 36 + i * 56;
    hline(tc, 0, ry, 1176, '#161616');
    if (rows[i].sk) {
      sk(20, ry + 20, 16, 16, 4); sk(56, ry + 12, 104, 12); sk(56, ry + 32, 72, 10);
      sk(292, ry + 12, 150, 12); sk(292, ry + 32, 60, 10); sk(500, ry + 20, 58, 10); sk(604, ry + 16, 104, 24, 12);
      sk(790, ry + 22, 46, 10); sk(910, ry + 22, 42, 10); sk(1040, ry + 22, 50, 10);
      circle(tc, 1120, ry + 22, 14, '#171717');
      continue;
    }
    var d = rows[i];
    checkbox(tc, 20, ry + 20, false, null);
    var idT = T(tc, 56, ry + 10, d.id, { size: 12, mono: true, fw: 'm', color: C.ink, lh: 18 });
    svgIcon(tc, 'copy', 56 + Math.ceil(idT.width) + 10, ry + 12, 14, C.muted);
    T(tc, 56, ry + 30, d.meta, { size: 11, color: C.muted, lh: 16 });
    T(tc, 292, ry + 9, d.task, { size: 13, fw: 'm', color: C.ink, lh: 18 });
    T(tc, 292, ry + 29, d.ver, { size: 11, mono: true, color: C.muted, lh: 16 });
    T(tc, 500, ry + 20, d.queue, { size: 12, color: C.ink2, lh: 16 });
    runChip(tc, 604, ry + 16, d.tone, d.status, { h: 24 });
    T(tc, 764, ry + 20, d.attempt, { size: 12, color: C.ink2, w: 76, align: 'RIGHT', lh: 16 });
    T(tc, 884, ry + 20, d.dur, { size: 12, mono: true, color: C.ink2, w: 76, align: 'RIGHT', lh: 16 });
    T(tc, 990, ry + 20, d.started, { size: 11, mono: true, color: C.ink2, w: 100, align: 'RIGHT', lh: 16 });
    svgIcon(tc, 'more', 1120, ry + 20, 16, C.muted);
  }
  hline(tc, 0, 484, 1176, C.hair);
  T(tc, 20, 502, 'Showing 1–4 of 1,200 loaded runs (1,284 total)', { size: 11, color: C.muted, lh: 16 });
  pagination(tc, 0, 496, 1156, { left: '', items: ['Previous', '1', '2', '3', '…', '26', 'Next'], active: 1, disableEdges: true });
})();

/* ============================ CD-022 · Runs — Stale ============================ */
(function () {
  var root = newScreen(page, 'CD-022 · Runs — Stale', 5);
  runsShell(root, [{ label: 'Export', icon: 'download', w: 96 }, { label: 'Run a task', icon: 'play', v: 'secondary', w: 122 }]);
  banner(root, 236, 148, 1176, {
    tone: 'unknown', icon: 'clock', h: 84,
    title: 'Showing data from 10:42:03 UTC',
    body: 'Live updates paused 45s ago. The table below may be out of date.',
    actionW: 160,
    actions: [{ label: 'Resume live', v: 'primary', icon: 'play', w: 140 }]
  });
  tabs(root, 236, 248, [{ label: 'All', count: 1284 }, { label: 'Running', count: 18 }, { label: 'Needs attention', count: 37 }, { label: 'Succeeded', count: 1211 }], 'All');
  var rows = [
    { id: 'run_9f3k2a', meta: 'Started 1m ago', task: 'Send invoice', ver: 'v2.4.1', queue: 'payments', tone: 'running', status: 'Running', attempt: '1 of 3', dur: '1m 44s', started: '10:40:16' },
    { id: 'run_4e77a0', meta: 'Started 2m ago', task: 'Index customer files', ver: 'v0.8.3', queue: 'storage', tone: 'running', status: 'Running', attempt: '1 of 2', dur: '2m 02s', started: '10:39:58' },
    { id: 'run_8c1d04', meta: 'Failed 3m ago', task: 'Sync Stripe payouts', ver: 'v1.9.0', queue: 'payments', tone: 'failed', status: 'Failed', attempt: '3 of 3', dur: '4.8s', started: '10:38:41' },
    { id: 'run_7b22e1', meta: 'Finished 4m ago', task: 'Export usage report', ver: 'v3.1.2', queue: 'reports', tone: 'success', status: 'Succeeded', attempt: '1 of 1', dur: '12.4s', started: '10:37:19' },
    { id: 'run_6a90cc', meta: 'Next retry 10:44 UTC', task: 'Send dunning email', ver: 'v2.0.7', queue: 'billing', tone: 'retry', status: 'Retry in 2m', attempt: '2 of 5', dur: '0.9s', started: '10:35:02' },
    { id: 'run_5f18b7', meta: 'Finished 8m ago', task: 'Reconcile ledger', ver: 'v1.9.0', queue: 'payments', tone: 'success', status: 'Succeeded', attempt: '1 of 1', dur: '8.1s', started: '10:33:55' },
    { id: 'run_3d02f9', meta: 'Queued 10m ago', task: 'Refresh FX rates', ver: 'v1.9.0', queue: 'payments', tone: 'cancelled', status: 'Queued', attempt: '1 of 1', dur: '—', started: '10:31:14' },
    { id: 'run_2c91be', meta: 'Finished 12m ago', task: 'Render monthly statement', ver: 'v2.4.1', queue: 'reports', tone: 'success', status: 'Succeeded', attempt: '1 of 1', dur: '22.7s', started: '10:29:08' }
  ];
  runsTable(root, 294, rows, { left: 'Showing 1–8 of 1,284 runs · Auto-refresh paused' });
})();

/* ============================ CD-023 · Runs — Error 402 ============================ */
(function () {
  var root = newScreen(page, 'CD-023 · Runs — Error 402', 6);
  runsShell(root, [{ label: 'Export', icon: 'download', w: 96 }, { label: 'Run a task', icon: 'play', v: 'disabled', w: 122 }]);
  banner(root, 236, 148, 1176, {
    tone: 'retry', icon: 'alert-circle', h: 96,
    title: 'Monthly limit reached. New runs are paused.',
    body: 'You have used 50,000 of 50,000 worker minutes this month. Your limit resets on Jan 1, 2027.',
    actionW: 350,
    actions: [{ label: 'View usage & billing', v: 'secondary', w: 164 }, { label: 'Upgrade plan', v: 'primary', icon: 'arrow-up-right', w: 138 }]
  });
  tabs(root, 236, 260, [{ label: 'All', count: 1284 }, { label: 'Running', count: 18 }, { label: 'Needs attention', count: 37 }, { label: 'Succeeded', count: 1211 }], 'All');
  T(root, 236, 310, 'Waiting runs (4)', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(root, 0, 312, 'These start automatically when the limit resets or you upgrade.', { size: 12, color: C.muted, w: 1372, align: 'RIGHT', lh: 16 });
  var tc = card(root, 236, 342, 1176, 296, { fill: C.card, border: C.hair, r: 10, clip: true });
  rect(tc, 0, 0, 1176, 36, C.sunken); hline(tc, 0, 36, 1176, C.hair);
  var heads = [['Run', 56], ['Task', 300], ['Queue', 620], ['Waiting since (UTC)', 860], ['Position', 1080]];
  for (var h = 0; h < heads.length; h++) {
    var last = h === heads.length - 1;
    T(tc, heads[h][1], 10, heads[h][0], { size: 11, fw: 'sb', color: C.muted, lh: 16, w: last ? 76 : undefined, align: last ? 'RIGHT' : undefined });
  }
  var rows = [
    ['run_a1f2c3', 'Send invoice', 'payments', '10:38:12', '1'],
    ['run_b2e3d4', 'Send dunning email', 'billing', '10:39:04', '2'],
    ['run_c3d4e5', 'Refresh FX rates', 'payments', '10:40:21', '3'],
    ['run_d4e5f6', 'Generate invoice PDF', 'billing', '10:41:08', '4']
  ];
  for (var r = 0; r < rows.length; r++) {
    var ry = 36 + r * 56;
    hline(tc, 0, ry, 1176, '#161616');
    var idT = T(tc, 56, ry + 19, rows[r][0], { size: 12, mono: true, fw: 'm', color: C.ink, lh: 18 });
    T(tc, 300, ry + 20, rows[r][1], { size: 13, fw: 'm', color: C.ink, lh: 18 });
    T(tc, 620, ry + 20, rows[r][2], { size: 12, color: C.ink2, lh: 16 });
    T(tc, 860, ry + 20, rows[r][3], { size: 11, mono: true, color: C.ink2, lh: 16 });
    T(tc, 1080, ry + 20, '#' + rows[r][4], { size: 12, mono: true, color: C.ink2, w: 76, align: 'RIGHT', lh: 16 });
  }
  hline(tc, 0, 260, 1176, C.hair);
  svgIcon(tc, 'clock', 20, 278, 14, C.muted);
  T(tc, 42, 277, '4 runs are waiting. They do not use worker minutes while they wait.', { size: 11, color: C.muted, lh: 16 });
})();

/* ============================ CD-024 · Runs — Forbidden ============================ */
(function () {
  var root = newScreen(page, 'CD-024 · Runs — Forbidden', 7);
  sidebar(root, 'Runs');
  topbar(root, { crumbs: [{ label: 'Runs', icon: 'play-circle' }] });
  pageHeader(root, 'Runs', 'Every run in Acme Production, newest first.', []);
  var c = card(root, 526, 180, 600, 420, { fill: C.card, border: C.hair, r: 14 });
  var t = card(c, 276, 40, 48, 48, { fill: '#141414', border: '#242424', r: 12 });
  svgIcon(t, 'lock', 12, 12, 24, C.ink2);
  T(c, 0, 112, 'You don\'t have access to Runs', { size: 20, fw: 'sb', color: C.ink, ls: -0.2, lh: 28, w: 600, align: 'CENTER' });
  T(c, 80, 152, 'Your role (Viewer) can see schedules and queues, but not runs. Ask a workspace owner to change your role.', { size: 13, color: C.ink2, lh: 20, w: 440, align: 'CENTER' });
  var b1 = btn(c, 0, 228, 'Request access', { h: 36, v: 'primary', icon: 'mail', size: 13 });
  var b2 = btn(c, 0, 228, 'View roles', { h: 36, v: 'secondary', icon: 'shield', size: 13 });
  var total = b1.width + b2.width + 10;
  b1.x = Math.round((600 - total) / 2); b2.x = b1.x + b1.width + 10;
  var b3 = btn(c, 0, 284, 'Back to Queues', { h: 32, v: 'ghost', icon: 'arrow-left', size: 12 });
  b3.x = Math.round((600 - b3.width) / 2);
  T(c, 0, 340, 'Workspace: Acme Production · Signed in as musa@acme.io', { size: 11, color: C.muted, lh: 16, w: 600, align: 'CENTER' });
})();
