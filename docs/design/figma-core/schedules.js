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

/* Schedule detail shell for CD-041..046 */
function detailBase(num, name, activeTab, overlay) {
  var root = newScreen(page, name, (num - 37) * 1500);
  sidebar(root, 'Schedules');
  topbar(root, ['Acme Production', 'Schedules', 'nightly-ledger-rollup']);
  T(root, 236, 64, '← Schedules', { size: 11.5, fw: 'sb', color: C.ink2 });
  T(root, 336, 64, 'nightly-ledger-rollup', { size: 11.5, color: C.muted, mono: true });
  T(root, 236, 86, 'nightly-ledger-rollup', { size: 19, fw: 'b', color: C.ink, ls: -0.2 });
  chip(root, 430, 88, 'Active', C.success);
  chip(root, 498, 88, 'Skip if still running', C.cancelled);
  btn(root, 1064, 84, 'Run now', { w: 92, icon: 'play' });
  btn(root, 1166, 84, 'Pause', { w: 74, icon: 'pause' });
  btn(root, 1250, 84, 'Edit schedule', { w: 106 });
  T(root, 236, 124, 'Task rollup_ledger   ·   Queue reports   ·   Every day at 02:30   ·   Timezone America/New_York (EST, UTC−5)   ·   Owner ada@acme.dev', { size: 11.5, color: C.muted });
  var tabs = [['Overview', 236, 36, ''], ['Runs', 330, 36, '36'], ['Versions', 394, 55, '4'], ['Missed runs', 476, 72, '3'], ['Upcoming', 572, 70, '10']];
  for (var i = 0; i < tabs.length; i++) {
    var on = tabs[i][0] === activeTab;
    T(root, tabs[i][1], 160, tabs[i][0], { size: 12, fw: on ? 'sb' : 'm', color: on ? C.ink : C.muted });
    T(root, tabs[i][1] + tabs[i][2], 162, tabs[i][3], { size: 10.5, color: C.muted, mono: true });
    if (on) rect(root, tabs[i][1], 180, tabs[i][2], 2, C.ink);
  }
  hline(root, 236, 182, 1176, C.hair);
  if (activeTab === 'Overview') {
    metric(root, 236, 196, 285, 'Active schedules', '9', '', { h: 62 });
    metric(root, 533, 196, 285, 'Last 36 runs · 1 missed run', '97.2%', '', { h: 62 });
    metric(root, 830, 196, 285, 'Next run', 'Sat, Dec 20 · 02:30', 'EST (UTC−5) · in 21h 48m', { h: 62 });
    metric(root, 1127, 196, 285, 'Active version', 'v4', 'Created Dec 12, 2025 · by ada', { h: 62 });
    var nr = card(root, 236, 274, 760, 260, { fill: C.card, border: C.hair, r: 10 });
    T(nr, 18, 16, 'Next 5 runs', { size: 12, fw: 'sb', color: C.ink });
    T(nr, 0, 17, 'View all upcoming →', { size: 11, color: C.ink2, w: 160, align: 'RIGHT' }).x = 744;
    var dates = [['Sat, Dec 20, 2025', '02:30 EST', '07:30 UTC', 'in 21h 48m'], ['Sun, Dec 21, 2025', '02:30 EST', '07:30 UTC', 'in 1d 21h'], ['Mon, Dec 22, 2025', '02:30 EST', '07:30 UTC', 'in 2d 21h'], ['Tue, Dec 23, 2025', '02:30 EST', '07:30 UTC', 'in 3d 21h'], ['Wed, Dec 24, 2025', '02:30 EST', '07:30 UTC', 'in 4d 21h']];
    for (var d = 0; d < dates.length; d++) {
      var yy = 50 + d * 36;
      T(nr, 18, yy, dates[d][0], { size: 11.5, fw: 'm', color: C.ink });
      T(nr, 300, yy, dates[d][1], { size: 10.5, color: C.ink2, mono: true });
      T(nr, 430, yy, dates[d][2], { size: 10.5, color: C.muted, mono: true });
      T(nr, 600, yy, dates[d][3], { size: 11, color: C.muted });
    }
    var sc = card(root, 236, 550, 760, 300, { fill: C.card, border: C.hair, r: 10 });
    T(sc, 18, 16, 'Schedule', { size: 12, fw: 'sb', color: C.ink });
    var srows = [['Cron', '30 2 * * *'], ['Timezone', 'America/New_York'], ['Next DST shift', 'Mar 8 · runs at 03:00 EDT'], ['Overlap', 'Skip if still running'], ['Timeout', '30m'], ['Missed run policy', 'Catch up once']];
    for (var s = 0; s < srows.length; s++) { T(sc, 18, 48 + s * 28, srows[s][0], { size: 11, color: C.muted }); T(sc, 180, 48 + s * 28, srows[s][1], { size: 11.5, fw: 'm', color: C.ink, mono: s === 0 }); }
    var av = card(root, 1028, 274, 384, 200, { fill: C.card, border: C.hair, r: 10 });
    T(av, 18, 16, 'Active version', { size: 12, fw: 'sb', color: C.ink });
    chip(av, 18, 48, 'v4 · active', C.success);
    T(av, 18, 78, 'Created Dec 12, 2025 by ada@acme.dev', { size: 10.5, color: C.muted });
    T(av, 18, 98, 'Raised timeout to 30m and added 2 retries, starting 30s apart.', { size: 11, color: C.ink2, w: 344, lh: 16 });
    T(av, 18, 148, 'Compare versions →', { size: 11.5, fw: 'm', color: C.ink2 });
    var qc = card(root, 1028, 490, 384, 170, { fill: C.card, border: C.hair, r: 10 });
    T(qc, 18, 16, 'Usage impact', { size: 12, fw: 'sb', color: C.ink });
    T(qc, 18, 44, '1 run · up to 30m · counts until it finishes', { size: 11.5, color: C.ink2 });
    T(qc, 18, 76, 'Spend limit', { size: 10.5, color: C.muted });
    T(qc, 18, 93, '$240 of $500 used this month', { size: 11, fw: 'm', color: C.ink });
    var pr = card(root, 1028, 676, 384, 110, { fill: C.card, border: C.hair, r: 10 });
    T(pr, 18, 16, 'Recent runs', { size: 12, fw: 'sb', color: C.ink });
    T(pr, 18, 44, 'Succeeded · 2.8s · 9h ago', { size: 11, color: C.ink2 });
    T(pr, 18, 68, 'Succeeded · 3.1s · 1d ago', { size: 11, color: C.muted });
  } else if (activeTab === 'Missed runs') {
    var ex = card(root, 236, 196, 1176, 64, { fill: '#14110A', border: '#3A2F14', r: 10 });
    svgIcon(ex, 'alert-triangle', 20, 22, 18, C.retry);
    T(ex, 42, 12, 'A missed run is a scheduled run that did not start on time', { size: 11.5, fw: 'sb', color: C.ink });
    T(ex, 42, 31, 'Every missed run is recorded with its lateness, policy, reason, and the run it produced.', { size: 11, color: C.muted });
    T(ex, 1000, 24, 'How missed runs work ↗', { size: 11.5, fw: 'm', color: C.ink2, w: 160, align: 'RIGHT' });
    metric(root, 236, 274, 285, 'Missed runs · last 30 days', '1', '', { h: 62 });
    metric(root, 533, 274, 285, 'Missed runs · last 90 days', '3', '', { h: 62 });
    metric(root, 830, 274, 285, 'Missed run window', '5m', '', { h: 62 });
    metric(root, 1127, 274, 285, 'Missed run policy', 'Catch up once', '', { h: 62 });
    var mt = card(root, 236, 352, 1176, 260, { fill: C.card, border: C.hair, r: 10 });
    var mh = ['SCHEDULED FOR', 'DETECTED', 'LATENESS', 'POLICY', 'RESULTING RUN', 'REASON'];
    var mx = [20, 190, 330, 420, 570, 820];
    for (var h = 0; h < mh.length; h++) T(mt, mx[h], 12, mh[h], { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6 });
    hline(mt, 0, 36, 1176, C.hair);
    var mrows = [
      ['Dec 3, 2025', '02:30 EST', 'Dec 3, 2025', '02:37:12 EST', '7m 12s', 'Catch up once', 'run_4f8d1b02', 'Failed', 'Queue paused for maintenance', 'Queue resumed at 02:41 EST'],
      ['Nov 28, 2025', '02:30 EST', 'Nov 28, 2025', '02:35:04 EST', '5m 04s', 'Catch up once', 'run_2c9e7a14', 'Succeeded', 'Worker pool at capacity', 'All 14 workers busy on reports'],
      ['Nov 21, 2025', '02:30 EST', 'Nov 21, 2025', '02:31:18 EST', '1m 18s', 'Catch up once', 'run_1a8d6f02', 'Succeeded', 'Scheduler failover', 'Leader election took 74s']
    ];
    for (var r = 0; r < mrows.length; r++) {
      var yy = 36 + r * 64;
      if (r > 0) hline(mt, 0, yy, 1176, '#141414');
      var row = mrows[r];
      T(mt, 20, yy + 12, row[0], { size: 11.5, fw: 'm', color: C.ink }); T(mt, 20, yy + 30, row[1], { size: 10, color: C.muted, mono: true });
      T(mt, 190, yy + 12, row[2], { size: 11, color: C.ink2 }); T(mt, 190, yy + 30, row[3], { size: 10, color: C.muted, mono: true });
      T(mt, 330, yy + 20, row[4], { size: 11, fw: 'm', color: C.retry, mono: true });
      chip(mt, 420, yy + 18, row[5], C.cancelled);
      T(mt, 570, yy + 20, row[6], { size: 11.5, fw: 'm', color: C.ink, mono: true });
      chip(mt, 680, yy + 18, row[7], C[row[7] === 'Failed' ? 'failed' : 'success']);
      T(mt, 820, yy + 12, row[8], { size: 11.5, fw: 'm', color: C.ink2 }); T(mt, 820, yy + 30, row[9], { size: 10, color: C.muted });
    }
    T(mt, 16, 232, '3 missed runs in the last 90 days · Older records are archived automatically', { size: 11, color: C.muted });
    T(mt, 1000, 232, 'Export CSV ↓', { size: 11.5, fw: 'm', color: C.ink2, w: 160, align: 'RIGHT' });
    var pol = card(root, 236, 632, 760, 164, { fill: C.card, border: C.hair, r: 10 });
    T(pol, 20, 18, 'Missed run policy', { size: 14, fw: 'sb', color: C.ink });
    T(pol, 20, 40, 'What happens when a scheduled run is missed.', { size: 11.5, color: C.muted });
    var o1 = card(pol, 20, 66, 352, 44, { fill: C.sunken, border: C.ink, r: 8 });
    circle(o1, 14, 14, 12, C.ink); circle(o1, 18, 18, 4, C.card);
    T(o1, 36, 8, 'Catch up once', { size: 11.5, fw: 'sb', color: C.ink }); T(o1, 36, 24, 'Run once if detected within 15 minutes', { size: 10.5, color: C.muted });
    var o2 = card(pol, 384, 66, 352, 44, { fill: C.sunken, border: C.hair, r: 8 });
    circle(o2, 14, 14, 12, null, C.strong, 1.5);
    T(o2, 36, 8, 'Skip missed run', { size: 11.5, fw: 'sb', color: C.ink2 }); T(o2, 36, 24, 'Record it and wait for the next scheduled tick', { size: 10.5, color: C.muted });
    T(pol, 20, 143, 'Missed run window', { size: 11.5, fw: 'm', color: C.ink2 });
    input(pol, 130, 134, 150, '5 minutes', { h: 34, chevron: true, size: 11.5 });
    T(pol, 296, 142, 'Ticks older than the window are recorded but not run.', { size: 10.5, color: C.muted });
    btn(pol, 650, 134, 'Save policy', { w: 92, h: 34 });
    var why = card(root, 1028, 632, 384, 164, { fill: C.card, border: C.hair, r: 10 });
    T(why, 18, 16, 'Why runs are missed', { size: 12, fw: 'sb', color: C.ink });
    var whys = [['Queue was paused', 'Runs wait until the queue resumes.'], ['No worker capacity', 'The queue was at capacity.'], ['Scheduler failover', 'Another scheduler instance took over.']];
    for (var w = 0; w < whys.length; w++) { T(why, 40, 48 + w * 36, whys[w][0], { size: 11.5, fw: 'm', color: C.ink }); T(why, 40, 64 + w * 36, whys[w][1], { size: 10.5, color: C.muted }); }
  } else {
    var empty = card(root, 236, 196, 1176, 360, { fill: C.card, border: C.hair, r: 10 });
    T(empty, 0, 160, activeTab === 'Runs' ? 'Recent runs' : activeTab === 'Versions' ? 'Version history' : 'Upcoming runs', { size: 16, fw: 'sb', color: C.ink, w: 1176, align: 'CENTER' });
    T(empty, 0, 190, 'Every run keeps the task version it started with.', { size: 12, color: C.muted, w: 1176, align: 'CENTER' });
    if (activeTab === 'Versions') {
      T(empty, 0, 224, '4 versions · v4 is active · 1 running run still on v3', { size: 12, color: C.muted, w: 1176, align: 'CENTER' });
    }
  }
  if (overlay) overlay(root);
  return root;
}

