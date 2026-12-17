/* 02 Components — Buttons & inputs */
await loadFonts();
var page = figma.root.children.find(function(p){ return p.name === '02 - Components'; });
if (!page) { page = figma.createPage(); page.name = '02 - Components'; }
await figma.setCurrentPageAsync(page);
for (var z = page.children.length - 1; z >= 0; z--) page.children[z].remove();

var NAME = 'Components / Buttons & Inputs';
var f = boardShell(page, NAME, 0, {
  title: 'Buttons & inputs',
  subtitle: 'Icon + text, vertically centered by construction. Three heights, five variants, explicit states.',
  meta: '32 / 36 / 40 · 8PX GAP',
  pageLabel: '02 · Components',
  total: 6
});

sectionTitle(f, 72, 168, 'Buttons — sizes 32 / 36 / 40');
var sizes = [32, 36, 40];
for (var s = 0; s < sizes.length; s++) {
  var sz = sizes[s], ry = 194 + s * 56;
  T(f, 72, ry + 10, String(sz), { size: 11, mono: true, color: '#8A8A8A', lh: 16 });
  var bx = 128;
  var defs = [
    ['Run task', { v: 'primary', icon: 'play' }],
    ['Export', { v: 'secondary', icon: 'download' }],
    ['Cancel', { v: 'ghost' }],
    ['Cancel run', { v: 'danger', icon: 'trash' }],
    ['Run task', { v: 'disabled', icon: 'play', state: 'disabled' }]
  ];
  for (var d = 0; d < defs.length; d++) {
    var b = btn(f, bx, ry, defs[d][0], Object.assign({ size: sz }, defs[d][1]));
    bx = b.x + b.width + 12;
  }
}

