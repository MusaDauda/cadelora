// Core Flow 06 Workers CD-063..CD-068 (requires figma-prelude.js)
var page = figma.root.children.find(function (p) { return p.name === '08 - Flow 06: Workers'; });
await figma.setCurrentPageAsync(page);
await loadFonts();

function workerShell(num, name) {
  var root = newScreen(page, name, (num - 63) * 1500);
  sidebar(root, 'Workers');
  topbar(root, ['Acme Production', 'Workers']);
  return root;
}

var WROWS = [
  ['worker-07', 'prod-us-east-1a', 'general', '10.0.4.17:7077', 'v1.4.2 · linux/amd64', 'payments, emails, reports', '6/8', 0.75, '1s ago', 'Healthy', 'success'],
  ['worker-08', 'prod-us-east-1b', 'general', '10.0.4.21:7077', 'v1.4.2 · linux/amd64', 'payments, webhooks', '4/8', 0.50, '2s ago', 'Healthy', 'success'],
  ['worker-11', 'prod-us-east-1a', 'batch', '10.0.4.32:7077', 'v1.4.2 · linux/amd64', 'exports, reports', '8/8', 1.0, '1s ago', 'Draining', 'retry'],
  ['worker-12', 'prod-us-east-1c', 'general', '10.0.4.44:7077', 'v1.4.1 · linux/amd64', 'emails, webhooks', '2/8', 0.25, '3s ago', 'Healthy', 'success'],
  ['worker-14', 'prod-us-east-2a', 'general', '10.0.8.9:7077', 'v1.4.2 · linux/amd64', 'exports', '1/8', 0.12, '4s ago', 'Healthy', 'success'],
  ['worker-15', 'prod-us-east-1b', 'batch', '10.0.4.51:7077', 'v1.4.2 · linux/amd64', 'reports, exports', '3/8', 0.37, '1s ago', 'Healthy', 'success'],
  ['worker-03', 'prod-us-east-1a', 'ephemeral', '10.0.4.9:7077', 'v1.4.0 · linux/amd64', 'reports', '0/4', 0, '4m 12s ago', 'Stale', 'cancelled'],
  ['worker-09', 'prod-us-west-2b', 'general', '10.0.8.14:7077', 'v1.4.2 · linux/amd64', 'payments', '0/8', 0, '6h 18m ago', 'Lost', 'failed']
];