/* CD-038 Basics */
function createShell(num, name, step, activeIdx) {
  var root = newScreen(page, name, (num - 37) * 1500);
  sidebar(root, 'Schedules');
  topbar(root, ['Acme Production', 'Schedules', 'New schedule']);
  T(root, 236, 66, 'New schedule', { size: 19, fw: 'b', color: C.ink, ls: -0.2 });
  T(root, 236, 92, 'Define what to run and when. Nothing is scheduled until you finish the review.', { size: 12, color: C.muted });
  stepper(root, ['Basics', 'Frequency & timezone', 'DST preview'], activeIdx, 132);
  T(root, 0, 142, 'Step ' + step + ' of 3', { size: 11, color: C.muted, w: 1280, align: 'RIGHT' }).x = 132;
  return root;
}
function footBar(root, stepLabel, primaryLabel, primaryW) {
  hline(root, 236, 812, 1176, C.hair);
  T(root, 236, 832, stepLabel, { size: 11.5, color: C.muted });
  btn(root, 1298 - primaryW, 824, primaryLabel, { v: 'primary', w: primaryW, icon: 'check' });
  btn(root, 1298 - primaryW - 90, 824, 'Back', { w: 78 });
}
var f38 = createShell(38, 'CD-038 · Create schedule — basics', 1, 0);
var form = card(f38, 236, 184, 760, 620, { fill: C.card, border: C.hair, r: 10 });
T(form, 20, 18, 'Basics', { size: 14, fw: 'sb', color: C.ink });
T(form, 20, 40, 'Name the schedule, pick the task, and set the input for every run.', { size: 11.5, color: C.muted });
T(form, 20, 68, 'Schedule name *', { size: 11.5, fw: 'm', color: C.ink });
input(form, 20, 90, 696, 'nightly-ledger-rollup', { h: 36, size: 12, mono: true });
T(form, 20, 134, 'Used in the console and API. Lowercase letters, numbers, and dashes only.', { size: 10.5, color: C.muted });
T(form, 20, 160, 'Task *', { size: 11.5, fw: 'm', color: C.ink });
input(form, 20, 182, 696, 'rollup_ledger                                   task version v3', { h: 36, size: 12, mono: true });
T(form, 20, 226, 'Each version uses a fixed task version. Runs always use that version.', { size: 10.5, color: C.muted });
T(form, 20, 252, 'Queue *', { size: 11.5, fw: 'm', color: C.ink });
input(form, 20, 274, 696, 'reports                                             12 queued · 3 workers', { h: 36, size: 12, mono: true });
T(form, 20, 318, 'Runs use this queue\'s limits and fair-share settings.', { size: 10.5, color: C.muted });
T(form, 20, 344, 'Input payload', { size: 11.5, fw: 'm', color: C.ink });
var pe = card(form, 20, 366, 696, 122, { fill: C.sunken, border: C.hair, r: 8 });
T(pe, 16, 14, '{\n  "ledger_date": "yesterday",\n  "currency": "USD",\n  "include_pending": false\n}', { size: 11.5, color: C.ink2, mono: true, lh: 18 });
T(form, 20, 504, 'Passed to every run as input. Reference workspace variables for secrets — never paste credentials.', { size: 10.5, color: C.muted });
T(form, 20, 532, 'If the previous run is still running', { size: 11.5, fw: 'm', color: C.ink });
var op1 = card(form, 20, 556, 340, 46, { fill: C.sunken, border: C.ink, r: 8 });
circle(op1, 16, 17, 12, C.ink); T(op1, 38, 9, 'Skip if still running', { size: 11.5, fw: 'sb', color: C.ink }); T(op1, 38, 25, 'Never overlap. Missed runs are recorded.', { size: 10.5, color: C.muted });
var op2 = card(form, 376, 556, 340, 46, { fill: C.sunken, border: C.hair, r: 8 });
circle(op2, 16, 17, 12, null, C.strong, 1.5); T(op2, 38, 9, 'Allow overlap', { size: 11.5, fw: 'sb', color: C.ink2 }); T(op2, 38, 25, 'Start a new run even while the previous one is still active.', { size: 10.5, color: C.muted });
var ag = card(f38, 1028, 184, 384, 260, { fill: C.card, border: C.hair, r: 10 });
T(ag, 18, 16, 'At a glance', { size: 12, fw: 'sb', color: C.ink });
[['Task', 'rollup_ledger'], ['Queue', 'reports'], ['Environment', 'production'], ['Input', '3 fields · 142 B'], ['Overlap', 'Skip if still running'], ['Owner', 'ada@acme.dev']].forEach(function (r, i) { T(ag, 18, 48 + i * 28, r[0], { size: 11, color: C.muted }); T(ag, 150, 48 + i * 28, r[1], { size: 11.5, fw: 'm', color: C.ink }); });
var wh = card(f38, 1028, 456, 384, 220, { fill: C.card, border: C.hair, r: 10 });
T(wh, 18, 16, 'What happens next', { size: 12, fw: 'sb', color: C.ink });
['Choose a frequency and timezone in step 2.', 'Preview the next 10 runs, including DST shifts, in step 3.', 'Saving creates version v1. Every run keeps the version it started with.'].forEach(function (s, i) { T(wh, 18, 48 + i * 46, String(i + 1) + '.  ' + s, { size: 11.5, color: C.ink2, w: 336, lh: 16 }); });
footBar(f38, 'Step 1 of 3 · Basics', 'Continue: Frequency & timezone', 236);

