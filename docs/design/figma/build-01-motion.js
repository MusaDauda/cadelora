/* 01 Foundations — Motion reference mini-board */
await loadFonts();
var page = figma.root.children.find(function(p){ return p.name === '01 - Foundations'; });
await figma.setCurrentPageAsync(page);
var NAME = 'Foundations / Motion';
var old = page.children.find(function(c){ return c.name === NAME; }); if (old) old.remove();
var f = boardShell(page, NAME, 6, {
  title: 'Motion',
  subtitle: 'Quiet, fast, directional. Motion explains change; it never decorates it.',
  meta: 'PAGE 21 · MOTION SYSTEM',
  pageLabel: '01 · Foundations',
  total: 7
});

/* duration ladder */
var durs = [
  ['--dur-hover', '120ms', 'Hover, focus, row tint', 120],
  ['--dur-micro', '150ms', 'Controls, popovers, chips', 150],
  ['--dur-control', '200ms', 'Tabs, switches, modal enter', 200],
  ['--dur-overlay', '280ms', 'Drawers, scrims, meters', 280],
  ['--dur-page', '420ms', 'Route swap, chart mount', 420]
];
for (var d = 0; d < durs.length; d++) {
  var dx = 72 + d * 260;
  var c = card(f, dx, 168, 248, 112, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
  T(c, 16, 14, durs[d][0], { size: 11, mono: true, color: '#8A8A8A', lh: 16 });
  T(c, 16, 34, durs[d][1], { size: 28, fw: 'sb', color: '#FAFAFA', lh: 34, ls: -0.5 });
  T(c, 16, 72, durs[d][2], { size: 11, color: '#A6A6A6', lh: 16 });
  rect(c, 16, 94, 216, 4, '#1F1F1F', { r: 2 });
  rect(c, 16, 94, Math.round(216 * durs[d][3] / 420), 4, '#FAFAFA', { r: 2 });
}

/* easing curves */
var eCard = card(f, 72, 296, 636, 232, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
sectionTitle(eCard, 18, 16, 'Easing curves');
function curve(parent, x, y, x1, y1, x2, y2) {
  var box = card(parent, x, y, 80, 48, { fill: '#0F0F0F', border: '#1F1F1F', r: 6 });
  var d = 'M0 48 C' + (x1 * 80) + ' ' + (48 - y1 * 48) + ' ' + (x2 * 80) + ' ' + (48 - y2 * 48) + ' 80 0';
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="48" viewBox="0 0 80 48" fill="none"><path d="' + d + '" stroke="#FAFAFA" stroke-width="2" stroke-linecap="round"/><circle cx="2" cy="46" r="2" fill="#8A8A8A"/><circle cx="78" cy="2" r="2" fill="#FAFAFA"/></svg>';
  var n = figma.createNodeFromSvg(svg); box.appendChild(n); n.x = 0; n.y = 0; n.fills = []; n.clipsContent = false;
  return box;
}
var curves = [
  ['Standard', '.4, 0, .2, 1', 0.4, 0, 0.2, 1],
  ['Out-expo', '.16, 1, .3, 1', 0.16, 1, 0.3, 1],
  ['Out', '0, 0, .2, 1', 0, 0, 0.2, 1],
  ['In', '.4, 0, 1, 1', 0.4, 0, 1, 1],
  ['Spring', '.23, 1, .32, 1', 0.23, 1, 0.32, 1]
];
for (var cv = 0; cv < curves.length; cv++) {
  var cx = 18 + cv * 123;
  curve(eCard, cx + 16, 48, curves[cv][2], curves[cv][3], curves[cv][4], curves[cv][5]);
  T(eCard, cx, 106, curves[cv][0], { size: 11.5, fw: 'sb', color: '#FAFAFA', lh: 16 });
  T(eCard, cx, 122, curves[cv][1], { size: 11, mono: true, color: '#8A8A8A', lh: 16 });
}
T(eCard, 18, 168, 'Entrances use out-expo. Exits use in at ~70% of enter duration.', { size: 11.5, color: '#A6A6A6', lh: 16 });
T(eCard, 18, 190, 'Hover and color use standard. Progress and countdown use linear.', { size: 11.5, color: '#8A8A8A', lh: 16 });

/* distance & scale */
var dCard = card(f, 732, 296, 636, 232, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
sectionTitle(dCard, 18, 16, 'Distance & scale');
var dist = [
  ['Press', 'scale(.98) · 90ms down, 160ms up'],
  ['Popover', '4px + scale(.98) from trigger origin'],
  ['Tooltip', '3px + scale(.97), 125ms'],
  ['Modal', '4px + scale(.98) to center, 200ms'],
  ['Drawer', 'translateX(100% → 0), 280ms'],
  ['Toast', 'translateY(12px → 0), 220ms']
];
for (var di = 0; di < dist.length; di++) {
  var ddx = 18 + (di % 2) * 306, ddy = 48 + Math.floor(di / 2) * 58;
  var cell = card(dCard, ddx, ddy, 294, 50, { fill: '#0F0F0F', border: '#1F1F1F', r: 8 });
  T(cell, 12, 8, dist[di][0], { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
  T(cell, 12, 26, dist[di][1], { size: 11, color: '#8A8A8A', lh: 16 });
}

/* semantic aliases */
var aCard = card(f, 72, 552, 636, 164, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
sectionTitle(aCard, 18, 16, 'Semantic aliases');
var aliases = [
  ['--motion-hover', 'color 120ms standard'],
  ['--motion-control', 'color / border 150ms standard'],
  ['--motion-enter', 'opacity + transform 200ms out-expo'],
  ['--motion-exit', 'opacity + transform 150ms in'],
  ['--motion-press', 'transform 90ms out · release 160ms out-expo']
];
for (var al = 0; al < aliases.length; al++) {
  var ay = 46 + al * 22;
  T(aCard, 18, ay, aliases[al][0], { size: 11, mono: true, color: '#FAFAFA', lh: 16 });
  T(aCard, 188, ay, aliases[al][1], { size: 11.5, color: '#A6A6A6', lh: 16 });
}

/* reduced motion + link */
var rCard = card(f, 732, 552, 636, 164, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
sectionTitle(rCard, 18, 16, 'Reduced motion & full spec');
var rlines = [
  'Reduce motion removes transforms, shimmer, pulse, count-ups and stagger.',
  'Opacity and color remain; every state stays legible from text and icon.'
];
for (var rl = 0; rl < rlines.length; rl++) {
  svgIcon(rCard, 'check', 18, 46 + rl * 22, 14, '#4CC38A');
  T(rCard, 40, 45 + rl * 22, rlines[rl], { size: 11.5, color: '#A6A6A6', lh: 16, w: 570 });
}
btn(rCard, 18, 112, 'Open page 21 · Motion System', { v: 'secondary', size: 32, iconRight: 'arrow-right' });

/* rules strip */
var strip = card(f, 72, 740, 1296, 88, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
var srules = [
  ['01', 'Animate only transform, opacity and color.', 'Never animate height, width, top or left.'],
  ['02', 'Keyboard surfaces open instantly.', 'Command palette, tabs and list navigation never wait.'],
  ['03', 'Only Running pulses.', 'Skeletons preserve layout; reduced motion keeps color.']
];
for (var sr = 0; sr < 3; sr++) {
  var srx = 18 + sr * 426;
  if (sr > 0) vline(strip, srx - 18, 20, 48, '#1F1F1F');
  T(strip, srx, 22, srules[sr][0], { size: 11, mono: true, color: '#8A8A8A', lh: 16 });
  T(strip, srx + 28, 20, srules[sr][1], { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16, w: 360 });
  T(strip, srx + 28, 42, srules[sr][2], { size: 11, color: '#8A8A8A', lh: 16, w: 360 });
}
