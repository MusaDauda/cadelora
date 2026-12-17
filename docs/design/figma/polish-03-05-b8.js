/* Batch 8 — Page 04: CD-035 Bulk action progress, CD-036 Run a task drawer */
var page = figma.root.children.find(function (p) { return p.name === '04 - Flow 02: Runs & Run detail'; });
await figma.setCurrentPageAsync(page);
await loadFonts();

/* ============================ CD-035 · Bulk action progress ============================ */
(function () {
  var root = newScreen(page, 'CD-035 · Bulk action progress', 18);
  sidebar(root, 'Runs');
  topbar(root, { crumbs: [{ label: 'Runs', icon: 'play-circle' }, { label: 'Bulk action' }] });
  pageHeader(root, 'Replaying 12 runs', 'Started 10:41:30 UTC · Updates every 2s · Stops when finished', [
    { label: 'Export receipt', icon: 'download', v: 'secondary' },
    { label: 'Retry 1 failed run', icon: 'refresh', v: 'primary' }
  ]);
  var pc = card(root, 236, 148, 1176, 148, { fill: C.card, border: C.hair, r: 10 });
  T(pc, 20, 16, 'Progress', { size: 12, fw: 'sb', color: C.muted, lh: 16 });
  T(pc, 20, 36, '9 of 12 runs replayed', { size: 20, fw: 'sb', color: C.ink, ls: -0.2, lh: 28 });
  T(pc, 0, 36, '75%', { size: 20, fw: 'sb', color: C.ink, w: 1156, align: 'RIGHT', lh: 28 });
  rect(pc, 20, 82, 1136, 8, '#1F1F1F', { r: 4 });
  rect(pc, 20, 82, 852, 8, C.ink, { r: 4 });
  runChip(pc, 20, 104, 'success', '9 replayed', { h: 24 });
  runChip(pc, 132, 104, 'cancelled', '2 skipped', { h: 24, icon: 'minus' });
  runChip(pc, 250, 104, 'failed', '1 failed', { h: 24 });
  T(pc, 0, 108, 'Elapsed 32s · Rate 1.2 runs/s · ETA ~8s', { size: 11, color: C.muted, w: 1156, align: 'RIGHT', lh: 16 });

  var tc = card(root, 236, 312, 1176, 536, { fill: C.card, border: C.hair, r: 10, clip: true });
  rect(tc, 0, 0, 1176, 36, C.sunken); hline(tc, 0, 36, 1176, C.hair);
  T(tc, 56, 10, 'Run', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(tc, 320, 10, 'Task', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(tc, 620, 10, 'Status', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(tc, 760, 10, 'Result', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  var rows = [
    ['run_9f3k2a', 'Send invoice', 'success', 'Replayed', 'New run run_7c1d90 queued'],
    ['run_4e77a0', 'Index customer files', 'success', 'Replayed', 'New run run_8d2e01 queued'],
    ['run_8c1d04', 'Sync Stripe payouts', 'success', 'Replayed', 'New run run_9e3f12 queued'],
    ['run_7b22e1', 'Export usage report', 'success', 'Replayed', 'New run run_a4f023 queued'],
    ['run_6a90cc', 'Send dunning email', 'success', 'Replayed', 'New run run_b5a134 queued'],
    ['run_5f18b7', 'Reconcile ledger', 'success', 'Replayed', 'New run run_c6b245 queued'],
    ['run_3d02f9', 'Refresh FX rates', 'cancelled', 'Skipped', 'Already queued — no new run created'],
    ['run_2b8c7d', 'Archive old exports', 'failed', 'Failed', 'Queue reports is paused']
  ];
  for (var i = 0; i < rows.length; i++) {
    var ry = 36 + i * 56;
    hline(tc, 0, ry, 1176, '#161616');
    T(tc, 56, ry + 20, rows[i][0], { size: 12, mono: true, fw: 'm', color: C.ink, lh: 18 });
    T(tc, 320, ry + 20, rows[i][1], { size: 13, fw: 'm', color: C.ink, lh: 18 });
    runChip(tc, 620, ry + 16, rows[i][2], rows[i][3], { h: 24, icon: rows[i][2] === 'cancelled' ? 'minus' : undefined });
    T(tc, 760, ry + 20, rows[i][4], { size: 12, color: rows[i][2] === 'failed' ? C.failed : C.ink2, lh: 16 });
  }
  hline(tc, 0, 484, 1176, C.hair);
  T(tc, 20, 502, 'Showing 1–8 of 12 items', { size: 11, color: C.muted, lh: 16 });
  pagination(tc, 0, 496, 1156, { left: '', items: ['Previous', '1', '2', 'Next'], active: 1, disableEdges: true });
})();

/* ============================ CD-036 · Run a task drawer ============================ */
(function () {
  var root = newScreen(page, 'CD-036 · Run a task drawer', 19);
  runsShell(root, [{ label: 'Export', icon: 'download', w: 96 }, { label: 'Run a task', icon: 'play', v: 'primary', w: 122 }]);
  runsKpis(root);
  tabs(root, 236, 256, [{ label: 'All', count: 1284 }, { label: 'Running', count: 18 }, { label: 'Needs attention', count: 37 }, { label: 'Succeeded', count: 1211 }], 'All');
  runsToolbar(root, 252);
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
  runsTable(root, 302, rows, { left: 'Showing 1–8 of 1,284 runs' });
  rect(root, 0, 0, 1440, 900, '#000000', { opacity: 0.58, name: 'Scrim' });
  var d = card(root, 960, 0, 480, 900, { fill: C.card, border: false, r: 0, name: 'Drawer / Run a task' });
  vline(d, 0, 0, 900, '#2C2C2C');
  d.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.6 }, offset: { x: -16, y: 0 }, radius: 48, spread: 0, visible: true, blendMode: 'NORMAL' }];
  T(d, 24, 24, 'Run a task', { size: 18, fw: 'sb', color: C.ink, ls: -0.2, lh: 24 });
  T(d, 24, 54, 'Runs start in order as capacity allows.', { size: 12, color: C.muted, lh: 16 });
  iconBtn(d, 428, 22, 'x', { size: 28, iconSize: 16, color: C.muted });
  hline(d, 0, 88, 480, C.hair);
  fieldLabel(d, 24, 108, 'Task', { color: C.ink2 });
  selectField(d, 24, 130, 432, 'Generate invoice PDF · v2.4.1', { h: 40, hint: 'payments' });
  T(d, 24, 178, '3 runs ahead of you in payments.', { size: 11, color: C.muted, lh: 16 });
  fieldLabel(d, 24, 212, 'Queue', { color: C.ink2 });
  selectField(d, 24, 234, 432, 'payments · 2 waiting', { h: 40 });
  fieldLabel(d, 24, 292, 'Input', { color: C.ink2 });
  T(d, 0, 292, 'Valid JSON', { size: 11, fw: 'm', color: C.success, w: 456, align: 'RIGHT', lh: 16 });
  var ed = card(d, 24, 316, 432, 172, { fill: C.sunken, border: '#242424', r: 10 });
  var lines = ['{', '  "invoice_id": "inv_8821",', '  "recipient": "ada@acme.dev",', '  "amount": 420.00,', '  "currency": "USD"', '}'];
  for (var i = 0; i < lines.length; i++) {
    T(ed, 14, 16 + i * 22, String(i + 1), { size: 12, mono: true, color: '#5E5E5E', lh: 20, w: 20, align: 'RIGHT' });
    T(ed, 46, 16 + i * 22, lines[i], { size: 12, mono: true, color: C.ink2, lh: 20 });
  }
  T(d, 24, 500, 'Runs start as capacity allows. You can edit the input before starting.', { size: 11, color: C.muted, lh: 16 });
  var opt = card(d, 24, 532, 432, 64, { fill: C.card, border: '#242424', r: 10 });
  svgIcon(opt, 'chevron-right', 14, 24, 16, C.muted);
  T(opt, 40, 13, 'Options', { size: 13, fw: 'sb', color: C.ink, lh: 20 });
  T(opt, 40, 35, 'Priority, timeout, and duplicate protection', { size: 11, color: C.muted, lh: 16 });
  var nx = card(d, 24, 610, 432, 96, { fill: C.sunken, border: '#242424', r: 10 });
  T(nx, 16, 14, 'What happens next', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  svgIcon(nx, 'check', 16, 42, 14, C.success);
  T(nx, 38, 41, 'Starts as soon as a worker is free.', { size: 11, color: C.ink2, lh: 16 });
  svgIcon(nx, 'check', 16, 66, 14, C.success);
  T(nx, 38, 65, 'Counts as 1 run toward your monthly limit.', { size: 11, color: C.ink2, lh: 16 });
  hline(d, 0, 812, 480, C.hair);
  btn(d, 24, 836, 'Cancel', { h: 40, v: 'ghost', size: 13 });
  var runB = btn(d, 0, 836, 'Run task', { h: 40, v: 'primary', icon: 'play', size: 13, w: 140 });
  runB.x = 480 - 24 - runB.width;
  kbd(d, runB.x - 8 - 34, 846, 'esc', { h: 20, w: 34 });
})();
