/* CD-181 · Notifications — panel open (v2 alignment) */
var ROW_TONE = {
  running: ['#111823', '#2C4466', '#8FB4E8'],
  success: ['#0E1B15', '#1F4D38', '#4CC38A'],
  failed: ['#1D1213', '#5A2A2A', '#F87171'],
  retry: ['#1C1810', '#5A4618', '#E8B84A'],
  queued: ['#101010', '#2C2C2C', '#8A8A8A']
};
var page = figma.root.children.find(function (p) { return p.name === '20 - App Chrome'; });
await figma.setCurrentPageAsync(page);
await loadFonts();
var root = newScreen(page, 'CD-181 · Notifications — panel open', 4500);
sidebar20v2(root, 'Runs');
topbar20v2(root, {
  active: 'Runs',
  crumbs: [{ label: 'Runs', icon: 'play-circle' }, { label: 'run_9f3k2a', mono: true }],
  bell: { active: true, count: 3 }
});

/* Background Runs table (9 rows, 70px) */
pageTitle20v2(root, 'Runs', 'Every run in Acme Production, newest first.', [
  { label: 'Export', w: 94, icon: 'download' },
  { label: 'Run task', w: 112, v: 'primary', icon: 'play' }
]);
var tc = card(root, 236, 136, 1176, 700, { fill: C.card, border: C.hair, r: 10, clip: true });
rect(tc, 0, 0, 1176, 36, C.sunken);
hline(tc, 0, 36, 1176, C.hair);
var heads = [['RUN', 20], ['TASK', 260], ['QUEUE', 470], ['STATUS', 590], ['ATTEMPT', 720], ['DURATION', 820], ['STARTED', 930]];
for (var h = 0; h < heads.length; h++) sectionLabel2(tc, heads[h][1], 12, heads[h][0], { size: 9.5 });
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
  var d = rows[r], ry = 36 + r * 70;
  if (r === 0) rect(tc, 0, ry, 1176, 70, '#0E0E0E');
  if (r > 0) hline(tc, 0, ry, 1176, '#141414');
  var iconName = d[4] === 'failed' ? 'alert-triangle' : d[4] === 'success' ? 'check' : d[4] === 'retry' ? 'refresh' : d[4] === 'queued' ? 'clock' : 'play';
  statusTile2(tc, 20, ry + 21, d[4], iconName, 28, 14);
  T(tc, 60, ry + 20.5, d[0], { size: 11.5, mono: true, fw: 'm', color: C.ink, lh: 15 });
  T(tc, 60, ry + 37.5, d[4] === 'running' ? 'Started 2m ago' : 'Finished', { size: 10, color: C.muted, lh: 12 });
  T(tc, 260, ry + 20.5, d[1], { size: 12, fw: 'm', color: C.ink, lh: 15 });
  T(tc, 260, ry + 37.5, 'v2.4.1', { size: 10, mono: true, color: C.muted, lh: 12 });
  T(tc, 470, ry + 27.5, d[2], { size: 11.5, color: C.ink2, lh: 15 });
  runStatusChip2(tc, 590, ry + 23, d[3], d[4], 24);
  T(tc, 720, ry + 27.5, d[5], { size: 11.5, color: C.ink2, lh: 15 });
  T(tc, 820, ry + 27.5, d[6], { size: 11, mono: true, color: C.ink2, lh: 15 });
  T(tc, 930, ry + 27.5, d[7], { size: 11, mono: true, color: C.ink2, lh: 15 });
  svgIcon(tc, 'more', 1136, ry + 27, 16, C.muted);
}
fadeBelowTopbar(root);
dimContent(root, 0.6);

/* Notification panel */
var W = 408, H = 744;
var p = popover181();
function popover181() { return popover2(root, 1412 - W, 64, W, H); }
var ht = T(p, 16, 18, 'Notifications', { size: 14, fw: 'b', color: C.ink, ls: -0.15, lh: 18 });
var nc = chip2(p, 16 + Math.round(ht.width) + 8, 17, '3 new', C.ink, null, { h: 20, size: 10, lh: 13, padX: 8, fill: '#1A1A1A', border: '#2E2E2E', fw: 'sb' });
rtext2(p, W - 16 - 28 - 8, 20, 'Mark all read', { size: 11, fw: 'm', color: C.ink2, lh: 14 });
iconBtn2(p, W - 16 - 28, 13, 'sliders', { size: 28, iconSize: 15 });

/* Tabs with centered count badges */
var tabDefs = [{ l: 'All', c: null }, { l: 'Unread', c: 3 }, { l: 'Approvals', c: 1 }, { l: 'Usage', c: null }, { l: 'Team', c: null }];
var tx = 16;
for (var ti = 0; ti < tabDefs.length; ti++) {
  var on = ti === 0;
  var tt = T(p, tx, 63, tabDefs[ti].l, { size: 11.5, fw: on ? 'sb' : 'm', color: on ? C.ink : C.muted, lh: 15 });
  var tw = Math.round(tt.width);
  if (tabDefs[ti].c) {
    var cb = chip2(p, tx + tw + 5, 61.5, String(tabDefs[ti].c), on ? C.ink2 : C.muted, null, { h: 18, size: 10, lh: 13, padX: 5, fill: on ? '#1A1A1A' : '#0F0F0F', border: on ? '#2C2C2C' : '#1E1E1E' });
    tw += 5 + cb.width;
  }
  if (on) rect(p, tx, 86, tw, 2, C.ink);
  tx += tw + 18;
}
hline(p, 0, 92, W, '#1F1F1F');

