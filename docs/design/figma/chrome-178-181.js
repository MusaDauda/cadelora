/* CD-178..CD-181 — Page 20 App Chrome (part 1) */
await loadFonts();

var PAGE_NAME = '20 - App Chrome';
var page = figma.root.children.find(function (p) { return p.name === PAGE_NAME; });
if (!page) { page = figma.createPage(); page.name = PAGE_NAME; }
await figma.setCurrentPageAsync(page);

var ROW_TONE = {
  running: ['#111823', '#2C4466', '#8FB4E8'],
  success: ['#0E1B15', '#1F4D38', '#4CC38A'],
  failed: ['#1D1213', '#5A2A2A', '#F87171'],
  retry: ['#1C1810', '#5A4618', '#E8B84A'],
  queued: ['#101010', '#2C2C2C', '#8A8A8A']
};

function runStatusChip(parent, x, y, label, tone) {
  return chip(parent, x, y, label, ROW_TONE[tone][2], tone === 'failed' ? 'alert-triangle' : tone === 'retry' ? 'clock' : tone === 'running' ? 'loader' : tone === 'queued' ? 'clock' : 'check-circle', { h: 24, size: 10.5, w: tone === 'running' ? 90 : tone === 'failed' ? 84 : tone === 'retry' ? 74 : tone === 'queued' ? 78 : 96 });
}

function statusTile(parent, x, y, tone, iconName) {
  var t = ROW_TONE[tone] || ROW_TONE.queued;
  var f = card(parent, x, y, 26, 26, { fill: t[0], border: t[1], r: 7 });
  svgIcon(f, iconName || 'play-circle', 6, 6, 14, t[2]);
  return f;
}

