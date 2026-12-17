/* 02 Components — Chips, tabs & badges */
await loadFonts();
var page = figma.root.children.find(function(p){ return p.name === '02 - Components'; });
await figma.setCurrentPageAsync(page);
var NAME = 'Components / Chips, Tabs & Badges';
var old = page.children.find(function(c){ return c.name === NAME; }); if (old) old.remove();
var f = boardShell(page, NAME, 1, {
  title: 'Chips, tabs & badges',
  subtitle: 'Status is always icon + label. Chips auto-size to their content and center both axes.',
  meta: '7 STATES · LIGHT + DARK',
  pageLabel: '02 · Components',
  total: 6
});

/* Obsidian chips */
sectionTitle(f, 72, 168, 'Status chips — Obsidian');
var row1 = [
  ['Succeeded', 'success'], ['Failed', 'failed'], ['Retrying', 'retry'], ['Running', 'running'], ['Unknown', 'unknown'], ['Queued', 'cancelled'], ['Cancelled', 'cancelled']
];
var cx = 72;
for (var i = 0; i < row1.length; i++) {
  var c = chip(f, cx, 192, row1[i][0], { tone: row1[i][1] });
  cx += c.width + 10;
}
var row2 = [['Info', 'info'], ['Maintenance', 'maintenance'], ['Degraded', 'degraded']];
var cx2 = 72;
for (var j = 0; j < row2.length; j++) {
  var c2 = chip(f, cx2, 228, row2[j][0], { tone: row2[j][1] });
  cx2 += c2.width + 10;
}
T(f, 380, 232, 'All chips: h24 · radius 999 · icon 14 · label 11/16/600 · content-driven width', { size: 11, color: '#8A8A8A', lh: 16 });

/* Paper chips */
var paper = card(f, 72, 282, 1296, 148, { fill: '#F7F7F5', border: '#D8D8D2', r: 14 });
T(paper, 20, 16, 'Status chips — Paper', { size: 12, fw: 'sb', color: '#0A0A0A', lh: 16 });
var pnote = T(paper, 0, 16, 'Same recipe, light tokens · 12% tint · 30% border', { size: 11, color: '#686868', lh: 16 });
pnote.x = 1276 - Math.round(pnote.width);
var pcx = 20;
for (var p = 0; p < row1.length; p++) {
  var pc = chip(paper, pcx, 50, row1[p][0], { tone: row1[p][1], theme: 'light' });
  pcx += pc.width + 10;
}
var pcx2 = 20;
for (var q = 0; q < row2.length; q++) {
  var pc2 = chip(paper, pcx2, 90, row2[q][0], { tone: row2[q][1], theme: 'light' });
  pcx2 += pc2.width + 10;
}
T(paper, 380, 94, 'Paper chips pass 4.66–6.16:1 on their 12% surface', { size: 11, color: '#686868', lh: 16 });

