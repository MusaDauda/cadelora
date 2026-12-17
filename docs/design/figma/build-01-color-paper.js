/* 01 Foundations — Color: Paper */
await loadFonts();
var page = figma.root.children.find(function(p){ return p.name === '01 - Foundations'; });
await figma.setCurrentPageAsync(page);
var NAME = 'Foundations / Color — Paper';
var old = page.children.find(function(c){ return c.name === NAME; }); if (old) old.remove();
var f = boardShell(page, NAME, 1, {
  title: 'Color — Paper',
  subtitle: 'Derived warm light. Pure white cards on a paper canvas, same hierarchy and status semantics.',
  meta: 'PAPER · LIGHT THEME',
  pageLabel: '01 · Foundations',
  total: 7,
  theme: 'light'
});
var C = L;

var LX = 72;
sectionTitle(f, LX, 168, 'Surfaces', { color: C.muted });
var surfaces = [
  ['bg-page', '#F7F7F5'], ['bg-sunken', '#EFEFEC'], ['bg-card', '#FFFFFF'], ['bg-panel', '#FFFFFF'],
  ['bg-inset', '#FFFFFF'], ['bg-hover', '#F0F0EE'], ['bg-raised', '#E9E9E5'], ['border-strong', '#D2D2CC']
];
for (var s = 0; s < surfaces.length; s++) {
  var sx = LX + (s % 4) * 158, sy = 192 + Math.floor(s / 4) * 94;
  var sc = card(f, sx, sy, 146, 82, { fill: surfaces[s][1], border: '#D8D8D2', r: 10 });
  T(sc, 12, 46, surfaces[s][0], { size: 11, fw: 'sb', color: C.ink, lh: 16 });
  T(sc, 12, 62, surfaces[s][1], { size: 11, mono: true, color: C.muted, lh: 16 });
}

sectionTitle(f, LX, 396, 'Ink', { color: C.muted });
var inks = [
  ['ink', '#0A0A0A', '18.5:1 page · 20.1 card'],
  ['ink-secondary', '#525252', '7.3:1 page · 7.8 card'],
  ['ink-muted', '#686868', '5.2:1 page · 5.6 card · corrected'],
  ['ink-disabled', '#A0A0A0', 'disabled labels only · exempt']
];
for (var k = 0; k < inks.length; k++) {
  var ky = 420 + k * 38;
  rect(f, LX, ky, 24, 24, inks[k][1], { r: 6, border: '#D8D8D2' });
  T(f, LX + 36, ky + 4, inks[k][0], { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  T(f, LX + 156, ky + 4, inks[k][1], { size: 11, mono: true, color: C.muted, lh: 16 });
  T(f, LX + 248, ky + 4, inks[k][2], { size: 11, color: k === 2 ? C.ink2 : C.muted, lh: 16 });
}

sectionTitle(f, LX, 594, 'Borders & focus', { color: C.muted });
var borders = [
  ['hairline', 'rgba(10,10,10,.08)', 'line'],
  ['border-subtle', 'rgba(10,10,10,.05)', 'subtle'],
  ['border-strong', 'rgba(10,10,10,.16)', 'box'],
  ['focus', '#0B6EC5', 'focus']
];
for (var b = 0; b < borders.length; b++) {
  var bx = LX + (b % 2) * 318, by = 618 + Math.floor(b / 2) * 74;
  var bc = card(f, bx, by, 302, 64, { fill: '#FFFFFF', border: '#E4E4DF', r: 10 });
  if (borders[b][2] === 'line') { hline(bc, 14, 22, 84, '#D8D8D2'); hline(bc, 14, 42, 84, '#E4E4DF'); }
  else if (borders[b][2] === 'subtle') { hline(bc, 14, 32, 84, '#EDEDE9'); }
  else if (borders[b][2] === 'box') { card(bc, 18, 16, 76, 32, { fill: '#FFFFFF', border: '#C9C9C3', r: 8 }); }
  else { card(bc, 18, 16, 76, 32, { fill: '#FFFFFF', border: '#0B6EC5', r: 8, bw: 2 }); }
  T(bc, 112, 16, borders[b][0], { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  T(bc, 112, 34, borders[b][1], { size: 11, mono: true, color: C.muted, lh: 16 });
}

var leftNote = card(f, LX, 776, 620, 56, { fill: '#FFFFFF', border: '#E4E4DF', r: 10 });
svgIcon(leftNote, 'sun', 16, 18, 18, C.muted);
T(leftNote, 44, 18, 'Paper is derived, not inverted: warm canvas, pure white cards, alpha hairlines.', { size: 11.5, color: C.ink2, lh: 16 });

/* right column */
var RX = 732;
sectionTitle(f, RX, 168, 'Status — 12% tint · 30% border · icon + label', { color: C.muted });
var states = [
  ['success', 'Succeeded'], ['failed', 'Failed'], ['retry', 'Retrying'], ['running', 'Running'], ['unknown', 'Unknown'],
  ['cancelled', 'Cancelled'], ['info', 'Info'], ['maintenance', 'Maintenance'], ['degraded', 'Degraded']
];
for (var st = 0; st < states.length; st++) {
  var cx = RX + (st % 2) * 326, cy = 192 + Math.floor(st / 2) * 74;
  var cell = card(f, cx, cy, 310, 66, { fill: '#FFFFFF', border: '#E4E4DF', r: 10 });
  var tone = states[st][0];
  chip(cell, 14, 10, states[st][1], { tone: tone, theme: 'light' });
  T(cell, 14, 42, '--status-' + tone + '  ' + STATUS.light[tone].c, { size: 11, mono: true, color: C.muted, lh: 16 });
}
var noteCell = card(f, RX + 326, 192 + 4 * 74, 310, 66, { fill: '#FFFFFF', border: '#E4E4DF', r: 10 });
svgIcon(noteCell, 'info', 14, 14, 16, C.info);
T(noteCell, 38, 12, 'Running is always blue.', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
T(noteCell, 38, 32, 'Never green. Icon + label always.', { size: 11, color: C.muted, lh: 16 });

sectionTitle(f, RX, 588, 'Charts — never borrow status hues', { color: C.muted });
for (var c = 0; c < 5; c++) {
  var chx = RX + c * 128;
  var cc = card(f, chx, 612, 116, 64, { fill: '#FFFFFF', border: '#E4E4DF', r: 10 });
  rect(cc, 12, 12, 92, 10, C.chart[c], { r: 5 });
  T(cc, 12, 30, 'chart-' + (c + 1), { size: 11, fw: 'sb', color: C.ink, lh: 16 });
  T(cc, 12, 44, C.chart[c], { size: 11, mono: true, color: C.muted, lh: 16 });
}

var note = card(f, RX, 700, 636, 112, { fill: '#FFFFFF', border: '#E4E4DF', r: 10 });
sectionTitle(note, 18, 16, 'Contrast notes', { color: C.muted });
var notes = [
  'Muted #686868 passes on paper 5.2:1, white 5.6:1 and sunken 4.84:1.',
  'Status chips: 4.66–6.16:1 on their 12% surface. Icon + label always.',
  'Focus #0B6EC5 is 4.83:1 on paper. The focus ring is never removed.'
];
for (var n = 0; n < notes.length; n++) {
  svgIcon(note, 'check-circle', 18, 42 + n * 20, 14, C.success);
  T(note, 40, 41 + n * 20, notes[n], { size: 11.5, color: C.ink2, lh: 16 });
}
