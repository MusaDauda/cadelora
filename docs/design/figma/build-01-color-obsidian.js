/* 01 Foundations — Color: Obsidian */
await loadFonts();
var page = figma.root.children.find(function(p){ return p.name === '01 - Foundations'; });
if (!page) { page = figma.createPage(); page.name = '01 - Foundations'; }
await figma.setCurrentPageAsync(page);
for (var z = page.children.length - 1; z >= 0; z--) page.children[z].remove();

var NAME = 'Foundations / Color — Obsidian';
var f = boardShell(page, NAME, 0, {
  title: 'Color — Obsidian',
  subtitle: 'Dark default. Two surface steps, one accent, and status hues reserved for state.',
  meta: 'OBSIDIAN · DARK DEFAULT',
  pageLabel: '01 · Foundations',
  total: 7
});

/* left column */
var LX = 72;
sectionTitle(f, LX, 168, 'Surfaces');
var surfaces = [
  ['bg-page', '#000000', '#000000'], ['bg-sunken', '#050505', '#050505'], ['bg-card', '#0A0A0A', '#0A0A0A'], ['bg-panel', '#0C0C0C', '#0C0C0C'],
  ['bg-inset', '#111111', '#111111'], ['bg-hover', '#141414', '#141414'], ['bg-raised', '#1A1A1A', '#1A1A1A'], ['border-strong', '#2C2C2C', '#0A0A0A']
];
for (var s = 0; s < surfaces.length; s++) {
  var sx = LX + (s % 4) * 158, sy = 192 + Math.floor(s / 4) * 94;
  var sc = card(f, sx, sy, 146, 82, { fill: surfaces[s][2], border: s === 7 ? '#2C2C2C' : '#242424', r: 10 });
  T(sc, 12, 46, surfaces[s][0], { size: 11, fw: 'sb', color: '#FAFAFA', lh: 16 });
  T(sc, 12, 62, surfaces[s][1], { size: 11, mono: true, color: '#8A8A8A', lh: 16 });
}

sectionTitle(f, LX, 396, 'Ink');
var inks = [
  ['ink', '#FAFAFA', '20.1:1 page · 19.0 card'],
  ['ink-secondary', '#A6A6A6', '8.6:1 page · 8.1 card'],
  ['ink-muted', '#8A8A8A', '6.1:1 page · 5.7 card · corrected'],
  ['ink-disabled', '#5E5E5E', 'disabled labels only · exempt']
];
for (var k = 0; k < inks.length; k++) {
  var ky = 420 + k * 38;
  rect(f, LX, ky, 24, 24, inks[k][1], { r: 6, border: '#2C2C2C' });
  T(f, LX + 36, ky + 4, inks[k][0], { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
  T(f, LX + 156, ky + 4, inks[k][1], { size: 11, mono: true, color: '#8A8A8A', lh: 16 });
  T(f, LX + 248, ky + 4, inks[k][2], { size: 11, color: k === 2 ? '#A6A6A6' : '#8A8A8A', lh: 16 });
}

sectionTitle(f, LX, 594, 'Borders & focus');
var borders = [
  ['hairline', 'rgba(255,255,255,.09)', 'line'],
  ['border-subtle', 'rgba(255,255,255,.06)', 'subtle'],
  ['border-strong', 'rgba(255,255,255,.17)', 'box'],
  ['focus', '#8AB4F8', 'focus']
];
for (var b = 0; b < borders.length; b++) {
  var bx = LX + (b % 2) * 318, by = 618 + Math.floor(b / 2) * 74;
  var bc = card(f, bx, by, 302, 64, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
  if (borders[b][2] === 'line') { hline(bc, 14, 22, 84, '#3A3A3A'); hline(bc, 14, 42, 84, '#1F1F1F'); }
  else if (borders[b][2] === 'subtle') { hline(bc, 14, 32, 84, '#1F1F1F'); }
  else if (borders[b][2] === 'box') { card(bc, 18, 16, 76, 32, { fill: '#111111', border: '#3A3A3A', r: 8 }); }
  else { card(bc, 18, 16, 76, 32, { fill: '#111111', border: '#8AB4F8', r: 8, bw: 2 }); }
  T(bc, 112, 16, borders[b][0], { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
  T(bc, 112, 34, borders[b][1], { size: 11, mono: true, color: '#8A8A8A', lh: 16 });
}

/* right column */
var RX = 732;
sectionTitle(f, RX, 168, 'Status — 12% tint · 30% border · icon + label');
var states = [
  ['success', 'Succeeded'], ['failed', 'Failed'], ['retry', 'Retrying'], ['running', 'Running'], ['unknown', 'Unknown'],
  ['cancelled', 'Cancelled'], ['info', 'Info'], ['maintenance', 'Maintenance'], ['degraded', 'Degraded']
];
for (var st = 0; st < states.length; st++) {
  var cx = RX + (st % 2) * 326, cy = 192 + Math.floor(st / 2) * 74;
  var cell = card(f, cx, cy, 310, 66, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
  var tone = states[st][0];
  chip(cell, 14, 10, states[st][1], { tone: tone });
  T(cell, 14, 42, '--status-' + tone + '  ' + STATUS.dark[tone].c, { size: 11, mono: true, color: '#8A8A8A', lh: 16 });
}
var noteCell = card(f, RX + 326, 192 + 4 * 74, 310, 66, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
svgIcon(noteCell, 'info', 14, 14, 16, '#8FB4E8');
T(noteCell, 38, 12, 'Running is always blue.', { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
T(noteCell, 38, 32, 'Never green. Icon + label always.', { size: 11, color: '#8A8A8A', lh: 16 });

sectionTitle(f, RX, 588, 'Charts — never borrow status hues');
for (var c = 0; c < 5; c++) {
  var chx = RX + c * 128;
  var cc = card(f, chx, 612, 116, 64, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
  rect(cc, 12, 12, 92, 10, D.chart[c], { r: 5 });
  T(cc, 12, 30, 'chart-' + (c + 1), { size: 11, fw: 'sb', color: '#FAFAFA', lh: 16 });
  T(cc, 12, 44, D.chart[c], { size: 11, mono: true, color: '#8A8A8A', lh: 16 });
}

var note = card(f, RX, 700, 636, 112, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
sectionTitle(note, 18, 16, 'Contrast notes');
var notes = [
  'Muted #8A8A8A passes AA on every surface through #1F1F1F (4.77:1).',
  'Status chips: 5.09–8.87:1 on their 12% surface. Icon + label always.',
  'Focus #8AB4F8 is 9.96:1 on page. The focus ring is never removed.'
];
for (var n = 0; n < notes.length; n++) {
  svgIcon(note, 'check-circle', 18, 42 + n * 20, 14, '#4CC38A');
  T(note, 40, 41 + n * 20, notes[n], { size: 11.5, color: '#A6A6A6', lh: 16 });
}
