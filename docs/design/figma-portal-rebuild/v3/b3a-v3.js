// Batch 3A v3: CD-119 Customer portal — Home, CD-120 Customer portal — Run detail
// 1440x900 · Obsidian · content 130..1310 (1180) · 748/24/408 two-column · filled to y=860

function draw119(f) {
  f.fills = [{ type: 'SOLID', color: hex(C.bg) }];
  portalHeaderV3(f, 'Overview');

  // Page head
  T(f, 130, 92, 'Your work with Acme', { size: 32, fw: 'b', color: C.ink, ls: -0.8 });
  T(f, 130, 138, 'Live status, schedules, and usage for Acme Production.', { size: 14.5, color: C.ink2 });
  var filt = card(f, 1140, 100, 170, 38, { fill: '#0D0D0D', border: C.strong, r: 8 });
  svgIcon(filt, 'calendar', 14, 11, 16, C.muted);
  T(filt, 38, 10, 'Last 24 hours', { size: 13, fw: 'm', color: C.ink });
  svgIcon(filt, 'chevron-down', 170 - 28, 11, 16, C.muted);
  T(f, 1000, 111, 'All times UTC', { size: 12, color: C.muted, w: 124, align: 'RIGHT' });

  // KPI row
  var metrics = [
    ['Running', '2', '2 tasks in progress', 'play-circle', C.running, 38],
    ['Waiting', '5', 'Oldest waiting 3m 12s', 'clock', C.cancelled, 38],
    ['Needs attention', '1', 'One payment step to review', 'alert-circle', C.retry, 38],
    ['Next scheduled run', 'Tonight 02:00', 'Nightly invoices · 8 runs · in 9h', 'calendar', C.running, 27]
  ];
  for (var i = 0; i < metrics.length; i++) {
    pvMetricV3(f, 130 + i * 299, 180, 283, 132, metrics[i][0], metrics[i][1], metrics[i][2], metrics[i][3], metrics[i][4], metrics[i][5]);
  }

  // Recent runs (left, 748 wide)
  var rr = pvCard(f, 130, 332, 748, 356);
  T(rr, 24, 18, 'Recent runs', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  T(rr, 24, 42, 'Last 24 hours · 12 runs', { size: 12.5, color: C.muted });
  T(rr, 748 - 24 - 110, 21, 'View all runs →', { size: 13, fw: 'm', color: C.ink2, w: 110, align: 'RIGHT' });

  var heads = [['Run', 24, 'LEFT'], ['Task', 160, 'LEFT'], ['Status', 330, 'LEFT'], ['Started', 520, 'LEFT'], ['Cost', 610, 'RIGHT']];
  for (var h = 0; h < heads.length; h++) {
    T(rr, heads[h][1], 74, heads[h][0], { size: 12, fw: 'm', color: C.muted, w: heads[h][2] === 'RIGHT' ? 56 : 120, align: heads[h][2] });
  }
  hline(rr, 0, 96, 748, C.hair);

  var runs = [
    ['run_9f3k', 'send_receipt', 'Succeeded', C.success, 'check-circle', '2h ago', '10:38 UTC', '$0.04'],
    ['run_8d21', 'send_refund', 'Needs attention', C.retry, 'alert-circle', '3h ago', '09:42 UTC', '$0.12'],
    ['run_7a10', 'deliver_webhook', 'Waiting to retry', C.retry, 'refresh', '4h ago', '08:55 UTC', '$0.02'],
    ['run_6e2b', 'generate_report', 'Failed', C.failed, 'x-circle', '5h ago', '07:30 UTC', '$0.18']
  ];
  for (var r = 0; r < runs.length; r++) {
    var ry = 96 + r * 56;
    if (r > 0) hline(rr, 0, ry, 748, C.hair);
    T(rr, 24, ry + 19, runs[r][0], { size: 13, mono: true, color: C.ink });
    T(rr, 160, ry + 19, runs[r][1], { size: 13, mono: true, color: C.ink2 });
    pvChip(rr, 330, ry + 15, runs[r][2], runs[r][3], runs[r][4], { h: 26, size: 12, pad: 10 });
    T(rr, 520, ry + 10, runs[r][5], { size: 13, color: C.ink2 });
    T(rr, 520, ry + 29, runs[r][6], { size: 12, color: C.muted });
    T(rr, 610, ry + 19, runs[r][7], { size: 12.5, mono: true, color: C.ink2, w: 56, align: 'RIGHT' });
    svgIcon(rr, 'chevron-right', 708, ry + 21, 14, C.muted);
  }
  hline(rr, 0, 320, 748, C.hair);
  svgIcon(rr, 'refresh', 24, 335, 13, C.muted);
  T(rr, 43, 332, 'Auto-refreshes every 15s', { size: 12, color: C.muted });
  T(rr, 748 - 24 - 170, 332, 'Showing 4 of 128 runs', { size: 12, color: C.muted, w: 170, align: 'RIGHT' });

  // Recent files (left, bottom)
  var rf = pvCard(f, 130, 700, 748, 160);
  T(rf, 24, 18, 'Recent files', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  T(rf, 748 - 24 - 140, 21, 'Kept for 30 days', { size: 12.5, color: C.muted, w: 140, align: 'RIGHT' });
  hline(rf, 0, 52, 748, C.hair);
  var files = [
    ['receipt_rcpt_3a9f.pdf', 'Receipt · 84 KB · from run_9f3k · 2h ago'],
    ['invoice_inv_8821.pdf', 'Invoice · 42 KB · from run_8d21 · 3h ago']
  ];
  for (var fi = 0; fi < files.length; fi++) {
    var fy = 52 + fi * 52;
    if (fi > 0) hline(rf, 0, fy, 748, C.hair);
    pvFileTile(rf, 24, fy + 9, 34, 'file-text');
    T(rf, 70, fy + 8, files[fi][0], { size: 13.5, fw: 'sb', color: C.ink });
    T(rf, 70, fy + 27, files[fi][1], { size: 12, color: C.muted });
    var dl = pvBtn(rf, 0, fy + 10, 'Download', { icon: 'download', h: 32, size: 12.5, pad: 12 });
    dl.x = 748 - 24 - dl.width;
  }

  // Right rail — Needs attention
  var alert = pvCard(f, 902, 332, 408, 142, { fill: mix(C.retry, C.card, 0.08), border: mix(C.retry, C.card, 0.32) });
  circle(alert, 20, 18, 32, mix(C.retry, C.card, 0.18), mix(C.retry, C.card, 0.34), 1);
  svgIcon(alert, 'alert-circle', 27, 25, 18, C.retry);
  T(alert, 62, 17, 'One payment step needs a check', { size: 15, fw: 'sb', color: C.ink, ls: -0.2 });
  T(alert, 20, 58, 'A $420.00 refund to Northwind is being confirmed with the provider. We\'ll update this run when we hear back.', { size: 13, color: C.ink2, w: 368, lh: 19 });
  T(alert, 20, 106, 'View run →', { size: 13, fw: 'm', color: C.ink });

  // Right rail — Upcoming
  var up = pvCard(f, 902, 490, 408, 170);
  T(up, 20, 18, 'Upcoming', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  T(up, 408 - 20 - 116, 21, 'View schedules →', { size: 12.5, fw: 'm', color: C.ink2, w: 116, align: 'RIGHT' });
  pvFileTile(up, 20, 54, 36, 'calendar');
  T(up, 68, 52, 'Nightly invoices', { size: 14, fw: 'sb', color: C.ink });
  T(up, 68, 72, 'Tonight at 02:00 UTC · 8 runs · in 9h', { size: 12.5, color: C.muted });
  hline(up, 68, 102, 320, C.hair);
  pvFileTile(up, 20, 112, 36, 'calendar');
  T(up, 68, 110, 'Weekly payout', { size: 14, fw: 'sb', color: C.ink });
  T(up, 68, 130, 'Thu, Dec 17 at 09:00 UTC · 1 run', { size: 12.5, color: C.muted });

  // Right rail — Usage
  var ul = pvCard(f, 902, 676, 408, 184);
  T(ul, 20, 18, 'Usage this month', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  T(ul, 408 - 20 - 96, 21, 'View usage →', { size: 12.5, fw: 'm', color: C.ink2, w: 96, align: 'RIGHT' });
  T(ul, 20, 46, '$239.80', { size: 32, fw: 'b', color: C.ink, ls: -0.9 });
  T(ul, 408 - 20 - 80, 58, '48% used', { size: 13, fw: 'm', color: C.ink2, w: 80, align: 'RIGHT' });
  T(ul, 20, 90, 'of $500.00 monthly limit', { size: 12.5, color: C.muted });
  pvProgress(ul, 20, 114, 368, 8, 0.48, C.ink, '#171717');
  T(ul, 20, 134, 'Resets Jan 1', { size: 12, color: C.muted });
  circle(ul, 408 - 20 - 74, 139, 6, C.success);
  T(ul, 408 - 20 - 62, 132, 'On track', { size: 12.5, fw: 'm', color: C.success, w: 62, align: 'RIGHT' });
  T(ul, 20, 154, 'Forecast: about $462.00 by Jan 1', { size: 12.5, color: C.ink2 });
}

function draw120(f) {
  f.fills = [{ type: 'SOLID', color: hex(C.bg) }];
  portalHeaderV3(f, 'Runs');

  // Breadcrumb
  svgIcon(f, 'arrow-left', 130, 89, 15, C.ink2);
  T(f, 151, 88, 'All runs', { size: 13, fw: 'm', color: C.ink2 });
  T(f, 209, 88, '/', { size: 13, color: C.strong });
  T(f, 221, 88, 'run_9f3k', { size: 13, mono: true, color: C.muted });

  // Title block
  var st = pvChip(f, 130, 120, 'Succeeded', C.success, 'check-circle', { h: 30, size: 12.5, pad: 11 });
  T(f, 130 + st.width + 14, 112, 'Send receipt', { size: 32, fw: 'b', color: C.ink, ls: -0.8 });
  T(f, 130, 162, 'Completed in 42s from the Nightly invoices schedule. Invoice inv_8821.', { size: 14, color: C.ink2 });

  var contact = pvBtn(f, 0, 120, 'Contact support', { icon: 'message', h: 40, size: 13.5, pad: 15 });
  contact.x = 1310 - contact.width;
  var share = pvBtn(f, 0, 120, 'Share', { icon: 'share', h: 40, size: 13.5, pad: 16, v: 'primary' });
  share.x = contact.x - 12 - share.width;

  // Stat row
  var stats = [
    ['Task', 'send_receipt', true, 14, 43],
    ['Started', '10:40:11 UTC', false, 15.5, 41],
    ['Finished', '10:40:53 UTC', false, 15.5, 41],
    ['Duration', '42s', false, 24, 36]
  ];
  for (var i = 0; i < stats.length; i++) {
    var sc = pvCard(f, 130 + i * 299, 200, 283, 96);
    T(sc, 20, 16, stats[i][0], { size: 12.5, fw: 'm', color: C.muted });
    T(sc, 20, stats[i][4], stats[i][1], { size: stats[i][3], fw: stats[i][2] ? 'm' : 'sb', mono: stats[i][2], color: C.ink });
    if (i === 3) T(sc, 283 - 20 - 110, 44, 'Attempt 1 of 1', { size: 12.5, color: C.muted, w: 110, align: 'RIGHT' });
  }

  // What happened
  var wh = pvCard(f, 130, 316, 748, 260);
  T(wh, 24, 18, 'What happened', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  var done = pvChip(wh, 0, 15, 'All steps complete', C.success, 'check-circle', { h: 26, size: 12, pad: 10 });
  done.x = 748 - 24 - done.width;
  rect(wh, 123, 68, 2, 136, C.hair, { r: 1 });
  var tl = [
    ['10:40:11', 'Started', 'Your run started from the Nightly invoices schedule.', '1s', false],
    ['10:40:12', 'Loaded invoice', 'Loaded invoice inv_8821 for Acme Production.', '1s', false],
    ['10:40:13', 'Created receipt', 'Generated receipt.pdf (84 KB) and attached it to the run.', '40s', false],
    ['10:40:53', 'Delivered', 'Sent the receipt to ada@acme.dev.', 'Done', true]
  ];
  for (var t = 0; t < tl.length; t++) {
    var ty = 64 + t * 47;
    T(wh, 24, ty + 1, tl[t][0], { size: 12, mono: true, color: C.muted });
    circle(wh, 118, ty + 4, 12, tl[t][4] ? C.success : C.card, C.success, 2);
    T(wh, 146, ty - 2, tl[t][1], { size: 14, fw: 'sb', color: C.ink });
    T(wh, 146, ty + 18, tl[t][2], { size: 13, color: C.ink2, w: 500, lh: 18 });
    T(wh, 748 - 24 - 56, ty + 1, tl[t][3], { size: 12, mono: true, color: tl[t][4] ? C.success : C.muted, w: 56, align: 'RIGHT' });
  }

  // Result
  var rs = pvCard(f, 130, 592, 748, 104);
  T(rs, 24, 16, 'Result', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  var del = pvChip(rs, 0, 13, 'Delivered', C.success, 'check', { h: 26, size: 12, pad: 10 });
  del.x = 748 - 24 - del.width;
  var rf = [
    ['Receipt', 'rcpt_3a9f7', 24, true],
    ['Delivered to', 'ada@acme.dev', 190, false],
    ['Provider reference', 'msg_8821ac', 360, true],
    ['Files', 'receipt.pdf · 84 KB', 552, false]
  ];
  for (var r = 0; r < rf.length; r++) {
    T(rs, rf[r][2], 50, rf[r][0], { size: 12, fw: 'm', color: C.muted });
    T(rs, rf[r][2], 68, rf[r][1], { size: 13.5, mono: rf[r][3], color: C.ink });
  }

  // Logs
  var lg = pvCard(f, 130, 712, 748, 148);
  T(lg, 24, 16, 'Logs', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  var red = pvChip(lg, 0, 13, 'Redacted', C.cancelled, 'lock', { h: 26, size: 12, pad: 10 });
  red.x = 748 - 24 - red.width;
  pvIconBtn(lg, red.x - 10 - 28, 12, 28, 'copy', { r: 7, iconSize: 14 });
  var well = card(lg, 20, 48, 708, 86, { fill: C.sunken, border: C.hair, r: 8 });
  var lines = [
    ['10:40:11', 'task send_receipt started', C.ink2],
    ['10:40:12', 'loaded invoice inv_8821', C.ink2],
    ['10:40:13', 'rendered receipt.pdf (84 KB)', C.ink2],
    ['10:40:53', 'delivered to ada@acme.dev · ok', C.success]
  ];
  for (var li = 0; li < lines.length; li++) {
    T(well, 16, 9 + li * 18, lines[li][0], { size: 12, mono: true, color: C.muted, lh: 18 });
    T(well, 92, 9 + li * 18, lines[li][1], { size: 12, mono: true, color: lines[li][2], lh: 18 });
  }

  // Details
  var dt = pvCard(f, 902, 316, 408, 228);
  T(dt, 20, 18, 'Details', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  var drows = [
    ['Run ID', 'run_9f3k', true],
    ['Task', 'send_receipt', true],
    ['Schedule', 'Nightly invoices', false],
    ['Requested by', 'Schedule', false],
    ['Started', '10:40:11 UTC', false],
    ['Finished', '10:40:53 UTC', false],
    ['Attempts', '1 of 1', false]
  ];
  for (var d = 0; d < drows.length; d++) {
    var dy = 52 + d * 25;
    T(dt, 20, dy, drows[d][0], { size: 12.5, color: C.muted });
    T(dt, 132, dy, drows[d][1], { size: 13, mono: drows[d][2], color: drows[d][2] ? C.ink : C.ink2 });
  }

  // Files
  var ar = pvCard(f, 902, 560, 408, 160);
  T(ar, 20, 18, 'Files', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  T(ar, 408 - 20 - 60, 22, '2 files', { size: 12, color: C.muted, w: 60, align: 'RIGHT' });
  var afiles = [
    ['receipt.pdf', 'PDF · 84 KB · Receipt'],
    ['invoice_inv_8821.pdf', 'PDF · 42 KB · Invoice']
  ];
  for (var fi = 0; fi < afiles.length; fi++) {
    var fy = 48 + fi * 56;
    if (fi > 0) hline(ar, 20, fy, 368, C.hair);
    pvFileTile(ar, 20, fy + 11, 34, 'file-text');
    T(ar, 66, fy + 9, afiles[fi][0], { size: 13.5, fw: 'sb', color: C.ink });
    T(ar, 66, fy + 28, afiles[fi][1], { size: 12, color: C.muted });
    pvIconBtn(ar, 408 - 20 - 32, fy + 12, 32, 'download', { iconSize: 15 });
  }

  // Need help
  var hp = pvCard(f, 902, 736, 408, 124, { fill: '#0C0C0C' });
  T(hp, 20, 16, 'Need help with this run?', { size: 15, fw: 'sb', color: C.ink, ls: -0.2 });
  T(hp, 20, 39, 'Send us run_9f3k and we\'ll take a look. We usually reply within one business day.', { size: 12.5, color: C.ink2, w: 368, lh: 17 });
  pvBtn(hp, 20, 80, 'Contact support', { icon: 'message', h: 32, size: 12.5, pad: 12, v: 'primary' });
}

var BATCH3A = [
  { name: 'CD-119 · Customer portal — Home', idx: 10, fn: draw119 },
  { name: 'CD-120 · Customer portal — Run detail', idx: 11, fn: draw120 }
];
return await buildScreens(BATCH3A);