function runsContent(root) {
  pageTitle20(root, 'Runs', 'Every run in Acme Production, newest first.', [
    { label: 'Export', w: 94, icon: 'download' },
    { label: 'Run task', w: 112, v: 'primary', icon: 'play' }
  ]);

  /* KPI strip */
  var kpis = [
    { label: 'Running now', value: '18', chip: 'Live', tone: 'running', icon: 'loader' },
    { label: 'Succeeded · last 24h', value: '1,284', chip: '+8.2%', tone: 'success', icon: 'check-circle' },
    { label: 'Needs attention', value: '7', chip: '2 new', tone: 'failed', icon: 'alert-triangle' },
    { label: 'Success rate', value: '96.4%', chip: 'of 1,331 finished', tone: 'neutral', icon: null }
  ];
  for (var k = 0; k < kpis.length; k++) {
    var kx = 236 + k * 298;
    var kc = card(root, kx, 136, 282, 72, { fill: C.card, border: C.hair, r: 10 });
    T(kc, 16, 12, kpis[k].label, { size: 10.5, fw: 'm', color: C.muted });
    T(kc, 16, 31, kpis[k].value, { size: 21, fw: 'b', color: C.ink, ls: -0.4 });
    if (kpis[k].tone === 'neutral') {
      T(kc, 0, 38, kpis[k].chip, { size: 10.5, color: C.muted, w: 266, align: 'RIGHT' });
    } else {
      var ch = chip(kc, 0, 24, kpis[k].chip, kpis[k].tone === 'neutral' ? C.muted : ROW_TONE[kpis[k].tone][2], null, { h: 22, size: 10, w: kpis[k].chip === 'of 1,331 finished' ? 116 : kpis[k].chip === '+8.2%' ? 54 : 48 });
      ch.x = 282 - 16 - ch.width;
    }
  }

  /* Filter tabs */
  tabRow20(root, [{ label: 'All', count: 1284 }, { label: 'Running', count: 18 }, { label: 'Needs attention', count: 7 }, { label: 'Succeeded', count: 1246 }], 'All', 224);
  searchRow(root, 930, 220, 180, 'Filter runs…', { h: 30 });
  var sel1 = card(root, 1118, 220, 118, 30, { fill: C.card, border: '#242424', r: 7 });
  T(sel1, 11, 8, 'All statuses', { size: 11, color: C.ink2 });
  svgIcon(sel1, 'chevron-down', 96, 9, 13, C.muted);
  var sel2 = card(root, 1244, 220, 134, 30, { fill: C.card, border: '#242424', r: 7 });
  svgIcon(sel2, 'clock', 10, 8, 14, C.muted);
  T(sel2, 30, 8, 'Last 24 hours', { size: 11, color: C.ink2 });
  svgIcon(sel2, 'chevron-down', 111, 9, 13, C.muted);
  iconBtn(root, 1382, 219, 'more', { size: 30, iconSize: 15 });

  /* Runs table */
  var tc = card(root, 236, 268, 1176, 568, { fill: C.card, border: C.hair, r: 10, clip: true });
  rect(tc, 0, 0, 1176, 36, C.sunken);
  hline(tc, 0, 36, 1176, C.hair);
  var heads = [['RUN', 20], ['TASK', 260], ['QUEUE', 470], ['STATUS', 590], ['ATTEMPT', 720], ['DURATION', 820], ['STARTED', 930]];
  for (var h = 0; h < heads.length; h++) sectionLabel(tc, heads[h][1], 12, heads[h][0], { size: 9.5 });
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
    statusTile(tc, 20, ry + 18, d.tone, iconName);
    T(tc, 56, ry + 13, d.id, { size: 11.5, mono: true, fw: 'm', color: C.ink });
    T(tc, 56, ry + 32, d.tone === 'running' ? 'Started 2m ago' : d.tone === 'failed' ? 'Failed 3m ago' : 'Finished', { size: 10, color: C.muted });
    T(tc, 260, ry + 13, d.task, { size: 12, fw: 'm', color: C.ink });
    T(tc, 260, ry + 32, d.ver, { size: 10, mono: true, color: C.muted });
    T(tc, 470, ry + 22, d.queue, { size: 11.5, color: C.ink2 });
    runStatusChip(tc, 590, ry + 19, d.status, d.tone);
    T(tc, 720, ry + 22, d.attempt, { size: 11.5, color: C.ink2 });
    T(tc, 820, ry + 22, d.dur, { size: 11, mono: true, color: d.dur === '—' ? C.muted : C.ink2 });
    T(tc, 930, ry + 22, d.started, { size: 11, mono: true, color: C.ink2 });
    svgIcon(tc, 'more', 1136, ry + 23, 16, C.muted);
  }
  hline(tc, 0, 532, 1176, C.hair);
  T(tc, 20, 547, 'Showing 1–8 of 1,284 runs', { size: 11, color: C.muted });
  var pb = [['Previous', 82], ['1', 28], ['2', 28], ['3', 28], ['Next', 58]];
  var px = 1176 - 20 - (82 + 28 + 28 + 28 + 58 + 4 * 6);
  for (var p = 0; p < pb.length; p++) {
    var pw = pb[p][1];
    var pbg = card(tc, px, 540, pw, 24, { fill: p === 1 ? '#1A1A1A' : null, border: p === 1 ? '#2C2C2C' : (p === 0 || p === 4 ? '#1E1E1E' : null), r: 6 });
    T(pbg, 0, 5, pb[p][0], { size: 10.5, fw: p === 1 ? 'm' : 'r', color: p === 1 ? C.ink : C.muted, w: pw, align: 'CENTER', mono: p > 0 && p < 4 });
    px += pw + 6;
  }
}

function baseScreen(root, opts) {
  sidebar20(root, opts.active || 'Runs');
  topbar20(root, opts);
  runsContent(root);
  if (!opts.noFade) fadeBelowTopbar(root);
}

/* ============================ CD-178 · Topbar & navigation — default ============================ */
(function build178() {
  var root = newScreen(page, 'CD-178 · Topbar & navigation — default', 0);
  baseScreen(root, {
    active: 'Runs',
    crumbs: [{ label: 'Runs', icon: 'play-circle' }, { label: 'run_9f3k2a', mono: true }],
    helpState: 'hover',
    bell: { count: 3 }
  });
  fadeBelowTopbar(root);
})();

