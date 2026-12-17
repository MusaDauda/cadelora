/* 00 - Cover — Cadelora Design System v3.1 */
await loadFonts();
var page = figma.root.children.find(function(p){ return p.name === '00 - Cover'; });
if (!page) { page = figma.createPage(); page.name = '00 - Cover'; }
await figma.setCurrentPageAsync(page);
for (var i = page.children.length - 1; i >= 0; i--) page.children[i].remove();

var root = figma.createFrame();
page.appendChild(root);
root.name = 'Cover · Cadelora Design System v3.1';
root.x = 0; root.y = 0; root.resize(1440, 900);
root.fills = [solid('#000000')];
root.clipsContent = true;

/* subtle grid */
for (var gx = 72; gx <= 1368; gx += 108) rect(root, gx, 0, 1, 900, '#FFFFFF', { opacity: 0.022 });
for (var gy = 0; gy <= 900; gy += 108) rect(root, 0, gy, 1440, 1, '#FFFFFF', { opacity: 0.022 });
var wash = rect(root, 0, 0, 1440, 320, '#FFFFFF', { opacity: 0.018 });

/* top bar */
brandMark(root, 72, 40, 24, '#FAFAFA');
T(root, 104, 40, 'cadelora', { size: 18, fw: 'b', color: '#FAFAFA', lh: 24, ls: -0.4 });
pill(root, 0, 38, 'Design System v3.1', { icon: 'layers', h: 28, size: 11.5, color: '#FAFAFA', iconColor: '#A6A6A6', border: '#2C2C2C' }).x = 1368 - 184;
var dt = T(root, 0, 44, 'December 2026', { size: 11, color: '#8A8A8A', lh: 16 });
dt.x = 1368 - 184 - 16 - Math.round(dt.width);

/* hero */
T(root, 72, 124, 'CADELORA DESIGN SYSTEM', { size: 11, fw: 'sb', color: '#8A8A8A', lh: 16, ls: 0.8 });
T(root, 72, 148, 'Obsidian & Paper', { size: 64, fw: 'sb', color: '#FAFAFA', lh: 68, ls: -1.8 });
T(root, 72, 236, "The interface system behind Cadelora's durable execution console. Two themes, one monochrome language, and a single accent reserved for focus.", { size: 16, color: '#A6A6A6', lh: 24, w: 620 });
pill(root, 72, 336, 'v3.1 · 2026-12-16', { icon: 'check-circle', iconColor: '#4CC38A', h: 28, size: 11.5, color: '#FAFAFA' });
pill(root, 262, 336, 'Obsidian + Paper', { icon: 'moon', h: 28, size: 11.5, color: '#FAFAFA' });
pill(root, 446, 336, 'WCAG 2.2 AA', { icon: 'shield-check', h: 28, size: 11.5, color: '#FAFAFA' });

