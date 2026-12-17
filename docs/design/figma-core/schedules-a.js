// Core Flow 03 Schedules CD-037..CD-047 (requires figma-prelude.js)
var page = figma.root.children.find(function (p) { return p.name === '05 - Flow 03: Schedules'; });
await figma.setCurrentPageAsync(page);
await loadFonts();

var SCHED_ROWS = [
  ['send-invoice-weekly', '0 9 * * 1', 'Every Monday at 09:00', 'America/New_York', 'EDT · UTC−4', 'Active', 'success', 'Mon, Dec 22 · 09:00', 'in 2d 22h', 'Succeeded', 'success', '2h ago · 3.2s', 'v4', 'AD', 'ada'],
  ['eu-ledger-rollup', '30 2 * * *', 'Every day at 02:30', 'Europe/London', 'GMT · UTC+0', 'Active', 'success', 'Sun, Dec 21 · 02:30', 'in 1d 15h', 'Succeeded', 'success', '9h ago · 2.8s', 'v2', 'OP', 'ops'],
  ['weekly-digest', '0 16 * * 5', 'Every Friday at 16:00', 'America/Los_Angeles', 'PST · UTC−8', 'Active', 'success', 'Today · 16:00', 'in 13h 18m', 'Succeeded', 'success', '7d ago · 4.1s', 'v1', 'AD', 'ada'],
  ['dunning-retry-sweep', '*/15 * * * *', 'Every 15 minutes', 'UTC', 'UTC · no DST', 'Needs attention', 'retry', 'Today · 11:00', 'in 18m', 'Failed', 'failed', '6m ago · 12.4s', 'v3', 'BI', 'billing'],
  ['trial-expiry-check', '0 6 * * *', 'Every day at 06:00', 'Europe/Berlin', 'CET · UTC+1', 'Active', 'success', 'Sun, Dec 21 · 06:00', 'in 1d 18h', 'Succeeded', 'success', '21h ago · 1.9s', 'v1', 'AD', 'ada'],
  ['usage-meter-snapshot', '5 * * * *', 'Every hour at :05', 'UTC', 'UTC · no DST', 'Active', 'success', 'Today · 11:05', 'in 23m', 'Succeeded', 'success', '58m ago · 0.8s', 'v2', 'PL', 'platform'],
  ['stale-run-cleanup', '*/10 * * * *', 'Every 10 minutes', 'UTC', 'UTC · no DST', 'Paused', 'cancelled', '—', 'Resume to schedule', 'Succeeded', 'success', '2d ago · 0.4s', 'v5', 'OP', 'ops'],
  ['monday-revenue-report', '0 7 * * 1', 'Every Monday at 07:00', 'Asia/Singapore', 'SGT · UTC+8', 'Active', 'success', 'Mon, Dec 22 · 07:00', 'in 2d 12h', 'Succeeded', 'success', '2h ago · 6.3s', 'v2', 'FI', 'finance'],
  ['webhook-retry-sweep', '*/5 * * * *', 'Every 5 minutes', 'UTC', 'UTC · no DST', 'Active', 'success', 'Today · 10:45', 'in 3m', 'Retrying', 'retry', '3m ago · 2.1s', 'v1', 'PL', 'platform']
];

