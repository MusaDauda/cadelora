// Batch 3A: CD-119..CD-120 Customer portal (plain-English copy, Paper polish)
function draw119(f) {
  f.fills = [{ type: 'SOLID', color: hex(P.bg) }];
  portalShell(f, 'Home');
  T(f, 132, 94, 'Your work with Acme.', { size: 28, fw: 'sb', color: P.ink, ls: -0.5, lh: 36 });
  T(f, 132, 136, 'Live status, schedules, and usage.', { size: 13, color: P.ink2, lh: 18 });
  var live = pchip(f, 1308 - 150, 104, 'Updated 12s ago', P.running, 'refresh', { size: 11, h: 26, pad: 10 });
  live.x = 1308 - live.width;
  var metrics = [
    ['Running', '2', '2 tasks in progress', 'play-circle', P.running],
    ['Queued', '5', 'Waiting for capacity', 'clock', P.muted],
    ['Needs attention', '1', 'One payment step is being checked', 'alert-circle', P.retry],
    ['Next scheduled run', 'Tonight 02:00', 'Nightly invoices · in 9h', 'calendar', P.running]
  ];
  for (var i = 0; i < metrics.length; i++) pMetric(f, 132 + i * 298, 172, 282, 96, metrics[i][0], metrics[i][1], metrics[i][2], metrics[i][3], metrics[i][4]);
  var rr = card(f, 132, 286, 760, 300, { fill: P.card, border: P.hair, r: 10 });
  T(rr, 16, 14, 'Recent runs', { size: 15, fw: 'sb', color: P.ink, lh: 20 });
  T(rr, 760 - 16 - 90, 16, 'View all runs →', { size: 11, fw: 'm', color: P.ink2, w: 90, align: 'RIGHT', lh: 14 });
  var heads = [['RUN', 16], ['TASK', 190], ['STATUS', 360], ['STARTED', 548]];
  for (var h = 0; h < heads.length; h++) T(rr, heads[h][1], 48, heads[h][0], { size: 11, fw: 'sb', color: P.muted, ls: 0.6, lh: 14 });
  hline(rr, 0, 68, 760, P.hair);
  var runs = [
    ['run_9f3k', 'send_refund', 'Checking', P.retry, 'alert-circle', '2h ago'],
    ['run_8d21', 'send_receipt', 'Succeeded', P.success, 'check-circle', '3h ago'],
    ['run_7a10', 'deliver_webhook', 'Waiting to retry', P.retry, 'refresh', '4h ago'],
    ['run_6e2b', 'generate_report', 'Failed', P.failed, 'x-circle', '5h ago'],
    ['run_5c81', 'export_data', 'Queued', P.cancelled, 'clock', '6h ago']
  ];
  for (var r = 0; r < runs.length; r++) {
    var ry = 68 + r * 44;
    if (r > 0) hline(rr, 0, ry, 760, P.hair);
    T(rr, 16, ry + 14, runs[r][0], { size: 11, mono: true, color: P.ink, lh: 15 });
    T(rr, 190, ry + 14, runs[r][1], { size: 11, mono: true, color: P.ink2, lh: 15 });
    pchip(rr, 360, ry + 10, runs[r][2], runs[r][3], runs[r][4], { size: 11, h: 24 });
    T(rr, 548, ry + 14, runs[r][5], { size: 11, color: P.muted, lh: 15 });
    svgIcon(rr, 'chevron-right', 760 - 16 - 12, ry + 16, 12, P.muted);
  }
  var ra = card(f, 132, 600, 760, 288, { fill: P.card, border: P.hair, r: 10 });
  T(ra, 16, 14, 'Recent files', { size: 15, fw: 'sb', color: P.ink, lh: 20 });
  T(ra, 760 - 16 - 170, 18, 'Files are kept for 30 days', { size: 11, color: P.muted, w: 170, align: 'RIGHT', lh: 14 });
  var arts = [
    ['invoice_inv_8821.pdf', 'run_9f3k · 84 KB · 2h ago'],
    ['receipt_rcpt_3a9f.pdf', 'run_8d21 · 96 KB · 3h ago'],
    ['export_2026-12-15.csv', 'run_5c81 · 2.4 MB · 1d ago'],
    ['payout_summary.pdf', 'run_6e2b · 210 KB · 2d ago']
  ];
  for (var a = 0; a < arts.length; a++) {
    var ay = 46 + a * 56;
    if (a > 0) hline(ra, 0, ay, 760, P.hair);
    circle(ra, 16, ay + 12, 30, P.sunken, P.hair, 1);
    svgIcon(ra, 'file-text', 24, ay + 20, 14, P.ink2);
    T(ra, 58, ay + 9, arts[a][0], { size: 12, fw: 'm', color: P.ink, lh: 16 });
    T(ra, 58, ay + 26, arts[a][1], { size: 11, color: P.muted, lh: 14 });
    var db = card(ra, 760 - 16 - 32, ay + 11, 32, 32, { fill: P.card, border: P.hair, r: 8 });
    svgIcon(db, 'download', 8, 8, 16, P.ink2);
  }
  var na = card(f, 908, 286, 400, 132, { fill: mix(P.retry, P.card, 0.08), border: mix(P.retry, P.card, 0.3), r: 10 });
  svgIcon(na, 'alert-circle', 16, 16, 18, P.retry);
  T(na, 42, 14, 'We\'re checking one payment step', { size: 13, fw: 'sb', color: P.ink, lh: 17 });
  T(na, 16, 44, 'A $420.00 refund is being confirmed with the provider. We\'ll update this run as soon as we hear back.', { size: 11, color: P.ink2, w: 368, lh: 15 });
  T(na, 16, 102, 'View run →', { size: 11, fw: 'm', color: P.ink, lh: 14 });
  var sp = card(f, 908, 432, 400, 176, { fill: P.card, border: P.hair, r: 10 });
  T(sp, 16, 14, 'Questions about a run?', { size: 15, fw: 'sb', color: P.ink, lh: 20 });
  T(sp, 16, 44, 'Send us the run ID and we\'ll take a look. We usually reply within one business day.', { size: 11, color: P.ink2, w: 368, lh: 16 });
  pbtn(sp, 16, 110, 'Contact support', { h: 32, size: 12, icon: 'message', w: 154 });
  var ul = card(f, 908, 622, 400, 140, { fill: P.card, border: P.hair, r: 10 });
  T(ul, 16, 14, 'Usage limit', { size: 15, fw: 'sb', color: P.ink, lh: 20 });
  T(ul, 16, 42, '$239.80', { size: 24, fw: 'sb', color: P.ink, ls: -0.4, lh: 30 });
  T(ul, 146, 53, 'of $500.00 this month', { size: 11, color: P.muted, lh: 14 });
  progress(ul, 16, 84, 368, 8, 0.48, P.ink, P.sunken);
  T(ul, 16, 102, '48% used · resets Jan 1', { size: 11, color: P.muted, lh: 14 });
  T(ul, 400 - 16 - 76, 102, 'View usage →', { size: 11, fw: 'm', color: P.ink2, w: 76, align: 'RIGHT', lh: 14 });
  var nf = card(f, 908, 776, 400, 112, { fill: P.card, border: P.hair, r: 10 });
  T(nf, 16, 14, 'Your files', { size: 15, fw: 'sb', color: P.ink, lh: 20 });
  T(nf, 16, 42, 'Files from your runs are kept for 30 days. Download them anytime.', { size: 11, color: P.ink2, w: 368, lh: 16 });
  T(nf, 16, 84, 'View files →', { size: 11, fw: 'm', color: P.ink2, lh: 14 });
}

