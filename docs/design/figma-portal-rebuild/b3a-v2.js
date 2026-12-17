// Batch 3A v2: CD-119 Customer portal — Home, CD-120 Customer portal — Run detail
// Obsidian portal shell, readable scale, same product family as the console.

function draw119(f) {
  f.fills = [{ type: 'SOLID', color: hex(C.bg) }];
  portalHeader(f, 'Overview');

  T(f, 120, 104, 'Your work with Acme', { size: 30, fw: 'b', color: C.ink, ls: -0.6 });
  T(f, 120, 148, 'Live status, schedules, and usage.', { size: 14, color: C.ink2 });
  var live = pvChip(f, 0, 112, 'Updated 12s ago', C.success, 'refresh', { h: 30, size: 12.5 });
  live.x = 1320 - live.width;

  var metrics = [
    ['Running', '2', '2 tasks in progress', 'play-circle', C.running, 34],
    ['Waiting', '5', 'Waiting for capacity', 'clock', C.muted, 34],
    ['Needs attention', '1', 'Payment step being checked', 'alert-circle', C.retry, 34],
    ['Next scheduled run', 'Tonight 02:00', 'Nightly invoices · in 9h', 'calendar', C.running, 26]
  ];
  for (var i = 0; i < metrics.length; i++) {
    pvMetric(f, 120 + i * 304, 190, 288, 124, metrics[i][0], metrics[i][1], metrics[i][2], metrics[i][3], metrics[i][4], metrics[i][5]);
  }

  // Recent runs
  var rr = pvCard(f, 120, 334, 760, 332);
  T(rr, 24, 20, 'Recent runs', { size: 16, fw: 'sb', color: C.ink });
  T(rr, 760 - 24 - 120, 22, 'View all runs →', { size: 13, fw: 'm', color: C.ink2, w: 120, align: 'RIGHT' });
  var heads = [['Run', 24], ['Task', 200], ['Status', 376], ['Started', 592]];
  for (var h = 0; h < heads.length; h++) T(rr, heads[h][1], 68, heads[h][0], { size: 11.5, fw: 'sb', color: C.muted });
  hline(rr, 0, 94, 760, C.hair);
  var runs = [
    ['run_9f3k', 'send_receipt', 'Succeeded', C.success, 'check-circle', '2h ago'],
    ['run_8d21', 'send_refund', 'Needs attention', C.retry, 'alert-circle', '3h ago'],
    ['run_7a10', 'deliver_webhook', 'Waiting to retry', C.retry, 'refresh', '4h ago'],
    ['run_6e2b', 'generate_report', 'Failed', C.failed, 'x-circle', '5h ago']
  ];
  for (var r = 0; r < runs.length; r++) {
    var ry = 94 + r * 58;
    if (r > 0) hline(rr, 0, ry, 760, C.hair);
    T(rr, 24, ry + 20, runs[r][0], { size: 13, mono: true, color: C.ink });
    T(rr, 200, ry + 20, runs[r][1], { size: 13, mono: true, color: C.ink2 });
    pvChip(rr, 376, ry + 16, runs[r][2], runs[r][3], runs[r][4], { h: 26, size: 12 });
    T(rr, 592, ry + 20, runs[r][5], { size: 13, color: C.muted });
    svgIcon(rr, 'chevron-right', 722, ry + 22, 14, C.muted);
  }

  // Recent files
  var rf = pvCard(f, 120, 682, 760, 178);
  T(rf, 24, 20, 'Recent files', { size: 16, fw: 'sb', color: C.ink });
  T(rf, 760 - 24 - 150, 22, 'Kept for 30 days', { size: 12.5, color: C.muted, w: 150, align: 'RIGHT' });
  hline(rf, 0, 58, 760, C.hair);
  var files = [
    ['receipt_rcpt_3a9f.pdf', 'run_9f3k · 84 KB · 2h ago'],
    ['invoice_inv_8821.pdf', 'run_8d21 · 42 KB · 3h ago']
  ];
  for (var fi = 0; fi < files.length; fi++) {
    var fy = 58 + fi * 60;
    if (fi > 0) hline(rf, 0, fy, 760, C.hair);
    circle(rf, 24, fy + 12, 36, C.sunken, C.hair, 1);
    svgIcon(rf, 'file-text', 33, fy + 21, 18, C.ink2);
    T(rf, 74, fy + 11, files[fi][0], { size: 13.5, fw: 'sb', color: C.ink });
    T(rf, 74, fy + 31, files[fi][1], { size: 12.5, color: C.muted });
    var dl = pvBtn(rf, 0, fy + 14, 'Download', { icon: 'download', h: 32, size: 12.5, pad: 12 });
    dl.x = 760 - 24 - dl.width;
  }

  // Right rail
  var alert = pvCard(f, 896, 334, 424, 152, {
    fill: mix(C.retry, C.card, 0.08),
    border: mix(C.retry, C.card, 0.34)
  });
  svgIcon(alert, 'alert-circle', 20, 20, 20, C.retry);
  T(alert, 50, 18, 'We\'re checking one payment step', { size: 14.5, fw: 'sb', color: C.ink });
  T(alert, 20, 48, 'A $420.00 refund is being confirmed with the provider. We\'ll update this run as soon as we hear back.', { size: 13, color: C.ink2, w: 384, lh: 19 });
  T(alert, 20, 116, 'View run →', { size: 13, fw: 'm', color: C.ink });

  var up = pvCard(f, 896, 502, 424, 176);
  T(up, 20, 18, 'Upcoming', { size: 15, fw: 'sb', color: C.ink });
  T(up, 20, 48, 'Tonight · 02:00 UTC', { size: 14, fw: 'sb', color: C.ink });
  T(up, 20, 68, 'Nightly invoices · 8 runs', { size: 12.5, color: C.muted });
  T(up, 20, 96, 'Dec 17 · 09:00 UTC', { size: 14, fw: 'sb', color: C.ink });
  T(up, 20, 116, 'Weekly payout · 1 run', { size: 12.5, color: C.muted });
  T(up, 20, 144, 'View schedules →', { size: 13, fw: 'm', color: C.ink2 });
  circle(up, 424 - 20 - 40, 18, 40, C.sunken, C.hair, 1);
  svgIcon(up, 'calendar', 424 - 20 - 40 + 11, 29, 18, C.ink2);

  var ul = pvCard(f, 896, 694, 424, 166);
  T(ul, 20, 18, 'Usage this month', { size: 15, fw: 'sb', color: C.ink });
  T(ul, 20, 46, '$239.80', { size: 30, fw: 'b', color: C.ink, ls: -0.4 });
  T(ul, 20, 86, 'of $500.00 limit', { size: 13, color: C.muted });
  pvProgress(ul, 20, 114, 384, 8, 0.48, C.ink, '#151515');
  T(ul, 20, 136, '48% used · resets Jan 1', { size: 12.5, color: C.muted });
  T(ul, 424 - 20 - 100, 136, 'View usage →', { size: 12.5, fw: 'm', color: C.ink2, w: 100, align: 'RIGHT' });
}