/* ============================ CD-179 · Topbar — command search open ============================ */
(function build179() {
  var root = newScreen(page, 'CD-179 · Topbar — command search open', 1);
  baseScreen(root, {
    active: 'Runs',
    crumbs: [{ label: 'Runs', icon: 'play-circle' }, { label: 'run_9f3k2a', mono: true }],
    search: { active: true, focus: true, text: 'failed runs in production', caret: true },
    bell: { count: 3 }
  });
  dimContent(root, 0.66);

  var p = popover(root, 506, 72, 640, 764);
  /* Search row */
  svgIcon(p, 'search', 18, 19, 18, C.ink2);
  var q = T(p, 46, 17, 'failed runs in production', { size: 14, fw: 'm', color: C.ink });
  rect(p, 46 + Math.round(q.width) + 3, 19, 1.5, 18, C.ink);
  kb(p, 640 - 16 - 34, 18, 'esc', { w: 34 });
  hline(p, 0, 56, 640, '#1F1F1F');

  var groups = [
    { label: 'Pages', rows: [
      { icon: 'play-circle', title: 'Runs', meta: 'Filtered to failed · production', selected: true, kbd: '↵' },
      { icon: 'list', title: 'Queues', meta: '6 queues · billing has 4 waiting' }
    ] },
    { label: 'Runs', rows: [
      { icon: 'alert-triangle', tone: 'failed', title: 'run_9f3k2a · Generate invoice PDF', meta: 'Failed after 3 attempts · 4m ago', mono: 'run_9f3k2a' },
      { icon: 'alert-triangle', tone: 'failed', title: 'run_8c1d04 · Sync Stripe payouts', meta: 'Failed after 3 attempts · 12m ago', mono: 'run_8c1d04' }
    ] },
    { label: 'Queues', rows: [
      { icon: 'list', title: 'billing', meta: '1 failed run · 4 waiting · 2 workers' }
    ] },
    { label: 'Workers', rows: [
      { icon: 'server', title: 'worker-eu-03', meta: 'Last seen 8s ago · 2 runs running' }
    ] },
    { label: 'Actions', rows: [
      { icon: 'rotate-ccw', title: 'Replay 7 failed runs', meta: 'Preview the batch before anything starts' },
      { icon: 'pause', title: 'Pause queue billing', meta: 'Stop starting new runs in billing' },
      { icon: 'file-text', title: 'View failure logs', meta: 'Open the last 24 hours of failed attempts' }
    ] },
    { label: 'Recent', rows: [
      { icon: 'clock', title: 'Queues › billing', meta: 'Visited 18 minutes ago' },
      { icon: 'clock', title: 'Workers › worker-eu-03', meta: 'Visited 1 hour ago' }
    ] }
  ];
  var y = 64;
  for (var g = 0; g < groups.length; g++) {
    sectionLabel(p, 16, y, groups[g].label.toUpperCase(), { size: 9.5 });
    y += 24;
    for (var r = 0; r < groups[g].rows.length; r++) {
      var row = groups[g].rows[r];
      var rf = card(p, 8, y, 624, 40, { fill: row.selected ? '#181818' : null, border: row.selected ? '#2C2C2C' : false, r: 8 });
      var tone = row.tone ? ROW_TONE[row.tone] : null;
      var tile = card(rf, 8, 7, 26, 26, { fill: tone ? tone[0] : '#121212', border: tone ? tone[1] : '#242424', r: 7 });
      svgIcon(tile, row.icon, 6, 6, 14, tone ? tone[2] : C.ink2);
      T(rf, 44, 4, row.title, { size: 12, fw: row.selected ? 'sb' : 'm', color: C.ink });
      T(rf, 44, 21, row.meta, { size: 10.5, color: C.muted });
      if (row.kbd) kb(rf, 624 - 10 - 26, 10, row.kbd, { w: 26 });
      else svgIcon(rf, 'chevron-right', 624 - 12 - 14, 13, 14, '#3E3E3E');
      y += 40;
    }
    y += 8;
  }
  /* Footer */
  var fy = 764 - 44;
  hline(p, 0, fy, 640, '#1F1F1F');
  kb(p, 16, fy + 12, '↑↓', { w: 26 });
  T(p, 48, fy + 15, 'Navigate', { size: 10.5, color: C.muted });
  kb(p, 112, fy + 12, '↵', { w: 24 });
  T(p, 142, fy + 15, 'Open', { size: 10.5, color: C.muted });
  kb(p, 186, fy + 12, 'esc', { w: 30 });
  T(p, 222, fy + 15, 'Close', { size: 10.5, color: C.muted });
  rtext(p, 632 - 18, fy + 15, 'Search docs', { size: 10.5, color: C.ink2 });
  svgIcon(p, 'arrow-up-right', 632 - 14, fy + 16, 13, C.muted);
})();

