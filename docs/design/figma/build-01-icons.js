/* 01 Foundations — Icons */
await loadFonts();
var page = figma.root.children.find(function(p){ return p.name === '01 - Foundations'; });
await figma.setCurrentPageAsync(page);
var NAME = 'Foundations / Icons';
var old = page.children.find(function(c){ return c.name === NAME; }); if (old) old.remove();
var f = boardShell(page, NAME, 4, {
  title: 'Icons',
  subtitle: 'Line icons on a 24px grid with 2px stroke, round caps and joins. Icons inherit ink; status hues appear only inside state chips.',
  meta: '24 GRID · 2PX STROKE',
  pageLabel: '01 · Foundations',
  total: 7
});

var specs = [
  ['24px grid', '20px live area, 2px padding'],
  ['2px stroke', 'Round caps and joins; currentColor'],
  ['14 · 16 · 20 · 24', 'Use 14, 16, 20 or 24px only'],
  ['Inherit ink', 'Status hue only inside state chips']
];
for (var s = 0; s < 4; s++) {
  var sx = 72 + s * 328;
  var c = card(f, sx, 168, 312, 104, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
  if (s === 0) {
    card(c, 16, 24, 56, 56, { fill: '#0F0F0F', border: '#2C2C2C', r: 8 });
    card(c, 24, 32, 40, 40, { fill: null, border: '#3A3A3A', r: 4 });
    svgIcon(c, 'search', 32, 40, 24, '#FAFAFA');
  } else if (s === 1) {
    card(c, 16, 24, 56, 56, { fill: '#0F0F0F', border: '#2C2C2C', r: 8 });
    svgIcon(c, 'command', 30, 38, 28, '#FAFAFA', 2);
  } else if (s === 2) {
    svgIcon(c, 'layers', 18, 44, 14, '#FAFAFA');
    svgIcon(c, 'layers', 40, 43, 16, '#FAFAFA');
    svgIcon(c, 'layers', 66, 41, 20, '#FAFAFA');
    svgIcon(c, 'layers', 98, 39, 24, '#FAFAFA');
  } else {
    svgIcon(c, 'play-circle', 16, 40, 24, '#FAFAFA');
    svgIcon(c, 'play-circle', 44, 40, 24, '#A6A6A6');
    svgIcon(c, 'play-circle', 72, 40, 24, '#8A8A8A');
    svgIcon(c, 'check-circle', 100, 40, 24, '#4CC38A');
  }
  var tx = s === 2 ? 136 : (s === 3 ? 136 : 92);
  var tw = s >= 2 ? 162 : 204;
  T(c, tx, 22, specs[s][0], { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
  T(c, tx, 42, specs[s][1], { size: 11, color: '#8A8A8A', lh: 16, w: tw });
}

sectionTitle(f, 72, 300, 'Library — 48 of 84 shown');
var icons = [
  'play-circle','play','pause','refresh','rotate-ccw','loader','clock','calendar',
  'layers','list','server','cpu','box','archive','database','hard-drive',
  'credit-card','sliders','pulse','bell','search','filter','command','terminal',
  'book','file-text','download','upload','copy','link','external-link','key',
  'lock','shield-check','users','user','mail','message','send','webhook',
  'globe','building','wrench','alert-triangle','alert-circle','info','check-circle','x-circle'
];
for (var i = 0; i < icons.length; i++) {
  var col = i % 8, row = Math.floor(i / 8);
  var ix = 72 + col * 163, iy = 324 + row * 86;
  var cell = card(f, ix, iy, 151, 78, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
  svgIcon(cell, icons[i], 14, 12, 24, '#FAFAFA');
  T(cell, 48, 14, icons[i].replace(/-/g, ' '), { size: 11.5, fw: 'sb', color: '#FAFAFA', lh: 16 });
  T(cell, 14, 50, icons[i], { size: 11, color: '#8A8A8A', lh: 16 });
}
