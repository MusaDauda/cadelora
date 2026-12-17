/* CD-185 · Notification center — full page (v2 alignment) */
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
var root = newScreen(page, 'CD-185 · Notification center — full page', 10500);
sidebar20v2(root, 'Notifications');
topbar20v2(root, {
  crumbs: [{ label: 'Notifications', icon: 'bell' }],
  bell: { count: 3 }
});
pageTitle20v2(root, 'Notifications', 'Approvals, failed runs, usage, and team activity in Acme Production.', [
  { label: 'Notification settings', w: 166, icon: 'sliders' },
  { label: 'Mark all read', w: 126, icon: 'check-check' }
]);
tabRow20v2(root, [
  { label: 'All', count: 12 }, { label: 'Unread', count: 3 }, { label: 'Approvals', count: 2 },
  { label: 'Failures', count: 4 }, { label: 'Usage', count: 1 }, { label: 'Team', count: 2 }
], 'All', 134);

/* Bulk action bar */
var bar = card(root, 236, 172, 800, 42, { fill: '#0D0D0D', border: '#262626', r: 9 });
checkbox(bar, 14, 13, true);
T(bar, 40, 13.5, '2 selected', { size: 11.5, fw: 'm', color: C.ink, lh: 15 });
vline(bar, 116, 10, 22, '#262626');
svgIcon(bar, 'check', 130, 14, 14, C.ink2); T(bar, 150, 13.5, 'Mark as read', { size: 11.5, color: C.ink2, lh: 15 });
svgIcon(bar, 'archive', 252, 14, 14, C.ink2); T(bar, 272, 13.5, 'Archive', { size: 11.5, color: C.ink2, lh: 15 });
svgIcon(bar, 'clock', 346, 14, 14, C.ink2); T(bar, 366, 13.5, 'Snooze', { size: 11.5, color: C.ink2, lh: 15 });
rtext2(bar, 800 - 14, 14, 'Clear selection', { size: 11, color: C.muted, lh: 14 });

/* Main list */
var list = card(root, 236, 228, 800, 616, { fill: C.card, border: C.hair, r: 10, clip: true });
var rows = [
  { grp: 'TODAY', logo: null, tone: 'failed', icon: 'alert-triangle', checked: true, unread: true, selected: true, title: 'Run run_9f3k2a failed after 3 attempts', body: 'Generate invoice PDF in billing. 2 attempts remain. Review the failure before replaying.', time: '2 min ago', action: 'Review run →', btn: 'Replay' },
  { tone: 'retry', icon: 'shield-check', checked: true, unread: true, title: 'Refund $420.00 is waiting for approval', body: 'Requested by Dana Whitfield. Expires in 22 hours.', time: '31 min ago', action: 'Review approval →' },
  { tone: 'failed', icon: 'server', unread: true, title: 'Worker worker-eu-03 stopped reporting', body: '2 runs are waiting in eu-west. Last heartbeat 14 minutes ago.', time: '14 min ago', action: 'View worker →' },
  { grp: 'EARLIER THIS WEEK', logo: 'claude', title: 'Claude finished a summary of 12 failed runs', body: 'Shared by Priya Raman in billing.', time: '2 hr ago', action: 'Open summary →' },
  { tone: 'running', icon: 'pulse', title: "You've used 68% of this month's runs", body: '34,120 of 50,000 runs. Resets on Jan 1.', time: 'Yesterday', action: 'View usage →' },
  { logo: 'github', title: 'GitHub issue #482 was assigned to you', body: 'Worker reconnects in eu-west · infra.', time: 'Yesterday', action: 'Open issue →' },
  { tone: 'neutral', icon: 'users', title: 'Dana Whitfield joined Acme Production', body: 'Accepted your invite as an Admin.', time: 'Mon', action: 'View members →' }
];
var y = 0;
for (var i = 0; i < rows.length; i++) {
  var d = rows[i];
  if (d.grp) {
    rect(list, 0, y, 800, 30, C.sunken);
    hline(list, 0, y + 30, 800, C.hair);
    sectionLabel2(list, 16, y + 9, d.grp, { size: 9.5 });
    y += 30;
  }
  if (d.selected) rect(list, 0, y, 800, 75, '#0E0E0E');
  if (i > 0 && !d.grp) hline(list, 0, y, 800, '#141414');
  checkbox(list, 16, y + 20, !!d.checked);
  if (d.logo) {
    logoTile(list, d.logo || d.logo, 48, y + 13, 30);
  } else {
    var tone = ROW_TONE[d.tone] || ROW_TONE.queued;
    var tile = card(list, 48, y + 13, 30, 30, { fill: tone[0], border: tone[1], r: 8 });
    svgIcon(tile, d.icon, 7, 7, 16, tone[2]);
  }
  T(list, 92, y + 10, d.title, { size: 12.5, fw: 'sb', color: C.ink, lh: 16 });
  T(list, 92, y + 28, d.body, { size: 11, color: C.ink2, w: 600, lh: 15 });
  var tt = T(list, 92, y + 50, d.time, { size: 9.5, mono: true, color: C.muted, lh: 12 });
  T(list, 92 + Math.round(tt.width) + 14, y + 49, d.action, { size: 11, fw: 'sb', color: C.ink, lh: 14 });
  if (d.unread) circle(list, 800 - 22, y + 15, 6, C.ink);
  if (d.btn) btn2(list, 800 - 16 - 68, y + 41, d.btn, { w: 68, h: 32, size: 11.5 });
  y += 75;
}
hline(list, 0, y, 800, C.hair);
ctext2(list, 400, y + 8, 'Load earlier notifications', { size: 11, fw: 'm', color: C.ink2, lh: 15 });

