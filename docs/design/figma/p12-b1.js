/* Page 12 — Global: CD-104..CD-105 */
var page = figma.root.children.find(function (p) { return p.name === '12 - Global'; });
await figma.setCurrentPageAsync(page);
await loadFonts();

/* CD-104 · Command palette */
var f104 = newScreen(page, 'CD-104 · Command palette', 0);
drawRunsUnderlay(f104);
pScrim(f104, 0.76);
var pal = pModal(f104, 340, 78, 760, 642, { name: 'Command palette' });
pIcon(pal, 'search', 20, 18, 18, C.ink2);
var q104 = pTxt(pal, 48, 15, 'replay run_9f3k', { size: 15, lh: 22, color: C.ink });
rect(pal, 48 + Math.round(q104.width) + 2, 15, 2, 22, C.focus);
pTxt(pal, 0, 19, 'Clear', { size: 11, lh: 16, color: C.muted, w: 44, align: 'RIGHT' }).x = 652;
pKbd(pal, 706, 16, 'esc', { h: 22, size: 11 });
hline(pal, 0, 56, 760, C.hair);
var ptabs = [['All', null, 20], ['Runs', '3', 72], ['Queues', '2', 144], ['Workers', '1', 232], ['Schedules', '1', 324]];
ptabs.forEach(function (t) {
  var on = t[0] === 'All';
  pTxt(pal, t[2], 68, t[0], { size: 12, lh: 16, fw: on ? 'sb' : 'm', color: on ? C.ink : C.ink2 });
  if (t[1]) pTxt(pal, t[2] + t[0].length * 6.6 + 8, 68, t[1], { size: 11, lh: 16, color: C.muted });
  if (on) rect(pal, t[2], 92, Math.round(t[0].length * 6.6), 2, C.ink, { r: 1 });
});
hline(pal, 0, 96, 760, C.hair);
pTxt(pal, 20, 104, 'Quick actions', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.8 });
var q1 = card(pal, 8, 124, 744, 48, { fill: C.hover, border: C.strong, r: 8 });
var qi1 = card(q1, 10, 10, 28, 28, { fill: C.raised, border: C.strong, r: 6 });
pIcon(qi1, 'refresh', 7, 7, 14, C.ink);
pTxt(q1, 50, 6, 'Replay run_9f3k…c21a', { size: 13, lh: 18, fw: 'm', color: C.ink });
pTxt(q1, 50, 26, 'Retry a failed run with the same payload · payments', { size: 11, lh: 16, color: C.muted });
pKbd(q1, 706, 13, '↵', { h: 22, size: 11 });
var q2 = card(pal, 8, 176, 744, 48, { fill: null, border: false, r: 8 });
var qi2 = card(q2, 10, 10, 28, 28, { fill: '#121212', border: C.hair, r: 6 });
pIcon(qi2, 'x-circle', 7, 7, 14, C.ink2);
pTxt(q2, 50, 6, 'Cancel run_9f3k…c21a', { size: 13, lh: 18, fw: 'm', color: C.ink });
pTxt(q2, 50, 26, 'Stop a running run', { size: 11, lh: 16, color: C.muted });
pKbd(q2, 692, 13, '⌘↵', { h: 22, size: 11 });
pTxt(pal, 20, 238, 'Runs', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.8 });
pTxt(pal, 0, 238, '3 matches', { size: 11, lh: 16, color: C.muted, w: 120, align: 'RIGHT' }).x = 620;
var runRows = [['run_9f3k…c21a', 'send_invoice', 'Failed', 'failed', 'alert-triangle', 'payments', '31m ago'], ['run_9f3k2…b8e1', 'send_invoice', 'Succeeded', 'success', 'check-circle', 'payments', '2h ago'], ['run_7c1a…0d22', 'send_invoice', 'Running', 'running', 'loader', 'payments', '12s ago']];
runRows.forEach(function (r, i) {
  var ry = 258 + i * 46;
  if (i) hline(pal, 16, ry, 728, '#141414');
  pTxt(pal, 20, ry + 14, r[0], { size: 11, lh: 16, mono: true, color: C.ink });
  pTxt(pal, 180, ry + 14, r[1], { size: 12, lh: 16, color: C.ink2 });
  pChip(pal, 310, ry + 11, r[2], r[3], r[4]);
  pTxt(pal, 450, ry + 14, r[5], { size: 11, lh: 16, color: C.muted });
  pTxt(pal, 0, ry + 14, r[6], { size: 11, lh: 16, color: C.muted, w: 130, align: 'RIGHT' }).x = 610;
});
pTxt(pal, 20, 402, 'Queries', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.8 });
[['Failed in payments · last 24h', 'Saved query'], ['My runs · last 7 days', 'Saved query']].forEach(function (r, i) {
  var qy = 422 + i * 38;
  if (i) hline(pal, 16, qy, 728, '#141414');
  pIcon(pal, 'filter', 20, qy + 11, 14, C.muted);
  pTxt(pal, 46, qy + 10, r[0], { size: 12, lh: 16, color: C.ink });
  pTxt(pal, 0, qy + 10, r[1], { size: 11, lh: 16, color: C.muted, w: 120, align: 'RIGHT' }).x = 620;
});
pTxt(pal, 20, 506, 'Go to', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.8 });
[['list', 'Queues → payments', '6 queues'], ['server', 'Workers → worker-w-07', 'Healthy']].forEach(function (r, i) {
  var gy = 526 + i * 38;
  if (i) hline(pal, 16, gy, 728, '#141414');
  pIcon(pal, r[0], 20, gy + 11, 14, C.muted);
  pTxt(pal, 46, gy + 10, r[1], { size: 12, lh: 16, color: C.ink });
  pTxt(pal, 0, gy + 10, r[2], { size: 11, lh: 16, color: C.muted, w: 120, align: 'RIGHT' }).x = 620;
});
hline(pal, 0, 598, 760, C.hair);
var kx = 16;
var k1 = pKbd(pal, kx, 610, '↑', { h: 22, size: 11 }); kx += k1.width + 2;
var k2 = pKbd(pal, kx, 610, '↓', { h: 22, size: 11 }); kx += k2.width + 8;
pTxt(pal, kx, 612, 'Navigate', { size: 11, lh: 16, color: C.muted }); kx += 64;
var k3 = pKbd(pal, kx, 610, '↵', { h: 22, size: 11 }); kx += k3.width + 8;
pTxt(pal, kx, 612, 'Open', { size: 11, lh: 16, color: C.muted }); kx += 44;
var k4 = pKbd(pal, kx, 610, '⌘↵', { h: 22, size: 11 }); kx += k4.width + 8;
pTxt(pal, kx, 612, 'New tab', { size: 11, lh: 16, color: C.muted }); kx += 58;
var k5 = pKbd(pal, kx, 610, 'esc', { h: 22, size: 11 }); kx += k5.width + 8;
pTxt(pal, kx, 612, 'Close', { size: 11, lh: 16, color: C.muted });
pTxt(pal, 0, 612, '1,284 runs · 9 schedules · 6 queues', { size: 11, lh: 16, color: C.muted, w: 324, align: 'RIGHT' }).x = 416;

