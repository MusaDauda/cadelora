// ================= BATCH 1: CD-158, CD-159 =================
var BATCH1 = [
  'CD-158 · Schedule — Missed runs',
  'CD-159 · Run detail — Replay preview'
];

function paintScheduleChrome(f) {
  sidebar(f, 'Schedules');
  topbar(f, ['Acme Production', 'Schedules', 'nightly-settlement']);
  titleWithChip(f, 'nightly-settlement', 'Active', C.success, 'check-circle', 'Daily at 02:30 · New York · settlement.run v4 · Next run in 9h 12m');
  rightActions(f, [
    { label: 'Edit schedule', v: 'secondary', icon: 'edit', w: 130 },
    { label: 'Run it now', v: 'primary', icon: 'play', w: 118 }
  ], 64);
  tabsRow(f, 236, 124, ['Overview', 'Missed runs', 'Run history', 'Versions', 'Settings'], 'Missed runs', { gap: 24, w: 1176 });
}

function build158(page) {
  var f = newScreen(page, BATCH1[0], 0);
  paintScheduleChrome(f);

  // Banner
  var bc = callout(f, 236, 172, 1176, 68, C.retry, 'alert-triangle',
    '5 scheduled runs didn\'t start between Nov 24 and Nov 28.',
    'The schedule is active again. Run it now to start a catch-up run. Missed runs don\'t use worker time.');
  T(bc, 0, 0, 'How missed runs work →', { size: 11.5, fw: 'm', color: C.ink, w: 1176 - 20, h: 68, align: 'RIGHT' });

  // Table
  var tc = cardBox(f, 'Missed runs table', 236, 256, 760, 460);
  T(tc, 20, 14, 'Runs that didn\'t start', { size: 13, fw: 'sb', color: C.ink });
  T(tc, 20, 33, 'Nov 24 to Nov 28 · 5 runs. Times are in UTC.', { size: 10.5, color: C.muted });
  rect(tc, 0, 56, 760, 36, C.sunken);
  eyebrow(tc, 'SCHEDULED FOR', 20, 68);
  eyebrow(tc, 'WHY IT DIDN\'T START', 190, 68);
  eyebrow(tc, 'WHAT HAPPENED', 360, 68);
  eyebrow(tc, 'WHAT TO DO', 560, 68);

  var rows = [
    ['Sat, Nov 28', '02:30 UTC', 'Schedule was paused', 'No run was created. The schedule was paused at the time.', 'Run it now to start a catch-up run.'],
    ['Fri, Nov 27', '02:30 UTC', 'Monthly limit reached', 'The run didn\'t start. Usage was at 100% of the monthly limit.', 'Usage is back under the limit. Run it now.'],
    ['Thu, Nov 26', '02:30 UTC', 'Schedule was paused', 'No run was created. The schedule was paused at the time.', 'Run it now to start a catch-up run.'],
    ['Wed, Nov 25', '02:30 UTC', 'No workers connected', 'The run waited, then expired after 30 minutes.', 'Start a worker, then run it now.'],
    ['Tue, Nov 24', '02:30 UTC', 'Billing was past due', 'The run didn\'t start. New runs were paused until payment was updated.', 'Payment is up to date. Run it now.']
  ];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var y = 92 + i * 66;
    T(tc, 20, y + 13, r[0], { size: 11.5, fw: 'm', color: C.ink, lh: 16 });
    T(tc, 20, y + 31, r[1], { size: 10.5, mono: true, color: C.muted, lh: 14 });
    T(tc, 190, y + 13, r[2], { size: 11.5, fw: 'm', color: C.ink, w: 155, lh: 16 });
    T(tc, 360, y + 13, r[3], { size: 10.5, color: C.ink2, w: 185, lh: 15 });
    T(tc, 560, y + 13, r[4], { size: 10.5, color: C.ink2, w: 180, lh: 15 });
    if (i < rows.length - 1) hline(tc, 0, y + 66, 760);
  }
  hline(tc, 0, 422, 760);
  T(tc, 20, 422, '5 missed runs · Showing 1–5 of 5', { size: 10.5, color: C.muted, h: 38 });
  T(tc, 0, 422, 'Times are in UTC', { size: 10.5, color: C.muted, w: 760 - 20, h: 38, align: 'RIGHT' });

  // Right: what counts as missed
  var wc = cardBox(f, 'What counts as missed', 1020, 256, 392, 184);
  T(wc, 16, 14, 'What counts as missed', { size: 12.5, fw: 'sb', color: C.ink });
  T(wc, 16, 38, 'A scheduled run is missed when it can\'t start at its scheduled time: the schedule is paused, the workspace is over its monthly limit, billing is past due, or no worker is connected.', { size: 11, color: C.ink2, w: 360, lh: 16 });
  hline(wc, 16, 128, 360);
  svgIcon(wc, 'check-circle', 16, 142, 14, C.success);
  T(wc, 38, 141, 'Missed runs don\'t use worker time.', { size: 10.5, color: C.ink2 });

  // Right: next 3 runs
  var nr = cardBox(f, 'Next 3 runs', 1020, 456, 392, 260);
  T(nr, 16, 14, 'Next 3 runs', { size: 12.5, fw: 'sb', color: C.ink });
  T(nr, 0, 15, 'New York', { size: 10.5, color: C.muted, w: 392 - 16, align: 'RIGHT' });
  var next = [
    ['Sun, Nov 29', '02:30 UTC'],
    ['Mon, Nov 30', '02:30 UTC'],
    ['Tue, Dec 1', '02:30 UTC']
  ];
  for (var n = 0; n < next.length; n++) {
    var ny = 52 + n * 56;
    T(nr, 16, ny + 10, next[n][0], { size: 11.5, fw: 'm', color: C.ink, lh: 16 });
    T(nr, 16, ny + 28, next[n][1], { size: 10.5, mono: true, color: C.muted, lh: 14 });
    chip(nr, 0, ny + 15, 'Scheduled', C.ink2, 'clock', { h: 22, size: 10 }).x = 392 - 16 - 94;
    if (n < next.length - 1) hline(nr, 16, ny + 56, 360);
  }
  hline(nr, 0, 220, 392);
  T(nr, 16, 220, 'The schedule keeps its normal next run.', { size: 10.5, color: C.muted, h: 40 });

  // Footer
  T(f, 236, 846, 'Missed runs stay here for 30 days. The schedule keeps its normal next run.', { size: 10.5, color: C.muted });
  T(f, 236, 846, 'View run history →', { size: 10.5, fw: 'm', color: C.ink, w: 1176, align: 'RIGHT' });
}


