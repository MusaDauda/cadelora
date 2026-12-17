/* 02 Components — Navigation & chrome */
await loadFonts();
var page = figma.root.children.find(function(p){ return p.name === '02 - Components'; });
await figma.setCurrentPageAsync(page);
var NAME = 'Components / Navigation & Chrome';
var old = page.children.find(function(c){ return c.name === NAME; }); if (old) old.remove();
var f = boardShell(page, NAME, 2, {
  title: 'Navigation & chrome',
  subtitle: 'A quiet 212px rail, a 56px topbar, and a workspace switcher that carries plan, region and usage.',
  meta: 'RAIL 212 · TOPBAR 56',
  pageLabel: '02 · Components',
  total: 6
});

function wsTile(parent, x, y, size, initials, c1, c2, fs) {
  if (fs < 11) fs = 11;
  var t = card(parent, x, y, size, size, { fill: c1, r: Math.round(size * 0.26) });
  gradFill(t, c1, c2);
  t.strokes = [solid('#FFFFFF', 0.16)]; t.strokeWeight = 1; t.strokeAlign = 'INSIDE';
  T(t, 0, Math.round((size - fs * 1.2) / 2) - 1, initials, { size: fs, fw: 'sb', color: '#FFFFFF', lh: Math.round(fs * 1.2), w: size, align: 'CENTER' });
  return t;
}
function navRow(parent, label, iconName, count, y, state) {
  var active = state === 'active';
  var row = card(parent, 8, y, 196, 30, { fill: state === 'hover' ? '#141414' : (active ? '#121212' : null), border: active ? '#242424' : null, r: 7 });
  if (active) rect(row, 0, 8, 2, 14, '#FAFAFA');
  svgIcon(row, iconName, 11, 8, 15, active ? '#FAFAFA' : (state === 'locked' ? '#5E5E5E' : '#8A8A8A'));
  T(row, 36, 6, label, { size: 12, fw: active ? 'm' : 'r', color: active ? '#FAFAFA' : (state === 'locked' ? '#5E5E5E' : '#A6A6A6') });
  if (count) T(row, 0, 8, count, { size: 11, color: active ? '#A6A6A6' : '#8A8A8A', w: 178, align: 'RIGHT', lh: 16 });
  return row;
}

/* mini console shell */
var shell = card(f, 72, 168, 760, 668, { fill: '#000000', border: '#1F1F1F', r: 14, clip: true });
var rail = card(shell, 0, 0, 212, 668, { fill: '#050505', border: null, r: 0 });
vline(rail, 211, 0, 668, '#1A1A1A');
brandMark(rail, 16, 16, 22, '#FAFAFA');
T(rail, 44, 16, 'cadelora', { size: 15.5, fw: 'b', color: '#FAFAFA', lh: 22, ls: -0.35 });
svgIcon(rail, 'chevrons-up-down', 180, 22, 13, '#5A5A5A');
hline(rail, 0, 55, 212, '#1A1A1A');
T(rail, 20, 72, 'Workspace', { size: 11, fw: 'sb', color: '#8A8A8A', lh: 16, ls: 0.8 });
var nav1 = [['Runs', 'play-circle', '1,284', 'active'], ['Actions', 'alert-circle', '7', 'default'], ['Schedules', 'calendar', '9', 'default'], ['Batches', 'layers', '2', 'default'], ['Queues', 'list', '6', 'default'], ['Workers', 'server', '14', 'default'], ['Sandboxes', 'box', '3', 'default']];
for (var n = 0; n < nav1.length; n++) navRow(rail, nav1[n][0], nav1[n][1], nav1[n][2], 92 + n * 34, nav1[n][3]);
T(rail, 20, 350, 'Manage', { size: 11, fw: 'sb', color: '#8A8A8A', lh: 16, ls: 0.8 });
var nav2 = [['Notifications', 'bell', '3'], ['Usage & billing', 'credit-card', ''], ['Settings', 'sliders', '']];
for (var n2 = 0; n2 < nav2.length; n2++) navRow(rail, nav2[n2][0], nav2[n2][1], nav2[n2][2], 368 + n2 * 34, 'default');
hline(rail, 0, 572, 212, '#1A1A1A');
var foot = [['Status', 'pulse', 586], ['Docs', 'book', 614], ['Dark', 'moon', 642]];
for (var ft = 0; ft < foot.length; ft++) {
  svgIcon(rail, foot[ft][1], 18, foot[ft][2] + 1, 16, '#A6A6A6');
  T(rail, 44, foot[ft][2] - 1, foot[ft][0], { size: 12, color: '#A6A6A6', lh: 16 });
}

