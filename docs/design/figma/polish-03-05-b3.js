/* Batch 3 — Page 04: CD-017..CD-020 Runs list, needs attention, empty, loading */
var page = figma.root.children.find(function (p) { return p.name === '04 - Flow 02: Runs & Run detail'; });
await figma.setCurrentPageAsync(page);
clearPage(page);
await loadFonts();

/* ============================ CD-017 · Runs (default) ============================ */
(function () {
  var root = newScreen(page, 'CD-017 · Runs (default)', 0);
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
})();

/* ============================ CD-018 · Runs — Needs attention ============================ */
(function () {
  var root = newScreen(page, 'CD-018 · Runs — Needs attention', 1);
  runsShell(root, [{ label: 'Export', icon: 'download', w: 96 }, { label: 'Run a task', icon: 'play', v: 'secondary', w: 122 }]);
  banner(root, 236, 148, 1176, {
    tone: 'failed', icon: 'alert-triangle', h: 88,
    title: '37 runs need attention',
    body: '25 failed · 11 retrying · 1 unknown. Retrying a failed run creates a new attempt; the original run is unchanged.',
    actionW: 320,
    actions: [{ label: 'View failed', v: 'secondary', w: 104 }, { label: 'Retry 25 failed runs', v: 'primary', icon: 'refresh', w: 190 }]
  });
  tabs(root, 236, 252, [{ label: 'All', count: 1284 }, { label: 'Running', count: 18 }, { label: 'Needs attention', count: 37 }, { label: 'Succeeded', count: 1211 }], 'Needs attention');
  var rows = [
    { id: 'run_8c1d04', meta: 'Failed 3m ago', task: 'Sync Stripe payouts', ver: 'v1.9.0', queue: 'payments', tone: 'failed', status: 'Failed', attempt: '3 of 3', dur: '4.8s', started: '10:38:41' },
    { id: 'run_6a90cc', meta: 'Next retry 10:44 UTC', task: 'Send dunning email', ver: 'v2.0.7', queue: 'billing', tone: 'retry', status: 'Retry in 2m', attempt: '2 of 5', dur: '0.9s', started: '10:35:02' },
    { id: 'run_2f8b71', meta: 'Failed 5m ago', task: 'Generate invoice PDF', ver: 'v2.4.1', queue: 'billing', tone: 'failed', status: 'Failed', attempt: '5 of 5', dur: '30.0s', started: '10:33:20' },
    { id: 'run_1c4d9e', meta: 'Next retry 10:43 UTC', task: 'Charge saved card', ver: 'v1.8.4', queue: 'payments', tone: 'retry', status: 'Retry in 1m', attempt: '1 of 5', dur: '0.8s', started: '10:31:40' },
    { id: 'run_9b7e2a', meta: 'Failed 9m ago', task: 'Sync Stripe payouts', ver: 'v1.9.0', queue: 'payments', tone: 'failed', status: 'Failed', attempt: '3 of 3', dur: '4.8s', started: '10:29:12' },
    { id: 'run_7a6c1d', meta: 'Failed 11m ago', task: 'Render monthly statement', ver: 'v2.4.1', queue: 'reports', tone: 'failed', status: 'Failed', attempt: '5 of 5', dur: '30.0s', started: '10:27:05' },
    { id: 'run_5d3e8f', meta: 'Next retry 10:46 UTC', task: 'Send dunning email', ver: 'v2.0.7', queue: 'billing', tone: 'retry', status: 'Retry in 4m', attempt: '2 of 5', dur: '0.9s', started: '10:24:44' },
    { id: 'run_4c2b9a', meta: 'Result unknown · review first', task: 'Refund $420.00', ver: 'v1.9.0', queue: 'payments', tone: 'unknown', status: 'Unknown', attempt: '3 of 3', dur: '—', started: '10:21:30' }
  ];
  runsTable(root, 298, rows, { left: 'Showing 1–8 of 37 runs', items: ['Previous', '1', '2', '3', '…', '5', 'Next'], active: 1 });
})();