/* ============================ CD-180 · Workspace switcher — open ============================ */
(function build180() {
  var root = newScreen(page, 'CD-180 · Workspace switcher — open', 2);
  baseScreen(root, {
    active: 'Runs',
    crumbs: [{ label: 'Runs', icon: 'play-circle' }, { label: 'run_9f3k2a', mono: true }],
    ws: { active: true },
    bell: { count: 3 }
  });
  dimContent(root, 0.6);

  var p = popover(root, 226, 62, 388, 502);
  /* Current workspace card */
  wsTile(p, 16, 16, 44, 'AP', '#4F6BED', '#8B5CF6', { fs: 15 });
  T(p, 72, 15, 'Acme Production', { size: 14, fw: 'b', color: C.ink, ls: -0.2 });
  var pc = card(p, 72, 38, 56, 20, { fill: '#141414', border: '#2C2C2C', r: 6 });
  T(pc, 0, 3, 'Pro plan', { size: 9.5, fw: 'sb', color: C.ink, w: 56, align: 'CENTER' });
  T(p, 136, 42, '· US East (us-east-1)', { size: 10.5, color: C.muted });
  svgIcon(p, 'check-circle', 388 - 16 - 18, 20, 18, C.ink2);
  T(p, 16, 78, 'Runs this month', { size: 10.5, color: C.muted });
  rtext(p, 372, 78, '34,120 of 50,000', { size: 10.5, color: C.ink2 });
  frameBar(p, 16, 99, 356, 4, 68, C.ink, '#1E1E1E');
  T(p, 16, 109, '68% used · Resets Jan 1, 2027', { size: 10, color: C.muted });
  hline(p, 0, 138, 388, '#1F1F1F');

  /* Search */
  searchRow(p, 12, 150, 364, 'Find a workspace…', { h: 36, kbd: '/', kbdW: 22 });

  sectionLabel(p, 16, 203, 'YOUR WORKSPACES');
  var list = [
    { name: 'Acme Production', meta: 'Pro plan · 12 members', ini: 'AP', c1: '#4F6BED', c2: '#8B5CF6', current: true, kbd: '⌘1' },
    { name: 'Acme Staging', meta: 'Team plan · 4 members', ini: 'AS', c1: '#C2703D', c2: '#E8B84A', kbd: '⌘2' },
    { name: 'Northwind Labs', meta: 'Free plan · 3 members', ini: 'NL', c1: '#12897A', c2: '#4CC38A', kbd: '⌘3' }
  ];
  var ly = 220;
  for (var i = 0; i < list.length; i++) {
    var w = list[i];
    var rf = card(p, 8, ly, 372, 54, { fill: w.current ? '#151515' : null, border: w.current ? '#2A2A2A' : false, r: 9 });
    wsTile(rf, 12, 11, 32, w.ini, w.c1, w.c2, { fs: 11 });
    T(rf, 54, 9, w.name, { size: 12.5, fw: 'sb', color: C.ink });
    T(rf, 54, 28, w.meta, { size: 10.5, color: C.muted });
    if (w.current) svgIcon(rf, 'check', 372 - 14 - 16, 19, 16, C.ink);
    else kb(rf, 372 - 12 - 26, 17, w.kbd, { w: 26 });
    ly += 56;
  }
  hline(p, 0, 396, 388, '#1F1F1F');
  var foot = [
    { label: 'Create workspace', icon: 'plus', y: 404 },
    { label: 'Workspace settings', icon: 'sliders', y: 448 }
  ];
  for (var f = 0; f < foot.length; f++) {
    var fr = card(p, 8, foot[f].y, 372, 42, { fill: null, border: false, r: 8 });
    var ic = card(fr, 10, 8, 26, 26, { fill: '#121212', border: '#242424', r: 7 });
    svgIcon(ic, foot[f].icon, 6, 6, 14, C.ink2);
    T(fr, 48, 12, foot[f].label, { size: 12, fw: 'm', color: C.ink });
    svgIcon(fr, 'chevron-right', 372 - 12 - 14, 14, 14, '#4A4A4A');
  }
})();