/* at a glance panel */
var panel = card(root, 872, 128, 496, 304, { fill: '#0A0A0A', border: '#222222', r: 14 });
rect(panel, 1, 0, 494, 1, '#FFFFFF', { opacity: 0.07 });
T(panel, 24, 20, 'AT A GLANCE', { size: 11, fw: 'sb', color: '#8A8A8A', lh: 16, ls: 0.8 });
pill(panel, 0, 16, 'v3.1', { h: 24, size: 11, color: '#FAFAFA', border: '#2C2C2C' }).x = 472 - 48;
var stats = [
  ['02', 'Themes', 'Obsidian default, Paper derived'],
  ['16', 'Type styles', '11px hard floor, explicit leading'],
  ['09', 'Status tokens', '12% tint, 30% border, icon + label'],
  ['84', 'Line icons', '24px grid, 2px stroke, round caps']
];
for (var s = 0; s < stats.length; s++) {
  var sx = 24 + (s % 2) * 232, sy = 52 + Math.floor(s / 2) * 90;
  var cell = card(panel, sx, sy, 216, 82, { fill: '#0F0F0F', border: '#1F1F1F', r: 10 });
  T(cell, 14, 10, stats[s][0], { size: 26, fw: 'sb', color: '#FAFAFA', lh: 30, ls: -0.5 });
  T(cell, 66, 12, stats[s][1], { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
  T(cell, 14, 48, stats[s][2], { size: 11, color: '#8A8A8A', lh: 16, w: 190 });
}
hline(panel, 24, 240, 448, '#1F1F1F');
chip(panel, 24, 256, 'Running', { tone: 'running' });
chip(panel, 104, 256, 'Succeeded', { tone: 'success' });
chip(panel, 194, 256, 'Failed', { tone: 'failed' });
btn(panel, 0, 252, 'Run task', { v: 'primary', size: 32, icon: 'play' }).x = 472 - 112;

/* contents */
hline(root, 72, 464, 1296, '#1F1F1F');
T(root, 72, 482, 'CONTENTS', { size: 11, fw: 'sb', color: '#8A8A8A', lh: 16, ls: 0.8 });
var cols = [
  { x: 72, title: 'System', items: [
    ['00', 'Cover', true], ['01', 'Foundations'], ['02', 'Components'], ['03', 'Flow 01: Auth, SSO, MFA & Onboarding'],
    ['04', 'Flow 02: Runs & Run detail'], ['05', 'Flow 03: Schedules'], ['06', 'Flow 04: Batches'], ['07', 'Flow 05: Queues']
  ]},
  { x: 512, title: 'Flows', items: [
    ['08', 'Flow 06: Workers'], ['09', 'Flow 07: Usage & Billing'], ['10', 'Flow 08: Settings'], ['11', 'Flow 09: Status'],
    ['12', 'Global'], ['13', 'Differentiators A'], ['14', 'Differentiators B'], ['15', 'AI & Infrastructure']
  ]},
  { x: 952, title: 'Chrome & systems', items: [
    ['16', 'Integrated App A'], ['17', 'Integrated App B'], ['18', 'Sandboxes & AI compute'], ['19', 'Storage & compute providers'],
    ['20', 'App Chrome'], ['21', 'Motion System']
  ]}
];
for (var c = 0; c < cols.length; c++) {
  var col = cols[c];
  T(root, col.x, 510, col.title, { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
  hline(root, col.x, 534, 392, '#1F1F1F');
  for (var r = 0; r < col.items.length; r++) {
    var it = col.items[r];
    var ry = 548 + r * 23;
    if (it[2]) { circle(root, col.x, ry + 7, 5, '#FAFAFA'); }
    T(root, col.x + (it[2] ? 14 : 0), ry, it[0], { size: 11, mono: true, color: it[2] ? '#FAFAFA' : '#8A8A8A', lh: 16 });
    T(root, col.x + (it[2] ? 44 : 32), ry, it[1], { size: 12.5, fw: it[2] ? 'sb' : 'r', color: it[2] ? '#FAFAFA' : '#A6A6A6', lh: 16 });
  }
}
T(root, 952, 716, '22 pages · 4 system boards · 177 product screens', { size: 11, color: '#8A8A8A', lh: 16 });

/* principles */
hline(root, 72, 748, 1296, '#1F1F1F');
var principles = [
  ['01', 'One accent, reserved for focus', 'Blue marks focus and selection only. Status hues appear inside chips and never as decoration.'],
  ['02', 'Type with a floor, not drift', 'Sixteen styles, explicit leading, nothing below 11px. Density comes from spacing, not shrinking type.'],
  ['03', 'Motion explains change', 'Hover is color-only. Controls settle in 150–200ms. Overlays enter from their edge and leave faster.'],
  ['04', 'Legible without color', 'Every state carries an icon and a label. Running is always blue; disabled text is never readable copy.']
];
for (var p = 0; p < principles.length; p++) {
  var px = 72 + p * 330;
  if (p > 0) vline(root, px - 16, 768, 60, '#1F1F1F');
  T(root, px, 766, principles[p][0], { size: 11, mono: true, color: '#8A8A8A', lh: 16 });
  T(root, px + 26, 764, principles[p][1], { size: 12.5, fw: 'sb', color: '#FAFAFA', lh: 18 });
  T(root, px, 788, principles[p][2], { size: 11, color: '#8A8A8A', lh: 16, w: 292 });
}

/* footer */
hline(root, 72, 852, 1296, '#1F1F1F');
T(root, 72, 864, 'Cadelora — durable execution console', { size: 11, color: '#8A8A8A', lh: 16 });
var ftr = T(root, 0, 864, 'Design System v3.1 · December 2026', { size: 11, color: '#8A8A8A', lh: 16 });
ftr.x = 1368 - Math.round(ftr.width);