/* ============================ CD-019 · Runs — Empty ============================ */
(function () {
  var root = newScreen(page, 'CD-019 · Runs — Empty', 2);
  runsShell(root, []);
  var ec = card(root, 236, 148, 1176, 312, { fill: C.card, border: C.hair, r: 10 });
  var tile = card(ec, 588, 36, 48, 48, { fill: '#141414', border: '#242424', r: 12 });
  svgIcon(tile, 'play-circle', 12, 12, 24, C.ink2);
  T(ec, 0, 100, 'No runs yet', { size: 20, fw: 'sb', color: C.ink, ls: -0.2, lh: 28, w: 1176, align: 'CENTER' });
  T(ec, 0, 136, 'Run a task to see it here. You can replay it, inspect logs, or check the result at any time.', { size: 13, color: C.ink2, lh: 20, w: 1176, align: 'CENTER' });
  var b1 = btn(ec, 0, 192, 'Run a task', { h: 36, v: 'primary', icon: 'play', size: 13 });
  var b2 = btn(ec, 0, 192, 'Read the docs', { h: 36, v: 'secondary', icon: 'book-open', size: 13 });
  var total = b1.width + b2.width + 10;
  b1.x = Math.round((1176 - total) / 2); b2.x = b1.x + b1.width + 10;
  T(ec, 0, 250, 'Runs appear here as soon as they start.', { size: 11, color: C.muted, lh: 16, w: 1176, align: 'CENTER' });
  T(root, 236, 484, 'Start from a template', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  var tpl = [
    { icon: 'receipt', title: 'Invoice run', desc: 'Send an invoice and email the receipt to the customer.', meta: 'send_invoice · payments' },
    { icon: 'webhook', title: 'Webhook retry', desc: 'Retry a failed webhook delivery from the original payload.', meta: 'retry_webhook · webhooks' },
    { icon: 'mail', title: 'Daily digest', desc: 'Summarize yesterday\'s usage and email it to your team.', meta: 'daily_digest · reports' }
  ];
  for (var i = 0; i < tpl.length; i++) {
    var c = card(root, 236 + i * 397, 516, 381, 184, { fill: C.card, border: C.hair, r: 10 });
    var it = card(c, 16, 16, 32, 32, { fill: '#141414', border: '#242424', r: 8 });
    svgIcon(it, tpl[i].icon, 8, 8, 16, C.ink2);
    T(c, 16, 60, tpl[i].title, { size: 15, fw: 'sb', color: C.ink, lh: 20 });
    T(c, 16, 86, tpl[i].desc, { size: 12, color: C.ink2, lh: 18, w: 349 });
    T(c, 16, 124, tpl[i].meta, { size: 11, mono: true, color: C.muted, lh: 16 });
    btn(c, 16, 144, 'Use template', { h: 32, v: 'secondary', icon: 'plus', size: 12 });
  }
  codeBlock(root, 236, 716, 1176, 120, [
    'curl -X POST https://api.cadelora.dev/v1/runs \\',
    '  -H "Authorization: Bearer $CADELORA_API_KEY" -d \'{"task":"send_invoice"}\''
  ], { header: 'Run from the CLI', size: 12, lh: 20 });
})();

/* ============================ CD-020 · Runs — Loading skeleton ============================ */
(function () {
  var root = newScreen(page, 'CD-020 · Runs — Loading skeleton', 3);
  sidebar(root, 'Runs');
  topbar(root, { crumbs: [{ label: 'Runs', icon: 'play-circle' }] });
  pageHeader(root, 'Runs', 'Loading runs…', [{ label: 'Export', icon: 'download', v: 'disabled' }, { label: 'Run a task', icon: 'play', v: 'disabled' }]);
  function sk(parent, x, y, w, h, r) { return rect(parent, x, y, w, h, '#171717', { r: r === undefined ? 4 : r }); }
  for (var k = 0; k < 3; k++) {
    var kc = card(root, 236 + k * 397, 148, 381, 92, { fill: C.card, border: C.hair, r: 10 });
    sk(kc, 16, 14, 90, 12); sk(kc, 16, 38, 110, 24); sk(kc, 16, 70, 150, 10);
    sk(kc, 381 - 16 - 64, 36, 64, 22, 11);
  }
  var tabW = [54, 78, 122, 94];
  var tx = 236;
  for (var t = 0; t < tabW.length; t++) { sk(root, tx, 260, tabW[t], 14); tx += tabW[t] + 36; }
  hline(root, 236, 292, 1176, C.hair);
  sk(root, 900, 254, 176, 30, 8); sk(root, 1084, 254, 122, 30, 8); sk(root, 1214, 254, 150, 30, 8); sk(root, 1380, 254, 32, 30, 8);
  var tc = card(root, 236, 302, 1176, 536, { fill: C.card, border: C.hair, r: 10, clip: true });
  rect(tc, 0, 0, 1176, 36, C.sunken); hline(tc, 0, 36, 1176, C.hair);
  sk(tc, 20, 10, 16, 16, 4); sk(tc, 56, 12, 36, 10); sk(tc, 292, 12, 44, 10); sk(tc, 500, 12, 46, 10); sk(tc, 604, 12, 46, 10); sk(tc, 790, 12, 50, 10); sk(tc, 910, 12, 50, 10); sk(tc, 1030, 12, 60, 10);
  for (var r = 0; r < 8; r++) {
    var ry = 36 + r * 56;
    hline(tc, 0, ry, 1176, '#161616');
    sk(tc, 20, ry + 20, 16, 16, 4);
    sk(tc, 56, ry + 12, 104, 12); sk(tc, 56, ry + 32, 72, 10);
    sk(tc, 292, ry + 12, 150, 12); sk(tc, 292, ry + 32, 60, 10);
    sk(tc, 500, ry + 20, 58, 10);
    sk(tc, 604, ry + 16, 104, 24, 12);
    sk(tc, 790, ry + 22, 46, 10); sk(tc, 910, ry + 22, 42, 10); sk(tc, 1040, ry + 22, 50, 10);
    circle(tc, 1120, ry + 22, 14, '#171717');
  }
  hline(tc, 0, 484, 1176, C.hair);
  sk(tc, 20, 500, 150, 10); sk(tc, 1010, 494, 400, 28, 6);
})();
