/* Page 10 — Settings: CD-096..CD-099 */
var page = figma.root.children.find(function (p) { return p.name === '10 - Flow 08: Settings'; });
await figma.setCurrentPageAsync(page);
await loadFonts();

/* CD-096 · Erasure dry-run */
var f96 = settingsScreen(page, 'CD-096 · Erasure dry-run', 22500, 'Data & privacy', {
  title: 'Erasure request',
  sub: 'Preview exactly what will be removed before anything is deleted.',
  back: 'Data & privacy'
});
pStepper(f96, ['Subject', 'Preview', 'Confirm & erase'], 1, 198);
var strip96 = card(f96, 236, 240, 1176, 64, { fill: C.card, border: C.hair, r: 10 });
var st96 = card(strip96, 18, 15, 34, 34, { fill: C.sunken, border: C.hair, r: 8 });
pIcon(st96, 'user', 8, 8, 18, C.ink2);
pTxt(strip96, 68, 11, 'customer@example.com', { size: 13, lh: 18, fw: 'sb', color: C.ink });
pTxt(strip96, 68, 33, 'User ID usr_8c2e…41f9 · first seen Mar 4, 2026 · last active Dec 15, 2026', { size: 11, lh: 16, color: C.muted });
var pv96 = pChip(strip96, 0, 20, 'Preview · nothing deleted', 'running', 'eye'); pv96.x = 764 - pv96.width;
pTxt(strip96, 0, 24, 'Preview generated 14:36:08 UTC · valid 1 hour', { size: 11, lh: 16, color: C.muted, w: 380, align: 'RIGHT' }).x = 780;
var lc96 = card(f96, 236, 316, 760, 452, { fill: C.card, border: C.hair, r: 10, clip: true });
pTxt(lc96, 24, 18, 'This erasure will remove', { size: 16, lh: 24, fw: 'sb', color: C.ink });
pTxt(lc96, 24, 46, 'Counts are based on data linked to this email or user ID at 14:36 UTC.', { size: 12, lh: 16, color: C.muted });
[['Runs', '3,412', 'across 6 queues'], ['Log lines', '9,118', 'retained for 30 days'], ['Files', '2 files', '48.2 MB total'], ['Scheduled runs', '0', 'nothing to cancel']].forEach(function (t, i) {
  var tf = card(lc96, 24 + i * 180, 76, 170, 84, { fill: C.sunken, border: C.hair, r: 8 });
  pTxt(tf, 14, 12, t[0], { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.5 });
  pTxt(tf, 14, 30, t[1], { size: 20, lh: 26, fw: 'sb', color: C.ink, ls: -0.2 });
  pTxt(tf, 14, 60, t[2], { size: 11, lh: 16, color: C.muted });
});
var tb96 = card(lc96, 0, 180, 760, 272, { fill: '#070707', border: false, r: 0 });
hline(lc96, 0, 180, 760, C.hair);
pTableHead(lc96, [{ x: 24, label: 'Data' }, { x: 300, label: 'Records' }, { x: 430, label: 'Action' }, { x: 560, label: 'Details' }], 28, 180);
var rows96 = [
  ['Runs & attempts', '3,412', 'Delete', 'failed', 'x-circle', '6 queues · 30-day retention'],
  ['Logs & payloads', '9,118 lines', 'Delete', 'failed', 'x-circle', 'Includes request payloads'],
  ['Files', '2 files · 48.2 MB', 'Delete', 'failed', 'x-circle', 'Stored in us-east-1'],
  ['Schedules owned by subject', '0', 'None', 'cancelled', 'minus', 'No schedules match'],
  ['Webhook deliveries', '14', 'Delete', 'failed', 'x-circle', 'Endpoint URLs redacted'],
  ['Audit log entries', '6', 'Keep', 'cancelled', 'lock', 'Retained 1 year by policy'],
  ['Invoices & tax records', '3', 'Keep', 'cancelled', 'lock', 'Anonymized, kept 7 years']
];
rows96.forEach(function (r, i) {
  var ry = 208 + i * 32;
  pTxt(lc96, 24, ry + 8, r[0], { size: 12, lh: 16, color: C.ink });
  pTxt(lc96, 300, ry + 8, r[1], { size: 11, lh: 16, mono: true, color: C.ink2 });
  pChip(lc96, 430, ry + 4, r[2], r[3], r[4], { h: 24 });
  pTxt(lc96, 560, ry + 8, r[5], { size: 11, lh: 16, color: C.muted });
  if (i < rows96.length - 1) hline(lc96, 0, ry + 31, 760, '#141414');
});
var ra96 = card(f96, 1024, 316, 392, 234, { fill: C.card, border: C.hair, r: 10 });
pTxt(ra96, 16, 16, 'Subject', { size: 14, lh: 20, fw: 'sb', color: C.ink });
[['Email', 'customer@example.com', true], ['User ID', 'usr_8c2e…41f9', true], ['Workspace', 'Acme Production', false], ['First seen', 'Mar 4, 2026', false], ['Last active', 'Dec 15, 2026', false], ['Auth method', 'Email + passkey', false]].forEach(function (r, i) {
  var sy = 50 + i * 28;
  if (i) hline(ra96, 16, sy - 5, 360, '#141414');
  pTxt(ra96, 16, sy, r[0], { size: 11, lh: 16, color: C.muted });
  pTxt(ra96, 0, sy, r[1], { size: r[2] ? 11 : 12, lh: 16, mono: r[2], color: C.ink, w: 226, align: 'RIGHT' }).x = 150;
});
var rb96 = card(f96, 1024, 566, 392, 212, { fill: C.card, border: C.hair, r: 10 });
pTxt(rb96, 16, 16, 'When you confirm', { size: 14, lh: 20, fw: 'sb', color: C.ink });
[['Anonymize', 'Immediately · replaces identifying details with a secure code'], ['Schedule', '24-hour grace period · cancel any time'], ['Purge', 'Within 24 hours · receipt emailed to owners']].forEach(function (s, i) {
  var sy = 50 + i * 40;
  var n = card(rb96, 16, sy, 24, 24, { fill: C.sunken, border: C.strong, r: 12 });
  pTxt(n, 0, 4, String(i + 1), { size: 11, lh: 16, fw: 'sb', color: C.ink2, w: 24, align: 'CENTER' });
  pTxt(rb96, 50, sy - 2, s[0], { size: 12, lh: 16, fw: 'm', color: C.ink });
  pTxt(rb96, 50, sy + 16, s[1], { size: 11, lh: 16, color: C.muted, w: 326 });
});
hline(rb96, 16, 170, 360, C.hair);
pTxt(rb96, 16, 178, 'Only data linked to this subject is removed. Shared queues, settings, and other members are untouched.', { size: 11, lh: 14, color: C.muted, w: 360 });
pIcon(f96, 'info', 236, 788, 14, C.muted);
pTxt(f96, 256, 787, 'Nothing has been deleted yet. You can re-run this preview any time before confirming.', { size: 11, lh: 16, color: C.muted });
var c96 = pBtn(f96, 0, 780, 'Continue to confirmation', { v: 'primary', icon: 'arrow-right', h: 36 });
c96.x = 1412 - c96.width;
var x96 = pBtn(f96, 0, 780, 'Cancel', { h: 36 });
x96.x = c96.x - 8 - x96.width;
var r96 = pBtn(f96, 0, 780, 'Run preview again', { icon: 'refresh', h: 36 });
r96.x = x96.x - 8 - r96.width;