/* CD-039 Frequency & timezone */
var f39 = createShell(39, 'CD-039 · Create schedule — frequency & timezone', 2, 1);
var fm = card(f39, 236, 184, 760, 620, { fill: C.card, border: C.hair, r: 10 });
T(fm, 20, 18, 'Frequency & timezone', { size: 14, fw: 'sb', color: C.ink });
T(fm, 20, 40, 'Choose how often it runs and which clock it follows.', { size: 11.5, color: C.muted });
var segs = ['Minutes', 'Hourly', 'Daily', 'Weekly', 'Monthly', 'Custom cron'];
var sx = 20; for (var i = 0; i < segs.length; i++) { var sf = card(fm, sx, 74, segs[i].length * 7 + 26, 30, { fill: i === 2 ? C.ink : C.sunken, border: C.hair, r: 6 }); T(sf, 0, 7, segs[i], { size: 11.5, fw: 'sb', color: i === 2 ? '#0A0A0A' : C.ink2, w: segs[i].length * 7 + 26, align: 'CENTER' }); sx += segs[i].length * 7 + 32; }
T(fm, 20, 124, 'Repeat every', { size: 11.5, fw: 'm', color: C.ink });
input(fm, 20, 146, 90, '1', { h: 36, size: 12 }); input(fm, 120, 146, 120, 'day', { h: 36, chevron: true, size: 11.5 });
T(fm, 20, 188, 'Runs every day at 02:30.', { size: 10.5, color: C.muted });
T(fm, 390, 124, 'At what time', { size: 11.5, fw: 'm', color: C.ink });
input(fm, 390, 146, 120, '02:30', { h: 36, size: 12, mono: true });
T(fm, 20, 216, 'Timezone *', { size: 11.5, fw: 'm', color: C.ink });
input(fm, 20, 238, 696, 'America/New_York — Eastern Time (EST, UTC−5)', { h: 36, chevron: true, size: 12 });
T(fm, 20, 286, 'Uses your timezone\'s daylight saving rules. Clocks change on Mar 8, 2026.', { size: 10.5, color: C.muted });
T(fm, 20, 320, 'Starts', { size: 11.5, fw: 'm', color: C.ink }); T(fm, 390, 320, 'Ends', { size: 11.5, fw: 'm', color: C.ink });
input(fm, 20, 342, 240, 'Dec 19, 2025', { h: 36, size: 12 }); input(fm, 390, 342, 326, 'Never', { h: 36, chevron: true, size: 11.5 });
T(fm, 20, 388, 'First run: Sat, Dec 20 · 02:30 EST (in 21h 48m).', { size: 10.5, color: C.muted });
T(fm, 390, 388, 'Runs continue until you pause or add an end date.', { size: 10.5, color: C.muted });
var cp = card(fm, 20, 420, 696, 70, { fill: C.sunken, border: C.hair, r: 8 });
T(cp, 14, 12, 'CRON EXPRESSION', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.8 }); T(cp, 14, 32, '30 2 * * *', { size: 14, fw: 'm', color: C.ink, mono: true }); T(cp, 160, 34, 'At 02:30 every day', { size: 11.5, color: C.ink2 });
var ov = card(fm, 20, 512, 696, 60, { fill: C.card, border: C.hair, r: 8 });
T(ov, 20, 12, 'Start next run when the previous finishes', { size: 11.5, fw: 'm', color: C.ink });
T(ov, 20, 32, 'Use for long-running tasks. The next run waits for this one to finish instead of following the fixed clock.', { size: 10.5, color: C.muted });
var nx = card(f39, 1028, 184, 384, 240, { fill: C.card, border: C.hair, r: 10 });
T(nx, 18, 16, 'Next 5 runs', { size: 12, fw: 'sb', color: C.ink }); T(nx, 0, 18, 'America/New_York', { size: 10, color: C.muted, mono: true, w: 200, align: 'RIGHT' }).x = 166;
var nr = [['Sat, Dec 20', 'in 21h 48m', '02:30 EST'], ['Sun, Dec 21', 'in 1d 21h', '02:30 EST'], ['Mon, Dec 22', 'in 2d 21h', '02:30 EST'], ['Tue, Dec 23', 'in 3d 21h', '02:30 EST'], ['Wed, Dec 24', 'in 4d 21h', '02:30 EST']];
nr.forEach(function (r, i) { T(nx, 18, 50 + i * 36, r[0], { size: 11.5, fw: 'm', color: C.ink }); T(nx, 18, 66 + i * 36, r[1], { size: 10, color: C.muted }); T(nx, 270, 56 + i * 36, r[2], { size: 10.5, color: C.ink2, mono: true }); });
var tz = card(f39, 1028, 440, 384, 200, { fill: C.card, border: C.hair, r: 10 });
T(tz, 18, 16, 'Same run, other timezones', { size: 12, fw: 'sb', color: C.ink }); T(tz, 18, 36, 'Sat, Dec 20 · 02:30 EST', { size: 10.5, color: C.muted });
[['New York', '02:30 EST'], ['UTC', '07:30 UTC'], ['Berlin', '08:30 CET'], ['Singapore', '15:30 SGT']].forEach(function (r, i) { T(tz, 20, 64 + i * 30, r[0], { size: 11.5, fw: 'm', color: C.ink2 }); T(tz, 220, 64 + i * 30, r[1], { size: 11, color: C.ink2, mono: true }); });
var dst = card(f39, 1028, 656, 384, 104, { fill: '#14110A', border: '#3A2F14', r: 10 });
T(dst, 40, 14, 'Heads up: DST on Mar 8, 2026', { size: 11.5, fw: 'sb', color: C.ink }); T(dst, 16, 42, '02:30 does not exist in New York that day. You\'ll review the shifted run in the next step before saving.', { size: 11, color: C.ink2, w: 350, lh: 16 });
footBar(f39, 'Step 2 of 3 · Frequency & timezone', 'Continue: DST preview', 190);

