/* Batch 5 — Page 04: CD-025..CD-028 Run detail (running, succeeded, failed, logs) */
var page = figma.root.children.find(function (p) { return p.name === '04 - Flow 02: Runs & Run detail'; });
await figma.setCurrentPageAsync(page);
await loadFonts();

function logToolbar(cardF, w, label, y) {
  var btns = [
    { label: 'Copy', icon: 'copy', w: 86 },
    { label: 'Download', icon: 'download', w: 112 }
  ];
  var cx = w - 16;
  for (var i = 0; i < btns.length; i++) {
    var b = btn(cardF, 0, y, btns[i].label, { h: 28, v: 'secondary', icon: btns[i].icon, size: 11, lh: 16, iconSize: 12, gap: 4, w: btns[i].w, padX: 8 });
    cx -= b.width; b.x = cx; cx -= 6;
  }
  T(cardF, 0, y + 6, label, { size: 11, color: C.muted, w: cx - 36, align: 'RIGHT', lh: 16 });
  iconBtn(cardF, cx - 28, y, 'search', { size: 28, iconSize: 14, color: C.muted });
}

/* ============================ CD-025 · Run detail — Running ============================ */
(function () {
  var root = newScreen(page, 'CD-025 · Run detail — Running', 8);
  runDetailShell(root, {
    runId: 'run_9f3k2a', title: 'Send invoice', tone: 'running', statusLabel: 'Running',
    meta: 'payments · v2.4.1 · attempt 1 of 3 · started 10:40:16 UTC · Live',
    stats: [{ label: 'Started', value: '10:40:16 UTC' }, { label: 'Duration', value: '1m 44s' }, { label: 'Attempts', value: '1 of 3' }, { label: 'Worker', value: 'w-07' }],
    actions: [{ label: 'Replay', icon: 'rotate-ccw', v: 'disabled' }, { label: 'Cancel run', icon: 'x-circle', v: 'danger' }],
    note: 'Replay unlocks when the run finishes.', activeTab: 'Summary'
  });
  var ac = card(root, 236, 296, 820, 204, { fill: C.card, border: C.hair, r: 10 });
  T(ac, 16, 14, 'Attempts', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(ac, 0, 16, '1 attempt so far', { size: 11, color: C.muted, w: 804, align: 'RIGHT', lh: 16 });
  var tile = card(ac, 16, 58, 28, 28, { fill: mix(C.running, C.card, 0.12), border: mix(C.running, C.card, 0.30), r: 8 });
  svgIcon(tile, 'loader', 7, 7, 14, C.running);
  T(ac, 56, 54, 'Attempt 1 · Running on worker w-07', { size: 13, fw: 'sb', color: C.ink, lh: 20 });
  T(ac, 56, 76, 'Started 10:40:16 UTC · 3 check-ins · last check-in 4s ago', { size: 11, color: C.muted, lh: 16 });
  T(ac, 0, 60, '1m 44s', { size: 12, mono: true, color: C.ink2, w: 804, align: 'RIGHT', lh: 16 });
  hline(ac, 16, 116, 788, C.hair);
  svgIcon(ac, 'info', 16, 136, 14, C.muted);
  T(ac, 38, 135, 'If this attempt fails, the next attempt starts automatically. Attempts left: 2.', { size: 12, color: C.ink2, lh: 16 });
  T(ac, 16, 170, 'Cancel run stops the worker at its next check-in, usually within 10s.', { size: 11, color: C.muted, lh: 16 });

  var lc = card(root, 236, 516, 820, 300, { fill: C.card, border: C.hair, r: 10, clip: true });
  T(lc, 16, 16, 'Logs', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  logToolbar(lc, 820, '12 lines', 12);
  hline(lc, 0, 52, 820, C.hair);
  var lines = [
    '10:40:16.004  worker w-07  picked up run_9f3k2a',
    '10:40:16.112  task send_invoice  loading invoice inv_8821',
    '10:40:16.480  stripe  created payment intent pi_3Q8x',
    '10:40:17.020  stripe  payment succeeded',
    '10:40:17.188  email  queued receipt to ada@acme.dev',
    '10:40:17.640  storage  uploaded receipt-8821.pdf (184 KB)',
    '10:40:18.002  run_9f3k2a  writing result',
    '10:40:18.140  run_9f3k2a  still running (3 check-ins)',
    '10:40:19.006  worker w-07  heartbeat ok',
    '10:41:58.010  worker w-07  heartbeat ok'
  ];
  for (var i = 0; i < lines.length; i++) {
    T(lc, 16, 64 + i * 20, String(i + 1), { size: 12, mono: true, color: '#5E5E5E', lh: 20, w: 22, align: 'RIGHT' });
    T(lc, 48, 64 + i * 20, lines[i], { size: 12, mono: true, color: C.ink2, lh: 20 });
  }

  railNote(root, 296, 'Usage', 'Counts as 1 run when it finishes.', { h: 84 });
  railCard(root, 392, 'Provenance', [
    ['Trigger', 'API'], ['Task', 'send_invoice'], ['Version', 'v2.4.1', C.ink2, true],
    ['Queue', 'payments'], ['Worker', 'w-07'], ['Started', '10:40:16 UTC', C.ink2, true]
  ]);
  railCard(root, 642, 'Linked objects', [['Schedule', 'None'], ['Batch', 'None']], { h: 128 });
})();

/* ============================ CD-026 · Run detail — Succeeded ============================ */
(function () {
  var root = newScreen(page, 'CD-026 · Run detail — Succeeded', 9);
  runDetailShell(root, {
    runId: 'run_7b22e1', title: 'Export usage report', tone: 'success', statusLabel: 'Succeeded',
    meta: 'reports · v3.1.2 · attempt 1 of 1 · finished 10:37:31 UTC (4m ago)',
    stats: [{ label: 'Started', value: '10:37:19 UTC' }, { label: 'Duration', value: '12.4s' }, { label: 'Attempts', value: '1 of 1' }, { label: 'Worker', value: 'w-03' }],
    actions: [{ label: 'Replay run', icon: 'rotate-ccw', v: 'primary' }],
    activeTab: 'Summary'
  });
  var rc = card(root, 236, 296, 820, 112, { fill: C.card, border: C.hair, r: 10 });
  T(rc, 16, 14, 'Result', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  var cols = [['Rows exported', '1,284'], ['File size', '2.4 MB'], ['Files', '3'], ['Finished', '10:37:31 UTC']];
  for (var i = 0; i < cols.length; i++) {
    if (i > 0) vline(rc, 16 + i * 197, 48, 44, C.hair);
    T(rc, 16 + i * 197, 46, cols[i][0], { size: 11, color: C.muted, lh: 16 });
    T(rc, 16 + i * 197, 68, cols[i][1], { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  }
  var ac = card(root, 236, 424, 820, 176, { fill: C.card, border: C.hair, r: 10 });
  T(ac, 16, 14, 'Attempts', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(ac, 0, 16, '1 of 1 used', { size: 11, color: C.muted, w: 804, align: 'RIGHT', lh: 16 });
  var tile = card(ac, 16, 54, 28, 28, { fill: mix(C.success, C.card, 0.12), border: mix(C.success, C.card, 0.30), r: 8 });
  svgIcon(tile, 'check', 7, 7, 14, C.success);
  T(ac, 56, 50, 'Attempt 1 · Succeeded on worker w-03', { size: 13, fw: 'sb', color: C.ink, lh: 20 });
  T(ac, 56, 72, 'Started 10:37:19 UTC · finished 10:37:31 UTC · 12.4s', { size: 11, color: C.muted, lh: 16 });
  T(ac, 0, 56, '12.4s', { size: 12, mono: true, color: C.ink2, w: 804, align: 'RIGHT', lh: 16 });
  hline(ac, 16, 112, 788, C.hair);
  svgIcon(ac, 'file', 16, 130, 14, C.muted);
  T(ac, 38, 129, '3 files stored · results are kept for 30 days on Free.', { size: 11, color: C.muted, lh: 16 });
  T(ac, 0, 129, 'Open Files tab', { size: 12, fw: 'sb', color: C.ink2, w: 804, align: 'RIGHT', lh: 16 });

  var lc = card(root, 236, 616, 820, 216, { fill: C.card, border: C.hair, r: 10, clip: true });
  T(lc, 16, 16, 'Logs', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  logToolbar(lc, 820, '12 lines', 12);
  hline(lc, 0, 52, 820, C.hair);
  var lines = [
    '10:37:19.002  worker w-03  picked up run_7b22e1',
    '10:37:19.140  task export_usage  window 2026-12-01 to 2026-12-16',
    '10:37:24.880  query  returned 1,284 rows',
    '10:37:26.012  file  wrote usage-2026-12.csv (2.4 MB)',
    '10:37:27.460  file  wrote usage-summary.pdf (184 KB)',
    '10:37:31.204  run_7b22e1  succeeded in 12.4s'
  ];
  for (var j = 0; j < lines.length; j++) T(lc, 16, 66 + j * 20, lines[j], { size: 12, mono: true, color: C.ink2, lh: 20 });
  railNote(root, 296, 'Usage', 'Counted as 1 run · finished 4m ago.', { h: 84 });
  railCard(root, 392, 'Provenance', [
    ['Trigger', 'API'], ['Task', 'export_usage'], ['Version', 'v3.1.2', C.ink2, true],
    ['Queue', 'reports'], ['Worker', 'w-03'], ['Finished', '10:37:31 UTC', C.ink2, true]
  ]);
  railCard(root, 642, 'Linked objects', [['Schedule', 'None'], ['Batch', 'None']], { h: 128 });
})();

/* ============================ CD-027 · Run detail — Failed ============================ */
(function () {
  var root = newScreen(page, 'CD-027 · Run detail — Failed', 10);
  runDetailShell(root, {
    runId: 'run_8c1d04', title: 'Sync Stripe payouts', tone: 'failed', statusLabel: 'Failed',
    meta: 'payments · v1.9.0 · attempt 3 of 3 · finished 10:38:47 UTC (3m ago)',
    stats: [{ label: 'Started', value: '10:38:41 UTC' }, { label: 'Duration', value: '4.8s' }, { label: 'Attempts', value: '3 of 3' }, { label: 'Worker', value: 'w-05' }],
    actions: [{ label: 'Replay run', icon: 'rotate-ccw', v: 'primary' }],
    activeTab: 'Summary'
  });
  var fc = card(root, 236, 296, 820, 108, { fill: mix(C.failed, C.card, 0.08), border: mix(C.failed, C.card, 0.30), r: 10 });
  svgIcon(fc, 'alert-triangle', 16, 22, 18, C.failed);
  T(fc, 44, 16, 'Stripe returned 503 after 4.8s', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(fc, 44, 42, 'The payment provider was unavailable. Worker w-05 stopped after 3 attempts.', { size: 12, color: C.ink2, lh: 20, w: 600 });
  var ch = chip(fc, 0, 18, 'Attempts exhausted', 'failed', { icon: 'alert-triangle' });
  ch.x = 820 - 16 - ch.width;
  var ac = card(root, 236, 420, 820, 220, { fill: C.card, border: C.hair, r: 10 });
  T(ac, 16, 14, 'Attempts', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(ac, 0, 16, '3 attempts · 3 of 3 used', { size: 11, color: C.muted, w: 804, align: 'RIGHT', lh: 16 });
  var attempts = [
    ['Attempt 3 · Failed on worker w-05', 'Stripe returned 503 · ran 4.8s · started 10:38:41 UTC', '4.8s'],
    ['Attempt 2 · Failed on worker w-02', 'Stripe returned 503 · ran 4.6s · retried after 2s', '4.6s']
  ];
  for (var a = 0; a < attempts.length; a++) {
    var ay = 54 + a * 58;
    var tile = card(ac, 16, ay, 28, 28, { fill: mix(C.failed, C.card, 0.12), border: mix(C.failed, C.card, 0.30), r: 8 });
    svgIcon(tile, 'alert-triangle', 7, 7, 14, C.failed);
    T(ac, 56, ay - 4, attempts[a][0], { size: 13, fw: 'sb', color: C.ink, lh: 20 });
    T(ac, 56, ay + 18, attempts[a][1], { size: 11, color: C.muted, lh: 16 });
    T(ac, 0, ay + 2, attempts[a][2], { size: 12, mono: true, color: C.ink2, w: 804, align: 'RIGHT', lh: 16 });
    if (a === 0) hline(ac, 56, ay + 44, 748, C.hair);
  }
  hline(ac, 16, 172, 788, C.hair);
  T(ac, 16, 186, '1 earlier attempt failed with the same error.', { size: 11, color: C.muted, lh: 16 });
  T(ac, 0, 184, 'Show all 3 attempts', { size: 12, fw: 'sb', color: C.ink2, w: 804, align: 'RIGHT', lh: 16 });

  var ec = card(root, 236, 656, 820, 160, { fill: C.card, border: C.hair, r: 10 });
  T(ec, 16, 14, 'Error details', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  var erows = [['Error class', 'Upstream 503'], ['Request ID', 'req_7d2f9c'], ['HTTP status', '503']];
  for (var e = 0; e < erows.length; e++) {
    var ey = 48 + e * 30;
    T(ec, 16, ey, erows[e][0], { size: 11, color: C.muted, lh: 16 });
    T(ec, 0, ey, erows[e][1], { size: 11, fw: 'm', color: C.ink2, w: 804, align: 'RIGHT', lh: 16, mono: e > 0 });
  }
  railNote(root, 296, 'Usage', 'Counted as 1 run · finished 3m ago.', { h: 84 });
  railCard(root, 392, 'Provenance', [
    ['Trigger', 'API'], ['Task', 'sync_payouts'], ['Version', 'v1.9.0', C.ink2, true],
    ['Queue', 'payments'], ['Worker', 'w-05'], ['Finished', '10:38:47 UTC', C.ink2, true]
  ]);
  railCard(root, 642, 'Linked objects', [['Schedule', 'None'], ['Batch', 'None']], { h: 128 });
})();

/* ============================ CD-028 · Run detail — Logs tab ============================ */
(function () {
  var root = newScreen(page, 'CD-028 · Run detail — Logs tab', 11);
  runDetailShell(root, {
    runId: 'run_8c1d04', title: 'Sync Stripe payouts', tone: 'failed', statusLabel: 'Failed',
    meta: 'payments · v1.9.0 · attempt 3 of 3 · finished 10:38:47 UTC (3m ago)',
    stats: [{ label: 'Started', value: '10:38:41 UTC' }, { label: 'Duration', value: '4.8s' }, { label: 'Attempts', value: '3 of 3' }, { label: 'Worker', value: 'w-05' }],
    actions: [{ label: 'Replay run', icon: 'rotate-ccw', v: 'primary' }],
    activeTab: 'Logs'
  });
  var lc = card(root, 236, 296, 1176, 520, { fill: C.card, border: C.hair, r: 10, clip: true });
  inputField(lc, 16, 12, 220, 'Find in logs', { icon: 'search', h: 32, placeholder: true, fill: C.sunken, border: '#242424' });
  T(lc, 248, 20, '4 matches', { size: 11, color: C.muted, lh: 16 });
  var b1 = btn(lc, 0, 14, 'Wrap on', { h: 28, v: 'subtle', size: 11, lh: 16, w: 92 });
  var b2 = btn(lc, 0, 14, 'Download', { h: 28, v: 'secondary', icon: 'download', size: 11, lh: 16, iconSize: 12, gap: 4, w: 110 });
  var b3 = btn(lc, 0, 14, 'Copy', { h: 28, v: 'secondary', icon: 'copy', size: 11, lh: 16, iconSize: 12, gap: 4, w: 86 });
  b3.x = 1176 - 16 - b3.width; b2.x = b3.x - 6 - b2.width; b1.x = b2.x - 6 - b1.width;
  T(lc, 0, 20, '16 lines', { size: 11, color: C.muted, w: b1.x - 16, align: 'RIGHT', lh: 16 });
  hline(lc, 0, 56, 1176, C.hair);
  var lines = [
    '10:38:41.002  worker w-05  picked up run_8c1d04',
    '10:38:41.104  task sync_payouts  loading 18 pending payouts',
    '10:38:41.388  stripe  GET /v1/payouts?status=pending',
    '10:38:41.902  stripe  200 OK (14 payouts)',
    '10:38:42.115  stripe  POST /v1/payouts/po_71a2/reverse',
    '10:38:42.640  stripe  200 OK',
    '10:38:42.910  stripe  POST /v1/payouts/po_84c9/reverse',
    '10:38:43.402  stripe  503 Service Unavailable',
    '10:38:43.410  retry  1 of 2 in 1.0s',
    '10:38:44.520  stripe  POST /v1/payouts/po_84c9/reverse',
    '10:38:45.011  stripe  503 Service Unavailable',
    '10:38:45.020  retry  2 of 2 in 2.0s',
    '10:38:47.130  stripe  POST /v1/payouts/po_84c9/reverse',
    '10:38:47.618  stripe  503 Service Unavailable',
    '10:38:47.630  task sync_payouts  failed: Stripe returned 503 after 4.8s',
    '10:38:47.644  worker w-05  released run_8c1d04'
  ];
  var errs = { 7: true, 10: true, 13: true, 14: true };
  for (var i = 0; i < lines.length; i++) {
    var y = 72 + i * 24;
    if (errs[i]) {
      rect(lc, 0, y, 1176, 24, C.failed, { opacity: 0.08 });
      rect(lc, 0, y, 2, 24, C.failed);
    }
    T(lc, 16, y + 2, String(i + 1), { size: 12, mono: true, color: '#5E5E5E', lh: 24, w: 22, align: 'RIGHT' });
    T(lc, 52, y + 2, lines[i], { size: 12, mono: true, fw: i === 14 ? 'm' : 'r', color: i === 14 ? C.failed : C.ink2, lh: 24 });
  }
  hline(lc, 0, 472, 1176, C.hair);
  T(lc, 16, 486, '16 lines · 10:38:41–10:38:47 UTC · Logs are kept for 30 days on Free.', { size: 11, color: C.muted, lh: 16 });
  T(lc, 0, 486, 'Errors 4 · Warnings 0', { size: 11, color: C.muted, w: 1160, align: 'RIGHT', lh: 16 });
})();
