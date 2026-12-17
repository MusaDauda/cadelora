/* CD-181 — Notifications panel open (standalone payload) */
await loadFonts();
var PAGE_NAME = '20 - App Chrome';
var page = figma.root.children.find(function (p) { return p.name === PAGE_NAME; });
if (!page) { page = figma.createPage(); page.name = PAGE_NAME; }
await figma.setCurrentPageAsync(page);

function bg181(root) {
  pageTitle20(root, 'Runs', 'Every run in Acme Production, newest first.', [
    { label: 'Export', w: 94, icon: 'download' },
    { label: 'Run task', w: 112, v: 'primary', icon: 'play' }
  ]);
  var tc = card(root, 236, 136, 1176, 700, { fill: C.card, border: C.hair, r: 10, clip: true });
  rect(tc, 0, 0, 1176, 36, C.sunken);
  hline(tc, 0, 36, 1176, C.hair);
  var heads = [['RUN', 20], ['TASK', 260], ['QUEUE', 470], ['STATUS', 590], ['ATTEMPT', 720], ['DURATION', 820], ['STARTED', 930]];
  for (var h = 0; h < heads.length; h++) sectionLabel(tc, heads[h][1], 12, heads[h][0], { size: 9.5 });
  var rows = [
    ['run_9f3k2a', 'Generate invoice PDF', 'billing', 'Running', 'running', '1 of 3', '1.2s', '14:32:08'],
    ['run_8c1d04', 'Sync Stripe payouts', 'payments', 'Failed', 'failed', '3 of 3', '4.8s', '14:30:41'],
    ['run_7b22e1', 'Export usage report', 'reports', 'Succeeded', 'success', '1 of 1', '12.4s', '14:28:19'],
    ['run_6a90cc', 'Send dunning email', 'billing', 'Retry in 2m', 'retry', '2 of 5', '0.9s', '14:26:02'],
    ['run_5f18b7', 'Reconcile ledger', 'payments', 'Succeeded', 'success', '1 of 1', '8.1s', '14:24:55'],
    ['run_4e77a0', 'Index customer files', 'storage', 'Running', 'running', '1 of 2', '3.6s', '14:23:30'],
    ['run_3d02f9', 'Refresh FX rates', 'payments', 'Queued', 'queued', '1 of 1', '—', '14:22:14'],
    ['run_2c91be', 'Render monthly statement', 'reports', 'Succeeded', 'success', '1 of 1', '22.7s', '14:20:08'],
    ['run_1b87cd', 'Archive old exports', 'storage', 'Succeeded', 'success', '1 of 1', '6.4s', '14:18:52']
  ];
  for (var r = 0; r < rows.length; r++) {
    var d = rows[r], ry = 36 + r * 70, t = ROW_TONE[d[4]];
    if (r === 0) rect(tc, 0, ry, 1176, 70, '#0E0E0E');
    if (r > 0) hline(tc, 0, ry, 1176, '#141414');
    var tile = card(tc, 20, ry + 21, 28, 28, { fill: t[0], border: t[1], r: 8 });
    svgIcon(tile, d[4] === 'failed' ? 'alert-triangle' : d[4] === 'success' ? 'check' : d[4] === 'retry' ? 'refresh' : d[4] === 'queued' ? 'clock' : 'play', 7, 7, 14, t[2]);
    T(tc, 60, ry + 16, d[0], { size: 11.5, mono: true, fw: 'm', color: C.ink });
    T(tc, 60, ry + 36, d[4] === 'running' ? 'Started 2m ago' : 'Finished', { size: 10, color: C.muted });
    T(tc, 260, ry + 16, d[1], { size: 12, fw: 'm', color: C.ink });
    T(tc, 260, ry + 36, 'v2.4.1', { size: 10, mono: true, color: C.muted });
    T(tc, 470, ry + 26, d[2], { size: 11.5, color: C.ink2 });
    chip(tc, 590, ry + 23, d[3], t[2], d[4] === 'failed' ? 'alert-triangle' : d[4] === 'success' ? 'check-circle' : d[4] === 'retry' ? 'clock' : d[4] === 'queued' ? 'clock' : 'loader', { h: 24, size: 10.5, w: 92 });
    T(tc, 720, ry + 26, d[5], { size: 11.5, color: C.ink2 });
    T(tc, 820, ry + 26, d[6], { size: 11, mono: true, color: C.ink2 });
    T(tc, 930, ry + 26, d[7], { size: 11, mono: true, color: C.ink2 });
    svgIcon(tc, 'more', 1136, ry + 27, 16, C.muted);
  }
}

function baseScreen(root, opts) {
  sidebar20(root, opts.active || 'Runs');
  topbar20(root, opts);
  bg181(root);
  fadeBelowTopbar(root);
}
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
  T(e, 30, 146, 'New approvals and failed runs will appear here.', { size: 11, color: C.muted, w: 260, align: 'CENTER', lh: 16 });
  ctext(e, 160, 176, 'Notification settings', { size: 11.5, fw: 'm', color: C.ink });
})();

function frameBar(parent, x, y, w, h, pct, color, bg) {
  var t = card(parent, x, y, w, h, { fill: bg || '#1E1E1E', border: false, r: h / 2 });
  var fw = Math.round(w * pct / 100);
  if (fw > 0) card(t, 0, 0, fw, h, { fill: color || C.ink, border: false, r: h / 2 });
  return t;
}
