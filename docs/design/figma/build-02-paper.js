/* 02 Components — Paper theme parity */
await loadFonts();
var page = figma.root.children.find(function(p){ return p.name === '02 - Components'; });
await figma.setCurrentPageAsync(page);
var NAME = 'Components / Paper — Theme Parity';
var old = page.children.find(function(c){ return c.name === NAME; }); if (old) old.remove();
var f = boardShell(page, NAME, 5, {
  title: 'Paper — theme parity',
  subtitle: 'Every token has a light equivalent. Controls, status and data keep the same geometry and hierarchy.',
  meta: 'PAPER · LIGHT THEME',
  pageLabel: '02 · Components',
  total: 6,
  theme: 'light'
});
var C = L;

/* buttons & inputs */
var c1 = card(f, 72, 168, 636, 264, { fill: '#FFFFFF', border: '#E4E4DF', r: 10 });
T(c1, 18, 14, 'Buttons & inputs', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
var sizes = [32, 36, 40];
for (var s = 0; s < sizes.length; s++) {
  var sz = sizes[s], ry = 42 + s * 44;
  T(c1, 18, ry + 8, String(sz), { size: 11, mono: true, color: C.muted, lh: 16 });
  var bx = 58;
  var defs = [
    ['Run task', { v: 'primary', icon: 'play' }],
    ['Export', { v: 'secondary', icon: 'download' }],
    ['Cancel', { v: 'ghost' }],
    ['Cancel run', { v: 'danger', icon: 'trash' }],
    ['Run task', { v: 'disabled', icon: 'play', state: 'disabled' }]
  ];
  for (var d = 0; d < defs.length; d++) {
    var b = btn(c1, bx, ry, defs[d][0], Object.assign({ size: sz, theme: 'light' }, defs[d][1]));
    bx = b.x + b.width + 10;
  }
}
field(c1, 18, 188, 290, 'Workspace name', 'Acme Production', { state: 'default', theme: 'light' });
field(c1, 328, 188, 290, 'Workspace URL', 'acme.cadelora.dev', { state: 'focus', theme: 'light' });

/* chips */
var c2 = card(f, 732, 168, 636, 264, { fill: '#FFFFFF', border: '#E4E4DF', r: 10 });
T(c2, 18, 14, 'Status chips — Paper', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
var rows = [
  [['Succeeded', 'success'], ['Failed', 'failed'], ['Retrying', 'retry'], ['Running', 'running']],
  [['Unknown', 'unknown'], ['Queued', 'cancelled'], ['Cancelled', 'cancelled']],
  [['Info', 'info'], ['Maintenance', 'maintenance'], ['Degraded', 'degraded']]
];
for (var r = 0; r < rows.length; r++) {
  var cx = 18;
  for (var i = 0; i < rows[r].length; i++) {
    var ch = chip(c2, cx, 48 + r * 36, rows[r][i][0], { tone: rows[r][i][1], theme: 'light' });
    cx += ch.width + 8;
  }
}
T(c2, 18, 166, 'Same recipe: 12% tint · 30% border · icon + label · h24.', { size: 11, color: C.muted, lh: 16 });
T(c2, 18, 186, 'Running is always blue. Chips pass 4.66–6.16:1 on their surface.', { size: 11, color: C.muted, lh: 16 });

/* data & navigation */
sectionTitle(f, 72, 456, 'Data & navigation', { color: C.muted });
var c3 = card(f, 72, 480, 636, 220, { fill: '#FFFFFF', border: '#E4E4DF', r: 10 });
T(c3, 18, 14, 'KPI & table', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
var k1 = card(c3, 18, 44, 290, 80, { fill: '#FFFFFF', border: '#E4E4DF', r: 10 });
T(k1, 14, 12, 'Running now', { size: 11, color: C.muted, lh: 16 });
T(k1, 14, 30, '18', { size: 22, fw: 'sb', color: C.ink, lh: 28, ls: -0.2 });
var kc = chip(k1, 0, 12, 'Live', { tone: 'running', theme: 'light', h: 24, size: 11 }); kc.x = 276 - kc.width;
var k2 = card(c3, 326, 44, 292, 80, { fill: '#FFFFFF', border: '#E4E4DF', r: 10 });
T(k2, 14, 12, 'Succeeded · last 24h', { size: 11, color: C.muted, lh: 16 });
T(k2, 14, 30, '1,284', { size: 22, fw: 'sb', color: C.ink, lh: 28, ls: -0.2 });
var kc2 = chip(k2, 0, 12, '+8.2%', { tone: 'success', theme: 'light', h: 24, size: 11 }); kc2.x = 278 - kc2.width;
var mt = card(c3, 18, 140, 600, 64, { fill: '#FFFFFF', border: '#E4E4DF', r: 10, clip: true });
rect(mt, 0, 0, 600, 28, '#EFEFEC');
hline(mt, 0, 28, 600, '#E4E4DF');
T(mt, 14, 6, 'Run', { size: 11, fw: 'sb', color: C.ink2, lh: 16 });
T(mt, 180, 6, 'Task', { size: 11, fw: 'sb', color: C.ink2, lh: 16 });
T(mt, 360, 6, 'Status', { size: 11, fw: 'sb', color: C.ink2, lh: 16 });
T(mt, 520, 6, 'Duration', { size: 11, fw: 'sb', color: C.ink2, lh: 16 });
T(mt, 14, 38, 'run_9f3k2a', { size: 11.5, mono: true, fw: 'm', color: C.ink, lh: 16 });
T(mt, 180, 38, 'Generate invoice PDF', { size: 12, fw: 'm', color: C.ink, lh: 16 });
chip(mt, 360, 34, 'Running', { tone: 'running', theme: 'light', h: 24, size: 11 });
T(mt, 520, 38, '1.2s', { size: 11.5, mono: true, color: C.ink2, lh: 16 });

var c4 = card(f, 732, 480, 636, 220, { fill: '#FFFFFF', border: '#E4E4DF', r: 10 });
T(c4, 18, 14, 'Navigation & controls', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
var bar = card(c4, 18, 44, 600, 40, { fill: '#FFFFFF', border: '#E4E4DF', r: 8 });
var tile = card(bar, 8, 8, 24, 24, { fill: '#4F6BED', r: 6 }); gradFill(tile, '#4F6BED', '#8B5CF6');
T(tile, 0, 5, 'AP', { size: 11, fw: 'sb', color: '#FFFFFF', lh: 14, w: 24, align: 'CENTER' });
T(bar, 40, 12, 'Acme Production', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
svgIcon(bar, 'chevron-down', 154, 13, 14, C.muted);
var sb = card(bar, 260, 7, 220, 26, { fill: '#F7F7F5', border: '#E4E4DF', r: 7 });
svgIcon(sb, 'search', 8, 6, 14, C.muted);
T(sb, 28, 5, 'Search or jump to…', { size: 11, color: C.muted, lh: 16 });
avatar(bar, 558, 7, 26, 'MO', { c1: '#5B7CFA', c2: '#A855F7', presence: C.success, fs: 9 });

var navDefs = [['Default', 'default'], ['Hover', 'hover'], ['Active', 'active']];
for (var nd = 0; nd < 3; nd++) {
  var nx = 18 + nd * 196;
  var nbg = navDefs[nd][1] === 'active' ? '#E9E9E5' : (navDefs[nd][1] === 'hover' ? '#F0F0EE' : null);
  var nbd = navDefs[nd][1] === 'active' ? '#D2D2CC' : null;
  var nv = card(c4, nx, 104, 184, 32, { fill: nbg, border: nbd, r: 6 });
  if (navDefs[nd][1] === 'active') rect(nv, 0, 9, 2, 14, C.ink);
  svgIcon(nv, 'play-circle', 12, 9, 15, navDefs[nd][1] === 'default' ? C.muted : C.ink);
  T(nv, 36, 8, 'Runs', { size: 12, fw: navDefs[nd][1] === 'active' ? 'm' : 'r', color: navDefs[nd][1] === 'default' ? C.ink2 : C.ink, lh: 16 });
  T(nv, 0, 8, '1,284', { size: 11, color: C.muted, lh: 16, w: 170, align: 'RIGHT' });
  T(c4, nx, 144, navDefs[nd][0], { size: 11, color: C.muted, lh: 16 });
}
var seg = card(c4, 18, 168, 280, 36, { fill: '#EFEFEC', border: '#E4E4DF', r: 10 });
card(seg, 4, 4, 90, 28, { fill: '#FFFFFF', border: '#D2D2CC', r: 8 });
var segLabels = ['24 hours', '7 days', '30 days'];
for (var sg = 0; sg < 3; sg++) {
  T(seg, 4 + sg * 91, 10, segLabels[sg], { size: 12, fw: sg === 0 ? 'sb' : 'm', color: sg === 0 ? C.ink : C.muted, lh: 16, w: 90, align: 'CENTER' });
}
T(c4, 318, 178, 'Tabs, segmented controls and nav use', { size: 11, color: C.muted, lh: 16 });
T(c4, 318, 194, 'the same geometry as Obsidian.', { size: 11, color: C.muted, lh: 16 });

/* tokens */
var tok = card(f, 72, 724, 1296, 112, { fill: '#FFFFFF', border: '#E4E4DF', r: 10 });
T(tok, 18, 12, 'Tokens in Paper', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
var sw = [['bg-page', '#F7F7F5'], ['bg-card', '#FFFFFF'], ['bg-sunken', '#EFEFEC'], ['ink', '#0A0A0A'], ['ink-muted', '#686868'], ['border-strong', '#D2D2CC']];
for (var i = 0; i < sw.length; i++) {
  var sx = 18 + i * 210;
  var dark = sw[i][0] === 'ink' || sw[i][0] === 'ink-muted';
  var cell = card(tok, sx, 36, 200, 64, { fill: sw[i][1], border: '#D8D8D2', r: 10 });
  T(cell, 12, 32, sw[i][0], { size: 11, fw: 'sb', color: dark ? '#FAFAFA' : C.ink, lh: 16 });
  T(cell, 12, 47, sw[i][1], { size: 11, mono: true, color: dark ? '#E4E4DF' : C.muted, lh: 14 });
}