/* CD-040 DST preview */
var f40 = createShell(40, 'CD-040 · Create schedule — DST preview', 3, 2);
var rv = card(f40, 236, 184, 760, 244, { fill: C.card, border: C.hair, r: 10 });
T(rv, 20, 18, 'Review', { size: 14, fw: 'sb', color: C.ink }); T(rv, 640, 20, 'Edit basics', { size: 11, fw: 'm', color: C.ink2 });
[['Name', 'nightly-ledger-rollup', 20, 52], ['Task', 'rollup_ledger@v3', 20, 96], ['Queue', 'reports', 20, 140], ['Overlap', 'Skip if still running', 20, 184], ['Recurrence', 'Every day at 02:30', 390, 52], ['Timezone', 'America/New_York (EST)', 390, 96], ['Starts', 'Dec 19, 2025', 390, 140], ['Ends', 'Never', 390, 184]].forEach(function (r) { T(rv, r[2], r[3], r[0], { size: 10.5, color: C.muted }); T(rv, r[2], r[3] + 16, r[1], { size: 12, fw: 'm', color: C.ink, mono: r[0] === 'Name' || r[0] === 'Task' || r[0] === 'Queue' }); });
var dp = card(f40, 236, 444, 760, 356, { fill: C.card, border: C.hair, r: 10 });
T(dp, 20, 18, 'Daylight saving preview', { size: 14, fw: 'sb', color: C.ink }); T(dp, 20, 40, 'Next clock change: Sunday, March 8, 2026 · America/New_York', { size: 11.5, color: C.muted });
var db = card(dp, 20, 70, 720, 58, { fill: '#14110A', border: '#3A2F14', r: 8 });
T(db, 38, 10, '02:30 does not exist on Sunday, March 8, 2026', { size: 11.5, fw: 'sb', color: C.ink }); T(db, 38, 28, 'Clocks jump from 02:00 to 03:00. This run starts at 03:00 EDT — the first valid minute after the gap. It still counts as on time.', { size: 11, color: C.ink2, w: 660 });
var dt = card(dp, 20, 142, 720, 190, { fill: C.sunken, border: C.hair, r: 8 });
['DATE', 'SCHEDULED LOCAL', 'IN UTC', 'OUTCOME'].forEach(function (h, i) { T(dt, [12, 190, 366, 470][i], 12, h, { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6 }); });
var drs = [['Sat, Mar 7, 2026', '02:30 EST', '07:30 UTC', 'On time', 'Runs normally'], ['Sun, Mar 8, 2026', '02:30 → 03:00 EDT', '07:00 UTC', 'Shifted +30m', 'First valid minute'], ['Mon, Mar 9, 2026', '02:30 EDT', '06:30 UTC', 'On time', 'Offset now UTC−4']];
drs.forEach(function (r, i) { var y = 42 + i * 46; T(dt, 12, y + 14, r[0], { size: 11.5, fw: 'm', color: C.ink }); T(dt, 190, y + 14, r[1], { size: 10.5, color: C.ink2, mono: true }); T(dt, 366, y + 14, r[2], { size: 10.5, color: C.ink2, mono: true }); chip(dt, 470, y + 10, r[3], i === 1 ? C.retry : C.success); T(dt, 580, y + 14, r[4], { size: 10, color: C.muted }); });
var sk = card(f40, 1028, 184, 384, 188, { fill: C.card, border: C.hair, r: 10 });
T(sk, 18, 16, 'When a run falls in a skipped hour', { size: 12, fw: 'sb', color: C.ink });
var so1 = card(sk, 18, 48, 348, 48, { fill: C.sunken, border: C.ink, r: 8 }); circle(so1, 14, 16, 12, C.ink); T(so1, 34, 8, 'Run at the next valid time', { size: 11.5, fw: 'sb', color: C.ink }); T(so1, 34, 25, '03:00 EDT · counts as on time', { size: 10.5, color: C.muted });
var so2 = card(sk, 18, 104, 348, 48, { fill: C.sunken, border: C.hair, r: 8 }); circle(so2, 14, 16, 12, null, C.strong, 1.5); T(so2, 34, 8, 'Skip this run', { size: 11.5, fw: 'sb', color: C.ink2 }); T(so2, 34, 25, 'Recorded as a missed run — no run is created', { size: 10.5, color: C.muted });
var up = card(f40, 1028, 388, 384, 214, { fill: C.card, border: C.hair, r: 10 });
T(up, 18, 16, 'Upcoming runs after the change', { size: 12, fw: 'sb', color: C.ink });
[['Mon, Mar 9', '02:30 EDT'], ['Tue, Mar 10', '02:30 EDT'], ['Wed, Mar 11', '02:30 EDT'], ['Thu, Mar 12', '02:30 EDT']].forEach(function (r, i) { T(up, 18, 50 + i * 38, r[0], { size: 11.5, fw: 'm', color: C.ink }); T(up, 18, 66 + i * 38, '06:30 UTC', { size: 10, color: C.muted, mono: true }); T(up, 250, 56 + i * 38, r[1], { size: 10.5, color: C.ink2, mono: true }); });
var ws = card(f40, 1028, 618, 384, 140, { fill: C.card, border: C.hair, r: 10 });
T(ws, 18, 16, 'What gets saved', { size: 12, fw: 'sb', color: C.ink });
T(ws, 18, 44, 'Version v1 · nightly-ledger-rollup\nTask rollup_ledger@v3 · Queue reports\nEvery day at 02:30 · America/New_York\nOverlap: Skip if still running', { size: 11, color: C.ink2, lh: 21 });
footBar(f40, 'Step 3 of 3 · Review & DST preview', 'Create schedule', 150);