function workersList(f, opts) {
  opts = opts || {};
  T(f, 236, 66, 'Workers', { size: 19, fw: 'b', color: C.ink, ls: -0.2 });
  T(f, 236, 92, opts.subtitle || 'Processes connected to your workspace that run tasks. 14 workers · 12 healthy · 2 need attention.', { size: 12, color: C.muted });
  btn(f, 1128, 64, 'Worker logs', { w: 104 });
  btn(f, 1242, 64, 'Add worker', { v: 'primary', w: 112, icon: 'plus' });
  var kpis = opts.kpis || [['12 / 14', 'Workers online', '2 stale or lost'], ['37 / 48', 'Slots in use', '77% utilization'], ['1.8s', 'Median check-in', 'Last 24 hours'], ['37', 'Runs in progress', 'Across 6 queues']];
  kpis.forEach(function (k, i) { metric(f, 236 + i * 297, 124, 285, k[1], k[0], k[2], { h: 68 }); });
  var tabs = opts.tabs || ['All 14', 'Healthy 12', 'Stale 1', 'Lost 1'];
  var tx = 236;
  tabs.forEach(function (t, i) {
    var active = t.indexOf('All') === 0;
    T(f, tx, 206, t, { size: 11.5, fw: active ? 'sb' : 'm', color: active ? C.ink : C.muted });
    if (active) rect(f, tx, 226, t.length * 6.2, 2, C.ink);
    tx += t.length * 6.2 + 28;
  });
  hline(f, 236, 228, 1176, C.hair);
  input(f, 236, 242, 240, 'Search workers, IDs, queues…', { icon: 'search', h: 30, size: 11.5, placeholder: true });
  input(f, 488, 242, 130, 'All queues', { h: 30, chevron: true, size: 11.5, color: C.ink2 });
  input(f, 630, 242, 130, 'Last 15 min', { h: 30, chevron: true, size: 11.5, color: C.ink2 });
  T(f, 0, 248, 'Auto-refresh off', { size: 10.5, color: C.muted, w: 120, align: 'RIGHT' }).x = 1292;
  var table = card(f, 236, 286, 1176, 486, { fill: C.card, border: C.hair, r: 10 });
  ['WORKER', 'TYPE', 'ADDRESS', 'AGENT / OS', 'QUEUES', 'SLOTS', 'LAST SEEN', 'STATUS'].forEach(function (h, i) { T(table, [20, 170, 280, 440, 610, 790, 900, 1010][i], 12, h, { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6 }); });
  WROWS.forEach(function (r, i) {
    var y = 38 + i * 52;
    if (i > 0) hline(table, 0, y, 1176, '#141414');
    T(table, 20, y + 10, r[0], { size: 12, fw: 'sb', color: C.ink, mono: true });
    T(table, 20, y + 28, r[1], { size: 10, color: C.muted });
    chip(table, 170, y + 14, r[2], C.cancelled);
    T(table, 280, y + 17, r[3], { size: 10, color: C.ink2, mono: true });
    T(table, 440, y + 17, r[4], { size: 10, color: C.ink2, mono: true });
    T(table, 610, y + 17, r[5], { size: 9.5, color: C.ink2 });
    T(table, 790, y + 10, r[6], { size: 10.5, color: C.ink, mono: true });
    rect(table, 790, y + 26, 56, 3, '#1A1A1A', { r: 2 });
    rect(table, 790, y + 26, Math.round(56 * r[7]), 3, r[8] === 'Draining' ? C.retry : C.ink, { r: 2 });
    T(table, 900, y + 17, r[8], { size: 10.5, color: C.muted });
    chip(table, 1010, y + 14, r[9], C[r[10]]);
    T(table, 1140, y + 16, '⋯', { size: 13, color: C.muted });
  });
  T(table, 20, 456, 'Showing 8 of 14 workers · sorted by last seen', { size: 10.5, color: C.muted });
  btn(table, 1010, 448, 'Previous', { w: 70, h: 24, size: 10 });
  btn(table, 1088, 448, 'Next', { w: 54, h: 24, size: 10 });
  return table;
}

/* CD-063 */
var f63 = workerShell(63, 'CD-063 · Workers list');
workersList(f63);

/* Worker detail shell CD-064..066 */
function workerDetail(num, name, activeTab) {
  var f = workerShell(num, name);
  T(f, 236, 64, '← Workers', { size: 11.5, fw: 'sb', color: C.ink2 });
  T(f, 236, 86, 'worker-07', { size: 19, fw: 'b', color: C.ink, ls: -0.2 });
  chip(f, 336, 88, 'Healthy', C.success);
  T(f, 236, 124, 'prod-us-east-1a · w_7f3a92c1 · v1.4.2 linux/amd64 · enrolled Jan 12, 2026', { size: 11, color: C.muted });
  btn(f, 1198, 84, 'Drain', { w: 78, icon: 'pause' });
  btn(f, 1286, 84, 'Restart', { w: 86, icon: 'refresh' });
  var tabs = ['Health', 'Runs', 'Grants', 'Logs', 'Details'];
  tabs.forEach(function (t, i) {
    var on = t === activeTab;
    T(f, 236 + i * 66, 160, t, { size: 11.5, fw: on ? 'sb' : 'm', color: on ? C.ink : C.muted });
    if (on) rect(f, 236 + i * 66, 180, t.length * 6.4, 2, C.ink);
  });
  hline(f, 236, 182, 1176, C.hair);
  return f;
}

