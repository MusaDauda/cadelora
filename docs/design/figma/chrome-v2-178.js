/* CD-178 · Topbar & navigation — default (v2 alignment) */
var ROW_TONE = {
  running: ['#111823', '#2C4466', '#8FB4E8'],
  success: ['#0E1B15', '#1F4D38', '#4CC38A'],
  failed: ['#1D1213', '#5A2A2A', '#F87171'],
  retry: ['#1C1810', '#5A4618', '#E8B84A'],
  queued: ['#101010', '#2C2C2C', '#8A8A8A']
};

function runsTable178(root) {
  var tc = card(root, 236, 268, 1176, 568, { fill: C.card, border: C.hair, r: 10, clip: true });
  rect(tc, 0, 0, 1176, 36, C.sunken);
  hline(tc, 0, 36, 1176, C.hair);
  var heads = [['RUN', 20], ['TASK', 260], ['QUEUE', 470], ['STATUS', 590], ['ATTEMPT', 720], ['DURATION', 820], ['STARTED', 930]];
  for (var h = 0; h < heads.length; h++) sectionLabel2(tc, heads[h][1], 12, heads[h][0], { size: 9.5 });
  var rows = [
    { id: 'run_9f3k2a', task: 'Generate invoice PDF', ver: 'v2.4.1', queue: 'billing', status: 'Running', tone: 'running', attempt: '1 of 3', dur: '1.2s', started: '14:32:08' },
    { id: 'run_8c1d04', task: 'Sync Stripe payouts', ver: 'v1.9.0', queue: 'payments', status: 'Failed', tone: 'failed', attempt: '3 of 3', dur: '4.8s', started: '14:30:41' },
    { id: 'run_7b22e1', task: 'Export usage report', ver: 'v3.1.2', queue: 'reports', status: 'Succeeded', tone: 'success', attempt: '1 of 1', dur: '12.4s', started: '14:28:19' },
    { id: 'run_6a90cc', task: 'Send dunning email', ver: 'v2.0.7', queue: 'billing', status: 'Retry in 2m', tone: 'retry', attempt: '2 of 5', dur: '0.9s', started: '14:26:02' },
    { id: 'run_5f18b7', task: 'Reconcile ledger', ver: 'v1.9.0', queue: 'payments', status: 'Succeeded', tone: 'success', attempt: '1 of 1', dur: '8.1s', started: '14:24:55' },
    { id: 'run_4e77a0', task: 'Index customer files', ver: 'v0.8.3', queue: 'storage', status: 'Running', tone: 'running', attempt: '1 of 2', dur: '3.6s', started: '14:23:30' },
    { id: 'run_3d02f9', task: 'Refresh FX rates', ver: 'v1.9.0', queue: 'payments', status: 'Queued', tone: 'queued', attempt: '1 of 1', dur: '—', started: '14:22:14' },
    { id: 'run_2c91be', task: 'Render monthly statement', ver: 'v2.4.1', queue: 'reports', status: 'Succeeded', tone: 'success', attempt: '1 of 1', dur: '22.7s', started: '14:20:08' }
  ];
  for (var r = 0; r < rows.length; r++) {
    var d = rows[r];
    var ry = 36 + r * 62;
    if (r === 0) rect(tc, 0, ry, 1176, 62, '#0E0E0E');
    if (r > 0) hline(tc, 0, ry, 1176, '#141414');
    var iconName = d.tone === 'failed' ? 'alert-triangle' : d.tone === 'success' ? 'check' : d.tone === 'retry' ? 'refresh' : d.tone === 'queued' ? 'clock' : 'play';
    statusTile2(tc, 20, ry + 18, d.tone, iconName, 26, 14);
    T(tc, 56, ry + 16, d.id, { size: 11.5, mono: true, fw: 'm', color: C.ink, lh: 15 });
    T(tc, 56, ry + 34, d.tone === 'running' ? 'Started 2m ago' : d.tone === 'failed' ? 'Failed 3m ago' : 'Finished', { size: 10, color: C.muted, lh: 12 });
    T(tc, 260, ry + 16, d.task, { size: 12, fw: 'm', color: C.ink, lh: 15 });
    T(tc, 260, ry + 34, d.ver, { size: 10, mono: true, color: C.muted, lh: 12 });
    T(tc, 470, ry + 23.5, d.queue, { size: 11.5, color: C.ink2, lh: 15 });
    runStatusChip2(tc, 590, ry + 19, d.status, d.tone, 24);
    T(tc, 720, ry + 23.5, d.attempt, { size: 11.5, color: C.ink2, lh: 15 });
    T(tc, 820, ry + 23.5, d.dur, { size: 11, mono: true, color: d.dur === '—' ? C.muted : C.ink2, lh: 15 });
    T(tc, 930, ry + 23.5, d.started, { size: 11, mono: true, color: C.ink2, lh: 15 });
    svgIcon(tc, 'more', 1136, ry + 23, 16, C.muted);
  }
  hline(tc, 0, 532, 1176, C.hair);
  T(tc, 20, 543, 'Showing 1–8 of 1,284 runs', { size: 11, color: C.muted, lh: 14 });
  var pb = [['Previous', 82], ['1', 28], ['2', 28], ['3', 28], ['Next', 58]];
  var px = 1176 - 20 - (82 + 28 + 28 + 28 + 58 + 4 * 6);
  for (var p = 0; p < pb.length; p++) {
    var pw = pb[p][1];
    var pbg = card(tc, px, 538, pw, 24, { fill: p === 1 ? '#1A1A1A' : null, border: p === 1 ? '#2C2C2C' : (p === 0 || p === 4 ? '#1E1E1E' : null), r: 6 });
    T(pbg, 0, 5.5, pb[p][0], { size: 10.5, fw: p === 1 ? 'm' : 'r', color: p === 1 ? C.ink : C.muted, w: pw, align: 'CENTER', mono: p > 0 && p < 4, lh: 13 });
    px += pw + 6;
  }
}

