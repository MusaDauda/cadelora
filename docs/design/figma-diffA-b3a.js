// Batch 3A: CD-119..CD-120 Customer portal (Paper light)
function draw119(f) {
  f.fills = [{ type: 'SOLID', color: hex(P.bg) }];
  portalShell(f, 'Home');
  T(f, 132, 92, 'Your work with Acme.', { size: 24, fw: 'b', color: P.ink, ls: -0.5 });
  T(f, 132, 126, 'Live status, schedules, and usage.', { size: 12.5, color: P.ink2 });
  var live = pchip(f, 1308 - 150, 100, 'Updated 12s ago', P.success, 'refresh', { size: 10.5, h: 26, pad: 10 });
  live.x = 1308 - live.width;
  // metric row
  var metrics = [
    ['Running', '2', '2 tasks in progress', 'play-circle', P.running],
    ['Queued', '5', 'Waiting for capacity', 'clock', P.muted],
    ['Needs attention', '1', 'One payment step is being checked', 'alert-circle', P.retry],
    ['Next scheduled run', 'Tonight 02:00', 'Nightly invoices · in 9h', 'calendar', P.running]
  ];
  for (var i = 0; i < metrics.length; i++) pMetric(f, 132 + i * 298, 158, 282, 96, metrics[i][0], metrics[i][1], metrics[i][2], metrics[i][3], metrics[i][4]);
  // left column — recent runs
  var rr = card(f, 132, 272, 760, 300, { fill: P.card, border: P.hair, r: 10 });
  T(rr, 16, 14, 'Recent runs', { size: 13, fw: 'sb', color: P.ink });
  T(rr, 760 - 16 - 90, 16, 'View all runs →', { size: 10.5, fw: 'm', color: P.ink2 });
  var heads = [['RUN', 16], ['TASK', 190], ['STATUS', 360], ['STARTED', 548]];
  for (var h = 0; h < heads.length; h++) T(rr, heads[h][1], 48, heads[h][0], { size: 9, fw: 'sb', color: P.muted, ls: 0.8 });
  hline(rr, 0, 66, 760, P.hair);
  var runs = [
    ['run_9f3k', 'send_refund', 'Checking', P.retry, 'alert-circle', '2h ago'],
    ['run_8d21', 'send_receipt', 'Succeeded', P.success, 'check-circle', '3h ago'],
    ['run_7a10', 'deliver_webhook', 'Waiting to retry', P.retry, 'refresh', '4h ago'],
    ['run_6e2b', 'generate_report', 'Failed', P.failed, 'x-circle', '5h ago'],
    ['run_5c81', 'export_data', 'Queued', P.cancelled, 'clock', '6h ago']
  ];
  for (var r = 0; r < runs.length; r++) {
    var ry = 66 + r * 44;
    if (r > 0) hline(rr, 0, ry, 760, P.hair);
    T(rr, 16, ry + 15, runs[r][0], { size: 11, mono: true, color: P.ink });
    T(rr, 190, ry + 15, runs[r][1], { size: 11, mono: true, color: P.ink2 });
    pchip(rr, 360, ry + 11, runs[r][2], runs[r][3], runs[r][4], { size: 10, h: 22 });
    T(rr, 548, ry + 15, runs[r][5], { size: 10.5, color: P.muted });
    svgIcon(rr, 'chevron-right', 760 - 16 - 12, ry + 17, 12, P.muted);
  }
  // recent artifacts
  var ra = card(f, 132, 588, 760, 288, { fill: P.card, border: P.hair, r: 10 });
  T(ra, 16, 14, 'Recent artifacts', { size: 13, fw: 'sb', color: P.ink });
  T(ra, 760 - 16 - 170, 16, 'Files are kept for 30 days', { size: 10.5, color: P.muted, w: 170, align: 'RIGHT' });
  var arts = [
    ['invoice_inv_8821.pdf', 'run_9f3k · 84 KB · 2h ago'],
    ['receipt_rcpt_3a9f.pdf', 'run_8d21 · 96 KB · 3h ago'],
    ['export_2026-12-15.csv', 'run_5c81 · 2.4 MB · 1d ago'],
    ['payout_summary.pdf', 'run_6e2b · 210 KB · 2d ago']
  ];
  for (var a = 0; a < arts.length; a++) {
    var ay = 44 + a * 52;
    if (a > 0) hline(ra, 0, ay, 760, P.hair);
    circle(ra, 16, ay + 12, 30, P.sunken, P.hair, 1);
    svgIcon(ra, 'file-text', 24, ay + 20, 14, P.ink2);
    T(ra, 58, ay + 10, arts[a][0], { size: 11.5, fw: 'm', color: P.ink });
    T(ra, 58, ay + 27, arts[a][1], { size: 10, color: P.muted });
    pbtn(ra, 760 - 16 - 86, ay + 12, 'Download', { h: 28, size: 10.5, pad: 10, icon: 'download', w: 86 });
  }
  // right column — needs attention
  var na = card(f, 908, 272, 400, 132, { fill: mix(P.retry, P.card, 0.08), border: mix(P.retry, P.card, 0.3), r: 10 });
  svgIcon(na, 'alert-circle', 16, 16, 18, P.retry);
  T(na, 42, 14, 'We\'re checking one payment step', { size: 12.5, fw: 'sb', color: P.ink });
  T(na, 16, 44, 'A refund for $420.00 is being confirmed with the provider. We\'ll update this run as soon as we know.', { size: 10.5, color: P.ink2, w: 368, lh: 15 });
  T(na, 16, 102, 'View run →', { size: 11, fw: 'm', color: P.ink });
  // fair-share position
  var fs = card(f, 908, 418, 400, 176, { fill: P.card, border: P.hair, r: 10 });
  T(fs, 16, 14, 'Fair-share position', { size: 12.5, fw: 'sb', color: P.ink });
  pchip(fs, 400 - 16 - 62, 12, 'Fair', P.success, 'check-circle', { size: 10, h: 22, pad: 8 });
  T(fs, 16, 42, '34%', { size: 24, fw: 'b', color: P.ink, ls: -0.4 });
  T(fs, 16, 76, 'of turns in payments · last hour', { size: 10.5, color: P.muted });
  var segs = [[34, P.ink], [28, P.running], [22, P.retry], [16, P.unknown]];
  var sx = 16;
  for (var s = 0; s < segs.length; s++) {
    var sw = Math.round(368 * segs[s][0] / 100);
    if (s === 3) sw = 16 + 368 - sx;
    rect(fs, sx, 100, sw, 10, segs[s][1], { r: 0 });
    sx += sw;
  }
  var leg = [['Acme (you) 34%', 16], ['Beta 28%', 112], ['Gamma 22%', 190], ['Delta 16%', 272]];
  for (var l = 0; l < leg.length; l++) T(fs, leg[l][1], 118, leg[l][0], { size: 9.5, color: P.muted });
  T(fs, 16, 146, 'Next turn in ~40s · 1 turn behind', { size: 10.5, color: P.ink2 });
  // usage
  var ul = card(f, 908, 610, 400, 140, { fill: P.card, border: P.hair, r: 10 });
  T(ul, 16, 14, 'Usage vs limit', { size: 12.5, fw: 'sb', color: P.ink });
  T(ul, 16, 40, '$239.80', { size: 24, fw: 'b', color: P.ink, ls: -0.4 });
  T(ul, 146, 51, 'of $500.00 this month', { size: 10.5, color: P.muted });
  progress(ul, 16, 84, 368, 8, 0.48, P.ink, P.sunken);
  T(ul, 16, 102, '48% used · resets Jan 1', { size: 10.5, color: P.muted });
  T(ul, 400 - 16 - 76, 102, 'View usage →', { size: 10.5, fw: 'm', color: P.ink2, w: 76, align: 'RIGHT' });
  // next scheduled
  var ns = card(f, 908, 766, 400, 110, { fill: P.card, border: P.hair, r: 10 });
  T(ns, 16, 14, 'Next scheduled run', { size: 12.5, fw: 'sb', color: P.ink });
  T(ns, 16, 38, 'Tonight at 02:00 UTC', { size: 15, fw: 'sb', color: P.ink });
  T(ns, 16, 62, 'Nightly invoices · 8 runs · in 9h', { size: 10.5, color: P.muted });
  T(ns, 16, 84, 'View schedule →', { size: 10.5, fw: 'm', color: P.ink2 });
  circle(ns, 400 - 16 - 38, 16, 38, P.sunken, P.hair, 1);
  svgIcon(ns, 'calendar', 400 - 16 - 38 + 11, 27, 16, P.ink2);
}