/* CD-064 Health */
var f64 = workerDetail(64, 'CD-064 · Worker detail — Health', 'Health');
var cap = card(f64, 236, 198, 780, 282, { fill: C.card, border: C.hair, r: 10 });
T(cap, 16, 14, 'Capacity — last 60 minutes', { size: 12.5, fw: 'sb', color: C.ink });
T(cap, 16, 34, 'The worker checks in and reports available capacity. Sampled every 60 seconds.', { size: 10.5, color: C.muted });
for (var i = 0; i < 24; i++) { var bh = 20 + ((i * 7) % 50); rect(cap, 30 + i * 30, 190 - bh, 14, bh, C.running, { r: 2 }); }
T(cap, 16, 250, 'Peak 8 / 8    Avg 5.6 / 8    Saturated 12% of samples    8 slots · 1.4.2', { size: 10.5, color: C.muted });
var hc = card(f64, 1028, 198, 384, 200, { fill: C.card, border: C.hair, r: 10 });
T(hc, 16, 14, 'Health', { size: 12.5, fw: 'sb', color: C.ink });
chip(hc, 16, 44, 'Healthy', C.success);
T(hc, 16, 74, 'Last seen 1s ago · 10:42:03 UTC', { size: 10.5, color: C.muted });
[['Last seen', '1s'], ['Uptime', '3d 4h 12m'], ['Agent version', 'v1.4.2'], ['Check-in time', '12 ms'], ['Region', 'us-east-1a'], ['Enrolled', 'Jan 12, 2026']].forEach(function (r, j) { var yy = 104 + j * 24; T(hc, 16, yy, r[0], { size: 10.5, color: C.muted }); T(hc, 0, yy, r[1], { size: 10.5, fw: 'm', color: C.ink2, w: 140, align: 'RIGHT' }).x = 228; });
var qc = card(f64, 1028, 410, 384, 150, { fill: C.card, border: C.hair, r: 10 });
T(qc, 16, 14, 'Queues consumed', { size: 12.5, fw: 'sb', color: C.ink });
T(qc, 0, 16, 'Manage grants →', { size: 10.5, fw: 'm', color: C.ink2, w: 130, align: 'RIGHT' }).x = 238;
[['payments', '6 / 8'], ['emails', '0 / 2'], ['reports', '0 / 2']].forEach(function (r, j) { var yy = 48 + j * 30; T(qc, 16, yy, r[0], { size: 10.5, color: C.ink2 }); T(qc, 120, yy, r[1], { size: 10, color: C.muted, mono: true }); });
T(qc, 16, 128, 'Weighted fair share across 3 queues', { size: 9.5, color: C.muted });
var rp = card(f64, 1028, 572, 384, 170, { fill: C.card, border: C.hair, r: 10 });
T(rp, 16, 14, 'Runs in progress', { size: 12.5, fw: 'sb', color: C.ink });
chip(rp, 280, 14, '8 running', C.running);
[['run_9f3k…c21a', 'payments', '12s'], ['run_4d8d…d912', 'billing', '2m'], ['run_a7f2…8e11', 'webhooks', '21m']].forEach(function (r, j) { var yy = 48 + j * 26; T(rp, 16, yy, r[0], { size: 10.5, color: C.ink2, mono: true }); T(rp, 170, yy, r[1], { size: 10, color: C.muted }); T(rp, 0, yy, r[2], { size: 10, color: C.muted, w: 50, align: 'RIGHT' }).x = 302; });
T(rp, 16, 140, '+3 more runs held', { size: 10, color: C.muted });
T(rp, 0, 140, 'View runs →', { size: 10.5, fw: 'm', color: C.ink2, w: 100, align: 'RIGHT' }).x = 252;
var ci = card(f64, 236, 492, 780, 250, { fill: C.card, border: C.hair, r: 10 });
T(ci, 16, 14, 'Recent check-ins', { size: 12.5, fw: 'sb', color: C.ink });
T(ci, 16, 34, 'Every check-in reports capacity and confirms the worker is responding.', { size: 10.5, color: C.muted });
chip(ci, 700, 14, 'Live', C.success);
['TIME', 'CHECK-IN', 'RUNS RENEWED', 'QUEUE POLL', 'ROUND TRIP'].forEach(function (h, j) { T(ci, [16, 110, 230, 360, 560][j], 62, h, { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6 }); });
[['10:42:03', 'Received', '6 runs', 'payments · emails · reports', '18 ms'], ['10:41:58', 'Received', '6 runs', 'payments · emails · reports', '21 ms'], ['10:41:53', 'Received', '5 runs', 'payments · emails · reports', '17 ms'], ['10:41:48', 'Received', '6 runs', 'payments · emails · reports', '19 ms'], ['10:41:43', 'Received', '6 runs', 'payments · emails · reports', '22 ms'], ['10:41:38', 'Received', '4 runs', 'payments · emails · reports', '16 ms']].forEach(function (r, j) {
  var yy = 88 + j * 24;
  T(ci, 16, yy, r[0], { size: 10, color: C.muted, mono: true });
  T(ci, 110, yy, '✓ ' + r[1], { size: 10, color: C.success });
  T(ci, 230, yy, r[2], { size: 10, color: C.ink2 });
  T(ci, 360, yy, r[3], { size: 10, color: C.muted });
  T(ci, 560, yy, r[4], { size: 10, color: C.muted, mono: true });
});