var statesCard = card(f, 928, 192, 440, 180, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
T(statesCard, 18, 12, 'States — 36px primary', { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
var states = [
  ['Default', { v: 'primary', state: 'default', icon: 'play' }],
  ['Hover', { v: 'primary', state: 'hover', icon: 'play' }],
  ['Pressed', { v: 'primary', state: 'pressed', icon: 'play' }],
  ['Focus', { v: 'primary', state: 'focus', icon: 'play' }],
  ['Loading', { v: 'primary', state: 'default', icon: 'loader' }],
  ['Disabled', { v: 'disabled', state: 'disabled', icon: 'play' }]
];
for (var st = 0; st < states.length; st++) {
  var sx = 18 + (st % 3) * 139, sy = 36 + Math.floor(st / 3) * 68;
  var cell = card(statesCard, sx, sy, 130, 64, { fill: '#0F0F0F', border: '#1F1F1F', r: 8 });
  T(cell, 8, 6, states[st][0], { size: 11, color: '#8A8A8A', lh: 16 });
  btn(cell, 8, 24, st === 4 ? 'Replaying' : 'Run task', Object.assign({ size: 36 }, states[st][1]));
}

var iconStrip = card(f, 72, 384, 1296, 64, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
T(iconStrip, 18, 10, 'Icon buttons', { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
T(iconStrip, 18, 30, '32 / 36 / 40 · hover, active, disabled', { size: 11, color: '#8A8A8A', lh: 16 });
var ix = 300;
var iconDefs = [
  [32, 'default', 'bell'], [32, 'hover', 'bell'], [32, 'active', 'bell'], [32, 'disabled', 'bell'],
  [36, 'default', 'sliders'], [36, 'hover', 'sliders'], [36, 'active', 'sliders'],
  [40, 'default', 'search'], [40, 'focus', 'search']
];
for (var ib = 0; ib < iconDefs.length; ib++) {
  var o = { size: iconDefs[ib][0], state: iconDefs[ib][1] };
  if (iconDefs[ib][1] === 'focus') o.state = 'default';
  var ibtn = iconBtn(iconStrip, ix, 14, iconDefs[ib][2], o);
  if (iconDefs[ib][1] === 'focus') card(iconStrip, ix - 4, 10, 48, 48, { fill: null, border: '#8AB4F8', r: 14, bw: 2 });
  ix += iconDefs[ib][0] + (ib === 3 ? 20 : 10);
}
T(iconStrip, 892, 10, 'Terminal confirm', { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
T(iconStrip, 892, 30, 'Solid danger — irreversible only', { size: 11, color: '#8A8A8A', lh: 16 });
btn(iconStrip, 1170, 14, 'Delete workspace', { v: 'dangerSolid', size: 36, icon: 'trash' });

sectionTitle(f, 72, 464, 'Inputs & selection');

var fCard = card(f, 72, 488, 424, 340, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
T(fCard, 18, 14, 'Text fields', { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
field(fCard, 18, 52, 188, 'Workspace name', 'Acme Production', { state: 'default' });
field(fCard, 218, 52, 188, 'Workspace URL', 'acme.cadelora.dev', { state: 'focus' });
field(fCard, 18, 148, 188, 'Webhook URL', 'https://acme.test/hook', { state: 'error', helper: 'Enter a valid HTTPS URL.' });
field(fCard, 218, 148, 188, 'Workspace ID', 'ws_8f2c1a', { state: 'disabled' });
T(fCard, 18, 286, '36px height · radius 10 · 13/20 text', { size: 11, color: '#8A8A8A', lh: 16 });
T(fCard, 18, 304, '1px border-strong · focus 2px ring', { size: 11, color: '#8A8A8A', lh: 16 });

var sCard = card(f, 512, 488, 300, 340, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
T(sCard, 18, 14, 'Selects & search', { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
field(sCard, 18, 52, 264, 'Queue', 'invoices', { state: 'default', chevron: true });
field(sCard, 18, 132, 264, 'Status', 'All statuses', { state: 'focus', chevron: true });
field(sCard, 18, 212, 264, 'Search runs', 'Search runs, IDs, or tasks…', { state: 'default', icon: 'search', placeholder: true });
T(sCard, 18, 286, 'Select menu uses overlay elevation.', { size: 11, color: '#8A8A8A', lh: 16 });
T(sCard, 18, 304, 'Search includes a ⌘K hint in the topbar.', { size: 11, color: '#8A8A8A', lh: 16 });

var selCard = card(f, 828, 488, 540, 340, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
T(selCard, 18, 14, 'Selection controls', { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
T(selCard, 18, 48, 'Checkboxes', { size: 11, fw: 'sb', color: '#8A8A8A', lh: 16, ls: 0.6 });
var cbs = [['Unchecked', 'unchecked'], ['Checked', 'checked'], ['Indeterminate', 'indeterminate'], ['Focus', 'focus'], ['Disabled', 'disabled']];
for (var cb = 0; cb < cbs.length; cb++) {
  var cxp = 18 + cb * 102;
  checkbox(selCard, cxp, 78, cbs[cb][1] === 'focus' ? 'unchecked' : cbs[cb][1], { focus: cbs[cb][1] === 'focus' });
  T(selCard, cxp, 102, cbs[cb][0], { size: 11, color: '#8A8A8A', lh: 16 });
}
T(selCard, 18, 140, 'Toggles', { size: 11, fw: 'sb', color: '#8A8A8A', lh: 16, ls: 0.6 });
var tgs = [['Off', false, {}], ['On', true, {}], ['Focus', true, { focus: true }], ['Disabled', false, { disabled: true }]];
for (var tg = 0; tg < tgs.length; tg++) {
  var txp = 18 + tg * 126;
  toggle(selCard, txp, 168, tgs[tg][1], tgs[tg][2]);
  T(selCard, txp, 194, tgs[tg][0], { size: 11, color: '#8A8A8A', lh: 16 });
}
T(selCard, 18, 232, 'Radios', { size: 11, fw: 'sb', color: '#8A8A8A', lh: 16, ls: 0.6 });
var rds = [['Unselected', 'unchecked'], ['Selected', 'checked'], ['Focus', 'unchecked'], ['Disabled', 'disabled']];
for (var rd = 0; rd < rds.length; rd++) {
  var rxp = 18 + rd * 126;
  radio(selCard, rxp, 260, rds[rd][1] === 'focus' ? 'unchecked' : rds[rd][1], { focus: rds[rd][1] === 'focus' });
  T(selCard, rxp, 286, rds[rd][0], { size: 11, color: '#8A8A8A', lh: 16 });
}
T(selCard, 18, 314, '24px minimum target · focus ring 2px + 2px offset', { size: 11, color: '#8A8A8A', lh: 16 });