function draw120(f) {
  f.fills = [{ type: 'SOLID', color: hex(P.bg) }];
  portalShell(f, 'Runs');
  T(f, 132, 88, '← All runs', { size: 11.5, fw: 'sb', color: P.ink2 });
  T(f, 204, 88, '/', { size: 11.5, color: P.muted });
  T(f, 218, 88, 'run_9f3k', { size: 11.5, mono: true, color: P.muted });
  var st = pchip(f, 132, 116, 'Succeeded', P.success, 'check-circle', { h: 26, size: 11 });
  T(f, 132 + st.width + 14, 112, 'Run run_9f3k', { size: 22, fw: 'b', color: P.ink, ls: -0.4 });
  T(f, 132, 152, 'Succeeded in 42s · Send receipt · Invoice inv_8821', { size: 11.5, color: P.ink2 });
  pbtn(f, 1308 - 140, 114, 'Contact support', { h: 32, size: 11.5, icon: 'message', w: 140 });
  pbtn(f, 1308 - 140 - 10 - 88, 114, 'Share', { h: 32, size: 11.5, icon: 'share', w: 88 });
  // stat strip
  var stats = [['TASK', 'send_receipt'], ['STARTED', '10:40:11 UTC'], ['FINISHED', '10:40:53 UTC'], ['DURATION', '42s']];
  for (var i = 0; i < stats.length; i++) {
    var sc = card(f, 132 + i * 298, 184, 282, 72, { fill: P.card, border: P.hair, r: 10 });
    T(sc, 16, 12, stats[i][0], { size: 9.5, fw: 'sb', color: P.muted, ls: 0.8 });
    T(sc, 16, 32, stats[i][1], { size: 13, fw: 'm', color: P.ink });
  }
  // left — what happened
  var wh = card(f, 132, 272, 760, 246, { fill: P.card, border: P.hair, r: 10 });
  T(wh, 16, 14, 'What happened', { size: 13, fw: 'sb', color: P.ink });
  pchip(wh, 760 - 16 - 136, 12, 'All steps complete', P.success, 'check-circle', { size: 10, h: 22, pad: 8 });
  vline(wh, 89, 66, 132, P.hair);
  var tl = [
    ['10:40:11', 'Started', 'We picked up your run from the Nightly invoices schedule.', P.running],
    ['10:40:12', 'Prepared invoice', 'Loaded invoice inv_8821 for Acme Production.', P.running],
    ['10:40:13', 'Created receipt', 'Generated receipt.pdf (84 KB).', P.running],
    ['10:40:53', 'Delivered', 'Sent the receipt to ada@acme.dev.', P.success]
  ];
  for (var t = 0; t < tl.length; t++) {
    var ty = 52 + t * 46;
    T(wh, 16, ty + 2, tl[t][0], { size: 10.5, mono: true, color: P.muted });
    circle(wh, 84, ty + 4, 11, P.card, tl[t][3], 2);
    T(wh, 108, ty, tl[t][1], { size: 11.5, fw: 'sb', color: P.ink });
    T(wh, 108, ty + 17, tl[t][2], { size: 10.5, color: P.ink2, w: 620, lh: 15 });
  }
  // result
  var rs = card(f, 132, 534, 760, 160, { fill: P.card, border: P.hair, r: 10 });
  T(rs, 16, 14, 'Result', { size: 13, fw: 'sb', color: P.ink });
  pchip(rs, 760 - 16 - 86, 12, 'Delivered', P.success, 'check', { size: 10, h: 22, pad: 8 });
  var rf = [['receipt_id', 'rcpt_3a9f7', 16, true], ['Delivered to', 'ada@acme.dev', 200, false], ['Provider message', 'msg_8821ac', 400, true], ['Artifacts', 'receipt.pdf · 84 KB', 590, false]];
  for (var r = 0; r < rf.length; r++) {
    T(rs, rf[r][2], 52, rf[r][0], { size: 9.5, fw: 'sb', color: P.muted, ls: 0.5 });
    T(rs, rf[r][2], 72, rf[r][1], { size: 11.5, mono: rf[r][3], color: P.ink });
  }
  T(rs, 16, 118, 'Everything your run produced, kept for 30 days.', { size: 10.5, color: P.muted });
  // logs
  var lg = card(f, 132, 710, 760, 166, { fill: P.card, border: P.hair, r: 10 });
  T(lg, 16, 14, 'Logs', { size: 13, fw: 'sb', color: P.ink });
  pchip(lg, 760 - 16 - 84, 12, 'Redacted', P.cancelled, 'lock', { size: 10, h: 22, pad: 8 });
  var well = card(lg, 16, 44, 728, 106, { fill: P.sunken, border: P.hair, r: 8 });
  var lines = [
    '10:40:11  task send_receipt started',
    '10:40:12  loaded invoice inv_8821',
    '10:40:13  rendered receipt.pdf (84 KB)',
    '10:40:53  delivered to ada@acme.dev · ok',
    '10:40:53  done — 42s'
  ];
  for (var li = 0; li < lines.length; li++) T(well, 12, 10 + li * 18, lines[li], { size: 10.5, mono: true, color: li === 4 ? P.success : P.ink2 });
  // right — details
  var dt = card(f, 908, 272, 400, 214, { fill: P.card, border: P.hair, r: 10 });
  T(dt, 16, 14, 'Details', { size: 13, fw: 'sb', color: P.ink });
  var drows = [['Task', 'send_receipt', true], ['Schedule', 'Nightly invoices', false], ['Requested by', 'Schedule', false], ['Started', '10:40:11 UTC', false], ['Finished', '10:40:53 UTC', false], ['Attempt', '1 of 1', false]];
  for (var d = 0; d < drows.length; d++) {
    var dy = 44 + d * 26;
    T(dt, 16, dy, drows[d][0], { size: 10.5, color: P.muted });
    T(dt, 150, dy, drows[d][1], { size: 11, mono: drows[d][2], color: P.ink2 });
  }
  // artifacts
  var ar = card(f, 908, 502, 400, 162, { fill: P.card, border: P.hair, r: 10 });
  T(ar, 16, 14, 'Artifacts', { size: 13, fw: 'sb', color: P.ink });
  var files = [['receipt.pdf', '84 KB · PDF'], ['invoice_inv_8821.pdf', '42 KB · PDF']];
  for (var fi = 0; fi < files.length; fi++) {
    var fy = 44 + fi * 50;
    if (fi > 0) hline(ar, 16, fy - 6, 368, P.hair);
    circle(ar, 16, fy, 30, P.sunken, P.hair, 1);
    svgIcon(ar, 'file-text', 24, fy + 8, 14, P.ink2);
    T(ar, 58, fy - 1, files[fi][0], { size: 11.5, fw: 'm', color: P.ink });
    T(ar, 58, fy + 16, files[fi][1], { size: 10, color: P.muted });
    pbtn(ar, 400 - 16 - 76, fy + 2, 'Download', { h: 26, size: 10, pad: 8, icon: 'download', w: 76 });
  }
  // help
  var hp = card(f, 908, 680, 400, 196, { fill: P.card, border: P.hair, r: 10 });
  T(hp, 16, 14, 'Need help with this run?', { size: 13, fw: 'sb', color: P.ink });
  T(hp, 16, 40, 'Send us the run ID and we\'ll take a look. We usually reply within one business day.', { size: 10.5, color: P.ink2, w: 360, lh: 15 });
  pbtn(hp, 16, 92, 'Contact support', { h: 34, size: 11.5, v: 'primary', icon: 'message', w: 150 });
  pbtn(hp, 176, 92, 'Share this run', { h: 34, size: 11.5, icon: 'share', w: 140 });
  T(hp, 16, 146, 'Anyone with the link can view this run until it expires or is revoked.', { size: 9.5, color: P.muted, w: 360, lh: 13 });
}

var BATCH3A = [
  { name: 'CD-119 · Customer portal — Home', idx: 10, fn: draw119 },
  { name: 'CD-120 · Customer portal — Runs / Run detail', idx: 11, fn: draw120 }
];
return await buildScreens(BATCH3A);