function draw120(f) {
  f.fills = [{ type: 'SOLID', color: hex(C.bg) }];
  portalHeader(f, 'Runs');

  T(f, 120, 100, '← All runs', { size: 13, fw: 'm', color: C.ink2 });
  T(f, 212, 100, '/', { size: 13, color: C.strong });
  T(f, 226, 100, 'run_9f3k', { size: 13, mono: true, color: C.muted });

  var st = pvChip(f, 120, 136, 'Succeeded', C.success, 'check-circle', { h: 30, size: 12.5 });
  T(f, 120 + st.width + 14, 130, 'Send receipt', { size: 30, fw: 'b', color: C.ink, ls: -0.6 });
  T(f, 120, 178, 'Completed in 42s · Nightly invoices · Invoice inv_8821', { size: 14, color: C.ink2 });

  var contact = pvBtn(f, 0, 134, 'Contact support', { icon: 'message', h: 38, size: 13, pad: 15 });
  contact.x = 1320 - contact.width;
  var share = pvBtn(f, 0, 134, 'Share', { icon: 'share', h: 38, size: 13, pad: 15, v: 'primary' });
  share.x = contact.x - 12 - share.width;

  var stats = [
    ['Task', 'send_receipt', true, 14],
    ['Started', '10:40:11 UTC', true, 13.5],
    ['Finished', '10:40:53 UTC', true, 13.5],
    ['Duration', '42s', false, 18]
  ];
  for (var i = 0; i < stats.length; i++) {
    var sc = pvCard(f, 120 + i * 304, 212, 288, 92);
    T(sc, 20, 16, stats[i][0], { size: 12, fw: 'm', color: C.muted });
    T(sc, 20, 42, stats[i][1], { size: stats[i][3], fw: stats[i][2] ? 'm' : 'sb', mono: stats[i][2], color: C.ink });
  }

  // What happened
  var wh = pvCard(f, 120, 328, 760, 274);
  T(wh, 24, 20, 'What happened', { size: 16, fw: 'sb', color: C.ink });
  var done = pvChip(wh, 0, 16, 'All steps complete', C.success, 'check-circle', { h: 28, size: 12 });
  done.x = 760 - 24 - done.width;
  rect(wh, 103, 73, 2, 150, C.hair, { r: 1 });
  var tl = [
    ['10:40:11', 'Started', 'Your run started from the Nightly invoices schedule.', C.running],
    ['10:40:12', 'Loaded invoice', 'Loaded invoice inv_8821 for Acme Production.', C.running],
    ['10:40:13', 'Created receipt', 'Generated receipt.pdf (84 KB).', C.running],
    ['10:40:53', 'Delivered', 'Sent the receipt to ada@acme.dev.', C.success]
  ];
  for (var t = 0; t < tl.length; t++) {
    var ty = 64 + t * 50;
    T(wh, 24, ty + 1, tl[t][0], { size: 12, mono: true, color: C.muted });
    circle(wh, 98, ty + 3, 12, C.card, tl[t][3], 2);
    T(wh, 128, ty - 2, tl[t][1], { size: 13.5, fw: 'sb', color: C.ink });
    T(wh, 128, ty + 18, tl[t][2], { size: 13, color: C.ink2, w: 600, lh: 18 });
  }

  // Result
  var rs = pvCard(f, 120, 618, 760, 104);
  T(rs, 24, 16, 'Result', { size: 16, fw: 'sb', color: C.ink });
  var del = pvChip(rs, 0, 14, 'Delivered', C.success, 'check', { h: 28, size: 12 });
  del.x = 760 - 24 - del.width;
  var rf = [
    ['Receipt', 'rcpt_3a9f7', 24, true],
    ['Delivered to', 'ada@acme.dev', 190, false],
    ['Provider reference', 'msg_8821ac', 360, true],
    ['Files', 'receipt.pdf · 84 KB', 540, false]
  ];
  for (var r = 0; r < rf.length; r++) {
    T(rs, rf[r][2], 48, rf[r][0], { size: 11.5, fw: 'm', color: C.muted });
    T(rs, rf[r][2], 66, rf[r][1], { size: 13.5, mono: rf[r][3], color: C.ink });
  }

  // Logs
  var lg = pvCard(f, 120, 738, 760, 122);
  T(lg, 24, 16, 'Logs', { size: 16, fw: 'sb', color: C.ink });
  var red = pvChip(lg, 0, 14, 'Redacted', C.cancelled, 'lock', { h: 28, size: 12 });
  red.x = 760 - 24 - red.width;
  var well = card(lg, 24, 44, 712, 62, { fill: C.sunken, border: C.hair, r: 8 });
  var lines = [
    '10:40:11  task send_receipt started',
    '10:40:12  loaded invoice inv_8821',
    '10:40:13  rendered receipt.pdf (84 KB)',
    '10:40:53  delivered to ada@acme.dev · ok'
  ];
  for (var li = 0; li < lines.length; li++) {
    T(well, 14, 4 + li * 14, lines[li], { size: 12, mono: true, color: li === 3 ? C.success : C.ink2, lh: 14 });
  }

  // Details
  var dt = pvCard(f, 896, 328, 424, 204);
  T(dt, 24, 20, 'Details', { size: 16, fw: 'sb', color: C.ink });
  var drows = [
    ['Task', 'send_receipt', true],
    ['Schedule', 'Nightly invoices', false],
    ['Requested by', 'Schedule', false],
    ['Started', '10:40:11 UTC', false],
    ['Finished', '10:40:53 UTC', false],
    ['Attempt', '1 of 1', false]
  ];
  for (var d = 0; d < drows.length; d++) {
    var dy = 58 + d * 23;
    T(dt, 24, dy, drows[d][0], { size: 12.5, color: C.muted });
    T(dt, 148, dy, drows[d][1], { size: 13, mono: drows[d][2], color: C.ink2 });
  }

  // Files
  var ar = pvCard(f, 896, 548, 424, 164);
  T(ar, 24, 18, 'Files', { size: 16, fw: 'sb', color: C.ink });
  var afiles = [
    ['receipt.pdf', '84 KB · PDF'],
    ['invoice_inv_8821.pdf', '42 KB · PDF']
  ];
  for (var fi = 0; fi < afiles.length; fi++) {
    var fy = 54 + fi * 50;
    if (fi > 0) hline(ar, 24, fy, 376, C.hair);
    circle(ar, 24, fy + 8, 36, C.sunken, C.hair, 1);
    svgIcon(ar, 'file-text', 33, fy + 17, 18, C.ink2);
    T(ar, 72, fy + 7, afiles[fi][0], { size: 13.5, fw: 'sb', color: C.ink });
    T(ar, 72, fy + 26, afiles[fi][1], { size: 12.5, color: C.muted });
    var dbtn = pvBtn(ar, 0, fy + 10, 'Download', { icon: 'download', h: 32, size: 12.5, pad: 11 });
    dbtn.x = 424 - 24 - dbtn.width;
  }

  // Help
  var hp = pvCard(f, 896, 728, 424, 132);
  T(hp, 24, 18, 'Need help with this run?', { size: 16, fw: 'sb', color: C.ink });
  T(hp, 24, 42, 'Send us the run ID and we\'ll take a look. We usually reply within one business day.', { size: 13, color: C.ink2, w: 376, lh: 18 });
  pvBtn(hp, 24, 88, 'Contact support', { icon: 'message', h: 36, size: 13, pad: 14, v: 'primary' });
}

var BATCH3A = [
  { name: 'CD-119 · Customer portal — Home', idx: 10, fn: draw119 },
  { name: 'CD-120 · Customer portal — Run detail', idx: 11, fn: draw120 }
];
return await buildScreens(BATCH3A);