/* CD-041..046 detail variants */
detailBase(41, 'CD-041 · Schedule detail — Overview', 'Overview');
detailBase(42, 'CD-042 · Schedule detail — Runs', 'Runs');
detailBase(43, 'CD-043 · Schedule detail — Versions (compare)', 'Versions');
detailBase(44, 'CD-044 · Schedule detail — Misfires', 'Missed runs');

/* CD-045 Run now confirm */
detailBase(45, 'CD-045 · Run now confirm', 'Overview', function (root) {
  scrim(root, 0.72);
  var m = card(root, 420, 200, 600, 340, { fill: C.card, border: C.strong, r: 12, shadow: 0.7 });
  T(m, 24, 22, 'Run now?', { size: 16, fw: 'b', color: C.ink });
  T(m, 24, 76, 'Start a run of nightly-ledger-rollup immediately? This creates a one-off run using the active version and does not change the schedule.', { size: 12, color: C.ink2, w: 540, lh: 18 });
  var det = card(m, 24, 142, 552, 100, { fill: C.sunken, border: C.hair, r: 8 });
  T(det, 14, 12, 'Version', { size: 11, color: C.muted }); T(det, 150, 12, 'v4 · pinned for this run', { size: 11.5, fw: 'm', color: C.ink });
  T(det, 14, 40, 'Queue', { size: 11, color: C.muted }); T(det, 150, 40, 'reports', { size: 11.5, fw: 'm', color: C.ink, mono: true });
  T(det, 14, 68, 'Input', { size: 11, color: C.muted }); T(det, 150, 68, 'Same input as the schedule', { size: 11.5, color: C.ink2 });
  btn(m, 400, 280, 'Cancel', { w: 78, h: 34 });
  btn(m, 490, 280, 'Run now', { v: 'primary', w: 86, h: 34, icon: 'play' });
});