function schedListRoot(num, name) {
  var root = newScreen(page, name, (num - 37) * 1500);
  sidebar(root, 'Schedules');
  topbar(root, ['Acme Production', 'Schedules']);
  T(root, 236, 66, 'Schedules', { size: 19, fw: 'b', color: C.ink, ls: -0.2 });
  T(root, 236, 92, 'Schedules run a task on a repeating cadence. Upcoming runs are shown in each schedule\'s timezone.', { size: 12, color: C.muted });
  btn(root, 1182, 64, 'Bulk action', { w: 104 });
  btn(root, 1298, 64, 'New schedule', { v: 'primary', icon: 'plus', w: 114 });
  var kpis = [['9', 'Active schedules · 1 paused'], ['34', 'Runs · last 24h'], ['97.2%', 'On-time rate · last 7 days'], ['3', 'Missed runs · last 90 days']];
  for (var i = 0; i < kpis.length; i++) metric(root, 236 + i * 297, 124, 285, kpis[i][1], kpis[i][0], '', { h: 62 });
  var tabs = ['All 9', 'Active 8', 'Paused 1', 'Missed runs 1'];
  var tx = 236;
  for (var t = 0; t < tabs.length; t++) {
    T(root, tx, 204, tabs[t], { size: 11.5, fw: t === 0 ? 'sb' : 'm', color: t === 0 ? C.ink : C.ink2 });
    if (t === 0) rect(root, tx, 224, 38, 2, C.ink);
    tx += 92;
  }
  hline(root, 236, 226, 1176, C.hair);
  input(root, 236, 238, 250, 'Search by name, task, or owner…', { icon: 'search', h: 32, size: 11.5, placeholder: true });
  input(root, 498, 238, 140, 'All timezones', { h: 32, chevron: true, size: 11.5, color: C.ink2 });
  input(root, 650, 238, 132, 'All owners', { h: 32, chevron: true, size: 11.5, color: C.ink2 });
  input(root, 794, 238, 130, 'Status: All', { h: 32, chevron: true, size: 11.5, color: C.ink2 });
  input(root, 1210, 238, 202, 'Sort: Next run', { h: 32, chevron: true, size: 11.5, color: C.ink2 });
  var table = card(root, 236, 284, 1176, 540, { fill: C.card, border: C.hair, r: 10 });
  card(table, 0, 0, 1176, 36, { fill: C.sunken, border: false, r: 0 });
  hline(table, 0, 36, 1176, C.hair);
  var cols = [[52, 'NAME'], [466, 'TIMEZONE'], [602, 'STATUS'], [716, 'NEXT RUN'], [860, 'LAST RUN'], [992, 'VERSION'], [1060, 'OWNER']];
  for (var c = 0; c < cols.length; c++) T(table, cols[c][0], 12, cols[c][1], { size: 9.5, fw: 'sb', color: C.muted, ls: 0.7 });
  for (var r = 0; r < SCHED_ROWS.length; r++) {
    var row = SCHED_ROWS[r]; var y = 36 + r * 54;
    if (r > 0) hline(table, 0, y, 1176, '#141414');
    checkbox(table, 18, y + 19, false);
    T(table, 52, y + 10, row[0], { size: 12, fw: 'sb', color: C.ink });
    T(table, 52, y + 28, row[1] + '  ' + row[2], { size: 10.5, color: C.muted });
    T(table, 466, y + 13, row[3], { size: 10.5, color: C.ink2 });
    T(table, 466, y + 29, row[4], { size: 10, color: C.muted });
    chip(table, 602, y + 16, row[5], C[row[6]], row[6] === 'retry' ? 'alert-triangle' : undefined);
    T(table, 716, y + 12, row[7], { size: 11.5, fw: 'm', color: C.ink });
    T(table, 716, y + 29, row[8], { size: 10, color: C.muted });
    T(table, 860, y + 12, row[9], { size: 11.5, fw: 'm', color: C[row[10]] });
    T(table, 860, y + 29, row[11], { size: 10, color: C.muted });
    T(table, 992, y + 19, row[12], { size: 10.5, color: C.ink2 });
    circle(table, 1060, y + 19, 18, '#1B1B1B'); T(table, 1060, y + 23, row[13], { size: 8, fw: 'b', color: C.ink2, w: 18, align: 'CENTER' });
    T(table, 1084, y + 19, row[14], { size: 10.5, color: C.muted });
    T(table, 1132, y + 18, '▷', { size: 11, color: C.ink2 }); T(table, 1158, y + 17, '⋯', { size: 13, color: C.muted });
  }
  T(table, 16, 522, '9 schedules · 8 active · 1 paused · 1 needs attention', { size: 11, color: C.muted });
  T(table, 1000, 522, 'Updated 10:42 UTC · Auto-refresh off', { size: 10.5, color: C.muted, w: 160, align: 'RIGHT' });
  return root;
}

/* CD-037 */
schedListRoot(37, 'CD-037 · Schedules list');


return 'built schedules CD-037..CD-040';
