/* Batch 7 — Page 04: CD-032..CD-034 Replay dialog, Cancel dialog, Bulk action panel */
var page = figma.root.children.find(function (p) { return p.name === '04 - Flow 02: Runs & Run detail'; });
await figma.setCurrentPageAsync(page);
await loadFonts();

var FAILED_ROWS = [
  { id: 'run_9f3k2a', meta: 'Started 1m ago', task: 'Send invoice', ver: 'v2.4.1', queue: 'payments', tone: 'running', status: 'Running', attempt: '1 of 3', dur: '1m 44s', started: '10:40:16' },
  { id: 'run_4e77a0', meta: 'Started 2m ago', task: 'Index customer files', ver: 'v0.8.3', queue: 'storage', tone: 'running', status: 'Running', attempt: '1 of 2', dur: '2m 02s', started: '10:39:58' },
  { id: 'run_8c1d04', meta: 'Failed 3m ago', task: 'Sync Stripe payouts', ver: 'v1.9.0', queue: 'payments', tone: 'failed', status: 'Failed', attempt: '3 of 3', dur: '4.8s', started: '10:38:41' },
  { id: 'run_7b22e1', meta: 'Finished 4m ago', task: 'Export usage report', ver: 'v3.1.2', queue: 'reports', tone: 'success', status: 'Succeeded', attempt: '1 of 1', dur: '12.4s', started: '10:37:19' },
  { id: 'run_6a90cc', meta: 'Next retry 10:44 UTC', task: 'Send dunning email', ver: 'v2.0.7', queue: 'billing', tone: 'retry', status: 'Retry in 2m', attempt: '2 of 5', dur: '0.9s', started: '10:35:02' },
  { id: 'run_5f18b7', meta: 'Finished 8m ago', task: 'Reconcile ledger', ver: 'v1.9.0', queue: 'payments', tone: 'success', status: 'Succeeded', attempt: '1 of 1', dur: '8.1s', started: '10:33:55' },
  { id: 'run_3d02f9', meta: 'Queued 10m ago', task: 'Refresh FX rates', ver: 'v1.9.0', queue: 'payments', tone: 'cancelled', status: 'Queued', attempt: '1 of 1', dur: '—', started: '10:31:14' },
  { id: 'run_2c91be', meta: 'Finished 12m ago', task: 'Render monthly statement', ver: 'v2.4.1', queue: 'reports', tone: 'success', status: 'Succeeded', attempt: '1 of 1', dur: '22.7s', started: '10:29:08' }
];