/* CD-105 · Notifications */
var f105 = newScreen(page, 'CD-105 · Notifications', 1500);
pShell(f105, 'Notifications', [{ label: 'Notifications', icon: 'bell' }]);
pHeader(f105, {
  title: 'Notifications',
  sub: 'Approvals, failed runs, usage, and team activity in Acme Production.',
  actions: [{ label: 'Notification settings', v: 'secondary', icon: 'sliders' }, { label: 'Mark all read', v: 'secondary', icon: 'check-check' }]
});
pTabs(f105, [{ label: 'All', count: '12' }, { label: 'Unread', count: '3' }, { label: 'Approvals', count: '2' }, { label: 'Failures', count: '4' }, { label: 'Usage', count: '1' }, { label: 'Team', count: '2' }], 'All', 136);
var bar105 = card(f105, 236, 182, 792, 44, { fill: C.card, border: C.hair, r: 10 });
pCheck(bar105, 14, 14, true);
pTxt(bar105, 40, 14, '2 selected', { size: 12, lh: 16, fw: 'm', color: C.ink });
pBtn(bar105, 116, 8, 'Mark as read', { v: 'ghost', icon: 'check', h: 28, size: 11 });
pBtn(bar105, 232, 8, 'Archive', { v: 'ghost', icon: 'archive', h: 28, size: 11 });
pBtn(bar105, 316, 8, 'Snooze', { v: 'ghost', icon: 'clock', h: 28, size: 11 });
pTxt(bar105, 0, 14, 'Clear selection', { size: 11, lh: 16, color: C.muted, w: 120, align: 'RIGHT' }).x = 652;
var list105 = card(f105, 236, 242, 792, 616, { fill: C.card, border: C.hair, r: 10, clip: true });
function notifRow(parent, y, h, o) {
  if (o.selected) rect(parent, 0, y, 792, h, '#0C0C0C', { r: 0 });
  hline(parent, 0, y + h, 792, '#141414');
  pCheck(parent, 16, y + 18, !!o.selected);
  if (o.logo) pLogoBox(parent, o.logo, 44, y + 14, 36, { color: o.logoColor });
  else {
    var st = ST[o.tone] || ST.info;
    var tile = card(parent, 44, y + 14, 36, 36, { fill: st.bg, border: st.bd, r: 9 });
    pIcon(tile, o.icon, 9, 9, 18, st.c);
  }
  pTxt(parent, 96, y + 10, o.title, { size: 13, lh: 18, fw: 'm', color: C.ink, w: 520 });
  pTxt(parent, 0, y + 12, o.time, { size: 11, lh: 16, color: C.muted, w: 120, align: 'RIGHT' }).x = 624;
  if (o.unread) circle(parent, 754, y + 15, 6, C.focus);
  pTxt(parent, 96, y + 30, o.body, { size: 12, lh: 17, color: C.ink2, w: 560 });
  var ly = h >= 88 ? 72 : 50;
  var lk = pTxt(parent, 96, y + ly, o.link, { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
  if (o.action) pTxt(parent, 96 + Math.round(lk.width) + 20, y + ly, o.action, { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
}
pTxt(list105, 20, 14, 'Today', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.8 });
var ny = 32;
notifRow(list105, ny, 92, { selected: true, tone: 'failed', icon: 'alert-triangle', title: 'Run failed after 3 attempts', time: '4m ago', body: 'Generate invoice PDF failed with a 503 from the provider. 2 attempts remain. Review the failure before replaying.', link: 'Review run →', action: 'Replay', unread: true }); ny += 92;
notifRow(list105, ny, 92, { selected: true, tone: 'retry', icon: 'credit-card', title: 'Refund $420.00 is waiting for approval', time: '31m ago', body: 'Requested by Dana Whitfield. Expires in 22 hours.', link: 'Review approval →', unread: true }); ny += 92;
notifRow(list105, ny, 92, { tone: 'running', icon: 'server', title: 'Worker worker-w-03 stopped reporting', time: '14m ago', body: '2 runs are waiting in us-east-1. Last heartbeat 14 minutes ago.', link: 'View worker →', unread: true }); ny += 92;
pTxt(list105, 20, ny + 8, 'Earlier this week', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.8 });
ny += 28;
notifRow(list105, ny, 70, { logo: 'claude', logoColor: '#D97757', title: 'Claude finished a summary of 12 failed runs', time: '2h ago', body: 'Shared by Priya Raman in billing.', link: 'Open summary →' }); ny += 70;
notifRow(list105, ny, 70, { tone: 'running', icon: 'pulse', title: "You've used 68% of this month's worker-minutes", time: 'Yesterday', body: '34,120 of 50,000 worker-minutes. Resets on Jan 1, 2027.', link: 'View usage →' }); ny += 70;
notifRow(list105, ny, 70, { logo: 'github', title: 'GitHub issue #482 was assigned to you', time: 'Yesterday', body: 'Worker reconnects in us-west · infra.', link: 'Open issue →' }); ny += 70;
notifRow(list105, ny, 70, { tone: 'success', icon: 'user-plus', title: 'Dana Whitfield joined Acme Production', time: 'Mon', body: 'Accepted your invite as an Admin.', link: 'View members →' });
var pref = card(f105, 1044, 182, 368, 250, { fill: C.card, border: C.hair, r: 10 });
pTxt(pref, 16, 16, 'Preferences', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pTxt(pref, 16, 40, 'Choose what reaches you.', { size: 11, lh: 16, color: C.muted });
[['Failed runs', 'When a run fails after all retries', true], ['Approvals', 'When someone requests your approval', true], ['Usage limits', 'At 80% and 100% of monthly limits', true], ['Team activity', 'Invites, role changes, and new members', false]].forEach(function (r, i) {
  var ry = 66 + i * 40;
  pTxt(pref, 16, ry, r[0], { size: 12, lh: 16, fw: 'm', color: C.ink });
  pTxt(pref, 16, ry + 16, r[1], { size: 11, lh: 16, color: C.muted, w: 260 });
  pToggle(pref, 316, ry + 4, r[2]);
});
pTxt(pref, 16, 224, 'Notification settings →', { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
var ch105 = card(f105, 1044, 448, 368, 184, { fill: C.card, border: C.hair, r: 10 });
pTxt(ch105, 16, 16, 'Channels', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pIcon(ch105, 'mail', 16, 54, 16, C.ink2);
pTxt(ch105, 44, 54, 'Email', { size: 12, lh: 16, color: C.ink2 });
pTxt(ch105, 0, 54, 'musa@acme.io', { size: 11, lh: 16, color: C.muted, w: 160, align: 'RIGHT' }).x = 192;
pLogo(ch105, 'slack', 16, 90, 16, C.ink);
pTxt(ch105, 44, 90, 'Slack', { size: 12, lh: 16, color: C.ink2 });
pTxt(ch105, 0, 90, '#billing-alerts', { size: 11, lh: 16, color: C.muted, w: 160, align: 'RIGHT' }).x = 192;
pIcon(ch105, 'webhook', 16, 126, 16, C.ink2);
pTxt(ch105, 44, 126, 'Webhooks', { size: 12, lh: 16, color: C.ink2 });
pTxt(ch105, 0, 126, '2 endpoints', { size: 11, lh: 16, color: C.muted, w: 160, align: 'RIGHT' }).x = 192;
pTxt(ch105, 16, 156, 'Manage channels →', { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
var qh = card(f105, 1044, 648, 368, 146, { fill: C.card, border: C.hair, r: 10 });
pTxt(qh, 16, 16, 'Quiet hours', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pToggle(qh, 316, 14, true);
pTxt(qh, 16, 48, '22:00 – 07:00 · UTC+01:00', { size: 12, lh: 16, fw: 'm', color: C.ink2 });
pTxt(qh, 16, 70, 'Approvals still notify you during quiet hours.', { size: 11, lh: 16, color: C.muted });
pTxt(qh, 16, 112, 'Change schedule →', { size: 12, lh: 16, fw: 'sb', color: C.ink2 });

return 'built CD-104..105';
