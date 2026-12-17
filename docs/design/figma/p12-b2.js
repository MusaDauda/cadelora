/* Page 12 — Global: CD-106..CD-108 */
var page = figma.root.children.find(function (p) { return p.name === '12 - Global'; });
await figma.setCurrentPageAsync(page);
await loadFonts();

/* CD-106 · Conflict (409) */
var f106 = newScreen(page, 'CD-106 · Conflict (409)', 3000);
drawRunsUnderlay(f106);
pScrim(f106, 0.78);
var m106 = pModal(f106, 410, 196, 620, 412, { name: 'Conflict dialog' });
var mt106 = card(m106, 28, 28, 42, 42, { fill: ST.retry.bg, border: ST.retry.bd, r: 10 });
pIcon(mt106, 'alert-triangle', 10, 10, 22, C.retry);
pTxt(m106, 84, 24, 'This run was already replayed', { size: 18, lh: 24, fw: 'sb', color: C.ink, ls: -0.2 });
pTxt(m106, 84, 50, 'The run changed on the server.', { size: 12, lh: 16, color: C.muted });
pIcon(m106, 'x', 574, 30, 18, C.muted);
pTxt(m106, 28, 92, 'run_9f3k…c21a changed while you were reviewing it. Your replay was not applied and nothing was charged.', { size: 12, lh: 18, color: C.ink2, w: 564 });
var cb106 = card(m106, 28, 136, 564, 136, { fill: C.sunken, border: C.hair, r: 8 });
pTxt(cb106, 16, 12, 'You saw', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pTxt(cb106, 286, 12, 'Now', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
vline(cb106, 268, 12, 108, C.hair);
pChip(cb106, 16, 34, 'Failed', 'failed', 'alert-triangle');
pTxt(cb106, 16, 68, 'attempt 5 of 5 · ended 14:31:58 UTC', { size: 11, lh: 16, color: C.ink2 });
pTxt(cb106, 16, 86, 'Replayed 0 times', { size: 11, lh: 16, color: C.muted });
pIcon(cb106, 'arrow-right', 246, 44, 16, C.muted);
pChip(cb106, 286, 34, 'Queued', 'cancelled', 'clock');
pTxt(cb106, 286, 68, 'Replay #1 · queued by Musa Okafor', { size: 11, lh: 16, color: C.ink2 });
pTxt(cb106, 286, 86, 'Queued 12s ago · attempt 0 of 5', { size: 11, lh: 16, color: C.muted });
hline(cb106, 0, 104, 564, C.hair);
pTxt(cb106, 16, 114, 'This run changed while you were viewing it. Reload to see the latest version.', { size: 11, lh: 16, mono: true, color: C.muted, w: 532 });
pIcon(m106, 'info', 28, 290, 14, C.muted);
pTxt(m106, 48, 288, 'Nothing was changed. This conflict was recorded in the audit log.', { size: 11, lh: 16, color: C.muted });
hline(m106, 0, 326, 620, C.hair);
pBtn(m106, 28, 348, 'Copy run ID', { icon: 'copy', h: 36 });
var close106 = pBtn(m106, 0, 348, 'Close', { h: 36 });
var view106 = pBtn(m106, 0, 348, 'View queued run', { v: 'primary', icon: 'arrow-right', h: 36 });
view106.x = 592 - view106.width;
close106.x = view106.x - 8 - close106.width;

/* CD-107 · Keyboard HUD */
var f107 = newScreen(page, 'CD-107 · Keyboard HUD', 4500);
drawRunsUnderlay(f107);
pScrim(f107, 0.8);
var m107 = pModal(f107, 310, 92, 820, 740, { name: 'Keyboard shortcuts dialog' });
pTxt(m107, 28, 22, 'Keyboard shortcuts', { size: 18, lh: 24, fw: 'sb', color: C.ink, ls: -0.2 });
pTxt(m107, 28, 50, 'Press ? any time to open this cheatsheet.', { size: 12, lh: 16, color: C.muted });
pIcon(m107, 'x', 774, 28, 18, C.muted);
hline(m107, 0, 80, 820, C.hair);
pField(m107, 28, 94, 764, 'Search shortcuts...', { icon: 'search', h: 36, placeholder: true, right: 'esc' });
function keyRow(parent, x, y, keys, desc) {
  var cx = x;
  keys.forEach(function (k) {
    if (k === 'then') { pTxt(parent, cx + 2, y + 2, 'then', { size: 11, lh: 16, color: C.muted }); cx += 28; }
    else { var kb = pKbd(parent, cx, y, k, { h: 20, size: 11 }); cx += kb.width + 4; }
  });
  pTxt(parent, x + 130, y + 2, desc, { size: 12, lh: 16, color: C.ink2 });
}
pTxt(m107, 28, 150, 'Navigation', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.8 });
[['⌘', 'K'], ['G', 'then', 'R'], ['G', 'then', 'S'], ['G', 'then', 'Q'], ['G', 'then', 'W'], ['G', 'then', 'U'], ['G', 'then', ',']].forEach(function (keys, i) {
  var desc = ['Command palette', 'Go to Runs', 'Go to Schedules', 'Go to Queues', 'Go to Workers', 'Usage & billing', 'Settings'][i];
  keyRow(m107, 28, 170 + i * 30, keys, desc);
});
pTxt(m107, 28, 398, 'Lists', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.8 });
[[['J', '/', 'K'], 'Move down / up'], [['X'], 'Select row'], [['⌘', 'A'], 'Select all'], [['⇧', 'Click'], 'Select range'], [['Esc'], 'Clear selection']].forEach(function (r, i) { keyRow(m107, 28, 418 + i * 30, r[0], r[1]); });
pTxt(m107, 426, 150, 'Actions', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.8 });
[[['R'], 'Replay selected run'], [['C'], 'Cancel selected run'], [['/'], 'Focus search'], [['N'], 'New schedule'], [['E'], 'Export CSV'], [['⌘', 'Enter'], 'Open in new tab']].forEach(function (r, i) { keyRow(m107, 426, 170 + i * 30, r[0], r[1]); });
pTxt(m107, 426, 368, 'General', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.8 });
[[['?'], 'Keyboard shortcuts'], [['⌘', 'B'], 'Toggle sidebar'], [['T'], 'Toggle theme'], [['Esc'], 'Close dialog or panel']].forEach(function (r, i) { keyRow(m107, 426, 388 + i * 30, r[0], r[1]); });
pTxt(m107, 426, 526, 'Run detail', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.8 });
[[['L'], 'Live logs'], [['P'], 'Payload'], [['A'], 'Files'], [['[', '/', ']'], 'Previous / next attempt']].forEach(function (r, i) { keyRow(m107, 426, 546 + i * 30, r[0], r[1]); });
hline(m107, 0, 682, 820, C.hair);
pTxt(m107, 28, 696, 'Shortcuts are disabled while typing in a field. Press ? to reopen.', { size: 11, lh: 16, color: C.muted });
pTxt(m107, 0, 696, 'Customize shortcuts', { size: 12, lh: 16, fw: 'sb', color: C.ink2, w: 220, align: 'RIGHT' }).x = 572;