function paintFailedRunBehind(f) {
  sidebar(f, 'Runs');
  topbar(f, ['Acme Production', 'Runs', 'run_66e2…1b4d']);
  svgIcon(f, 'arrow-left', 236, 67, 13, C.ink2);
  T(f, 256, 64, 'Runs', { size: 12, fw: 'm', color: C.ink2 });
  T(f, 294, 64, '/', { size: 12, color: C.hair });
  T(f, 306, 64, 'run_66e2…1b4d', { size: 12, color: C.muted });
  chip(f, 236, 88, 'Failed', C.failed, 'x-circle', { h: 24 });
  T(f, 322, 92, 'run_66e2…1b4d', { size: 14, mono: true, color: C.ink });
  chip(f, 476, 88, 'Final', C.cancelled, 'minus-circle', { h: 24 });
  btn(f, 1412 - 110, 86, 'Export logs', { v: 'secondary', icon: 'download', w: 110, h: 32 });
  btn(f, 1412 - 110 - 10 - 78, 86, 'Replay', { v: 'primary', w: 78, h: 32 });
  T(f, 236, 126, 'Task generate_report  ·  Queue reports  ·  Attempt 5 of 5  ·  Failed 31m ago  ·  Worker w-05  ·  Trigger API', { size: 11.5, color: C.muted });
  tabsRow(f, 236, 148, ['Summary', 'Logs', 'Payload', 'Events', 'Files', 'History', 'Advanced'], 'Summary', { gap: 20, w: 552 });
  var stats = [['CREATED', '10:09:02 UTC'], ['STARTED', '10:09:02 UTC'], ['FINISHED', '10:12:47 UTC'], ['DURATION', '3m 45s']];
  for (var i = 0; i < stats.length; i++) {
    var c = card(f, 236 + i * 140, 192, 132, 52, { fill: C.card, border: C.hair, r: 8 });
    eyebrow(c, stats[i][0], 12, 9);
    T(c, 12, 25, stats[i][1], { size: 12, fw: 'sb', color: C.ink });
  }
  var ac = cardBox(f, 'Attempts', 236, 260, 552, 196);
  T(ac, 16, 14, 'Attempts', { size: 12, fw: 'sb', color: C.ink });
  T(ac, 0, 15, '5 attempts · 1.2k worker-min', { size: 10.5, color: C.muted, w: 552 - 16, align: 'RIGHT' });
  var ats = [
    ['Attempt 5', 'Failed — renderer timed out', 'Timed out calling renderer after 38s · started 10:12:09 UTC'],
    ['Attempt 4', 'Failed — upstream 503', 'Renderer API returned 503 after 18.4s · retried with 30s backoff']
  ];
  for (var a = 0; a < ats.length; a++) {
    var row = card(ac, 12, 44 + a * 68, 528, 62, { fill: C.sunken, border: C.hair, r: 9 });
    T(row, 14, 14, ats[a][0], { size: 10.5, fw: 'sb', color: C.muted });
    T(row, 84, 10, ats[a][1], { size: 12, fw: 'sb', color: C.ink });
    T(row, 84, 29, ats[a][2], { size: 10.5, color: C.muted, w: 360, lh: 14 });
    var c2 = chip(row, 0, 20, 'Failed', C.failed, 'x-circle', { h: 22 });
    c2.x = 528 - 12 - c2.width;
  }
  T(ac, 16, 176, '3 earlier attempts failed with the same timeout.', { size: 10, color: C.muted });
  var lc = cardBox(f, 'Output log', 236, 472, 552, 332);
  T(lc, 16, 12, 'Output log', { size: 11.5, fw: 'sb', color: C.ink });
  T(lc, 0, 13, 'final', { size: 10, mono: true, color: C.muted, w: 552 - 16, align: 'RIGHT' });
  var logs = [
    ['10:12:09', 'attempt 5 started on worker w-05', C.ink2],
    ['10:12:10', 'generate_report started · template invoice_summary', C.ink2],
    ['10:12:11', 'loading data for period 2026-11', C.ink2],
    ['10:12:12', 'calling renderer /v2/render …', C.ink2],
    ['10:12:20', 'retry 1/3 after 2.1s', C.muted],
    ['10:12:28', 'retry 2/3 after 4.0s', C.muted],
    ['10:12:39', 'retry 3/3 after 8.0s', C.muted],
    ['10:12:47', 'ERROR UpstreamTimeout — renderer did not respond in 38s', C.failed],
    ['10:12:47', 'attempts exhausted (5/5) · run failed', C.failed],
    ['10:12:47', 'live watch ended — final state recorded', C.muted]
  ];
  for (var l = 0; l < logs.length; l++) {
    T(lc, 16, 42 + l * 24, logs[l][0], { size: 10.5, mono: true, color: C.muted });
    T(lc, 84, 42 + l * 24, logs[l][1], { size: 10.5, mono: true, color: logs[l][2], w: 452, lh: 16 });
  }
}