/* ============================ CD-181 · Notifications — panel open ============================ */
function notifRow(parent, y, w, d) {
  var h = d.action ? 86 : 80;
  if (d.selected) card(parent, 8, y, w - 16, h - 4, { fill: '#111111', border: '#222222', r: 10 });
  var tone = d.tone ? ROW_TONE[d.tone] : null;
  if (d.logo) {
    logoTile(parent, d.logo, 16, y + 12, 30);
  } else {
    var tile = card(parent, 16, y + 12, 30, 30, { fill: tone ? tone[0] : '#121212', border: tone ? tone[1] : '#242424', r: 8 });
    svgIcon(tile, d.icon || 'bell', 7, 7, 16, tone ? tone[2] : C.ink2);
  }
  T(parent, 58, y + 9, d.title, { size: 12, fw: 'sb', color: C.ink, w: 258, lh: 16 });
  T(parent, 58, y + 28, d.body, { size: 11, color: C.ink2, w: 264, lh: 15.5 });
  if (d.action) T(parent, 58, y + 61, d.action, { size: 11, fw: 'sb', color: C.ink });
  rtext(parent, w - 16, y + 12, d.time, { size: 9.5, mono: true, color: C.muted });
  if (d.unread) circle(parent, w - 22, y + 34, 6, C.ink);
  if (!d.last) hline(parent, 58, y + h - 1, w - 74, '#141414');
  return h;
}

