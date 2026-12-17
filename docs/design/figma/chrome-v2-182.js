/* CD-182 · Profile menu — open (v2 alignment) */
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
var root = newScreen(page, 'CD-182 · Profile menu — open', 6000);
sidebar20v2(root, 'Runs');
topbar20v2(root, {
  active: 'Runs',
  crumbs: [{ label: 'Runs', icon: 'play-circle' }, { label: 'run_9f3k2a', mono: true }],
  avatar: { active: true },
  bell: { count: 3 }
});
pageTitle20v2(root, 'Runs', 'Every run in Acme Production, newest first.', [
  { label: 'Export', w: 94, icon: 'download' },
  { label: 'Run task', w: 112, v: 'primary', icon: 'play' }
]);
var rows = [
  ['run_9f3k2a', 'Generate invoice PDF', 'billing', 'Running', 'running'],
  ['run_8c1d04', 'Sync Stripe payouts', 'payments', 'Failed', 'failed'],
  ['run_7b22e1', 'Export usage report', 'reports', 'Succeeded', 'success'],
  ['run_6a90cc', 'Send dunning email', 'billing', 'Retry in 2m', 'retry'],
  ['run_5f18b7', 'Reconcile ledger', 'payments', 'Succeeded', 'success']
];
var tc = card(root, 236, 150, 1176, 470, { fill: C.card, border: C.hair, r: 10, clip: true });
rect(tc, 0, 0, 1176, 36, C.sunken);
hline(tc, 0, 36, 1176, C.hair);
var heads = [['RUN', 20], ['TASK', 280], ['QUEUE', 520], ['STATUS', 650], ['DURATION', 820], ['STARTED', 950]];
for (var h = 0; h < heads.length; h++) sectionLabel2(tc, heads[h][1], 12, heads[h][0], { size: 9.5 });
for (var i = 0; i < rows.length; i++) {
  var d = rows[i], ry = 36 + i * 76;
  if (i > 0) hline(tc, 0, ry, 1176, '#141414');
  var iconName = d[4] === 'failed' ? 'alert-triangle' : d[4] === 'success' ? 'check' : d[4] === 'retry' ? 'refresh' : 'play';
  statusTile2(tc, 20, ry + 24, d[4], iconName, 28, 14);
  T(tc, 60, ry + 23, d[0], { size: 11.5, mono: true, fw: 'm', color: C.ink, lh: 15 });
  T(tc, 60, ry + 40, 'Started 2m ago', { size: 10, color: C.muted, lh: 12 });
  T(tc, 280, ry + 30.5, d[1], { size: 12, fw: 'm', color: C.ink, lh: 15 });
  T(tc, 520, ry + 30.5, d[2], { size: 11.5, color: C.ink2, lh: 15 });
  runStatusChip2(tc, 650, ry + 26, d[3], d[4], 24);
  T(tc, 820, ry + 30.5, '1.2s', { size: 11, mono: true, color: C.ink2, lh: 15 });
  T(tc, 950, ry + 30.5, '14:32:08', { size: 11, mono: true, color: C.ink2, lh: 15 });
  svgIcon(tc, 'more', 1136, ry + 30, 16, C.muted);
}
fadeBelowTopbar(root);
dimContent(root, 0.55);

var W = 304, H = 452;
var p = popover2(root, 1412 - W, 64, W, H);
avatar2(p, 16, 16, 44, 'MO', '#5B7CFA', '#A855F7', { presence: C.success, fs: 15 });
T(p, 72, 14, 'Musa Okafor', { size: 13.5, fw: 'sb', color: C.ink, lh: 17 });
T(p, 72, 33, 'musa@acme.io', { size: 11, color: C.muted, lh: 14 });
T(p, 72, 50.5, 'Owner · Acme Production', { size: 10.5, color: C.ink2, lh: 13 });
hline(p, 0, 80, W, '#1F1F1F');
sectionLabel2(p, 16, 94, 'ACCOUNT');
var links = [
  { label: 'Profile settings', icon: 'user', y: 114 },
  { label: 'Organization settings', icon: 'building', y: 152 },
  { label: 'Keyboard shortcuts', icon: 'command', y: 190, kbd: '⌘/' },
  { label: 'Help & docs', icon: 'book', y: 228, ext: true }
];
for (var l = 0; l < links.length; l++) {
  var it = links[l];
  var rf = card(p, 8, it.y, W - 16, 36, { fill: null, border: false, r: 8 });
  svgIcon(rf, it.icon, 10, 10, 16, C.ink2);
  T(rf, 38, 10.5, it.label, { size: 12, fw: 'm', color: C.ink, lh: 15 });
  if (it.kbd) kb2(rf, W - 16 - 10 - 28, 8, it.kbd, { w: 28 });
  if (it.ext) svgIcon(rf, 'external-link', W - 16 - 10 - 14, 11, 14, '#5E5E5E');
}
hline(p, 0, 276, W, '#1F1F1F');
sectionLabel2(p, 16, 290, 'APPEARANCE');
var seg = card(p, 16, 310, W - 32, 36, { fill: '#111111', border: '#242424', r: 9 });
var opts = [['System', 'monitor'], ['Dark', 'moon'], ['Light', 'sun']];
var sw = (W - 32 - 4) / 3;
for (var s = 0; s < opts.length; s++) {
  var on = s === 1;
  var sf = card(seg, 2 + s * sw, 2, sw, 32, { fill: on ? '#242424' : null, border: on ? '#3A3A3A' : false, r: 7 });
  var st = T(sf, 0, 0, opts[s][0], { size: 11, fw: on ? 'm' : 'r', color: on ? C.ink : C.muted, lh: 14 });
  var groupW = 14 + 5 + st.width;
  var sx = Math.round((sw - groupW) / 2);
  svgIcon(sf, opts[s][1], sx, 9, 14, on ? C.ink : C.muted);
  st.x = sx + 19;
  st.y = 9;
}
hline(p, 0, 362, W, '#1F1F1F');
var so = card(p, 8, 370, W - 16, 40, { fill: null, border: false, r: 8 });
svgIcon(so, 'log-out', 10, 12, 16, C.ink2);
T(so, 38, 12.5, 'Sign out', { size: 12, fw: 'm', color: C.ink, lh: 15 });
kb2(so, W - 16 - 10 - 44, 10, '⌘⇧Q', { w: 44 });
hline(p, 0, 414, W, '#1F1F1F');
circle(p, 16, 430, 6, C.success);
T(p, 28, 426.5, 'All systems normal', { size: 10.5, color: C.muted, lh: 13 });
rtext2(p, W - 16, 426.5, 'v2.14.0', { size: 10, mono: true, color: C.muted, lh: 13 });