function build159(page) {
  var f = newScreen(page, BATCH1[1], 1500);
  paintFailedRunBehind(f);
  scrim(f, 0.66);

  var d = drawerBox(f, 800, 640, 'Drawer — Replay preview');
  eyebrow(d, 'REPLAY · run_66e2…1b4d', 24, 22);
  iconBtn(d, 640 - 24 - 28, 18, 28, 'x', C.ink2);
  T(d, 24, 42, 'Replay preview', { size: 20, fw: 'b', color: C.ink, ls: -0.3 });
  T(d, 24, 72, 'A new run from the original input. The original run and logs stay the same.', { size: 11.5, color: C.muted, w: 540, lh: 16 });
  hline(d, 0, 108, 640);

  // Original summary
  var os = card(d, 24, 124, 592, 68, { fill: C.sunken, border: C.hair, r: 9 });
  chip(os, 14, 12, 'Original run', C.ink2, 'play-circle', { h: 22, size: 10 });
  T(os, 116, 14, 'run_66e2…1b4d', { size: 11.5, mono: true, color: C.ink });
  T(os, 0, 14, 'Task generate_report', { size: 10.5, color: C.muted, w: 592 - 14, align: 'RIGHT' });
  T(os, 14, 40, 'Original input kept  ·  Current task version v12  ·  Queue reports', { size: 10.5, color: C.ink2 });

  // Mode cards
  eyebrow(d, 'MODE', 24, 208);
  var modes = [
    { t: 'Preview only', h: 'Shows each step. Nothing runs, sends, or charges.', ic: 'eye', on: true },
    { t: 'Test run', h: 'Runs with outside actions blocked.', ic: 'layers', on: false },
    { t: 'Run live', h: 'Starts a new run that can send real requests.', ic: 'zap', on: false }
  ];
  for (var m = 0; m < modes.length; m++) {
    var md = modes[m];
    radioCard(d, 24 + m * 200, 224, 192, 96, md.on, md.t, md.h, md.ic);
  }

  // Steps
  eyebrow(d, 'WHAT THE REPLAY WOULD DO', 24, 338);
  T(d, 0, 338, 'Preview only', { size: 10.5, color: C.muted, w: 640 - 24, align: 'RIGHT' });
  var sc = card(d, 24, 354, 592, 270, { fill: C.card, border: C.hair, r: 9 });
  var steps = [
    ['Load invoice data', 'Completed at 10:12:11. Won\'t run again.', true],
    ['Calculate totals', 'Completed at 10:12:12. Won\'t run again.', true],
    ['Render PDF', 'Failed at 10:12:47. Runs again with task v12.', false],
    ['Upload file', 'Runs after the PDF is ready.', false],
    ['Email customer', 'Sends the report link to the customer.', false]
  ];
  for (var s = 0; s < steps.length; s++) {
    var st = steps[s];
    var sy = 4 + s * 48;
    if (st[2]) svgIcon(sc, 'check-circle', 16, sy + 15, 18, C.success);
    else svgIcon(sc, 'plus', 16, sy + 15, 18, C.running);
    T(sc, 48, sy + 8, st[0], { size: 11.5, fw: 'sb', color: C.ink, lh: 16 });
    T(sc, 48, sy + 25, st[1], { size: 10.5, color: C.muted, lh: 14 });
    var ch = st[2] ? chip(sc, 0, sy + 13, 'Reused', C.success, 'check', { h: 22, size: 10 }) : chip(sc, 0, sy + 13, 'New', C.running, 'plus', { h: 22, size: 10 });
    ch.x = 592 - 14 - ch.width;
    if (s < steps.length - 1) hline(sc, 48, sy + 48, 530);
  }
  hline(sc, 0, 246, 592);
  svgIcon(sc, 'shield', 16, 255, 13, C.muted);
  T(sc, 36, 252, 'Reused actions won\'t run again, so the customer isn\'t charged twice.', { size: 10, color: C.muted });

  // Estimate
  var ec = card(d, 24, 640, 592, 84, { fill: C.sunken, border: C.hair, r: 9 });
  var est = [
    ['TIME', '45s', 'Estimated'],
    ['WORKER TIME', '12 min', 'About 12 worker-min'],
    ['COST', 'about $0.05', 'At current rates'],
    ['USAGE AFTER', '68%', 'of monthly limit']
  ];
  for (var e = 0; e < est.length; e++) {
    var ex = 16 + e * 144;
    if (e > 0) vline(ec, ex - 12, 14, 56, C.hair);
    eyebrow(ec, est[e][0], ex, 12);
    T(ec, ex, 28, est[e][1], { size: 15, fw: 'b', color: C.ink });
    T(ec, ex, 52, est[e][2], { size: 9.5, color: C.muted });
  }

  // Info callout
  var ic = card(d, 24, 740, 592, 44, { fill: mix(C.running, C.card, 0.08), border: mix(C.running, C.card, 0.28), r: 8 });
  svgIcon(ic, 'info', 12, 14, 15, C.running);
  T(ic, 36, 0, 'Preview only. Nothing is sent, charged, or saved. Switch to Run live to send real requests.', { size: 10.5, color: C.ink2, w: 540, h: 44 });

  // Footer
  hline(d, 0, 804, 640);
  T(d, 24, 820, 'Original run stays unchanged.', { size: 10.5, color: C.muted, w: 280, lh: 14 });
  btn(d, 396, 828, 'Cancel', { v: 'secondary', w: 80, h: 36 });
  btn(d, 484, 828, 'Start replay', { v: 'primary', w: 132, h: 36 });
}