/* CD-065 Runs */
var f65 = workerDetail(65, 'CD-065 · Worker detail — Runs', 'Runs');
var wr = card(f65, 236, 198, 1176, 420, { fill: C.card, border: C.hair, r: 10 });
T(wr, 16, 14, 'Runs run by worker-07', { size: 12.5, fw: 'sb', color: C.ink });
T(wr, 16, 34, 'Current and recent runs handled by this worker.', { size: 10.5, color: C.muted });
['STATUS', 'RUN', 'TASK', 'QUEUE', 'ATTEMPTS', 'DURATION', 'STARTED'].forEach(function (h, j) { T(wr, [20, 140, 280, 440, 580, 690, 800][j], 62, h, { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6 }); });
[['running', 'run_9f3k…c21a', 'send_invoice', 'payments', '2/5', '—', '12s ago'], ['running', 'run_4d8d…d912', 'charge_card', 'billing', '1/5', '—', '2m ago'], ['success', 'run_8d21…77be', 'send_receipt', 'emails', '1/5', '3.2s', '5m ago'], ['failed', 'run_66e2…1b4d', 'generate_report', 'reports', '5/5', '18.4s', '31m ago']].forEach(function (r, j) {
  var yy = 88 + j * 48;
  if (j > 0) hline(wr, 0, yy - 8, 1176, '#141414');
  chip(wr, 20, yy, r[0], C[r[0]]);
  T(wr, 140, yy + 4, r[1], { size: 10.5, color: C.ink, mono: true });
  T(wr, 280, yy + 4, r[2], { size: 11, color: C.ink2 });
  T(wr, 440, yy + 4, r[3], { size: 11, color: C.ink2 });
  T(wr, 580, yy + 4, r[4], { size: 10.5, color: C.ink2, mono: true });
  T(wr, 690, yy + 4, r[5], { size: 10.5, color: C.ink2 });
  T(wr, 800, yy + 4, r[6], { size: 10.5, color: C.muted });
});