function failedBg(root) {
  runDetailShell(root, {
    runId: 'run_8c1d04', title: 'Sync Stripe payouts', tone: 'failed', statusLabel: 'Failed',
    meta: 'payments · v1.9.0 · attempt 3 of 3 · finished 10:38:47 UTC (3m ago)',
    stats: [{ label: 'Started', value: '10:38:41 UTC' }, { label: 'Duration', value: '4.8s' }, { label: 'Attempts', value: '3 of 3' }, { label: 'Worker', value: 'w-05' }],
    actions: [{ label: 'Replay run', icon: 'rotate-ccw', v: 'primary' }], activeTab: 'Summary'
  });
  var fc = card(root, 236, 296, 820, 108, { fill: mix(C.failed, C.card, 0.08), border: mix(C.failed, C.card, 0.30), r: 10 });
  svgIcon(fc, 'alert-triangle', 16, 22, 18, C.failed);
  T(fc, 44, 16, 'Stripe returned 503 after 4.8s', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(fc, 44, 42, 'The payment provider was unavailable. Worker w-05 stopped after 3 attempts.', { size: 12, color: C.ink2, lh: 20, w: 600 });
  var ac = card(root, 236, 420, 820, 220, { fill: C.card, border: C.hair, r: 10 });
  T(ac, 16, 14, 'Attempts', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(ac, 0, 16, '3 attempts · 3 of 3 used', { size: 11, color: C.muted, w: 804, align: 'RIGHT', lh: 16 });
  var at = [['Attempt 3 · Failed on worker w-05', 'Stripe returned 503 · ran 4.8s · started 10:38:41 UTC', '4.8s'], ['Attempt 2 · Failed on worker w-02', 'Stripe returned 503 · ran 4.6s · retried after 2s', '4.6s']];
  for (var a = 0; a < at.length; a++) {
    var ay = 54 + a * 58;
    var tile = card(ac, 16, ay, 28, 28, { fill: mix(C.failed, C.card, 0.12), border: mix(C.failed, C.card, 0.30), r: 8 });
    svgIcon(tile, 'alert-triangle', 7, 7, 14, C.failed);
    T(ac, 56, ay - 4, at[a][0], { size: 13, fw: 'sb', color: C.ink, lh: 20 });
    T(ac, 56, ay + 18, at[a][1], { size: 11, color: C.muted, lh: 16 });
    T(ac, 0, ay + 2, at[a][2], { size: 12, mono: true, color: C.ink2, w: 804, align: 'RIGHT', lh: 16 });
  }
  var ec = card(root, 236, 656, 820, 160, { fill: C.card, border: C.hair, r: 10 });
  T(ec, 16, 14, 'Error details', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  var er = [['Error class', 'Upstream 503'], ['Request ID', 'req_7d2f9c'], ['HTTP status', '503']];
  for (var e = 0; e < er.length; e++) { T(ec, 16, 48 + e * 30, er[e][0], { size: 11, color: C.muted, lh: 16 }); T(ec, 0, 48 + e * 30, er[e][1], { size: 11, fw: 'm', color: C.ink2, w: 804, align: 'RIGHT', lh: 16, mono: e > 0 }); }
  railNote(root, 296, 'Usage', 'Counted as 1 run · finished 3m ago.', { h: 84 });
  railCard(root, 392, 'Provenance', [['Trigger', 'API'], ['Task', 'sync_payouts'], ['Version', 'v1.9.0', C.ink2, true], ['Queue', 'payments'], ['Worker', 'w-05'], ['Finished', '10:38:47 UTC', C.ink2, true]]);
}
function runningBg(root) {
  runDetailShell(root, {
    runId: 'run_9f3k2a', title: 'Send invoice', tone: 'running', statusLabel: 'Running',
    meta: 'payments · v2.4.1 · attempt 1 of 3 · started 10:40:16 UTC · Live',
    stats: [{ label: 'Started', value: '10:40:16 UTC' }, { label: 'Duration', value: '1m 44s' }, { label: 'Attempts', value: '1 of 3' }, { label: 'Worker', value: 'w-07' }],
    actions: [{ label: 'Replay', icon: 'rotate-ccw', v: 'disabled' }, { label: 'Cancel run', icon: 'x-circle', v: 'danger' }],
    note: 'Replay unlocks when the run finishes.', activeTab: 'Summary'
  });
  var ac = card(root, 236, 296, 820, 236, { fill: C.card, border: C.hair, r: 10 });
  T(ac, 16, 14, 'Attempts', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(ac, 0, 16, '1 attempt so far', { size: 11, color: C.muted, w: 804, align: 'RIGHT', lh: 16 });
  var tile = card(ac, 16, 58, 28, 28, { fill: mix(C.running, C.card, 0.12), border: mix(C.running, C.card, 0.30), r: 8 });
  svgIcon(tile, 'loader', 7, 7, 14, C.running);
  T(ac, 56, 54, 'Attempt 1 · Running on worker w-07', { size: 13, fw: 'sb', color: C.ink, lh: 20 });
  T(ac, 56, 76, 'Started 10:40:16 UTC · 3 check-ins · last check-in 4s ago', { size: 11, color: C.muted, lh: 16 });
  T(ac, 0, 60, '1m 44s', { size: 12, mono: true, color: C.ink2, w: 804, align: 'RIGHT', lh: 16 });
  hline(ac, 16, 116, 788, C.hair);
  T(ac, 16, 136, 'If this attempt fails, the next attempt starts automatically. Attempts left: 2.', { size: 12, color: C.ink2, lh: 16 });
  var lc = card(root, 236, 548, 820, 284, { fill: C.card, border: C.hair, r: 10 });
  T(lc, 16, 16, 'Logs', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(lc, 0, 18, '12 lines', { size: 11, color: C.muted, w: 804, align: 'RIGHT', lh: 16 });
  hline(lc, 0, 52, 820, C.hair);
  var lines = ['10:40:16.004  worker w-07  picked up run_9f3k2a', '10:40:16.112  task send_invoice  loading invoice inv_8821', '10:40:17.020  stripe  payment succeeded', '10:40:18.140  run_9f3k2a  still running (3 check-ins)', '10:41:58.010  worker w-07  heartbeat ok'];
  for (var i = 0; i < lines.length; i++) T(lc, 16, 64 + i * 20, lines[i], { size: 12, mono: true, color: C.ink2, lh: 20 });
  railNote(root, 296, 'Usage', 'Counts as 1 run when it finishes.', { h: 84 });
  railCard(root, 392, 'Provenance', [['Trigger', 'API'], ['Task', 'send_invoice'], ['Version', 'v2.4.1', C.ink2, true], ['Queue', 'payments'], ['Worker', 'w-07'], ['Started', '10:40:16 UTC', C.ink2, true]]);
}

/* ============================ CD-032 · Replay dialog ============================ */
(function () {
  var root = newScreen(page, 'CD-032 · Replay dialog', 15);
  failedBg(root);
  var f = modalFrame(root, 560, 408, { y: 246 });
  modalHeader(f, 560, 'Replay run_8c1d04?', 'Creates a new run with the same task, input, and version. The original run is unchanged.');
  fieldLabel(f, 24, 112, 'Task version', { color: C.ink2 });
  selectField(f, 24, 134, 512, 'v2.4.1 (same as original)', { h: 40 });
  fieldLabel(f, 24, 190, 'Queue', { color: C.ink2 });
  selectField(f, 24, 212, 512, 'payments · 2 waiting', { h: 40 });
  var note = card(f, 24, 268, 512, 52, { fill: C.sunken, border: '#242424', r: 10 });
  svgIcon(note, 'info', 14, 18, 14, C.muted);
  T(note, 38, 17, 'The new run gets a new run ID and counts as 1 run.', { size: 12, color: C.ink2, lh: 16 });
  modalFooter(f, 560, 408, { label: 'Replay run', v: 'primary', icon: 'rotate-ccw' }, { label: 'Cancel', v: 'secondary' });
})();

/* ============================ CD-033 · Cancel run dialog ============================ */
(function () {
  var root = newScreen(page, 'CD-033 · Cancel run dialog', 16);
  runningBg(root);
  var f = modalFrame(root, 520, 376, { y: 262 });
  modalHeader(f, 520, 'Cancel run_9f3k2a?', 'The worker stops at its next check-in, usually within 10s. This can\'t be undone.');
  var sum = card(f, 24, 120, 472, 120, { fill: C.sunken, border: '#242424', r: 10 });
  var rows = [['Task', 'Send invoice · attempt 1 of 3'], ['Worker', 'w-07'], ['Queue', 'payments']];
  for (var i = 0; i < rows.length; i++) {
    var y = 16 + i * 32;
    T(sum, 16, y, rows[i][0], { size: 11, color: C.muted, lh: 16 });
    T(sum, 0, y, rows[i][1], { size: 12, fw: 'm', color: C.ink2, w: 456, align: 'RIGHT', lh: 16 });
  }
  svgIcon(f, 'info', 24, 262, 14, C.muted);
  T(f, 46, 261, 'The run is marked Cancelled. Partial output is kept.', { size: 12, color: C.muted, lh: 16 });
  modalFooter(f, 520, 376, { label: 'Cancel run', v: 'danger', icon: 'x-circle' }, { label: 'Keep running', v: 'secondary' });
})();

/* ============================ CD-034 · Bulk action panel ============================ */
(function () {
  var root = newScreen(page, 'CD-034 · Bulk action panel', 17);
  runsShell(root, [{ label: 'Export', icon: 'download', w: 96 }, { label: 'Run a task', icon: 'play', v: 'secondary', w: 122 }]);
  runsKpis(root);
  tabs(root, 236, 256, [{ label: 'All', count: 1284 }, { label: 'Running', count: 18 }, { label: 'Needs attention', count: 37 }, { label: 'Succeeded', count: 1211 }], 'All');
  runsToolbar(root, 252);
  var rows = FAILED_ROWS.map(function (r, i) { var c = Object.assign({}, r); c.selected = i < 5; return c; });
  runsTable(root, 302, rows, { left: 'Showing 1–8 of 1,284 runs', someSelected: true });
  var bar = card(root, 236, 822, 1176, 56, { fill: '#161616', border: '#3A3A3A', r: 12 });
  bar.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.55 }, offset: { x: 0, y: 12 }, radius: 32, spread: 0, visible: true, blendMode: 'NORMAL' }];
  T(bar, 20, 18, '12 runs selected', { size: 13, fw: 'sb', color: C.ink, lh: 20 });
  T(bar, 148, 19, 'Select all 1,284 matching filters', { size: 12, fw: 'm', color: C.ink2, lh: 16 });
  var clearB = btn(bar, 0, 12, 'Clear', { h: 32, v: 'ghost', size: 12, w: 72 });
  var cancelB = btn(bar, 0, 12, 'Cancel 12 runs', { h: 32, v: 'danger', icon: 'x-circle', size: 12, w: 148 });
  var replayB = btn(bar, 0, 12, 'Replay 12 runs', { h: 32, v: 'primary', icon: 'rotate-ccw', size: 12, w: 154 });
  replayB.x = 1176 - 16 - replayB.width;
  cancelB.x = replayB.x - 8 - cancelB.width;
  clearB.x = cancelB.x - 8 - clearB.width;
})();