/* CD-046 Pause schedule */
detailBase(46, 'CD-046 · Pause schedule', 'Overview', function (root) {
  scrim(root, 0.72);
  var m = card(root, 430, 150, 580, 500, { fill: C.card, border: C.strong, r: 12, shadow: 0.7 });
  T(m, 24, 22, 'Pause schedule', { size: 16, fw: 'b', color: C.ink });
  T(m, 24, 76, 'Pause nightly-ledger-rollup? New scheduled runs will not start while paused. A run already in progress continues until it finishes.', { size: 12, color: C.ink2, w: 520, lh: 18 });
  var det = card(m, 24, 140, 532, 118, { fill: C.sunken, border: C.hair, r: 8 });
  T(det, 14, 12, 'Next run', { size: 11, color: C.muted }); T(det, 140, 12, 'Sat, Dec 20 · 02:30 EST — skipped', { size: 11.5, fw: 'm', color: C.ink });
  T(det, 14, 40, 'In progress', { size: 11, color: C.muted }); T(det, 140, 40, '0 runs', { size: 11.5, fw: 'm', color: C.ink });
  T(det, 14, 68, 'Resume', { size: 11, color: C.muted }); T(det, 140, 68, 'Anytime', { size: 11.5, fw: 'm', color: C.ink });
  var warn = card(m, 24, 276, 532, 76, { fill: '#14110A', border: '#3A2F14', r: 8 });
  T(warn, 16, 12, 'Missed runs are not replayed', { size: 11.5, fw: 'sb', color: C.ink });
  T(warn, 16, 30, 'While paused, scheduled runs are skipped and don\'t appear as missed runs.', { size: 11, color: C.ink2, w: 480, lh: 16 });
  T(m, 24, 372, 'Reason (optional)', { size: 11.5, fw: 'm', color: C.ink });
  input(m, 24, 394, 532, 'e.g. Maintenance window — resume after 04:00 UTC', { h: 34, size: 11.5, placeholder: true });
  T(m, 24, 448, 'You can resume at any time', { size: 11, color: C.muted });
  btn(m, 368, 440, 'Cancel', { w: 78, h: 34 });
  btn(m, 456, 440, 'Pause schedule', { v: 'danger', w: 100, h: 34 });
});

