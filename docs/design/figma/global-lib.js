/* Page 12 — Global shared underlay (Runs, new App Chrome) */
function drawRunsUnderlay(root) {
  pShell(root, 'Runs', [{ label: 'Runs', icon: 'play-circle' }]);
  pHeader(root, {
    title: 'Runs',
    sub: 'Every run in Acme Production, newest first.',
    actions: [{ label: 'Export', v: 'secondary', icon: 'download' }, { label: 'Run task', v: 'primary', icon: 'play' }]
  });
  var ms = [
    ['Running now', '18', 'Live', 'running', 'loader'],
    ['Succeeded · last 24h', '1,284', '+8.2%', 'success', 'check-circle'],
    ['Needs attention', '7', '2 new', 'failed', 'alert-triangle'],
    ['Success rate', '96.4%', 'of 1,331 finished', null, null]
  ];
  ms.forEach(function (m, i) {
    var x = 236 + i * 297;
    var c = card(root, x, 148, 285, 84, { fill: C.card, border: C.hair, r: 10 });
    pTxt(c, 16, 12, m[0], { size: 11, lh: 16, fw: 'm', color: C.muted });
    pTxt(c, 16, 32, m[1], { size: 24, lh: 30, fw: 'sb', color: C.ink, ls: -0.2 });
    if (m[3]) { var ch = pChip(c, 0, 18, m[2], m[3], m[4], { h: 24 }); ch.x = 269 - ch.width; }
    else pTxt(c, 0, 44, m[2], { size: 11, lh: 16, color: C.muted, w: 160, align: 'RIGHT' }).x = 109;
  });
  pTabs(root, [{ label: 'All', count: '1,284' }, { label: 'Running', count: '18' }, { label: 'Needs attention', count: '7' }, { label: 'Succeeded', count: '1,246' }, { label: 'Failed', count: '37' }, { label: 'Queued', count: '4' }], 'All', 248);
  pField(root, 236, 288, 252, 'Search by run ID or task...', { icon: 'search', h: 32, placeholder: true });
  pField(root, 500, 288, 140, 'All queues', { h: 32, chevron: true, color: C.ink2 });
  pField(root, 652, 288, 140, 'Last 24 hours', { h: 32, chevron: true, color: C.ink2 });
  pChip(root, 804, 292, 'Needs attention', 'retry', 'alert-triangle');
  pTag(root, 960, 294, 'Saved: Failed this week', { h: 22, color: C.ink2 });
  pIconBtn(root, 1380, 288, 'more', { size: 32 });
  var tc = card(root, 236, 332, 1176, 548, { fill: C.card, border: C.hair, r: 10, clip: true });
  pTableHead(tc, [{ x: 56, label: 'Run' }, { x: 260, label: 'Task' }, { x: 470, label: 'Queue' }, { x: 590, label: 'Status' }, { x: 720, label: 'Attempt' }, { x: 820, label: 'Duration' }, { x: 930, label: 'Started' }], 36);
  var rows = [
    ['run_9f3k2a', 'Started 2m ago', 'Generate invoice PDF', 'v2.4.1', 'billing', 'Running', 'running', 'loader', '1 of 3', '1.2s', '14:32:08'],
    ['run_8c1d04', 'Failed 3m ago', 'Sync Stripe payouts', 'v1.9.0', 'payments', 'Failed', 'failed', 'alert-triangle', '3 of 3', '4.8s', '14:30:41'],
    ['run_7b22e1', 'Finished', 'Export usage report', 'v3.1.2', 'reports', 'Succeeded', 'success', 'check-circle', '1 of 1', '12.4s', '14:28:19'],
    ['run_6a90cc', 'Finished', 'Send dunning email', 'v2.0.7', 'billing', 'Retry in 2m', 'retry', 'refresh', '2 of 5', '0.9s', '14:26:02'],
    ['run_5f18b7', 'Finished', 'Reconcile ledger', 'v1.9.0', 'payments', 'Succeeded', 'success', 'check-circle', '1 of 1', '8.1s', '14:24:55'],
    ['run_4e77a0', 'Started 2m ago', 'Index customer files', 'v0.8.3', 'storage', 'Running', 'running', 'loader', '1 of 2', '3.6s', '14:23:30'],
    ['run_3d02f9', 'Finished', 'Refresh FX rates', 'v1.9.0', 'payments', 'Queued', 'cancelled', 'clock', '1 of 1', '—', '14:22:14'],
    ['run_2c91be', 'Finished', 'Render monthly statement', 'v2.4.1', 'reports', 'Succeeded', 'success', 'check-circle', '1 of 1', '22.7s', '14:20:08']
  ];
  rows.forEach(function (r, i) {
    var ry = 36 + i * 58;
    if (i) hline(tc, 0, ry, 1176, '#141414');
    var st = ST[r[6]];
    var tile = card(tc, 20, ry + 16, 26, 26, { fill: st.bg, border: st.bd, r: 7 });
    pIcon(tile, r[7], 6, 6, 14, st.c);
    pTxt(tc, 56, ry + 14, r[0], { size: 12, lh: 16, mono: true, fw: 'm', color: C.ink });
    pTxt(tc, 56, ry + 34, r[1], { size: 11, lh: 16, color: C.muted });
    pTxt(tc, 260, ry + 14, r[2], { size: 12, lh: 16, fw: 'm', color: C.ink });
    pTxt(tc, 260, ry + 34, r[3], { size: 11, lh: 16, mono: true, color: C.muted });
    pTxt(tc, 470, ry + 22, r[4], { size: 12, lh: 16, color: C.ink2 });
    pChip(tc, 590, ry + 17, r[5], r[6], r[7], { h: 24 });
    pTxt(tc, 720, ry + 22, r[8], { size: 12, lh: 16, color: C.ink2 });
    pTxt(tc, 820, ry + 22, r[9], { size: 11, lh: 16, mono: true, color: r[9] === '—' ? C.muted : C.ink2 });
    pTxt(tc, 930, ry + 22, r[10], { size: 11, lh: 16, mono: true, color: C.ink2 });
    pIcon(tc, 'more', 1138, ry + 22, 16, C.muted);
  });
  hline(tc, 0, 500, 1176, C.hair);
  pTxt(tc, 20, 520, 'Showing 1–8 of 1,284 runs', { size: 11, lh: 16, color: C.muted });
  var prev = pBtn(tc, 0, 512, 'Previous', { v: 'disabled', h: 28, size: 11 });
  prev.x = 1016 - prev.width;
  pTxt(tc, 1028, 518, '1', { size: 11, lh: 16, fw: 'sb', color: C.ink });
  pTxt(tc, 1052, 518, '2', { size: 11, lh: 16, color: C.muted });
  pTxt(tc, 1076, 518, '3', { size: 11, lh: 16, color: C.muted });
  var next = pBtn(tc, 0, 512, 'Next', { h: 28, size: 11 });
  next.x = 1156 - next.width;
}