var page = figma.root.children.find(function (p) { return p.name === '20 - App Chrome'; });
await figma.setCurrentPageAsync(page);
await loadFonts();
var root = newScreen(page, 'CD-178 · Topbar & navigation — default', 0);
  sidebar20v2(root, 'Runs');
  topbar20v2(root, {
    active: 'Runs',
    crumbs: [{ label: 'Runs', icon: 'play-circle' }, { label: 'run_9f3k2a', mono: true }],
    helpState: 'hover',
    bell: { count: 3 }
  });
  pageTitle20v2(root, 'Runs', 'Every run in Acme Production, newest first.', [
    { label: 'Export', w: 94, icon: 'download' },
    { label: 'Run task', w: 112, v: 'primary', icon: 'play' }
  ]);
  /* KPI strip */
  var kpis = [
    { label: 'Running now', value: '18', chip: 'Live', tone: 'running' },
    { label: 'Succeeded · last 24h', value: '1,284', chip: '+8.2%', tone: 'success' },
    { label: 'Needs attention', value: '7', chip: '2 new', tone: 'failed' },
    { label: 'Success rate', value: '96.4%', chip: 'of 1,331 finished', tone: 'neutral' }
  ];
  for (var k = 0; k < kpis.length; k++) {
    var kx = 236 + k * 298;
    var kc = card(root, kx, 136, 282, 72, { fill: C.card, border: C.hair, r: 10 });
    T(kc, 16, 12, kpis[k].label, { size: 10.5, fw: 'm', color: C.muted, lh: 13 });
    T(kc, 16, 31, kpis[k].value, { size: 21, fw: 'b', color: C.ink, ls: -0.4, lh: 25 });
    if (kpis[k].tone === 'neutral') {
      rtext2(kc, 266, 28.5, kpis[k].chip, { size: 10.5, color: C.muted, lh: 13 });
    } else {
      var ch = chip2(kc, 0, 24, kpis[k].chip, ROW_TONE[kpis[k].tone][2], null, { h: 22, size: 11, lh: 14, padX: 9 });
      ch.x = 282 - 16 - ch.width;
    }
  }
  /* Filter tabs + controls */
  tabRow20v2(root, [{ label: 'All', count: 1284 }, { label: 'Running', count: 18 }, { label: 'Needs attention', count: 7 }, { label: 'Succeeded', count: 1246 }], 'All', 224);
  searchRow2(root, 930, 220, 180, 'Filter runs…', { h: 30 });
  var sel1 = card(root, 1118, 220, 118, 30, { fill: C.card, border: '#242424', r: 7 });
  T(sel1, 11, 8, 'All statuses', { size: 11, color: C.ink2, lh: 14 });
  svgIcon(sel1, 'chevron-down', 96, 8.5, 13, C.muted);
  var sel2 = card(root, 1244, 220, 134, 30, { fill: C.card, border: '#242424', r: 7 });
  svgIcon(sel2, 'clock', 10, 8, 14, C.muted);
  T(sel2, 30, 8, 'Last 24 hours', { size: 11, color: C.ink2, lh: 14 });
  svgIcon(sel2, 'chevron-down', 111, 8.5, 13, C.muted);
  iconBtn2(root, 1382, 220, 'more', { size: 30, iconSize: 15 });
  runsTable178(root);
  fadeBelowTopbar(root);