/* CD-066 Grants */
var f66 = workerDetail(66, 'CD-066 · Worker detail — Grants', 'Grants');
var gcall = card(f66, 236, 198, 1176, 48, { fill: '#111823', border: '#2C4466', r: 8 });
svgIcon(gcall, 'info', 16, 15, 16, C.running);
T(gcall, 42, 15, 'Permissions decide which queues this worker can use. Changes apply within 5 seconds. Running runs finish normally.', { size: 11.5, color: C.ink2 });
T(gcall, 0, 16, 'How grants work ↗', { size: 10.5, fw: 'm', color: C.ink2, w: 140, align: 'RIGHT' }).x = 1020;
var qa = card(f66, 236, 262, 720, 386, { fill: C.card, border: C.hair, r: 10 });
T(qa, 16, 14, 'Queue access', { size: 12.5, fw: 'sb', color: C.ink });
T(qa, 16, 34, 'Choose what this worker can do on each queue.', { size: 10.5, color: C.muted });
chip(qa, 564, 14, '3 of 6 queues', C.cancelled);
['QUEUE', 'CLAIM', 'RUN', 'CHECK IN', 'DRAIN'].forEach(function (h, j) { T(qa, [16, 220, 330, 440, 550][j], 64, h, { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6 }); });
var qrows = [['payments', '6,245 runs / day', true, true, true, false], ['emails', '342 runs / day', true, true, true, false], ['reports', '186 runs / day', true, true, true, true], ['webhooks', '96 runs / day', false, false, true, false], ['exports', '47 runs / day', false, false, true, false], ['billing', '12 runs / day', false, false, true, false]];
qrows.forEach(function (r, j) {
  var yy = 90 + j * 44;
  if (j > 0) hline(qa, 0, yy - 8, 720, '#141414');
  T(qa, 16, yy, r[0], { size: 11, fw: 'm', color: C.ink });
  T(qa, 16, yy + 15, r[1], { size: 9.5, color: C.muted });
  [2, 3, 4, 5].forEach(function (k, idx) { toggle(qa, [220, 330, 440, 550][idx], yy + 4, r[k]); });
});
T(qa, 16, 356, 'Changes apply to new runs. Running runs finish normally.', { size: 10.5, color: C.muted });
btn(qa, 526, 344, 'Discard', { w: 78, h: 30, size: 10.5 });
btn(qa, 612, 344, 'Save changes', { v: 'primary', w: 96, h: 30, size: 10.5 });
var role = card(f66, 980, 262, 432, 170, { fill: C.card, border: C.hair, r: 10 });
T(role, 16, 14, 'Worker role', { size: 12.5, fw: 'sb', color: C.ink });
chip(role, 300, 14, 'Production worker', C.cancelled);
T(role, 16, 44, 'Claims up to 8 slots from payments, emails, and reports. Can drain gracefully.', { size: 10.5, color: C.muted, w: 390, lh: 15 });
T(role, 16, 94, 'Enrollment token', { size: 10, color: C.muted }); T(role, 16, 110, 'prod-workers-81', { size: 10.5, color: C.ink2, mono: true });
T(role, 0, 94, 'Created', { size: 10, color: C.muted, w: 80, align: 'RIGHT' }).x = 316; T(role, 0, 110, 'Jan 12, 2026', { size: 10.5, color: C.ink2, w: 100, align: 'RIGHT' }).x = 296;
T(role, 16, 140, 'Change role →', { size: 10.5, fw: 'm', color: C.ink2 });
var gc = card(f66, 980, 444, 432, 204, { fill: C.card, border: C.hair, r: 10 });
T(gc, 16, 14, 'Grant changes', { size: 12.5, fw: 'sb', color: C.ink });
T(gc, 0, 16, 'Audit log ↗', { size: 10.5, fw: 'm', color: C.ink2, w: 100, align: 'RIGHT' }).x = 316;
[['Mika Okafor', 'granted reports · run', '2h ago'], ['System', 'revoked exports · claim', '1d ago'], ['Mika Okafor', 'granted emails · claim', '3d ago'], ['Mika Okafor', 'enrolled worker-07', 'Jan 12, 2026']].forEach(function (r, j) {
  var yy = 46 + j * 36;
  circle(gc, 18, yy + 2, 18, '#1B1B1B');
  T(gc, 34, yy, r[0], { size: 10.5, fw: 'm', color: C.ink });
  T(gc, 34, yy + 15, r[1], { size: 9.5, color: C.muted });
  T(gc, 0, yy + 6, r[2], { size: 9.5, color: C.muted, w: 80, align: 'RIGHT' }).x = 336;
});