function notifRow2(parent, y, w, d) {
  var h = d.action ? 86 : 80;
  if (d.selected) card(parent, 8, y, w - 16, h - 4, { fill: '#111111', border: '#222222', r: 10 });
  var tone = d.tone ? ROW_TONE[d.tone] : null;
  if (d.logo) {
    logoTile(parent, d.logo, 16, y + 12, 30);
  } else {
    var tile = card(parent, 16, y + 12, 30, 30, { fill: tone ? tone[0] : '#121212', border: tone ? tone[1] : '#242424', r: 8 });
    svgIcon(tile, d.icon || 'bell', 7, 7, 16, tone ? tone[2] : C.ink2);
  }
  T(parent, 58, y + 9, d.title, { size: 12, fw: 'sb', color: C.ink, w: 274, lh: 16 });
  T(parent, 58, y + 28, d.body, { size: 11, color: C.ink2, w: 264, lh: 15.5 });
  if (d.action) T(parent, 58, y + 61, d.action, { size: 11, fw: 'sb', color: C.ink, lh: 14 });
  rtext2(parent, w - 16, y + 12, d.time, { size: 9.5, mono: true, color: C.muted, lh: 12 });
  if (d.unread) circle(parent, w - 22, y + 31, 6, C.ink);
  if (!d.last) hline(parent, 58, y + h - 1, w - 74, '#141414');
  return h;
}

var y = 100;
sectionLabel2(p, 16, y + 4, 'NEEDS ATTENTION');
rtext2(p, W - 16, y + 4, '2', { size: 9.5, mono: true, color: C.muted, lh: 12 });
y += 26;
y += notifRow2(p, y, W, { tone: 'failed', icon: 'alert-triangle', title: 'Run run_9f3k2a failed after 3 attempts', body: 'Generate invoice PDF in billing. 2 attempts remain.', time: '2 min ago', unread: true, selected: true });
y += notifRow2(p, y, W, { tone: 'failed', icon: 'server', title: 'Worker worker-eu-03 stopped reporting', body: '2 runs are waiting in eu-west. Last heartbeat 14 minutes ago.', time: '14 min ago', unread: true });
sectionLabel2(p, 16, y + 4, 'APPROVALS');
rtext2(p, W - 16, y + 4, '1', { size: 9.5, mono: true, color: C.muted, lh: 12 });
y += 26;
y += notifRow2(p, y, W, { tone: 'retry', icon: 'shield-check', title: 'Refund $420.00 is waiting for approval', body: 'Requested by Dana Whitfield. Expires in 22 hours.', time: '31 min ago', action: 'Review approval →' });
sectionLabel2(p, 16, y + 4, 'USAGE');
rtext2(p, W - 16, y + 4, '1', { size: 9.5, mono: true, color: C.muted, lh: 12 });
y += 26;
y += notifRow2(p, y, W, { tone: 'running', icon: 'pulse', title: "You've used 68% of this month's runs", body: '34,120 of 50,000 runs. Resets on Jan 1.', time: '1 hr ago' });
sectionLabel2(p, 16, y + 4, 'TEAM');
rtext2(p, W - 16, y + 4, '2', { size: 9.5, mono: true, color: C.muted, lh: 12 });
y += 26;
y += notifRow2(p, y, W, { logo: 'claude', title: 'Claude finished a summary of 12 failed runs', body: 'Shared by Priya Raman in billing.', time: '2 hr ago' });
y += notifRow2(p, y, W, { logo: 'github', title: 'GitHub issue #482 was assigned to you', body: 'Worker reconnects in eu-west · infra.', time: 'Yesterday', last: true });

hline(p, 0, H - 48, W, '#1F1F1F');
svgIcon(p, 'sliders', 16, H - 31, 15, C.muted);
T(p, 39, H - 31, 'Notification settings', { size: 11.5, fw: 'm', color: C.ink2, lh: 15 });
rtext2(p, W - 16, H - 31, 'View all notifications →', { size: 11.5, fw: 'm', color: C.ink, lh: 15 });

/* Empty-state example */
sectionLabel2(root, 560, 292, 'EMPTY STATE');
var e = popover2(root, 560, 314, 320, 218);
T(e, 16, 14, 'Notifications', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
svgIcon(e, 'sliders', 320 - 16 - 15, 13.5, 15, C.muted);
hline(e, 0, 44, 320, '#1F1F1F');
var ec = card(e, (320 - 46) / 2, 64, 46, 46, { fill: '#111111', border: '#262626', r: 23 });
svgIcon(ec, 'bell', 14, 14, 18, C.ink2);
ctext2(e, 160, 124, "You're all caught up", { size: 13, fw: 'sb', color: C.ink, lh: 16 });
T(e, 30, 146, 'New approvals and failed runs will appear here.', { size: 11, color: C.muted, w: 260, align: 'CENTER', lh: 16 });
ctext2(e, 160, 184, 'Notification settings', { size: 11.5, fw: 'm', color: C.ink, lh: 15 });