/* CD-097 · Erasure confirm */
var f97 = settingsScreen(page, 'CD-097 · Erasure confirm', 24000, 'Data & privacy', {
  title: 'Data & privacy',
  sub: 'Control what Acme Production keeps, export workspace data, and handle erasure requests.',
  actions: [{ label: 'Privacy policy', v: 'secondary', icon: 'external-link' }, { label: 'Start erasure request', v: 'danger', icon: 'trash' }]
});
drawPrivacyBase(f97);
pScrim(f97, 0.74);
var m97 = pModal(f97, 410, 170, 620, 540, { name: 'Confirm erasure dialog' });
var mt97 = card(m97, 28, 28, 42, 42, { fill: ST.failed.bg, border: ST.failed.bd, r: 10 });
pIcon(mt97, 'alert-triangle', 10, 10, 22, C.failed);
pTxt(m97, 84, 26, 'Confirm erasure', { size: 18, lh: 24, fw: 'sb', color: C.ink, ls: -0.2 });
pTxt(m97, 84, 52, 'This action cannot be undone.', { size: 12, lh: 16, color: C.muted });
pIcon(m97, 'x', 574, 30, 18, C.muted);
pTxt(m97, 28, 92, 'You are about to permanently erase data for customer@example.com. Runs are anonymized immediately and purged within 24 hours.', { size: 12, lh: 18, color: C.ink2, w: 564 });
var sb97 = card(m97, 28, 140, 564, 148, { fill: C.sunken, border: C.hair, r: 8 });
[['Subject', 'customer@example.com', true], ['Will remove', '3,412 runs · 9,118 log lines · 2 files', false], ['Will keep', '6 audit entries · 3 invoices (anonymized)', false], ['Grace period', '24 hours · cancel from Data & privacy', false]].forEach(function (r, i) {
  var sy = 12 + i * 34;
  if (i) hline(sb97, 16, sy - 6, 532, '#141414');
  pTxt(sb97, 16, sy, r[0], { size: 11, lh: 16, color: C.muted });
  pTxt(sb97, 132, sy, r[1], { size: r[2] ? 11 : 12, lh: 16, mono: r[2], color: C.ink, w: 416 });
});
pTxt(m97, 28, 308, 'Type Acme Production to confirm', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pField(m97, 28, 328, 564, 'Acme Production', { h: 40, size: 13, focus: true, check: true });
pTxt(m97, 28, 376, 'Matches workspace name · Acme Production', { size: 11, lh: 16, color: C.muted });
pCheck(m97, 28, 402, true);
pTxt(m97, 52, 401, 'I understand this data cannot be recovered.', { size: 12, lh: 16, color: C.ink2 });
pTxt(m97, 52, 421, 'A receipt will be emailed to all owners and recorded in the audit log.', { size: 11, lh: 16, color: C.muted });
hline(m97, 0, 452, 620, C.hair);
pIcon(m97, 'download', 28, 482, 14, C.ink2);
pTxt(m97, 48, 481, 'Download preview report', { size: 12, lh: 16, color: C.ink2 });
var er97 = pBtn(m97, 0, 472, 'Erase 3,412 runs', { v: 'dangerSolid', h: 38 });
er97.x = 592 - er97.width;
var ca97 = pBtn(m97, 0, 472, 'Cancel', { h: 38 });
ca97.x = er97.x - 8 - ca97.width;

/* CD-098 · Delete workspace */
var f98 = settingsScreen(page, 'CD-098 · Delete workspace', 25500, 'General', {
  title: 'Workspace settings',
  sub: 'Manage the workspace profile, region, and ownership for Acme Production.'
});
drawGeneralBase(f98);
pScrim(f98, 0.74);
var m98 = pModal(f98, 410, 170, 620, 552, { name: 'Delete workspace dialog' });
var mt98 = card(m98, 28, 28, 42, 42, { fill: ST.failed.bg, border: ST.failed.bd, r: 10 });
pIcon(mt98, 'alert-triangle', 10, 10, 22, C.failed);
pTxt(m98, 84, 26, 'Delete workspace', { size: 18, lh: 24, fw: 'sb', color: C.ink, ls: -0.2 });
pTxt(m98, 84, 52, 'Acme Production · 12 members · Pro plan', { size: 12, lh: 16, color: C.muted });
pIcon(m98, 'x', 574, 30, 18, C.muted);
pTxt(m98, 28, 92, 'This permanently deletes Acme Production and everything in it. Billing stops immediately. This cannot be undone.', { size: 12, lh: 18, color: C.ink2, w: 564 });
var ib98 = card(m98, 28, 140, 564, 124, { fill: C.sunken, border: C.hair, r: 8 });
pTxt(ib98, 16, 14, 'Will be deleted', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
[['play-circle', '1,284 runs'], ['calendar', '9 schedules'], ['list', '6 queues'], ['server', '14 workers'], ['key', '3 API keys'], ['webhook', '2 webhooks']].forEach(function (d, i) {
  var dx = 16 + (i % 3) * 180, dy = 38 + Math.floor(i / 3) * 38;
  var df = card(ib98, dx, dy, 168, 30, { fill: '#0F0F0F', border: C.hair, r: 6 });
  pIcon(df, d[0], 10, 8, 14, C.ink2);
  pTxt(df, 32, 7, d[1], { size: 11, lh: 16, color: C.ink });
});
pIcon(m98, 'info', 28, 280, 14, C.muted);
pTxt(m98, 48, 279, 'Invoices and audit records are retained for 7 years, as required by law.', { size: 11, lh: 16, color: C.muted });
pTxt(m98, 28, 312, 'Type Acme Production to confirm', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pField(m98, 28, 332, 564, 'Acme Production', { h: 40, size: 13, focus: true, check: true });
pTxt(m98, 28, 380, 'Matches workspace name', { size: 11, lh: 16, color: C.muted });
pCheck(m98, 28, 406, true);
pTxt(m98, 52, 405, 'I understand this deletes all runs, schedules, queues, and workers.', { size: 12, lh: 16, color: C.ink2 });
pCheck(m98, 28, 434, true);
pTxt(m98, 52, 433, 'Notify all 12 members and send a final invoice.', { size: 12, lh: 16, color: C.ink2 });
hline(m98, 0, 470, 620, C.hair);
pIcon(m98, 'download', 28, 500, 14, C.ink2);
pTxt(m98, 48, 499, 'Export data first', { size: 12, lh: 16, color: C.ink2 });
var del98 = pBtn(m98, 0, 488, 'Delete Acme Production', { v: 'dangerSolid', h: 38 });
del98.x = 592 - del98.width;
var keep98 = pBtn(m98, 0, 488, 'Keep workspace', { h: 38 });
keep98.x = del98.x - 8 - keep98.width;

/* CD-099 · Break-glass banner */
var f99 = newScreen(page, 'CD-099 · Break-glass banner', 27000);
pShell(f99, 'Runs', [{ label: 'Runs', icon: 'play-circle' }]);
var bn99 = card(f99, 212, 56, 1228, 64, { fill: ST.retry.bg, border: false, r: 0 });
hline(bn99, 0, 63, 1228, ST.retry.bd);
pIcon(bn99, 'lock', 24, 22, 20, C.retry);
pTxt(bn99, 54, 11, 'Read-only support session active', { size: 13, lh: 18, fw: 'sb', color: C.ink });
pTxt(bn99, 54, 33, 'Signed in as support@cadelora.dev for incident 2041 · reason: customer escalation · expires 16:32 UTC (28:14 remaining)', { size: 12, lh: 16, color: C.ink2 });
pIcon(bn99, 'arrow-up-right', 888, 25, 12, C.ink2);
pTxt(bn99, 906, 23, 'Session log', { size: 12, lh: 16, color: C.ink2 });
var end99 = pBtn(bn99, 0, 16, 'End support session', { h: 32 });
end99.x = 1204 - end99.width;
pTxt(f99, 236, 136, 'Runs', { size: 24, lh: 32, fw: 'sb', color: C.ink, ls: -0.4 });
pTxt(f99, 236, 170, 'Every run in Acme Production, newest first.', { size: 13, lh: 20, color: C.ink2 });
var run99 = pBtn(f99, 0, 138, 'Run a task', { v: 'disabled', icon: 'lock', h: 32 });
run99.x = 1412 - run99.width;
var bulk99 = pBtn(f99, 0, 138, 'Bulk action', { v: 'disabled', icon: 'lock', h: 32 });
bulk99.x = run99.x - 8 - bulk99.width;
var ms99 = [['Running now', '18', 'Live', 'running', 'loader'], ['Succeeded · last 24h', '1,284', '+8.2%', 'success', 'check-circle'], ['Needs attention', '7', '2 new', 'failed', 'alert-triangle'], ['Success rate', '96.4%', 'of 1,331 finished', null, null]];
ms99.forEach(function (m, i) {
  var x = 236 + i * 297;
  var c = card(f99, x, 204, 285, 84, { fill: C.card, border: C.hair, r: 10 });
  pTxt(c, 16, 12, m[0], { size: 11, lh: 16, fw: 'm', color: C.muted });
  pTxt(c, 16, 32, m[1], { size: 24, lh: 30, fw: 'sb', color: C.ink, ls: -0.2 });
  if (m[3]) { var ch = pChip(c, 0, 18, m[2], m[3], m[4], { h: 24 }); ch.x = 269 - ch.width; }
  else pTxt(c, 0, 44, m[2], { size: 11, lh: 16, color: C.muted, w: 160, align: 'RIGHT' }).x = 109;
});
pTabs(f99, [{ label: 'All', count: '1,284' }, { label: 'Running', count: '18' }, { label: 'Needs attention', count: '7' }, { label: 'Succeeded', count: '1,246' }, { label: 'Failed', count: '37' }, { label: 'Queued', count: '4' }], 'All', 304);
pField(f99, 236, 344, 252, 'Search by run ID or task...', { icon: 'search', h: 32, placeholder: true });
pField(f99, 500, 344, 140, 'All queues', { h: 32, chevron: true, color: C.ink2 });
pField(f99, 652, 344, 140, 'Last 24 hours', { h: 32, chevron: true, color: C.ink2 });
pChip(f99, 804, 348, 'Needs attention', 'retry', 'alert-triangle');
pTag(f99, 960, 350, 'Saved: Failed this week', { h: 22, color: C.ink2 });
pTxt(f99, 0, 352, 'Auto-refresh 30s', { size: 11, lh: 16, color: C.muted, w: 180, align: 'RIGHT' }).x = 1232;
var tc99 = card(f99, 236, 388, 1176, 400, { fill: C.card, border: C.hair, r: 10, clip: true });
pTableHead(tc99, [{ x: 54, label: 'Status' }, { x: 172, label: 'Run' }, { x: 318, label: 'Task' }, { x: 486, label: 'Queue' }, { x: 622, label: 'Attempts' }, { x: 724, label: 'Duration' }, { x: 826, label: 'Started' }], 36);
var rr99 = [['Running', 'running', 'loader', 'run_9f3k…c21a', 'Generate invoice PDF', 'payments', '2 of 5', '—', '12s ago'], ['Succeeded', 'success', 'check-circle', 'run_8d21…77be', 'Send receipt', 'emails', '1 of 5', '3.2s', '2m ago'], ['Retrying', 'retry', 'refresh', 'run_7a18…9e03', 'Deliver webhook', 'webhooks', '3 of 5', '—', '5m ago'], ['Failed', 'failed', 'alert-triangle', 'run_66e2…1b4d', 'Generate report', 'reports', '5 of 5', '18.4s', '31m ago'], ['Unknown', 'unknown', 'help-circle', 'run_51c8…40aa', 'Export data', 'exports', '1 of 5', '—', '1h ago'], ['Queued', 'cancelled', 'clock', 'run_44b8…0d12', 'Charge card', 'billing', '0 of 5', '—', '2h ago']];
rr99.forEach(function (r, i) {
  var ry = 36 + i * 48;
  if (i) hline(tc99, 0, ry, 1176, '#141414');
  var cb = card(tc99, 20, ry + 16, 16, 16, { fill: C.card, border: '#1F1F1F', r: 4 });
  pChip(tc99, 54, ry + 12, r[0], r[1], r[2]);
  pTxt(tc99, 172, ry + 16, r[3], { size: 11, lh: 16, mono: true, color: C.ink });
  pTxt(tc99, 318, ry + 16, r[4], { size: 12, lh: 16, fw: 'm', color: C.ink2 });
  pTxt(tc99, 486, ry + 16, r[5], { size: 11, lh: 16, color: C.muted });
  pTxt(tc99, 622, ry + 16, r[6], { size: 11, lh: 16, color: C.ink2 });
  pTxt(tc99, 724, ry + 16, r[7], { size: 11, lh: 16, mono: true, color: C.muted });
  pTxt(tc99, 826, ry + 16, r[8], { size: 11, lh: 16, color: C.muted });
  pIcon(tc99, 'lock', 1138, ry + 16, 14, '#4A4A4A');
});
hline(tc99, 0, 324, 1176, C.hair);
pTxt(tc99, 20, 346, 'Showing 6 of 1,284 runs · read-only', { size: 11, lh: 16, color: C.muted });
pIcon(tc99, 'chevron-left', 1004, 347, 14, C.muted);
pTxt(tc99, 1028, 346, '1', { size: 12, lh: 16, fw: 'sb', color: C.ink });
pTxt(tc99, 1050, 346, '2', { size: 12, lh: 16, color: C.muted });
pTxt(tc99, 1072, 346, '3', { size: 12, lh: 16, color: C.muted });
pTxt(tc99, 1094, 346, '…', { size: 12, lh: 16, color: C.muted });
pTxt(tc99, 1118, 346, '215', { size: 12, lh: 16, color: C.muted });
pIcon(tc99, 'chevron-right', 1150, 347, 14, C.ink2);
pIcon(f99, 'lock', 236, 808, 14, C.muted);
pTxt(f99, 256, 807, 'Read-only session started 14:32 UTC by support@cadelora.dev · Start and exit are both recorded in the audit log.', { size: 11, lh: 16, color: C.muted });
pToast(f99, 'Replay is unavailable in read-only mode. End the support session to make changes.', 'retry', 'lock', { w: 680, action: 'Dismiss' });

return 'built CD-096..099';
