/* CD-180 · Workspace switcher — open (v2 alignment) */
var ROW_TONE = {
  running: ['#111823', '#2C4466', '#8FB4E8'],
  success: ['#0E1B15', '#1F4D38', '#4CC38A'],
  failed: ['#1D1213', '#5A2A2A', '#F87171'],
  retry: ['#1C1810', '#5A4618', '#E8B84A'],
  queued: ['#101010', '#2C2C2C', '#8A8A8A']
};
var page = figma.root.children.find(function (p) { return p.name === '20 - App Chrome'; });
await figma.setCurrentPageAsync(page);
await loadFonts();
var root = newScreen(page, 'CD-180 · Workspace switcher — open', 3000);
sidebar20v2(root, 'Runs');
topbar20v2(root, {
  active: 'Runs',
  crumbs: [{ label: 'Runs', icon: 'play-circle' }, { label: 'run_9f3k2a', mono: true }],
  ws: { active: true },
  bell: { count: 3 }
});
runsContent20(root);
fadeBelowTopbar(root);
dimContent(root, 0.6);

var p = popover2(root, 226, 62, 388, 502);
wsTile2(p, 16, 16, 44, 'AP', '#4F6BED', '#8B5CF6', { fs: 15 });
T(p, 72, 15, 'Acme Production', { size: 14, fw: 'b', color: C.ink, ls: -0.2, lh: 18 });
var pc = chip2(p, 72, 38, 'Pro plan', C.ink2, null, { h: 20, size: 10, lh: 13, padX: 8, fw: 'sb' });
T(p, 72 + pc.width + 8, 41.5, '· US East (us-east-1)', { size: 10.5, color: C.muted, lh: 13 });
svgIcon(p, 'check-circle', 388 - 16 - 18, 15, 18, C.ink2);
T(p, 16, 78, 'Runs this month', { size: 10.5, color: C.muted, lh: 13 });
rtext2(p, 372, 78, '34,120 of 50,000', { size: 10.5, color: C.ink2, lh: 13 });
var bar = card(p, 16, 99, 356, 4, { fill: '#1E1E1E', border: false, r: 2 });
card(bar, 0, 0, Math.round(356 * 0.68), 4, { fill: C.ink, border: false, r: 2 });
T(p, 16, 109, '68% used · Resets Jan 1, 2027', { size: 10, color: C.muted, lh: 13 });
hline(p, 0, 138, 388, '#1F1F1F');

searchRow2(p, 12, 150, 364, 'Find a workspace…', { h: 36, kbd: '/', kbdW: 22 });
sectionLabel2(p, 16, 203, 'YOUR WORKSPACES');
var list = [
  { name: 'Acme Production', meta: 'Pro plan · 12 members', ini: 'AP', c1: '#4F6BED', c2: '#8B5CF6', current: true, kbd: '⌘1' },
  { name: 'Acme Staging', meta: 'Team plan · 4 members', ini: 'AS', c1: '#C2703D', c2: '#E8B84A', kbd: '⌘2' },
  { name: 'Northwind Labs', meta: 'Free plan · 3 members', ini: 'NL', c1: '#12897A', c2: '#4CC38A', kbd: '⌘3' }
];
var ly = 220;
for (var i = 0; i < list.length; i++) {
  var w = list[i];
  var rf = card(p, 8, ly, 372, 54, { fill: w.current ? '#151515' : null, border: w.current ? '#2A2A2A' : false, r: 9 });
  wsTile2(rf, 12, 11, 32, w.ini, w.c1, w.c2, { fs: 11 });
  T(rf, 54, 9, w.name, { size: 12.5, fw: 'sb', color: C.ink, lh: 16 });
  T(rf, 54, 27.5, w.meta, { size: 10.5, color: C.muted, lh: 13 });
  if (w.current) svgIcon(rf, 'check', 372 - 14 - 16, 19, 16, C.ink);
  else kb2(rf, 372 - 12 - 26, 17, w.kbd, { w: 26 });
  ly += 56;
}
hline(p, 0, 396, 388, '#1F1F1F');
var foot = [
  { label: 'Create workspace', icon: 'plus', y: 404 },
  { label: 'Workspace settings', icon: 'sliders', y: 448 }
];
for (var f = 0; f < foot.length; f++) {
  var fr = card(p, 8, foot[f].y, 372, 42, { fill: null, border: false, r: 8 });
  var ic = card(fr, 10, 8, 26, 26, { fill: '#121212', border: '#242424', r: 7 });
  svgIcon(ic, foot[f].icon, 6, 6, 14, C.ink2);
  T(fr, 48, 13.5, foot[f].label, { size: 12, fw: 'm', color: C.ink, lh: 15 });
  svgIcon(fr, 'chevron-right', 372 - 12 - 14, 14, 14, '#4A4A4A');
}