/* CD-108 · Empty states set */
var f108 = newScreen(page, 'CD-108 · Empty states set', 6000);
pShell(f108, null, [{ label: 'Empty states', icon: 'inbox' }]);
pTxt(f108, 236, 72, 'Empty states', { size: 24, lh: 32, fw: 'sb', color: C.ink, ls: -0.4 });
pTxt(f108, 236, 106, 'Reusable empty states for first use, filters, selection, permissions, errors, and all-caught-up moments.', { size: 13, lh: 20, color: C.ink2, w: 980 });
var cards = [
  { tag: '01 · First use', icon: 'play-circle', tone: 'cancelled', title: 'Nothing has run yet', body: 'Run a task or wait for a schedule to fire. Runs will appear here with live status and timing.', btns: [['Run a task', 'primary', 'play'], ['View docs', 'secondary', 'book']], used: 'Runs · first run' },
  { tag: '02 · Filtered empty', icon: 'search', tone: 'cancelled', chips: ['Failed ×', 'payments ×', 'Last 24h ×'], title: 'No runs match these filters', body: 'Try removing a filter or widening the time range to the last 7 days.', btns: [['Clear all filters', 'secondary', 'x']], used: 'Runs · filtered' },
  { tag: '03 · No selection', icon: 'box', tone: 'cancelled', title: 'Select runs to take action', body: 'Choose up to 100 runs to replay, cancel, or export. Your selection stays while you page.', btns: [['Select all 1,284', 'secondary', 'check']], used: 'Runs · bulk select' },
  { tag: '04 · Forbidden', icon: 'lock', tone: 'unknown', chip: 'Forbidden', title: "You don't have access to Queues", body: 'Ask an owner for access to Queues in Acme Production, or request access below.', btns: [['Request access', 'secondary', 'mail']], used: 'Queues · permission' },
  { tag: '05 · Error', icon: 'wifi-off', tone: 'retry', meta: 'Request timed out after 10s', title: "We couldn't load workers", body: "The API didn't respond in time. Your data is safe. Check the status page or try again.", btns: [['Retry', 'primary', 'refresh'], ['Status page', 'secondary', 'external-link']], used: 'Workers · request failed' },
  { tag: '06 · All caught up', icon: 'bell', tone: 'success', title: "You're all caught up", body: 'New failures, spend alerts, and worker warnings will show up here.', btns: [['Notification settings', 'secondary', 'sliders']], used: 'Notifications · empty' }
];
cards.forEach(function (cd, i) {
  var col = i % 3, row = Math.floor(i / 3);
  var cx = 236 + col * 399, cy = 160 + row * 360, cw = 378, ch = 336;
  var f = card(f108, cx, cy, cw, ch, { fill: C.card, border: C.hair, r: 10 });
  pTxt(f, 20, 18, cd.tag, { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.8 });
  var st = ST[cd.tone] || ST.cancelled;
  var tile = card(f, (cw - 56) / 2, 56, 56, 56, { fill: st.bg, border: st.bd, r: 14 });
  pIcon(tile, cd.icon, 15, 15, 26, st.c);
  var ty = 136, by = 162;
  if (cd.chips) {
    ty = 162; by = 186;
    var ws = cd.chips.map(function (c) { return Math.ceil(c.length * 6.6) + 12; });
    var total = ws[0] + ws[1] + ws[2] + 16;
    var sx = (cw - total) / 2;
    cd.chips.forEach(function (c, k) { pTag(f, sx, 120, c, { h: 24, color: C.ink2 }); sx += ws[k] + 8; });
  }
  if (cd.chip) {
    ty = 162; by = 186;
    var cp = pChip(f, 0, 120, cd.chip, 'unknown', 'lock');
    cp.x = (cw - cp.width) / 2;
  }
  if (cd.meta) {
    ty = 162; by = 186;
    pTxt(f, 0, 124, cd.meta, { size: 11, lh: 16, mono: true, color: C.muted, w: cw, align: 'CENTER' });
  }
  pTxt(f, 20, ty, cd.title, { size: 15, lh: 22, fw: 'sb', color: C.ink, w: cw - 40, align: 'CENTER' });
  pTxt(f, 36, by, cd.body, { size: 12, lh: 18, color: C.muted, w: cw - 72, align: 'CENTER' });
  var made = cd.btns.map(function (b) { return pBtn(f, 0, 268, b[0], { v: b[1], icon: b[2], h: 34 }); });
  var totalW = 0; made.forEach(function (b, k) { totalW += b.width + (k ? 8 : 0); });
  var bx = (cw - totalW) / 2;
  made.forEach(function (b) { b.x = bx; bx += b.width + 8; });
  pTxt(f, 0, 314, 'Used in: ' + cd.used, { size: 11, lh: 16, mono: true, color: C.muted, w: cw, align: 'CENTER' });
});

return 'built CD-106..108';