/* CD-067 Add worker menu */
var f67 = workerShell(67, 'CD-067 · Add worker menu');
workersList(f67);
var menu = card(f67, 1088, 102, 324, 226, { fill: C.card, border: C.strong, r: 10, shadow: 0.6 });
T(menu, 16, 12, 'ADD A WORKER', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.8 });
var m1 = card(menu, 10, 34, 304, 54, { fill: C.sunken, border: C.hair, r: 8 });
T(m1, 16, 10, 'Long-lived worker', { size: 11.5, fw: 'sb', color: C.ink });
T(m1, 16, 28, 'Runs on a server or VM you manage. Takes work until you pause it.', { size: 9.5, color: C.muted, w: 260, lh: 13 });
var m2 = card(menu, 10, 94, 304, 54, { fill: C.sunken, border: C.hair, r: 8 });
T(m2, 16, 10, 'Ephemeral executor', { size: 11.5, fw: 'sb', color: C.ink });
T(m2, 16, 28, 'Starts up, takes available work, then stops. Best for bursts or isolated jobs.', { size: 9.5, color: C.muted, w: 260, lh: 13 });
T(menu, 16, 160, 'Compare worker types ↗', { size: 10.5, fw: 'm', color: C.ink2 });
T(menu, 16, 178, 'Read the worker docs ↗', { size: 10.5, fw: 'm', color: C.ink2 });
T(menu, 16, 202, 'Esc', { size: 9.5, color: C.muted, mono: true });

