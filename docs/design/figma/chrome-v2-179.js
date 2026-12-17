/* CD-179 · Topbar — command search open (v2 alignment) */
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
var root = newScreen(page, 'CD-179 · Topbar — command search open', 1500);
sidebar20v2(root, 'Runs');
topbar20v2(root, {
  active: 'Runs',
  crumbs: [{ label: 'Runs', icon: 'play-circle' }, { label: 'run_9f3k2a', mono: true }],
  search: { active: true, focus: true, text: 'failed runs in production', caret: true },
  bell: { count: 3 }
});
runsContent20(root);
fadeBelowTopbar(root);
dimContent(root, 0.66);

var p = popover2(root, 506, 72, 640, 764);
svgIcon(p, 'search', 18, 19, 18, C.ink2);
var q = T(p, 46, 19, 'failed runs in production', { size: 14, fw: 'm', color: C.ink, lh: 18 });
rect(p, 46 + Math.round(q.width) + 3, 19, 1.5, 18, C.ink);
kb2(p, 640 - 16 - 34, 18, 'esc', { w: 34 });
hline(p, 0, 56, 640, '#1F1F1F');

var groups = [
  { label: 'Pages', rows: [
    { icon: 'play-circle', title: 'Runs', meta: 'Filtered to failed · production', selected: true, kbd: '↵' },
    { icon: 'list', title: 'Queues', meta: '6 queues · billing has 4 waiting' }
  ] },
  { label: 'Runs', rows: [
    { icon: 'alert-triangle', tone: 'failed', title: 'run_9f3k2a · Generate invoice PDF', meta: 'Failed after 3 attempts · 4m ago' },
    { icon: 'alert-triangle', tone: 'failed', title: 'run_8c1d04 · Sync Stripe payouts', meta: 'Failed after 3 attempts · 12m ago' }
  ] },
  { label: 'Queues', rows: [
    { icon: 'list', title: 'billing', meta: '1 failed run · 4 waiting · 2 workers' }
  ] },
  { label: 'Workers', rows: [
    { icon: 'server', title: 'worker-eu-03', meta: 'Last seen 8s ago · 2 runs running' }
  ] },
  { label: 'Actions', rows: [
    { icon: 'rotate-ccw', title: 'Replay 7 failed runs', meta: 'Preview the batch before anything starts' },
    { icon: 'pause', title: 'Pause queue billing', meta: 'Stop starting new runs in billing' },
    { icon: 'file-text', title: 'View failure logs', meta: 'Open the last 24 hours of failed attempts' }
  ] },
  { label: 'Recent', rows: [
    { icon: 'clock', title: 'Queues › billing', meta: 'Visited 18 minutes ago' },
    { icon: 'clock', title: 'Workers › worker-eu-03', meta: 'Visited 1 hour ago' }
  ] }
];
var y = 64;
for (var g = 0; g < groups.length; g++) {
  sectionLabel2(p, 16, y, groups[g].label.toUpperCase(), { size: 9.5 });
  y += 24;
  for (var r = 0; r < groups[g].rows.length; r++) {
    var row = groups[g].rows[r];
    var rf = card(p, 8, y, 624, 40, { fill: row.selected ? '#181818' : null, border: row.selected ? '#2C2C2C' : false, r: 8 });
    var tone = row.tone ? ROW_TONE[row.tone] : null;
    var tile = card(rf, 8, 7, 26, 26, { fill: tone ? tone[0] : '#121212', border: tone ? tone[1] : '#242424', r: 7 });
    svgIcon(tile, row.icon, 6, 6, 14, tone ? tone[2] : C.ink2);
    T(rf, 44, 5.5, row.title, { size: 12, fw: row.selected ? 'sb' : 'm', color: C.ink, lh: 15 });
    T(rf, 44, 21.5, row.meta, { size: 10.5, color: C.muted, lh: 13 });
    if (row.kbd) kb2(rf, 624 - 10 - 26, 10, row.kbd, { w: 26 });
    else svgIcon(rf, 'chevron-right', 624 - 12 - 14, 13, 14, '#3E3E3E');
    y += 40;
  }
  y += 8;
}
var fy = 764 - 44;
hline(p, 0, fy, 640, '#1F1F1F');
kb2(p, 16, fy + 12, '↑↓', { w: 26 });
T(p, 48, fy + 15.5, 'Navigate', { size: 10.5, color: C.muted, lh: 13 });
kb2(p, 112, fy + 12, '↵', { w: 24 });
T(p, 142, fy + 15.5, 'Open', { size: 10.5, color: C.muted, lh: 13 });
kb2(p, 186, fy + 12, 'esc', { w: 30 });
T(p, 222, fy + 15.5, 'Close', { size: 10.5, color: C.muted, lh: 13 });
rtext2(p, 632 - 18, fy + 15.5, 'Search docs', { size: 10.5, color: C.ink2, lh: 13 });
svgIcon(p, 'arrow-up-right', 632 - 14, fy + 16, 13, C.muted);