var top = card(shell, 212, 0, 548, 56, { fill: '#000000', border: null, r: 0 });
hline(top, 0, 55, 548, '#1A1A1A');
var wsTrigger = card(top, 24, 10, 174, 36, { fill: '#161616', border: '#2C2C2C', r: 8 });
wsTile(wsTrigger, 5, 5, 26, 'AP', '#4F6BED', '#8B5CF6', 9.5);
T(wsTrigger, 39, 10, 'Acme Production', { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
svgIcon(wsTrigger, 'chevron-up', 154, 12, 14, '#FAFAFA');
svgIcon(top, 'play-circle', 214, 20, 15, '#8A8A8A');
T(top, 235, 19, 'Runs', { size: 12, color: '#A6A6A6', lh: 18 });
svgIcon(top, 'chevron-right', 270, 22, 12, '#4A4A4A');
T(top, 290, 20, 'run_9f3k2a', { size: 11.5, mono: true, fw: 'm', color: '#FAFAFA', lh: 16 });
svgIcon(top, 'bell', 462, 20, 18, '#A6A6A6');
circle(top, 475, 18, 5, '#E8B84A', '#000000', 1.5);
avatar(top, 504, 14, 28, 'MO', { c1: '#5B7CFA', c2: '#A855F7', presence: '#4CC38A', fs: 10 });

/* content behind the switcher */
T(shell, 236, 76, 'Runs', { size: 24, fw: 'sb', color: '#FAFAFA', lh: 32, ls: -0.4 });
T(shell, 236, 108, 'Every run in Acme Production, newest first.', { size: 12, color: '#8A8A8A', lh: 16 });
btn(shell, 636, 76, 'Run task', { v: 'primary', size: 32, icon: 'play' });
var k1 = card(shell, 236, 140, 242, 64, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
T(k1, 14, 10, 'Running now', { size: 11, color: '#8A8A8A', lh: 16 });
T(k1, 14, 28, '18', { size: 22, fw: 'sb', color: '#FAFAFA', lh: 28 });
chip(k1, 0, 20, 'Live', { tone: 'running', h: 22, size: 11 }).x = 228 - 66;
var k2 = card(shell, 494, 140, 242, 64, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
T(k2, 14, 10, 'Succeeded · last 24h', { size: 11, color: '#8A8A8A', lh: 16 });
T(k2, 14, 28, '1,284', { size: 22, fw: 'sb', color: '#FAFAFA', lh: 28 });
var tbl = card(shell, 236, 220, 500, 260, { fill: '#0A0A0A', border: '#1F1F1F', r: 10, clip: true });
rect(tbl, 0, 0, 500, 36, '#050505');
hline(tbl, 0, 36, 500, '#1A1A1A');
for (var tr = 0; tr < 4; tr++) {
  var ty = 36 + tr * 52;
  if (tr > 0) hline(tbl, 0, ty, 500, '#141414');
  rect(tbl, 16, ty + 16, 90, 6, '#FAFAFA', { r: 3, opacity: 0.5 });
  rect(tbl, 16, ty + 30, 60, 4, '#FFFFFF', { r: 2, opacity: 0.15 });
  rect(tbl, 150, ty + 22, 110, 5, '#FFFFFF', { r: 2, opacity: 0.25 });
  rect(tbl, 300, ty + 18, 70, 14, '#FFFFFF', { r: 7, opacity: 0.12 });
  rect(tbl, 420, ty + 22, 50, 5, '#FFFFFF', { r: 2, opacity: 0.2 });
}
var dim = rect(shell, 212, 56, 548, 612, '#000000'); dim.opacity = 0.64;

/* workspace switcher popover */
var pop = card(shell, 224, 64, 360, 444, { fill: '#0B0B0B', border: '#2C2C2C', r: 14, shadow: 0.65 });
rect(pop, 1, 0, 358, 1, '#FFFFFF', { opacity: 0.06 });
wsTile(pop, 16, 16, 44, 'AP', '#4F6BED', '#8B5CF6', 15);
T(pop, 72, 16, 'Acme Production', { size: 15, fw: 'sb', color: '#FAFAFA', lh: 20, ls: -0.2 });
var planPill = pill(pop, 72, 40, 'Pro plan', { h: 20, size: 11, color: '#FAFAFA', fill: '#141414', border: '#2C2C2C' });
T(pop, 72 + planPill.width + 8, 42, 'US East (us-east-1)', { size: 11, color: '#8A8A8A', lh: 16 });
svgIcon(pop, 'edit', 326, 20, 16, '#8A8A8A');
T(pop, 16, 86, 'Runs this month', { size: 11, color: '#8A8A8A', lh: 16 });
var usage = T(pop, 0, 86, '34,120 of 50,000', { size: 11, mono: true, color: '#A6A6A6', lh: 16 });
usage.x = 344 - Math.round(usage.width);
rect(pop, 16, 110, 328, 4, '#1F1F1F', { r: 2 });
rect(pop, 16, 110, Math.round(328 * 0.68), 4, '#FAFAFA', { r: 2 });
T(pop, 16, 122, '68% used · Resets Jan 1, 2027', { size: 11, color: '#8A8A8A', lh: 16 });
hline(pop, 0, 148, 360, '#1F1F1F');

var search = card(pop, 16, 162, 328, 34, { fill: '#0F0F0F', border: '#242424', r: 8 });
svgIcon(search, 'search', 10, 9, 15, '#8A8A8A');
T(search, 32, 8, 'Find a workspace…', { size: 11.5, color: '#8A8A8A', lh: 16 });
kbd(search, 296, 7, '/', { w: 22, h: 20 });

T(pop, 16, 212, 'YOUR WORKSPACES', { size: 11, fw: 'sb', color: '#8A8A8A', lh: 16, ls: 0.8 });
var wsRows = [
  ['Acme Production', 'Pro plan · 12 members', 'AP', '#4F6BED', '#8B5CF6', true, ''],
  ['Acme Staging', 'Team plan · 4 members', 'AS', '#F97316', '#EC4899', false, '⌘2'],
  ['Northwind Labs', 'Free plan · 3 members', 'NL', '#0EA5A4', '#22C55E', false, '⌘3']
];
for (var w = 0; w < wsRows.length; w++) {
  var wy = 228 + w * 44;
  if (wsRows[w][5]) card(pop, 8, wy, 344, 40, { fill: '#141414', border: '#242424', r: 8 });
  wsTile(pop, 16, wy + 6, 28, wsRows[w][2], wsRows[w][3], wsRows[w][4], 10);
  T(pop, 52, wy + 5, wsRows[w][0], { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
  T(pop, 52, wy + 22, wsRows[w][1], { size: 11, color: '#8A8A8A', lh: 16 });
  if (wsRows[w][5]) svgIcon(pop, 'check', 318, wy + 12, 16, '#FAFAFA');
  else kbd(pop, 304, wy + 10, wsRows[w][6], { w: 28, h: 20 });
}
hline(pop, 0, 376, 360, '#1F1F1F');
svgIcon(pop, 'plus', 16, 392, 16, '#A6A6A6');
T(pop, 42, 392, 'Create workspace', { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
svgIcon(pop, 'chevron-right', 328, 394, 14, '#8A8A8A');
svgIcon(pop, 'sliders', 16, 420, 16, '#A6A6A6');
T(pop, 42, 420, 'Workspace settings', { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
svgIcon(pop, 'chevron-right', 328, 422, 14, '#8A8A8A');

/* command palette */
var pal = card(f, 856, 168, 512, 412, { fill: '#0B0B0B', border: '#2C2C2C', r: 14, shadow: 0.65 });
rect(pal, 1, 0, 510, 1, '#FFFFFF', { opacity: 0.06 });
svgIcon(pal, 'search', 16, 18, 16, '#8A8A8A');
T(pal, 42, 17, 'Search pages, runs, queues…', { size: 13, color: '#8A8A8A', lh: 18 });
kbd(pal, 462, 16, 'esc', { w: 34 });
hline(pal, 0, 52, 512, '#1F1F1F');
function palLabel(label, y) { T(pal, 16, y, label, { size: 11, fw: 'sb', color: '#8A8A8A', lh: 16, ls: 0.8 }); }
function palRow(y, iconName, label, meta, selected, mono) {
  if (selected) card(pal, 8, y, 496, 32, { fill: '#141414', border: '#242424', r: 8 });
  svgIcon(pal, iconName, 18, y + 8, 16, selected ? '#FAFAFA' : '#A6A6A6');
  T(pal, 44, y + 7, label, { size: 12, fw: selected ? 'sb' : 'r', color: selected ? '#FAFAFA' : '#A6A6A6', lh: 16, mono: mono });
  if (meta) { var m = T(pal, 0, y + 8, meta, { size: 11, color: '#8A8A8A', lh: 16 }); m.x = 492 - Math.round(m.width); }
}
palLabel('PAGES', 64);
palRow(84, 'play-circle', 'Runs', 'Every run in this workspace', true);
palRow(118, 'list', 'Queues', 'Waiting, running and failed work', false);
palRow(152, 'server', 'Workers', 'Fleet health and leases', false);
palLabel('RUNS', 198);
palRow(216, 'dot', 'run_9f3k2a', 'Running · billing', false, true);
palRow(248, 'dot', 'run_8c1d04', 'Failed · payments', false, true);
palLabel('QUEUES', 292);
palRow(310, 'list', 'invoices', '42 waiting · 12 running', false);
palRow(342, 'list', 'payments', '8 waiting · 4 running', false);
hline(pal, 0, 380, 512, '#1F1F1F');
kbd(pal, 16, 388, '↑↓', { w: 26 });
T(pal, 48, 390, 'Navigate', { size: 11, color: '#8A8A8A', lh: 16 });
kbd(pal, 118, 388, '↵', { w: 24 });
T(pal, 148, 390, 'Open', { size: 11, color: '#8A8A8A', lh: 16 });
kbd(pal, 200, 388, 'esc', { w: 30 });
T(pal, 236, 390, 'Close', { size: 11, color: '#8A8A8A', lh: 16 });
T(f, 856, 590, 'Command palette · ⌘K · opens in one frame · 0ms transform', { size: 11, color: '#8A8A8A', lh: 16 });

/* sidebar item states */
var stCard = card(f, 856, 616, 512, 220, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
T(stCard, 16, 14, 'Sidebar item states', { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
var stDefs = [
  ['Default', 'default', 'play-circle', 'Runs', '1,284'],
  ['Hover', 'hover', 'list', 'Queues', '6'],
  ['Active', 'active', 'play-circle', 'Runs', '1,284'],
  ['Locked', 'locked', 'lock', 'Audit log', '']
];
for (var s = 0; s < stDefs.length; s++) {
  var sy = 44 + s * 36;
  var row = navRow(stCard, stDefs[s][3], stDefs[s][2], stDefs[s][4], sy, stDefs[s][1]);
  var desc = ['Default', 'Hover · 120ms color only', 'Active · fill + 2px indicator', 'Locked · disabled label'][s];
  T(stCard, 236, sy + 7, desc, { size: 11, color: '#8A8A8A', lh: 16 });
}