(function build181() {
  var root = newScreen(page, 'CD-181 · Notifications — panel open', 3);
  baseScreen(root, {
    active: 'Runs',
    crumbs: [{ label: 'Runs', icon: 'play-circle' }, { label: 'run_9f3k2a', mono: true }],
    bell: { active: true, count: 3 }
  });
  dimContent(root, 0.6);

  var W = 408, H = 744;
  var p = popover(root, 1412 - W, 64, W, H);
  /* Header */
  var ht = T(p, 16, 17, 'Notifications', { size: 14, fw: 'b', color: C.ink, ls: -0.15 });
  var nc = card(p, 16 + Math.round(ht.width) + 8, 16, 46, 20, { fill: '#1A1A1A', border: '#2E2E2E', r: 10 });
  T(nc, 0, 3, '3 new', { size: 9.5, fw: 'sb', color: C.ink, w: 46, align: 'CENTER' });
  rtext(p, W - 16 - 34, 19, 'Mark all read', { size: 11, fw: 'm', color: C.ink2 });
  iconBtn(p, W - 16 - 28, 13, 'sliders', { size: 28, iconSize: 15 });

  /* Tabs */
  var tabs = [['All', true], ['Unread', false]];
  var tx = 16;
  var tabDefs = [{ l: 'All', c: null }, { l: 'Unread', c: 3 }, { l: 'Approvals', c: 1 }, { l: 'Usage', c: null }, { l: 'Team', c: null }];
  for (var ti = 0; ti < tabDefs.length; ti++) {
    var on = ti === 0;
    var tt = T(p, tx, 64, tabDefs[ti].l, { size: 11.5, fw: on ? 'sb' : 'm', color: on ? C.ink : C.muted });
    var tw = Math.round(tt.width);
    if (on) rect(p, tx, 86, tw, 2, C.ink);
    tx += tw + 18;
    if (tabDefs[ti].c) {
      T(p, tx - 12, 65, String(tabDefs[ti].c), { size: 10, fw: 'm', color: on ? C.ink2 : C.muted });
      tx += 10;
    }
  }
  hline(p, 0, 92, W, '#1F1F1F');

  var y = 100;
  sectionLabel(p, 16, y + 4, 'NEEDS ATTENTION');
  rtext(p, W - 16, y + 4, '2', { size: 9.5, mono: true, color: C.muted });
  y += 26;
  y += notifRow(p, y, W, { tone: 'failed', icon: 'alert-triangle', title: 'Run run_9f3k2a failed after 3 attempts', body: 'Generate invoice PDF in billing. 2 attempts remain.', time: '2 min ago', unread: true, selected: true });
  y += notifRow(p, y, W, { tone: 'failed', icon: 'server', title: 'Worker worker-eu-03 stopped reporting', body: '2 runs are waiting in eu-west. Last heartbeat 14 minutes ago.', time: '14 min ago', unread: true });

  sectionLabel(p, 16, y + 4, 'APPROVALS');
  rtext(p, W - 16, y + 4, '1', { size: 9.5, mono: true, color: C.muted });
  y += 26;
  y += notifRow(p, y, W, { tone: 'retry', icon: 'shield-check', title: 'Refund $420.00 is waiting for approval', body: 'Requested by Dana Whitfield. Expires in 22 hours.', time: '31 min ago', action: 'Review approval →' });

  sectionLabel(p, 16, y + 4, 'USAGE');
  rtext(p, W - 16, y + 4, '1', { size: 9.5, mono: true, color: C.muted });
  y += 26;
  y += notifRow(p, y, W, { tone: 'running', icon: 'pulse', title: "You've used 68% of this month's runs", body: '34,120 of 50,000 runs. Resets on Jan 1.', time: '1 hr ago' });

  sectionLabel(p, 16, y + 4, 'TEAM');
  rtext(p, W - 16, y + 4, '2', { size: 9.5, mono: true, color: C.muted });
  y += 26;
  y += notifRow(p, y, W, { logo: 'claude', title: 'Claude finished a summary of 12 failed runs', body: 'Shared by Priya Raman in billing.', time: '2 hr ago' });
  y += notifRow(p, y, W, { logo: 'github', title: 'GitHub issue #482 was assigned to you', body: 'Worker reconnects in eu-west · infra.', time: 'Yesterday', last: true });

  /* Footer */
  hline(p, 0, H - 48, W, '#1F1F1F');
  svgIcon(p, 'sliders', 16, H - 31, 15, C.muted);
  T(p, 39, H - 34, 'Notification settings', { size: 11.5, fw: 'm', color: C.ink2 });
  var va = T(p, 0, H - 34, 'View all notifications →', { size: 11.5, fw: 'm', color: C.ink });
  va.x = W - 16 - Math.round(va.width);

  /* Empty-state example */
  sectionLabel(root, 560, 292, 'EMPTY STATE');
  var e = popover(root, 560, 314, 320, 218);
  T(e, 16, 14, 'Notifications', { size: 12, fw: 'sb', color: C.ink });
  svgIcon(e, 'sliders', 320 - 16 - 15, 13, 15, C.muted);
  hline(e, 0, 44, 320, '#1F1F1F');
  var ec = card(e, (320 - 46) / 2, 64, 46, 46, { fill: '#111111', border: '#262626', r: 23 });
  svgIcon(ec, 'bell', 14, 14, 18, C.ink2);
  ctext(e, 160, 124, "You're all caught up", { size: 13, fw: 'sb', color: C.ink });
  T(e, 40, 146, 'New approvals and failed runs will appear here.', { size: 11, color: C.muted, w: 240, align: 'CENTER', lh: 16 });
  ctext(e, 160, 182, 'Notification settings', { size: 11.5, fw: 'm', color: C.ink });
})();

function frameBar(parent, x, y, w, h, pct, color, bg) {
  var t = card(parent, x, y, w, h, { fill: bg || '#1E1E1E', border: false, r: h / 2 });
  var fw = Math.round(w * pct / 100);
  if (fw > 0) card(t, 0, 0, fw, h, { fill: color || C.ink, border: false, r: h / 2 });
  return t;
}