/* Tabs card */
sectionTitle(f, 72, 452, 'Tabs & segmented controls');
var tabsCard = card(f, 72, 476, 636, 156, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
T(tabsCard, 18, 14, 'Tabs', { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
var tabDefs = [['All', '1,284', true], ['Running', '18', false], ['Needs attention', '7', false], ['Succeeded', '1,246', false]];
var tx = 20;
for (var t = 0; t < tabDefs.length; t++) {
  var on = tabDefs[t][2];
  var lab = T(tabsCard, tx, 46, tabDefs[t][0], { size: 12, fw: on ? 'sb' : 'm', color: on ? '#FAFAFA' : '#8A8A8A', lh: 18 });
  var cw = 0;
  if (tabDefs[t][1]) {
    var cnt = T(tabsCard, tx + Math.round(lab.width) + 6, 47, tabDefs[t][1], { size: 11, color: on ? '#A6A6A6' : '#8A8A8A', lh: 16 });
    cw = 6 + Math.round(cnt.width);
  }
  if (on) rect(tabsCard, tx, 70, Math.round(lab.width) + cw, 2, '#FAFAFA');
  tx += Math.round(lab.width) + cw + 24;
}
hline(tabsCard, 20, 72, 596, '#1F1F1F');
var pillTabs = [['Overview', true], ['Events', false], ['Logs', false], ['Payload', false]];
var ptx = 20;
for (var pt = 0; pt < pillTabs.length; pt++) {
  var p = pill(tabsCard, ptx, 94, pillTabs[pt][0], { h: 28, size: 12, fw: pillTabs[pt][1] ? 'sb' : 'm', color: pillTabs[pt][1] ? '#FAFAFA' : '#8A8A8A', fill: pillTabs[pt][1] ? '#1A1A1A' : null, border: pillTabs[pt][1] ? '#2C2C2C' : '#1F1F1F' });
  ptx += p.width + 8;
}

/* segmented + filter pills */
var segCard = card(f, 732, 476, 636, 156, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
T(segCard, 18, 14, 'Segmented control & filter pills', { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
var seg = card(segCard, 18, 44, 300, 36, { fill: '#0F0F0F', border: '#1F1F1F', r: 10 });
card(seg, 4, 4, 96, 28, { fill: '#1A1A1A', border: '#2C2C2C', r: 8 });
var segLabels = ['24 hours', '7 days', '30 days'];
for (var sg = 0; sg < 3; sg++) {
  T(seg, 4 + sg * 98, 10, segLabels[sg], { size: 12, fw: sg === 0 ? 'sb' : 'm', color: sg === 0 ? '#FAFAFA' : '#8A8A8A', lh: 16, w: 96, align: 'CENTER' });
}
T(segCard, 336, 54, 'h36 · r10 · thumb translates 200ms', { size: 11, color: '#8A8A8A', lh: 16 });
var filters = ['Status: Failed', 'Queue: invoices', 'Last 24h'];
var fx = 18;
for (var fp = 0; fp < filters.length; fp++) {
  var pillF = pill(segCard, fx, 94, filters[fp], { h: 28, size: 11.5, color: '#FAFAFA', close: true, fill: '#141414', border: '#2C2C2C' });
  fx += pillF.width + 8;
}

/* bottom: avatars, badges, tooltip */
sectionTitle(f, 72, 650, 'Avatars, badges & tooltips');

var avCard = card(f, 72, 674, 424, 162, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
T(avCard, 18, 14, 'Avatars', { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
var avs = [[20, 'MO', '#5B7CFA', '#A855F7'], [24, 'AP', '#0EA5A4', '#22C55E'], [28, 'PR', '#F97316', '#EC4899'], [32, 'MO', '#5B7CFA', '#A855F7'], [40, 'AP', '#0EA5E9', '#22C55E']];
var avx = 18;
for (var a = 0; a < avs.length; a++) {
  var sz = avs[a][0];
  var ay = 72 - sz / 2;
  avatar(avCard, avx, ay, sz, avs[a][1], { c1: avs[a][2], c2: avs[a][3], presence: sz >= 32 ? '#4CC38A' : null, fs: Math.max(9, Math.round(sz * 0.36)) });
  T(avCard, avx, 92, String(sz), { size: 11, mono: true, color: '#8A8A8A', lh: 16 });
  avx += sz + 14;
}
avatar(avCard, 18, 120, 24, 'MO', { c1: '#5B7CFA', c2: '#A855F7', fs: 9 });
avatar(avCard, 34, 120, 24, 'AP', { c1: '#0EA5E9', c2: '#22C55E', fs: 9 });
avatar(avCard, 50, 120, 24, 'PR', { c1: '#F97316', c2: '#EC4899', fs: 9 });
pill(avCard, 78, 120, '+4', { h: 24, size: 11, color: '#FAFAFA', fill: '#141414', border: '#2C2C2C' });
T(avCard, 150, 124, 'Stack · presence ring', { size: 11, color: '#8A8A8A', lh: 16 });

var bCard = card(f, 512, 674, 424, 162, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
T(bCard, 18, 14, 'Badges & scope tags', { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
function countBadge(parent, x, y, label, color) {
  var tmp = T(parent, 0, 0, label, { size: 11, fw: 'sb', color: color, lh: 16 });
  var tw = Math.ceil(tmp.width); tmp.remove();
  var w = tw + 16;
  var b = card(parent, x, y, w, 22, { fill: color === '#A6A6A6' ? '#1A1A1A' : (color === '#7CB7F5' ? '#181F26' : color === '#F87171' ? '#271616' : '#251F12'), border: color === '#A6A6A6' ? '#333333' : (color === '#7CB7F5' ? '#2C3E51' : color === '#F87171' ? '#512929' : '#4D3E1D'), r: 11 });
  T(b, 8, 3, label, { size: 11, fw: 'sb', color: color, lh: 16 });
  return b;
}
var bx = 18;
var badges = [['3', '#A6A6A6'], ['18', '#7CB7F5'], ['99+', '#F87171'], ['2 new', '#E8B84A']];
for (var b = 0; b < badges.length; b++) {
  var bd = countBadge(bCard, bx, 48, badges[b][0], badges[b][1]);
  bx += bd.width + 8;
}
function tag(parent, x, y, label, o) {
  o = o || {};
  var tmp = T(parent, 0, 0, label, { size: 11, fw: 'm', color: '#A6A6A6', lh: 16, mono: o.mono });
  var tw = Math.ceil(tmp.width); tmp.remove();
  var w = tw + 16 + (o.icon ? 18 : 0);
  var t = card(parent, x, y, w, 24, { fill: '#0F0F0F', border: '#242424', r: 6 });
  var cx0 = 8;
  if (o.icon) { svgIcon(t, o.icon, 8, 5, 14, '#8A8A8A'); cx0 = 26; }
  T(t, cx0, 4, label, { size: 11, fw: 'm', color: o.color || '#A6A6A6', lh: 16, mono: o.mono });
  return t;
}
var t1 = tag(bCard, 18, 90, 'run_9f3k2a', { mono: true, icon: 'copy' });
var t2 = tag(bCard, 18 + t1.width + 8, 90, 'v2.4.1', { mono: true });
var t3 = pill(bCard, 18 + t1.width + t2.width + 20, 90, 'Beta', { h: 24, size: 11, color: '#7CB7F5', icon: 'zap', iconColor: '#7CB7F5', fill: '#181F26', border: '#2C3E51' });
T(bCard, 18, 128, 'Tags h24 r6 · badges h22 r11 · count + label', { size: 11, color: '#8A8A8A', lh: 16 });

var tCard = card(f, 952, 674, 416, 162, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
T(tCard, 18, 14, 'Tooltip', { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
var bubble = card(tCard, 18, 48, 320, 46, { fill: '#1A1A1A', border: '#3A3A3A', r: 10 });
T(bubble, 14, 14, '95% of runs start faster than this.', { size: 12, color: '#FAFAFA', lh: 18 });
var arrowSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="7" viewBox="0 0 12 7"><path d="M0 0h12L6 7Z" fill="#1A1A1A" stroke="#3A3A3A" stroke-width="1"/></svg>';
var arrow = figma.createNodeFromSvg(arrowSvg); tCard.appendChild(arrow); arrow.x = 172; arrow.y = 92; arrow.fills = []; arrow.clipsContent = false;
T(tCard, 18, 116, 'Tooltip · 125ms enter · 400ms initial delay', { size: 11, color: '#8A8A8A', lh: 16 });
T(tCard, 18, 134, 'Subsequent tooltips appear instantly.', { size: 11, color: '#8A8A8A', lh: 16 });
