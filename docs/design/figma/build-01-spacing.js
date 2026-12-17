/* 01 Foundations — Spacing, grid, radius & elevation */
await loadFonts();
var page = figma.root.children.find(function(p){ return p.name === '01 - Foundations'; });
await figma.setCurrentPageAsync(page);
var NAME = 'Foundations / Spacing, Grid & Radius';
var old = page.children.find(function(c){ return c.name === NAME; }); if (old) old.remove();
var f = boardShell(page, NAME, 3, {
  title: 'Spacing, grid, radius & elevation',
  subtitle: '4px base, 8px rhythm. Six radii, two elevation levels, one hairline language.',
  meta: '4 / 8 RHYTHM',
  pageLabel: '01 · Foundations',
  total: 7
});

var LX = 72;
sectionTitle(f, LX, 168, 'Spacing scale');
var spCard = card(f, LX, 192, 636, 196, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
var spaces = [
  ['4', 4, 'Icon to label, tight gaps'],
  ['8', 8, 'Control gap, button icon gap'],
  ['12', 12, 'Compact padding, chip padding'],
  ['16', 16, 'Card padding, grid gutter'],
  ['24', 24, 'Content inset, section gap'],
  ['32', 32, 'Page section gap, large rhythm']
];
for (var s = 0; s < spaces.length; s++) {
  var sy = 16 + s * 28;
  T(spCard, 18, sy + 4, 'space-' + (s + 1), { size: 11, mono: true, color: '#8A8A8A', lh: 16 });
  T(spCard, 98, sy + 4, spaces[s][0] + 'px', { size: 11, mono: true, color: '#FAFAFA', lh: 16 });
  rect(spCard, 150, sy + 6, spaces[s][1] * 4, 10, '#FAFAFA', { r: 3, opacity: s === 5 ? 1 : 0.86 });
  T(spCard, 310, sy + 4, spaces[s][2], { size: 11.5, color: '#A6A6A6', lh: 16 });
}

sectionTitle(f, LX, 408, 'Shell grid — 1440 × 900');
var gridCard = card(f, LX, 432, 636, 250, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
var wire = card(gridCard, 20, 14, 360, 225, { fill: '#000000', border: '#2C2C2C', r: 8, clip: true });
rect(wire, 0, 0, 53, 225, '#050505');
vline(wire, 53, 0, 225, '#2C2C2C');
rect(wire, 53, 0, 307, 14, '#0A0A0A');
hline(wire, 53, 14, 307, '#2C2C2C');
rect(wire, 59, 21, 88, 6, '#FAFAFA', { r: 2, opacity: 0.9 });
rect(wire, 59, 31, 132, 3, '#FAFAFA', { r: 1.5, opacity: 0.3 });
for (var col = 0; col < 12; col++) {
  rect(wire, 59 + col * 25, 44, 19, 166, '#FFFFFF', { r: 2, opacity: 0.055 });
}
rect(wire, 0, 0, 1, 225, '#FFFFFF', { opacity: 0.06 });
var ann = [
  ['Rail', '212px · bg-sunken + hairline'],
  ['Topbar', '56px · bg-page + hairline'],
  ['Inset', '24px on every content edge'],
  ['Columns', '12 columns · 24px gutter'],
  ['Actions', 'Right-aligned to content edge']
];
for (var a = 0; a < ann.length; a++) {
  var ay = 20 + a * 42;
  T(gridCard, 404, ay, ann[a][0], { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
  T(gridCard, 404, ay + 18, ann[a][1], { size: 11, color: '#8A8A8A', lh: 16, w: 216 });
}

var layoutCard = card(f, LX, 704, 636, 116, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
sectionTitle(layoutCard, 18, 16, 'Layout rules');
var lrules = [
  'Content inset is always 24px; the console title sits at x=236.',
  'Cards use 16px padding; tables use 36px headers and 40px rows.',
  'Controls are 32 / 36 / 40px tall with an 8px gap between actions.'
];
for (var lr = 0; lr < lrules.length; lr++) {
  svgIcon(layoutCard, 'check', 18, 44 + lr * 22, 14, '#4CC38A');
  T(layoutCard, 40, 43 + lr * 22, lrules[lr], { size: 11.5, color: '#A6A6A6', lh: 16 });
}

/* right column */
var RX = 756;
sectionTitle(f, RX, 168, 'Radii — six steps, no outliers');
var radii = [
  ['radius-xs', '6', 'Tags, checkboxes'],
  ['radius-sm', '8', '32px controls'],
  ['radius-md', '10', 'Default buttons, inputs, cards'],
  ['radius-lg', '12', 'Nested panels, large inputs'],
  ['radius-xl', '14', 'Dialogs, popovers, auth cards'],
  ['radius-full', '999', 'Pills, chips, avatars']
];
for (var r = 0; r < radii.length; r++) {
  var rxp = RX + (r % 3) * 208, ryp = 192 + Math.floor(r / 3) * 108;
  var rc = card(f, rxp, ryp, 196, 96, { fill: '#0F0F0F', border: '#2C2C2C', r: parseInt(radii[r][1], 10) });
  T(rc, 16, 42, radii[r][0], { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
  T(rc, 16, 60, radii[r][1] + 'px', { size: 11, mono: true, color: '#8A8A8A', lh: 16 });
  T(rc, 16, 76, radii[r][2], { size: 11, color: '#8A8A8A', lh: 14 });
}

sectionTitle(f, RX, 416, 'Elevation — two levels');
var elCard = card(f, RX, 440, 612, 188, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
var elx = [18, 214, 410];
var elLabels = [
  ['Flat', 'Page canvas', 'No border, no shadow'],
  ['Card', 'bg-card + hairline', '1px border, no shadow'],
  ['Overlay', 'bg-panel + strong border', 'Shadow + 60% scrim']
];
for (var e = 0; e < 3; e++) {
  var ex = elx[e];
  if (e === 0) {
    var flat = card(elCard, ex, 16, 168, 96, { fill: '#000000', border: '#1F1F1F', r: 8 });
    T(flat, 14, 14, 'Canvas', { size: 11, color: '#8A8A8A', lh: 16 });
  } else if (e === 1) {
    var cardv = card(elCard, ex, 16, 168, 96, { fill: '#0A0A0A', border: '#2C2C2C', r: 10 });
    T(cardv, 14, 14, 'Card', { size: 11, fw: 'sb', color: '#FAFAFA', lh: 16 });
    rect(cardv, 14, 40, 90, 6, '#FFFFFF', { r: 3, opacity: 0.25 });
    rect(cardv, 14, 54, 130, 4, '#FFFFFF', { r: 2, opacity: 0.1 });
  } else {
    var ov = card(elCard, ex + 10, 22, 148, 84, { fill: '#0C0C0C', border: '#3A3A3A', r: 14, shadow: 0.7 });
    T(ov, 14, 12, 'Overlay', { size: 11, fw: 'sb', color: '#FAFAFA', lh: 16 });
    rect(ov, 14, 38, 88, 6, '#FFFFFF', { r: 3, opacity: 0.25 });
    rect(ov, 14, 52, 118, 4, '#FFFFFF', { r: 2, opacity: 0.1 });
  }
  T(elCard, ex, 124, elLabels[e][0], { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
  T(elCard, ex, 142, elLabels[e][1], { size: 11, color: '#A6A6A6', lh: 16 });
  T(elCard, ex, 160, elLabels[e][2], { size: 11, color: '#8A8A8A', lh: 14 });
}

sectionTitle(f, RX, 648, 'Strokes & focus');
var stCard = card(f, RX, 672, 612, 160, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
var sx2 = [18, 320], sy2 = [16, 86];
function strokeCell(x, y, title, desc, draw) {
  var c = card(stCard, x, y, 274, 58, { fill: '#0F0F0F', border: '#1F1F1F', r: 8 });
  draw(c);
  T(c, 92, 12, title, { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
  T(c, 92, 31, desc, { size: 11, color: '#8A8A8A', lh: 16 });
}
strokeCell(sx2[0], sy2[0], '1px borders', 'hairline · subtle · strong', function(c){ card(c, 14, 15, 62, 28, { fill: '#0A0A0A', border: '#3A3A3A', r: 7 }); });
strokeCell(sx2[1], sy2[0], '2px icons', '24px viewBox · round caps', function(c){ svgIcon(c, 'box', 34, 17, 24, '#FAFAFA'); });
strokeCell(sx2[0], sy2[1], '2px focus ring', '2px offset · appears instantly', function(c){ btn(c, 12, 13, 'Focus', { v: 'primary', size: 32, state: 'focus' }); });
strokeCell(sx2[1], sy2[1], 'No card shadows', 'hairline only; overlays shadow', function(c){ card(c, 14, 15, 62, 28, { fill: '#0A0A0A', border: '#2C2C2C', r: 7 }); T(c, 27, 22, 'Card', { size: 11, color: '#8A8A8A', lh: 14 }); });