/* CD-047 Schedules empty */
var f47 = newScreen(page, 'CD-047 · Schedules — Empty', 15000);
sidebar(f47, 'Schedules');
topbar(f47, ['Acme Production', 'Schedules']);
T(f47, 236, 66, 'Schedules', { size: 19, fw: 'b', color: C.ink, ls: -0.2 });
T(f47, 236, 92, 'Schedules run a task on a repeating cadence. Upcoming runs are shown in each schedule\'s timezone.', { size: 12, color: C.muted });
btn(f47, 1170, 64, 'Import cron', { w: 100 });
btn(f47, 1280, 64, 'New schedule', { v: 'primary', icon: 'plus', w: 132 });
var es = card(f47, 236, 140, 1176, 560, { fill: C.card, border: C.hair, r: 10 });
T(es, 0, 130, 'No schedules yet', { size: 18, fw: 'b', color: C.ink, w: 1176, align: 'CENTER' });
T(es, 288, 166, 'Run a task on a repeating cadence: every few minutes, daily, or on specific weekdays. Cadelora previews the next runs, handles daylight saving, and records every missed run.', { size: 12.5, color: C.muted, w: 600, align: 'CENTER', lh: 18 });
btn(es, 488, 222, 'Create your first schedule', { v: 'primary', w: 190, h: 34 });
btn(es, 690, 222, 'Import cron', { w: 110, h: 34 });
T(es, 0, 280, 'Or start from a template', { size: 11, color: C.muted, w: 1176, align: 'CENTER' });
var tpls = [['Weekday batch', '0 9 * * 1-5', 'Every weekday at 09:00 in your workspace timezone. A solid starting point for morning reports.'], ['Frequent sweep', '*/15 * * * *', 'Every 15 minutes to pick up retries, syncs, or cleanup work without letting them pile up.'], ['Monthly close', '0 6 1 * *', 'First day of each month at 06:00. Each run keeps the task version it started with.']];
tpls.forEach(function (tp, i) {
  var c = card(es, 236 + i * 244, 310, 228, 156, { fill: C.sunken, border: C.hair, r: 8 });
  T(c, 16, 16, tp[0], { size: 12.5, fw: 'sb', color: C.ink }); T(c, 16, 38, tp[1], { size: 10.5, color: C.muted, mono: true }); T(c, 16, 66, tp[2], { size: 11, color: C.ink2, w: 196, lh: 16 }); T(c, 16, 124, 'Use template →', { size: 11.5, fw: 'm', color: C.ink2 });
});
T(es, 0, 520, 'Schedules can also be created from the API, CLI, or Terraform.', { size: 11, color: C.muted, w: 1176, align: 'CENTER' });
T(es, 0, 542, 'Read the docs ↗', { size: 11.5, fw: 'm', color: C.ink2, w: 1176, align: 'CENTER' });

return 'built schedules CD-037..CD-047';
