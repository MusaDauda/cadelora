/* Batch 10 — Page 05: CD-041..CD-044 Schedule detail tabs */
var page = figma.root.children.find(function (p) { return p.name === '05 - Flow 03: Schedules'; });
await figma.setCurrentPageAsync(page);
await loadFonts();

/* ============================ CD-041 · Schedule detail — Overview ============================ */
(function () {
  var root = newScreen(page, 'CD-041 · Schedule detail — Overview', 4);
  scheduleHeader(root, 'Overview');
  scheduleOverviewBody(root);
})();

/* ============================ CD-042 · Schedule detail — Runs ============================ */
(function () {
  var root = newScreen(page, 'CD-042 · Schedule detail — Runs', 5);
  scheduleHeader(root, 'Runs');
  segmented(root, 236, 310, ['All 36', 'Succeeded 35', 'Failed 1'], 'All 36', { equal: 122 });
  var exp = btn(root, 0, 310, 'Export CSV', { h: 32, v: 'secondary', icon: 'download', size: 12 });
  exp.x = 1412 - exp.width;
  selectField(root, exp.x - 8 - 160, 310, 160, 'Last 30 days', { h: 32, icon: 'clock', fill: '#0A0A0A', border: '#242424' });
  var tc = card(root, 236, 358, 1176, 504, { fill: C.card, border: C.hair, r: 10, clip: true });
  rect(tc, 0, 0, 1176, 36, C.sunken); hline(tc, 0, 36, 1176, C.hair);
  T(tc, 20, 10, 'Run', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(tc, 260, 10, 'Status', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(tc, 420, 10, 'Trigger', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(tc, 580, 10, 'Started (UTC)', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(tc, 800, 10, 'Version', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(tc, 1000, 10, 'Duration', { size: 11, fw: 'sb', color: C.muted, w: 80, align: 'RIGHT', lh: 16 });
  var rows = [
    ['run_a1b2c3', 'Dec 16 · 07:30', 'success', 'Succeeded', 'Schedule', 'v4', '42.8s'],
    ['run_b2c3d4', 'Dec 15 · 07:30', 'success', 'Succeeded', 'Schedule', 'v4', '41.2s'],
    ['run_c3d4e5', 'Dec 14 · 07:30', 'success', 'Succeeded', 'Schedule', 'v4', '43.5s'],
    ['run_d4e5f6', 'Dec 13 · 07:30', 'success', 'Succeeded', 'Schedule', 'v4', '42.1s'],
    ['run_e5f6a7', 'Dec 12 · 07:30', 'success', 'Succeeded', 'Schedule', 'v4', '40.9s'],
    ['run_f6a7b8', 'Dec 11 · 07:30', 'failed', 'Failed', 'Schedule', 'v4', '4.8s'],
    ['run_g7b8c9', 'Dec 10 · 07:30', 'success', 'Succeeded', 'Schedule', 'v4', '44.1s'],
    ['run_h8c9d0', 'Dec 9 · 07:30', 'success', 'Succeeded', 'Schedule', 'v4', '42.0s']
  ];
  for (var i = 0; i < rows.length; i++) {
    var d = rows[i], ry = 36 + i * 52;
    hline(tc, 0, ry, 1176, '#161616');
    var idT = T(tc, 20, ry + 7, d[0], { size: 12, mono: true, fw: 'm', color: C.ink, lh: 18 });
    svgIcon(tc, 'copy', 20 + Math.ceil(idT.width) + 10, ry + 9, 14, C.muted);
    T(tc, 20, ry + 27, 'Scheduled run', { size: 11, color: C.muted, lh: 16 });
    runChip(tc, 260, ry + 14, d[2], d[3], { h: 24 });
    T(tc, 420, ry + 18, d[4], { size: 12, color: C.ink2, lh: 16 });
    T(tc, 580, ry + 18, d[1], { size: 11, mono: true, color: C.ink2, lh: 16 });
    T(tc, 800, ry + 18, d[5], { size: 11, mono: true, color: C.ink2, lh: 16 });
    T(tc, 1000, ry + 18, d[6], { size: 12, mono: true, color: C.ink2, w: 80, align: 'RIGHT', lh: 16 });
    svgIcon(tc, 'more', 1140, ry + 18, 16, C.muted);
  }
  var fy = 36 + rows.length * 52;
  hline(tc, 0, fy, 1176, C.hair);
  T(tc, 20, fy + 18, 'Showing 1–8 of 36 runs · 35 succeeded · 1 failed', { size: 11, color: C.muted, lh: 16 });
  pagination(tc, 0, fy + 12, 1156, { left: '', items: ['Previous', '1', '2', '3', '4', '5', 'Next'], active: 1, disableEdges: true });
})();

/* ============================ CD-043 · Schedule detail — Versions ============================ */
(function () {
  var root = newScreen(page, 'CD-043 · Schedule detail — Versions (compare)', 6);
  scheduleHeader(root, 'Versions');
  var vc = card(root, 236, 310, 820, 280, { fill: C.card, border: C.hair, r: 10, clip: true });
  T(vc, 16, 14, 'Versions', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(vc, 0, 16, '4 versions', { size: 11, color: C.muted, w: 788, align: 'RIGHT', lh: 16 });
  hline(vc, 0, 48, 820, C.hair);
  var versions = [
    ['v4', 'Moved start time to 02:30 and task to v2.4.1', 'Dec 12, 2026 · Priya Raman', true],
    ['v3', 'Added payout file checksum', 'Dec 4, 2026 · Musa Okafor', false],
    ['v2', 'Switched queue to payments', 'Nov 20, 2026 · Priya Raman', false],
    ['v1', 'Initial schedule', 'Nov 2, 2026 · Priya Raman', false]
  ];
  for (var i = 0; i < versions.length; i++) {
    var ry = 48 + i * 56;
    if (i > 0) hline(vc, 0, ry, 820, '#161616');
    var tagF = tag(vc, 16, ry + 16, versions[i][0], { color: versions[i][3] ? C.ink : C.ink2 });
    T(vc, 70, ry + 8, versions[i][1], { size: 13, fw: 'sb', color: C.ink, lh: 20 });
    T(vc, 70, ry + 30, versions[i][2], { size: 11, color: C.muted, lh: 16 });
    if (versions[i][3]) { var ch = chip(vc, 0, ry + 16, 'Active', 'success', { h: 24 }); ch.x = 820 - 16 - ch.width; }
    else T(vc, 0, ry + 20, 'View', { size: 12, fw: 'sb', color: C.ink2, w: 788, align: 'RIGHT', lh: 16 });
  }
  var cc = card(root, 236, 606, 820, 236, { fill: C.card, border: C.hair, r: 10 });
  T(cc, 16, 14, 'Compare versions', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  selectField(cc, 16, 44, 190, 'v3 · Dec 4, 2026', { h: 36, fill: C.sunken, border: '#242424' });
  svgIcon(cc, 'arrow-right', 216, 54, 16, C.muted);
  selectField(cc, 242, 44, 190, 'v4 · Active', { h: 36, fill: C.sunken, border: '#242424' });
  var tg = tag(cc, 0, 52, '3 changes', { color: C.info, border: mix(C.info, C.card, 0.30), fill: mix(C.info, C.card, 0.08) });
  tg.x = 820 - 16 - tg.width;
  hline(cc, 0, 92, 820, C.hair);
  T(cc, 16, 100, 'Field', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(cc, 170, 100, 'v3', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(cc, 400, 100, 'v4', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  var diffs = [
    ['Start time', '02:00', '02:30', true],
    ['Task version', 'v2.4.0', 'v2.4.1', true],
    ['Input · currency', 'USD', 'USD, CAD', true],
    ['Time zone', 'America/New_York', 'America/New_York', false]
  ];
  for (var d = 0; d < diffs.length; d++) {
    var dy = 126 + d * 28;
    T(cc, 16, dy, diffs[d][0], { size: 11, color: C.muted, lh: 16 });
    T(cc, 170, dy, diffs[d][1], { size: 11, mono: true, color: C.muted, lh: 16 });
    T(cc, 400, dy, diffs[d][2], { size: 11, mono: true, fw: diffs[d][3] ? 'm' : 'r', color: diffs[d][3] ? C.ink : C.ink2, lh: 16 });
    var dt = tag(cc, 0, dy - 2, diffs[d][3] ? 'Changed' : 'Unchanged', { color: diffs[d][3] ? C.info : C.muted });
    dt.x = 820 - 16 - dt.width;
  }
  railNote(root, 310, 'Running runs keep their version', 'A run that starts on v3 keeps v3 until it finishes. New runs use v4.', { h: 116 });
  railCard(root, 438, 'Active version', [['Version', 'v4', C.ink2, true], ['Since', 'Dec 12, 2026'], ['Changed by', 'Priya Raman'], ['Runs on v4', '12']], { h: 176 });
  railNote(root, 626, 'Restore a version', 'Restoring v3 creates v5 with the same settings. It does not delete v4.', { h: 112 });
  btn(root, 1080, 750, 'Restore v3', { h: 32, v: 'secondary', icon: 'rotate-ccw', w: 332, size: 12 });
})();

/* ============================ CD-044 · Schedule detail — Missed runs ============================ */
(function () {
  var root = newScreen(page, 'CD-044 · Schedule detail — Missed runs', 7);
  scheduleHeader(root, 'Missed runs');
  T(root, 236, 314, 'Missed runs don\'t use worker time. They are listed here so you can run them manually or explain the gap.', { size: 12, color: C.muted, lh: 16 });
  var exp = btn(root, 0, 306, 'Export CSV', { h: 32, v: 'secondary', icon: 'download', size: 12 });
  exp.x = 1412 - exp.width;
  var tc = card(root, 236, 346, 1176, 252, { fill: C.card, border: C.hair, r: 10, clip: true });
  rect(tc, 0, 0, 1176, 36, C.sunken); hline(tc, 0, 36, 1176, C.hair);
  T(tc, 20, 10, 'Scheduled for', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(tc, 300, 10, 'Why it didn\'t start', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(tc, 620, 10, 'Resulting run', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(tc, 860, 10, 'What to do', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  var rows = [
    ['Tue, Dec 15, 2026', '02:30 EST · 07:30 UTC', 'No worker was online', 'Queue payments had no worker for 17 minutes.', 'run_m1n2o3', 'Started 17m late · succeeded', 'Review the late run', 'It finished in 38.2s. No action needed.'],
    ['Mon, Dec 14, 2026', '02:30 EST · 07:30 UTC', 'Queue was paused', 'Queue payments was paused for maintenance.', 'No run created', '—', 'No action needed', 'Missed runs are not replayed automatically.']
  ];
  for (var i = 0; i < rows.length; i++) {
    var d = rows[i], ry = 36 + i * 84;
    hline(tc, 0, ry, 1176, '#161616');
    T(tc, 20, ry + 14, d[0], { size: 12, fw: 'sb', color: C.ink, lh: 16 });
    T(tc, 20, ry + 36, d[1], { size: 11, mono: true, color: C.muted, lh: 16 });
    T(tc, 300, ry + 14, d[2], { size: 12, fw: 'm', color: C.ink2, lh: 16 });
    T(tc, 300, ry + 36, d[3], { size: 11, color: C.muted, lh: 16, w: 290 });
    T(tc, 620, ry + 14, d[4], { size: 12, fw: i === 0 ? 'm' : 'r', mono: i === 0, color: i === 0 ? C.ink : C.ink2, lh: 16 });
    T(tc, 620, ry + 36, d[5], { size: 11, color: C.muted, lh: 16 });
    T(tc, 860, ry + 14, d[6], { size: 12, fw: 'sb', color: C.ink2, lh: 16 });
    T(tc, 860, ry + 36, d[7], { size: 11, color: C.muted, lh: 16, w: 296 });
  }
  var fy = 36 + rows.length * 84;
  hline(tc, 0, fy, 1176, C.hair);
  T(tc, 20, fy + 18, 'Showing 1–2 of 2 missed runs · Last 30 days', { size: 11, color: C.muted, lh: 16 });
  T(tc, 0, fy + 18, '2 missed runs do not count toward your monthly limit', { size: 11, color: C.muted, w: 1156, align: 'RIGHT', lh: 16 });

  var wc = card(root, 236, 614, 1176, 140, { fill: C.card, border: C.hair, r: 10 });
  T(wc, 16, 14, 'Why runs are missed', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  var why = [
    ['No worker online', 'Runs wait in the queue until a worker connects. If none connects before the next run, the gap is recorded here.'],
    ['Queue paused', 'Paused queues do not start runs. Missed runs are not replayed automatically.'],
    ['Workspace limit', 'Runs wait until the limit resets. They are not counted as missed.']
  ];
  for (var w = 0; w < why.length; w++) {
    var wx = 16 + w * 388;
    T(wc, wx, 52, why[w][0], { size: 12, fw: 'sb', color: C.ink, lh: 16 });
    T(wc, wx, 74, why[w][1], { size: 11, color: C.muted, lh: 16, w: 352 });
  }
})();