/* CD-068 Worker stale/lost states */
var f68 = workerShell(68, 'CD-068 · Worker stale/lost states');
T(f68, 236, 66, 'Workers', { size: 19, fw: 'b', color: C.ink, ls: -0.2 });
T(f68, 236, 92, 'Workers stopped checking in. Runs held by offline workers are reassigned after 2 minutes.', { size: 12, color: C.muted });
btn(f68, 1130, 64, 'Worker logs', { w: 104 });
btn(f68, 1244, 64, 'Add worker', { v: 'primary', w: 110, icon: 'plus' });
var b68 = card(f68, 236, 124, 1176, 48, { fill: '#14110A', border: '#3A2F14', r: 8 });
svgIcon(b68, 'alert-triangle', 18, 15, 16, C.retry);
T(b68, 42, 10, '2 workers have stopped checking in', { size: 11.5, fw: 'sb', color: C.ink });
T(b68, 42, 27, 'Runs on stale workers are reassigned after 2 minutes. No action is needed for those runs.', { size: 10.5, color: C.ink2 });
btn(b68, 880, 10, 'View affected runs', { w: 120, h: 28, size: 10.5 });
btn(b68, 1010, 10, 'Dismiss', { w: 74, h: 28, size: 10.5 });
[['12 / 14', 'Healthy', 'all queues covered'], ['1', 'Stale', 'last check-in 4m 12s ago'], ['1', 'Lost', 'last check-in 6h 18m ago'], ['2', 'Runs at risk', 'expire within 1 minute']].forEach(function (k, i) { metric(f68, 236 + i * 297, 186, 285, k[1], k[0], k[2], { h: 68 }); });
var st = card(f68, 236, 270, 1176, 190, { fill: C.card, border: C.hair, r: 10 });
T(st, 16, 14, 'Stale — check-in missed', { size: 12.5, fw: 'sb', color: C.ink });
chip(st, 180, 14, '1 worker', C.retry);
T(st, 0, 16, 'Runs still held until expiry', { size: 10, color: C.muted, w: 220, align: 'RIGHT' }).x = 940;
['WORKER', 'ADDRESS', 'AGENT / OS', 'QUEUES', 'RUNS AT RISK', 'LAST CHECK-IN', 'STATUS'].forEach(function (h, i) { T(st, [16, 150, 270, 470, 620, 760, 900][i], 48, h, { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6 }); });
hline(st, 0, 68, 1176, '#141414');
T(st, 16, 82, 'worker-03', { size: 11.5, fw: 'sb', color: C.ink, mono: true }); T(st, 16, 98, 'prod-us-east-1a', { size: 9.5, color: C.muted });
chip(st, 150, 84, 'ephemeral', C.cancelled); T(st, 270, 86, '10.0.4.9:7077', { size: 10, color: C.ink2, mono: true }); T(st, 470, 86, 'v1.4.0 · linux/amd64', { size: 10, color: C.ink2, mono: true }); T(st, 620, 86, 'reports', { size: 10, color: C.ink2 }); T(st, 760, 86, '2 runs', { size: 10, color: C.retry, fw: 'm' }); T(st, 900, 86, '4m 12s ago', { size: 10, color: C.muted }); chip(st, 1010, 82, 'Stale', C.cancelled);
T(st, 16, 136, 'Runs held: run_9f3k…c21a (payments) · run_88e2…1b4d (reports) — released in 0m 48s. If worker-03 checks in before expiry, it reconnects automatically.', { size: 10, color: C.muted, w: 900 });
btn(st, 1000, 136, 'Drain worker', { w: 90, h: 28, size: 10.5 });
btn(st, 1100, 136, 'Remove', { w: 60, h: 28, size: 10.5 });
var lo = card(f68, 236, 474, 1176, 176, { fill: C.card, border: C.hair, r: 10 });
T(lo, 16, 14, 'Lost — removed or token revoked', { size: 12.5, fw: 'sb', color: C.ink });
chip(lo, 270, 14, '1 worker', C.failed);
T(lo, 0, 16, 'No runs held', { size: 10, color: C.muted, w: 160, align: 'RIGHT' }).x = 1000;
['WORKER', 'ADDRESS', 'AGENT / OS', 'QUEUES', 'RUNS AT RISK', 'LAST CHECK-IN', 'STATUS'].forEach(function (h, i) { T(lo, [16, 150, 270, 470, 620, 760, 900][i], 48, h, { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6 }); });
hline(lo, 0, 68, 1176, '#141414');
T(lo, 16, 82, 'worker-09', { size: 11.5, fw: 'sb', color: C.ink, mono: true }); T(lo, 16, 98, 'prod-us-west-2b', { size: 9.5, color: C.muted });
chip(lo, 150, 84, 'general', C.cancelled); T(lo, 270, 86, '10.0.8.14:7077', { size: 10, color: C.ink2, mono: true }); T(lo, 470, 86, 'v1.4.2 · linux/amd64', { size: 10, color: C.ink2, mono: true }); T(lo, 620, 86, 'payments', { size: 10, color: C.ink2 }); T(lo, 760, 86, '0 runs', { size: 10, color: C.muted }); T(lo, 900, 86, '6h 18m ago', { size: 10, color: C.failed }); chip(lo, 1010, 82, 'Lost', C.failed);
T(lo, 16, 132, 'Token revoked by Mika Okafor on Jan 24, 2026 at 04:24 UTC · agent v1.4.2 · no runs in progress. No runs were interrupted. This worker will not reconnect unless re-enrolled.', { size: 10, color: C.muted, w: 900 });
btn(lo, 990, 130, 'View audit log', { w: 96, h: 28, size: 10.5 });
btn(lo, 1096, 130, 'Remove from list', { w: 100, h: 28, size: 10.5 });
T(f68, 236, 676, 'Stale workers stay listed for 24 hours so you can inspect their last runs. Lost workers can be removed from the list.', { size: 10.5, color: C.muted });
T(f68, 0, 676, 'Worker health docs ↗', { size: 10.5, fw: 'm', color: C.ink2, w: 160, align: 'RIGHT' }).x = 1252;

return 'built workers CD-063..CD-068';
