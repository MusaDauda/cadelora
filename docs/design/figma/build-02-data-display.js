/* 02 Components — Data display */
await loadFonts();
var page = figma.root.children.find(function(p){ return p.name === '02 - Components'; });
await figma.setCurrentPageAsync(page);
var NAME = 'Components / Data Display';
var old = page.children.find(function(c){ return c.name === NAME; }); if (old) old.remove();
var f = boardShell(page, NAME, 3, {
  title: 'Data display',
  subtitle: 'Tables, KPIs and meters share one 8px rhythm. Numbers are tabular; status is always icon + label.',
  meta: 'TABLE · KPI · METERS · STATES',
  pageLabel: '02 · Components',
  total: 6
});

/* KPI cards */
var kpis = [
  ['Running now', '18', 'of 20 concurrent slots', 'Live', 'running'],
  ['Succeeded · last 24h', '1,284', 'of 1,331 finished', '+8.2%', 'success'],
  ['Needs attention', '7', 'oldest waiting 2h 14m', '2 new', 'failed'],
  ['Success rate', '96.4%', 'Last 24 hours', 'Healthy', 'success']
];
for (var k = 0; k < kpis.length; k++) {
  var kx = 72 + k * 328;
  var c = card(f, kx, 168, 312, 96, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
  T(c, 16, 14, kpis[k][0], { size: 11, color: '#8A8A8A', lh: 16 });
  T(c, 16, 32, kpis[k][1], { size: 22, fw: 'sb', color: '#FAFAFA', lh: 28, ls: -0.2 });
  T(c, 16, 66, kpis[k][2], { size: 11, color: '#8A8A8A', lh: 16 });
  var ch = chip(c, 0, 12, kpis[k][3], { tone: kpis[k][4], h: 24, size: 11 });
  ch.x = 312 - 14 - ch.width;
}

/* table */
var tbl = card(f, 72, 288, 848, 340, { fill: '#0A0A0A', border: '#1F1F1F', r: 10, clip: true });
rect(tbl, 0, 0, 848, 36, '#050505');
hline(tbl, 0, 36, 848, '#1A1A1A');
checkbox(tbl, 16, 10, 'unchecked');
var heads = [['Run', 48], ['Task', 218], ['Status', 390], ['Duration', 512], ['Started', 600]];
for (var h = 0; h < heads.length; h++) {
  T(tbl, heads[h][1], 10, heads[h][0], { size: 12, fw: 'sb', color: '#A6A6A6', lh: 16 });
}
svgIcon(tbl, 'chevron-down', 650, 13, 12, '#8A8A8A');
var rows = [
  ['run_9f3k2a', 'Started 2m ago', 'Generate invoice PDF', 'v2.4.1', 'Running', 'running', '1.2s', '14:32:08', 'selected'],
  ['run_8c1d04', 'Failed 3m ago', 'Sync Stripe payouts', 'v1.9.0', 'Failed', 'failed', '4.8s', '14:30:41', 'hover'],
  ['run_7b22e1', 'Finished', 'Export usage report', 'v3.1.2', 'Succeeded', 'success', '12.4s', '14:28:19', 'default'],
  ['run_6a90cc', 'Finished', 'Send dunning email', 'v2.0.7', 'Retrying', 'retry', '0.9s', '14:26:02', 'default'],
  ['run_5f18b7', 'Finished', 'Reconcile ledger', 'v1.9.0', 'Succeeded', 'success', '8.1s', '14:24:55', 'default']
];
for (var r = 0; r < rows.length; r++) {
  var ry = 36 + r * 48, d = rows[r];
  if (d[8] === 'selected') { rect(tbl, 0, ry, 848, 48, '#141414'); rect(tbl, 0, ry + 8, 2, 32, '#FAFAFA'); }
  if (d[8] === 'hover') rect(tbl, 0, ry, 848, 48, '#0F0F0F');
  if (r > 0) hline(tbl, 0, ry, 848, '#141414');
  checkbox(tbl, 16, ry + 16, d[8] === 'selected' ? 'checked' : 'unchecked');
  T(tbl, 48, ry + 9, d[0], { size: 12, mono: true, fw: 'm', color: '#FAFAFA', lh: 16 });
  T(tbl, 48, ry + 27, d[1], { size: 11, color: '#8A8A8A', lh: 16 });
  T(tbl, 218, ry + 9, d[2], { size: 12.5, fw: 'm', color: '#FAFAFA', lh: 16 });
  T(tbl, 218, ry + 27, d[3], { size: 11, mono: true, color: '#8A8A8A', lh: 16 });
  chip(tbl, 390, ry + 12, d[4], { tone: d[5], h: 24, size: 11 });
  T(tbl, 512, ry + 16, d[6], { size: 11.5, mono: true, color: '#A6A6A6', lh: 16 });
  T(tbl, 600, ry + 16, d[7], { size: 11.5, mono: true, color: '#A6A6A6', lh: 16 });
  svgIcon(tbl, 'more', 812, ry + 16, 16, '#8A8A8A');
}
hline(tbl, 0, 276, 848, '#1F1F1F');
T(tbl, 16, 300, 'Showing 1–5 of 1,284 runs', { size: 11.5, color: '#8A8A8A', lh: 16 });
function pageBtn(parent, x, y, label, active, disabled, w) {
  var b = card(parent, x, y, w, 28, { fill: active ? '#1A1A1A' : null, border: active ? '#2C2C2C' : (disabled ? '#161616' : '#242424'), r: 6 });
  T(b, 0, 6, label, { size: 11.5, fw: active ? 'sb' : 'm', color: disabled ? '#5E5E5E' : (active ? '#FAFAFA' : '#A6A6A6'), lh: 16, w: w, align: 'CENTER' });
  return b;
}
var px = 848 - 16 - 220;
pageBtn(tbl, px, 294, 'Previous', false, true, 68); px += 72;
pageBtn(tbl, px, 294, '1', true, false, 28); px += 32;
pageBtn(tbl, px, 294, '2', false, false, 28); px += 32;
pageBtn(tbl, px, 294, '3', false, false, 28); px += 32;
pageBtn(tbl, px, 294, 'Next', false, false, 46);

/* meters */
var mCard = card(f, 944, 288, 424, 340, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
T(mCard, 18, 14, 'Meters & progress', { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
T(mCard, 18, 48, 'Worker-minutes', { size: 11.5, fw: 'm', color: '#A6A6A6', lh: 16 });
var usage = T(mCard, 0, 48, '1,250 of 5,000', { size: 11, mono: true, color: '#8A8A8A', lh: 16 });
usage.x = 406 - Math.round(usage.width);
rect(mCard, 18, 72, 388, 8, '#1F1F1F', { r: 4 });
rect(mCard, 18, 72, 97, 8, '#FAFAFA', { r: 4 });
rect(mCard, 18 + Math.round(388 * 0.70), 68, 2, 16, '#4CC38A');
rect(mCard, 18 + Math.round(388 * 0.85), 68, 2, 16, '#E8B84A');
rect(mCard, 18 + Math.round(388 * 0.95), 68, 2, 16, '#F87171');
T(mCard, 18, 90, '25% used · Resets Dec 1', { size: 11, color: '#8A8A8A', lh: 16 });
var alertNote = T(mCard, 0, 90, 'Alert 70 · 85 · 95%', { size: 11, color: '#8A8A8A', lh: 16 });
alertNote.x = 406 - Math.round(alertNote.width);
hline(mCard, 18, 118, 388, '#1F1F1F');
var bars = [['Succeeded', '100%', 1.0, '#4CC38A'], ['Running', '68%', 0.68, '#8FB4E8'], ['Waiting to retry', '42%', 0.42, '#E8B84A']];
for (var b = 0; b < bars.length; b++) {
  var by = 134 + b * 34;
  T(mCard, 18, by, bars[b][0], { size: 11.5, color: '#A6A6A6', lh: 16 });
  var bv = T(mCard, 0, by, bars[b][1], { size: 11, mono: true, color: '#8A8A8A', lh: 16 });
  bv.x = 406 - Math.round(bv.width);
  rect(mCard, 18, by + 20, 388, 6, '#1F1F1F', { r: 3 });
  rect(mCard, 18, by + 20, Math.max(6, Math.round(388 * bars[b][2])), 6, bars[b][3], { r: 3 });
}
T(mCard, 18, 246, 'Indeterminate', { size: 11.5, color: '#A6A6A6', lh: 16 });
rect(mCard, 18, 268, 388, 6, '#1F1F1F', { r: 3 });
rect(mCard, 98, 268, 116, 6, '#FAFAFA', { r: 3 });
T(mCard, 18, 288, 'For unknown-length operations; no fake progress.', { size: 11, color: '#8A8A8A', lh: 16 });
T(mCard, 18, 312, 'Meters settle with scaleX 280ms out-expo.', { size: 11, color: '#8A8A8A', lh: 16 });

/* empty / loading / error */
sectionTitle(f, 72, 650, 'Empty, loading & error states');
var empty = card(f, 72, 674, 421, 162, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
var eIcon = card(empty, 18, 18, 40, 40, { fill: '#111111', border: '#242424', r: 20 });
svgIcon(eIcon, 'inbox', 11, 11, 18, '#A6A6A6');
T(empty, 18, 72, 'No runs match these filters', { size: 13, fw: 'sb', color: '#FAFAFA', lh: 18 });
T(empty, 18, 94, 'Try a wider time range or clear a filter.', { size: 11, color: '#8A8A8A', lh: 16 });
btn(empty, 18, 118, 'Clear filters', { v: 'secondary', size: 32, icon: 'x' });

var load = card(f, 509, 674, 421, 162, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
T(load, 18, 14, 'Loading skeleton', { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
for (var sk = 0; sk < 3; sk++) {
  var sy = 46 + sk * 28;
  circle(load, 18, sy, 14, '#1A1A1A');
  rect(load, 42, sy + 1, 110 + sk * 18, 6, '#1F1F1F', { r: 3 });
  rect(load, 42, sy + 12, 70 + sk * 10, 4, '#171717', { r: 2 });
  rect(load, 240, sy + 3, 70, 8, '#1F1F1F', { r: 4 });
  rect(load, 336, sy + 3, 56, 8, '#1F1F1F', { r: 4 });
}
T(load, 18, 132, 'Layout-preserving; no spinner for tables or pages.', { size: 11, color: '#8A8A8A', lh: 16 });

var err = card(f, 946, 674, 422, 162, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
var erIcon = card(err, 18, 18, 40, 40, { fill: '#271616', border: '#512929', r: 20 });
svgIcon(erIcon, 'alert-triangle', 11, 11, 18, '#F87171');
T(err, 18, 72, "Couldn't load runs", { size: 13, fw: 'sb', color: '#FAFAFA', lh: 18 });
T(err, 18, 94, 'Check your connection and try again.', { size: 11, color: '#8A8A8A', lh: 16 });
btn(err, 18, 118, 'Try again', { v: 'secondary', size: 32, icon: 'refresh' });