function draw120(f) {
  f.fills = [{ type: 'SOLID', color: hex(P.bg) }];
  portalShell(f, 'Runs');
  T(f, 132, 90, '← All runs', { size: 12, fw: 'm', color: P.ink2, lh: 16 });
  T(f, 212, 90, '/', { size: 12, color: P.muted, lh: 16 });
  T(f, 226, 90, 'run_8d21', { size: 12, mono: true, color: P.muted, lh: 16 });
  var st = pchip(f, 132, 120, 'Succeeded', P.success, 'check-circle', { h: 26, size: 11 });
  T(f, 132 + st.width + 14, 114, 'Send receipt', { size: 24, fw: 'sb', color: P.ink, ls: -0.4, lh: 32 });
  T(f, 132, 158, 'Succeeded in 3.2s · Send receipt · Invoice inv_8821', { size: 12, color: P.ink2, lh: 16 });
  pbtn(f, 1308 - 140, 116, 'Contact support', { h: 32, size: 12, icon: 'message', w: 140 });
  pbtn(f, 1308 - 140 - 10 - 96, 116, 'Share', { h: 32, size: 12, v: 'primary', icon: 'share', w: 96 });
  var stats = [['TASK', 'send_receipt'], ['STARTED', '10:40:11 UTC'], ['FINISHED', '10:40:14 UTC'], ['DURATION', '3.2s']];
  for (var i = 0; i < stats.length; i++) {
    var sc = card(f, 132 + i * 298, 192, 282, 72, { fill: P.card, border: P.hair, r: 10 });
    T(sc, 16, 12, stats[i][0], { size: 11, fw: 'sb', color: P.muted, ls: 0.6, lh: 14 });
    T(sc, 16, 34, stats[i][1], { size: 13, fw: 'm', color: P.ink, lh: 18 });
  }
  var wh = card(f, 132, 280, 760, 246, { fill: P.card, border: P.hair, r: 10 });
  T(wh, 16, 14, 'What happened', { size: 15, fw: 'sb', color: P.ink, lh: 20 });
  var wch = pchip(wh, 0, 12, 'All steps complete', P.success, 'check-circle', { size: 11, h: 24 });
  wch.x = 760 - 16 - wch.width;
  vline(wh, 89, 66, 132, P.hair);
  var tl = [
    ['10:40:11', 'Started', 'We picked up your run from the Nightly invoices schedule.', P.running],
    ['10:40:12', 'Loaded invoice', 'Loaded invoice inv_8821 for Acme Production.', P.running],
    ['10:40:13', 'Created receipt', 'Generated receipt.pdf (84 KB).', P.running],
    ['10:40:14', 'Delivered', 'Sent the receipt to ada@acme.dev.', P.success]
  ];
  for (var t = 0; t < tl.length; t++) {
    var ty = 52 + t * 46;
    T(wh, 16, ty + 1, tl[t][0], { size: 11, mono: true, color: P.muted, lh: 15 });
    circle(wh, 84, ty + 4, 11, P.card, tl[t][3], 2);
    T(wh, 108, ty - 1, tl[t][1], { size: 12, fw: 'sb', color: P.ink, lh: 16 });
    T(wh, 108, ty + 17, tl[t][2], { size: 11, color: P.ink2, w: 620, lh: 15 });
  }
  var rs = card(f, 132, 542, 760, 160, { fill: P.card, border: P.hair, r: 10 });
  T(rs, 16, 14, 'Result', { size: 15, fw: 'sb', color: P.ink, lh: 20 });
  var rch = pchip(rs, 0, 12, 'Delivered', P.success, 'check', { size: 11, h: 24 });
  rch.x = 760 - 16 - rch.width;
  var rf = [['Receipt', 'rcpt_3a9f7', 16, true], ['Delivered to', 'ada@acme.dev', 200, false], ['Provider reference', 'msg_8821ac', 390, true], ['Files', 'receipt.pdf · 84 KB', 590, false]];
  for (var r = 0; r < rf.length; r++) {
    T(rs, rf[r][2], 52, rf[r][0], { size: 11, fw: 'sb', color: P.muted, ls: 0.5, lh: 14 });
    T(rs, rf[r][2], 72, rf[r][1], { size: 12, mono: rf[r][3], color: P.ink, lh: 16 });
  }
  T(rs, 16, 118, 'Everything your run produced, kept for 30 days.', { size: 11, color: P.muted, lh: 14 });
  var lg = card(f, 132, 718, 760, 158, { fill: P.card, border: P.hair, r: 10 });
  T(lg, 16, 14, 'Logs', { size: 15, fw: 'sb', color: P.ink, lh: 20 });
  var lch = pchip(lg, 0, 12, 'Redacted', P.cancelled, 'lock', { size: 11, h: 24 });
  lch.x = 760 - 16 - lch.width;
  var well = card(lg, 16, 44, 728, 102, { fill: P.sunken, border: P.hair, r: 8 });
  var lines = [
    '10:40:11  task send_receipt started',
    '10:40:12  loaded invoice inv_8821',
    '10:40:13  rendered receipt.pdf (84 KB)',
    '10:40:14  delivered to ada@acme.dev · ok',
    '10:40:14  done · 3.2s'
  ];
  for (var li = 0; li < lines.length; li++) T(well, 12, 10 + li * 18, lines[li], { size: 11, mono: true, color: li === 4 ? P.success : P.ink2, lh: 15 });
  var dt = card(f, 908, 280, 400, 214, { fill: P.card, border: P.hair, r: 10 });
  T(dt, 16, 14, 'Details', { size: 15, fw: 'sb', color: P.ink, lh: 20 });
  var drows = [['Task', 'send_receipt', true], ['Schedule', 'Nightly invoices', false], ['Requested by', 'Schedule', false], ['Started', '10:40:11 UTC', false], ['Finished', '10:40:14 UTC', false], ['Attempt', '1 of 1', false]];
  for (var d = 0; d < drows.length; d++) {
    var dy = 44 + d * 26;
    T(dt, 16, dy, drows[d][0], { size: 11, color: P.muted, lh: 15 });
    T(dt, 150, dy, drows[d][1], { size: 11, mono: drows[d][2], color: P.ink2, lh: 15 });
  }
  var ar = card(f, 908, 510, 400, 162, { fill: P.card, border: P.hair, r: 10 });
  T(ar, 16, 14, 'Files', { size: 15, fw: 'sb', color: P.ink, lh: 20 });
  var files = [['receipt.pdf', '84 KB · PDF'], ['invoice_inv_8821.pdf', '42 KB · PDF']];
  for (var fi = 0; fi < files.length; fi++) {
    var fy = 46 + fi * 52;
    if (fi > 0) hline(ar, 16, fy - 8, 368, P.hair);
    circle(ar, 16, fy, 30, P.sunken, P.hair, 1);
    svgIcon(ar, 'file-text', 24, fy + 8, 14, P.ink2);
    T(ar, 58, fy - 1, files[fi][0], { size: 12, fw: 'm', color: P.ink, lh: 16 });
    T(ar, 58, fy + 16, files[fi][1], { size: 11, color: P.muted, lh: 14 });
    var db = card(ar, 400 - 16 - 32, fy + 1, 32, 32, { fill: P.card, border: P.hair, r: 8 });
    svgIcon(db, 'download', 8, 8, 16, P.ink2);
  }
  var hp = card(f, 908, 688, 400, 188, { fill: P.card, border: P.hair, r: 10 });
  T(hp, 16, 14, 'Need help with this run?', { size: 15, fw: 'sb', color: P.ink, lh: 20 });
  T(hp, 16, 42, 'Send us the run ID and we\'ll take a look. We usually reply within one business day.', { size: 11, color: P.ink2, w: 360, lh: 16 });
  T(hp, 16, 100, 'Contact support →', { size: 12, fw: 'm', color: P.ink, lh: 16 });
  T(hp, 16, 132, 'Anyone with the link can view this run until it expires or is revoked.', { size: 11, color: P.muted, w: 360, lh: 15 });
}

var BATCH3A = [
  { name: 'CD-119 · Customer portal — Home', idx: 10, fn: draw119 },
  { name: 'CD-120 · Customer portal — Run detail', idx: 11, fn: draw120 }
];