/* Right rail */
var pref = card(root, 1052, 228, 360, 312, { fill: C.card, border: C.hair, r: 10 });
T(pref, 16, 16, 'Preferences', { size: 13, fw: 'sb', color: C.ink, lh: 16 });
T(pref, 16, 36, 'Choose what reaches you.', { size: 11, color: C.muted, lh: 14 });
var prefs = [
  ['Failed runs', 'When a run fails after all retries.', true],
  ['Approvals', 'When someone requests your approval.', true],
  ['Usage limits', 'At 80% and 100% of monthly limits.', true],
  ['Team activity', 'Invites, role changes, and new members.', false]
];
for (var p2 = 0; p2 < prefs.length; p2++) {
  var py = 66 + p2 * 46;
  if (p2 > 0) hline(pref, 16, py - 4, 328, '#161616');
  T(pref, 16, py + 2, prefs[p2][0], { size: 11.5, fw: 'm', color: C.ink, lh: 15 });
  T(pref, 16, py + 20, prefs[p2][1], { size: 10.5, color: C.muted, lh: 13 });
  toggle(pref, 360 - 16 - 36, py + 8, prefs[p2][2]);
}
hline(pref, 16, 260, 328, '#161616');
T(pref, 16, 274, 'Notification settings →', { size: 11, fw: 'm', color: C.ink2, lh: 14 });

var ch = card(root, 1052, 556, 360, 148, { fill: C.card, border: C.hair, r: 10 });
T(ch, 16, 16, 'Channels', { size: 13, fw: 'sb', color: C.ink, lh: 16 });
svgIcon(ch, 'mail', 16, 52, 15, C.ink2);
T(ch, 42, 52, 'Email', { size: 11.5, color: C.ink2, lh: 15 });
rtext2(ch, 344, 52.5, 'musa@acme.io', { size: 11, color: C.muted, lh: 14 });
hline(ch, 16, 78, 328, '#161616');
logoTile(ch, 'slack', 16, 86, 22, { r: 6 });
T(ch, 46, 89.5, 'Slack', { size: 11.5, color: C.ink2, lh: 15 });
rtext2(ch, 344, 90, '#billing-alerts', { size: 11, color: C.muted, lh: 14 });
hline(ch, 16, 116, 328, '#161616');
svgIcon(ch, 'webhook', 16, 122, 15, C.ink2);
T(ch, 42, 122, 'Webhooks', { size: 11.5, color: C.ink2, lh: 15 });
rtext2(ch, 344, 122.5, '2 endpoints', { size: 11, color: C.muted, lh: 14 });

var q = card(root, 1052, 720, 360, 124, { fill: C.card, border: C.hair, r: 10 });
T(q, 16, 16, 'Quiet hours', { size: 13, fw: 'sb', color: C.ink, lh: 16 });
toggle(q, 360 - 16 - 36, 14, true);
T(q, 16, 46, '22:00 – 07:00 · UTC+01:00', { size: 11.5, fw: 'm', color: C.ink, lh: 15 });
T(q, 16, 66, 'Approvals still notify you during quiet hours.', { size: 10.5, color: C.muted, w: 320, lh: 13 });
T(q, 16, 96, 'Change schedule →', { size: 11, fw: 'm', color: C.ink2, lh: 14 });
fadeBelowTopbar(root);
