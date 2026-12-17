// Batch 2B: CD-117..CD-118 Customer 360 + Fair-share report (plain-English copy)
function draw117(f) {
  sidebar(f, 'Customers');
  topbar(f, ['Acme Production', 'Customers', 'Acme Production']);
  T(f, 236, 64, '← Customers', { size: 11.5, fw: 'sb', color: C.ink2 });
  T(f, 316, 64, '/', { size: 11.5, color: C.muted });
  T(f, 330, 64, 'c_acme', { size: 11.5, mono: true, color: C.muted });
  T(f, 236, 86, 'Acme Production', { size: 20, fw: 'b', color: C.ink, ls: -0.3 });
  var hx = 416;
  var hc1 = chip(f, hx, 88, 'Active', C.success, 'check-circle', { h: 22, size: 10 }); hx += hc1.width + 8;
  var hc2 = chip(f, hx, 88, 'Portal on', C.running, 'globe', { h: 22, size: 10 }); hx += hc2.width + 8;
  chip(f, hx, 88, 'Pro plan', C.cancelled, 'credit-card', { h: 22, size: 10 });
  btn(f, 1412 - 112, 86, 'Open portal', { h: 32, size: 12, v: 'primary', w: 112 });
  btn(f, 1412 - 112 - 10 - 96, 86, 'Set weight', { h: 32, size: 12, w: 96 });
  btn(f, 1412 - 112 - 10 - 96 - 10 - 102, 86, 'Put on hold', { h: 32, size: 12, w: 102 });
  T(f, 236, 122, 'Created Mar 4, 2025 · 3 members · us-east-1 · Owner maya@acme.dev', { size: 11.5, color: C.muted });
  tabsRow(f, 236, 148, ['Overview', 'Runs', 'Fair share', 'Usage', 'Actions'], 'Overview', { w: 1176 });
  var kpis = [['Runs · 30d', '1,284', '1,247 succeeded'], ['Success rate', '97.1%', '+0.4 pts vs Oct'], ['Spend', '$239.80', 'of $500 limit'], ['Turns saved', '2', '4th in line · payments'], ['Actions to check', '2', 'oldest 2h 14m']];
  for (var i = 0; i < kpis.length; i++) metric(f, 236 + i * 238, 186, 224, kpis[i][0], kpis[i][1], kpis[i][2], { h: 78 });
  var ps = card(f, 236, 282, 760, 136, { fill: C.card, border: C.hair, r: 10 });
  T(ps, 16, 14, 'Customer portal', { size: 12.5, fw: 'sb', color: C.ink });
  var pch = chip(ps, 0, 12, 'On', C.success, 'check-circle', { size: 10, h: 22, pad: 8 });
  pch.x = 760 - 16 - pch.width;
  T(ps, 16, 46, 'DOMAIN', { size: 8.5, fw: 'sb', color: C.muted, ls: 0.8 }); T(ps, 16, 60, 'portal.acme.com', { size: 11, mono: true, color: C.ink2 });
  T(ps, 270, 46, 'LAST VIEWED', { size: 8.5, fw: 'sb', color: C.muted, ls: 0.8 }); T(ps, 270, 60, '2h ago · ada@acme.dev', { size: 11, color: C.ink2 });
  T(ps, 500, 46, 'SESSIONS', { size: 8.5, fw: 'sb', color: C.muted, ls: 0.8 }); T(ps, 500, 60, '2 active · 7-day sign-in', { size: 11, color: C.ink2 });
  T(ps, 16, 88, 'SHARE LINKS', { size: 8.5, fw: 'sb', color: C.muted, ls: 0.8 }); T(ps, 16, 102, '2 active · 1 expired', { size: 11, color: C.ink2 });
  T(ps, 270, 88, 'ALLOWED ACTIONS', { size: 8.5, fw: 'sb', color: C.muted, ls: 0.8 }); T(ps, 270, 102, 'View runs · download files · cancel queued', { size: 11, color: C.ink2 });
  var rr = card(f, 236, 434, 760, 282, { fill: C.card, border: C.hair, r: 10 });
  T(rr, 16, 14, 'Recent runs', { size: 12.5, fw: 'sb', color: C.ink });
  T(rr, 760 - 16 - 70, 16, 'View all →', { size: 10.5, fw: 'm', color: C.ink2, w: 70, align: 'RIGHT' });
  var rheads = [['RUN', 16], ['TASK', 196], ['STATUS', 392], ['STARTED', 560]];
  for (var h = 0; h < rheads.length; h++) T(rr, rheads[h][1], 48, rheads[h][0], { size: 9, fw: 'sb', color: C.muted, ls: 0.8 });
  hline(rr, 0, 66, 760, C.hair);
  var runs = [
    ['run_9f3k', 'send_refund', 'Needs a check', C.retry, 'alert-circle', '2h ago'],
    ['run_8d21', 'send_receipt', 'Succeeded', C.success, 'check-circle', '3h ago'],
    ['run_7a10', 'deliver_webhook', 'Retrying', C.retry, 'refresh', '4h ago'],
    ['run_6e2b', 'generate_report', 'Failed', C.failed, 'x-circle', '5h ago'],
    ['run_5c81', 'export_data', 'Queued', C.cancelled, 'clock', '6h ago']
  ];
  for (var r = 0; r < runs.length; r++) {
    var ry = 66 + r * 42;
    if (r > 0) hline(rr, 0, ry, 760, C.hair);
    T(rr, 16, ry + 14, runs[r][0], { size: 11, mono: true, color: C.ink });
    T(rr, 196, ry + 14, runs[r][1], { size: 11, mono: true, color: C.ink2 });
    chip(rr, 392, ry + 10, runs[r][2], runs[r][3], runs[r][4], { size: 10, h: 22 });
    T(rr, 560, ry + 14, runs[r][5], { size: 10.5, color: C.muted });
    svgIcon(rr, 'chevron-right', 760 - 16 - 12, ry + 16, 12, C.muted);
  }
  var ef = card(f, 236, 732, 760, 144, { fill: C.card, border: C.hair, r: 10 });
  T(ef, 16, 14, 'Actions to check', { size: 12.5, fw: 'sb', color: C.ink });
  T(ef, 760 - 16 - 70, 16, 'View all →', { size: 10.5, fw: 'm', color: C.ink2, w: 70, align: 'RIGHT' });
  var eRows = [
    ['eff_9f3k_c21a', 'send_refund', '$420.00 refund', 'Needs a check', '2h 14m'],
    ['eff_1d4c_7a92', 'upload_export', 'export.csv · 2.4 MB', 'Needs a check', '18m']
  ];
  for (var e = 0; e < eRows.length; e++) {
    var ey = 44 + e * 42;
    if (e > 0) hline(ef, 0, ey, 760, C.hair);
    T(ef, 16, ey + 13, eRows[e][0], { size: 11, mono: true, color: C.ink });
    T(ef, 196, ey + 13, eRows[e][1], { size: 10.5, mono: true, color: C.ink2 });
    T(ef, 340, ey + 13, eRows[e][2], { size: 11, color: C.ink2 });
    chip(ef, 510, ey + 9, eRows[e][3], C.retry, 'alert-circle', { size: 10, h: 22 });
    T(ef, 624, ey + 13, eRows[e][4], { size: 10.5, color: C.muted });
    btn(ef, 760 - 16 - 68, ey + 7, 'Resolve', { h: 26, size: 10.5, pad: 9, w: 68 });
  }
  var fs = card(f, 1012, 282, 400, 190, { fill: C.card, border: C.hair, r: 10 });
  T(fs, 16, 14, 'Fair-share position', { size: 12.5, fw: 'sb', color: C.ink });
  var fch = chip(fs, 0, 12, 'On track', C.success, 'check-circle', { size: 10, h: 22, pad: 8 });
  fch.x = 400 - 16 - fch.width;
  T(fs, 16, 42, '2 turns', { size: 22, fw: 'b', color: C.ink, ls: -0.3 });
  T(fs, 16, 72, '4th in line for payments', { size: 11, color: C.muted });
  hline(fs, 16, 96, 368, C.hair);
  var frows = [['Weight', '5'], ['Typical wait', '12s'], ['Last turn', '10:42:06']];
  for (var fr = 0; fr < frows.length; fr++) {
    T(fs, 16, 102 + fr * 20, frows[fr][0], { size: 10.5, color: C.muted });
    T(fs, 400 - 16 - 120, 102 + fr * 20, frows[fr][1], { size: 10.5, mono: fr === 2, color: C.ink2, w: 120, align: 'RIGHT' });
  }
  T(fs, 16, 166, 'Open fair share →', { size: 10.5, fw: 'm', color: C.ink2 });
  var ul = card(f, 1012, 488, 400, 160, { fill: C.card, border: C.hair, r: 10 });
  T(ul, 16, 14, 'Usage vs limit', { size: 12.5, fw: 'sb', color: C.ink });
  T(ul, 16, 40, '$239.80', { size: 22, fw: 'b', color: C.ink, ls: -0.3 });
  T(ul, 132, 50, 'of $500.00', { size: 11, color: C.muted });
  progress(ul, 16, 82, 368, 8, 0.48, C.ink, '#151515');
  T(ul, 16, 98, '48% used · resets Jan 1', { size: 10.5, color: C.muted });
  hline(ul, 16, 120, 368, C.hair);
  T(ul, 16, 132, 'Forecast $412.00 by Dec 31 · 82% of limit', { size: 10.5, color: C.ink2 });
  var up = card(f, 1012, 664, 400, 212, { fill: C.card, border: C.hair, r: 10 });
  T(up, 16, 14, 'Upcoming', { size: 12.5, fw: 'sb', color: C.ink });
  T(up, 16, 40, 'Tonight 02:00 UTC', { size: 11, fw: 'm', color: C.ink }); T(up, 16, 55, 'Nightly invoices · next run in 9h', { size: 10, color: C.muted });
  T(up, 16, 78, 'Dec 17 · 09:00 UTC', { size: 11, fw: 'm', color: C.ink }); T(up, 16, 93, 'Weekly payout · 8 runs', { size: 10, color: C.muted });
  hline(up, 16, 116, 368, C.hair);
  T(up, 16, 128, 'RECENT', { size: 9, fw: 'sb', color: C.muted, ls: 0.8 });
  var act = ['2h ago · Ada opened the portal', '2h ago · 1 action needs a check', 'Dec 1 · Plan upgraded to Pro'];
  for (var a = 0; a < act.length; a++) T(up, 16, 148 + a * 20, act[a], { size: 10.5, color: C.ink2 });
}

function draw118(f) {
  fairChrome(f);
  scrim(f, 0.76);
  var m = card(f, 310, 96, 820, 704, { fill: C.card, border: C.strong, r: 12, shadow: 0.7 });
  T(m, 24, 20, 'Fair-share report', { size: 16, fw: 'b', color: C.ink });
  T(m, 24, 46, 'November 2026 · payments', { size: 11, color: C.muted });
  svgIcon(m, 'x', 820 - 24 - 16, 22, 16, C.muted);
  hline(m, 0, 70, 820, C.hair);
  T(m, 24, 86, 'Range', { size: 10.5, fw: 'm', color: C.ink2 });
  input(m, 24, 104, 224, 'Nov 1 – Nov 30, 2026', { h: 34, size: 11.5, icon: 'calendar', chevron: true });
  chip(m, 260, 107, 'Monthly', C.unknown, 'calendar', { size: 10, h: 28, pad: 10 });
  btn(m, 820 - 24 - 112, 104, 'Export CSV', { h: 34, size: 11.5, w: 112, icon: 'download' });
  var ch = card(m, 24, 158, 772, 218, { fill: C.sunken, border: C.hair, r: 9 });
  T(ch, 16, 14, 'Share of turns by customer', { size: 12, fw: 'sb', color: C.ink });
  T(ch, 16, 34, 'Actual share vs. weight', { size: 10.5, color: C.muted });
  var legend = [['Acme', C.ink], ['Beta', C.running], ['Gamma', C.retry], ['Delta', C.unknown]];
  var lx = 772 - 16;
  for (var l = legend.length - 1; l >= 0; l--) {
    var lw = legend[l][0].length * 6.2 + 14; lx -= lw;
    circle(ch, lx, 20, 6, legend[l][1]); T(ch, lx + 10, 16, legend[l][0], { size: 10, color: C.muted }); lx -= 10;
  }
  var buckets = [[30, 29, 24, 17], [33, 30, 21, 16], [35, 28, 22, 15], [32, 31, 21, 16], [36, 26, 23, 15]];
  drawStackedChart(ch, 30, 58, 712, 118, buckets);
  var labels = ['Nov 1', 'Nov 8', 'Nov 15', 'Nov 22', 'Nov 29'];
  var bw = Math.round((712 - 36 * 4) / 5);
  for (var b = 0; b < 5; b++) T(ch, 30 + b * (bw + 36), 186, labels[b], { size: 9.5, color: C.muted, w: bw, align: 'CENTER' });
  var tb = card(m, 24, 394, 772, 228, { fill: C.card, border: C.hair, r: 9 });
  T(tb, 16, 14, 'Share and wait by customer', { size: 12, fw: 'sb', color: C.ink });
  var heads = [['CUSTOMER', 16], ['WEIGHT', 210], ['SHARE', 290], ['TYPICAL WAIT', 380], ['LONGEST WAIT', 480], ['TREND', 630]];
  for (var h = 0; h < heads.length; h++) T(tb, heads[h][1], 46, heads[h][0], { size: 9, fw: 'sb', color: C.muted, ls: 0.8 });
  hline(tb, 0, 62, 772, C.hair);
  var rows = [
    ['Acme Production', '5', '34%', '12s', '1m 10s', 'Flat', C.muted, 'arrow-right'],
    ['Beta Labs', '2', '28%', '4m 10s', '12m 04s', 'Worse', C.failed, 'arrow-up-right'],
    ['Gamma Studio', '3', '22%', '48s', '3m 12s', 'Stable', C.muted, 'arrow-right'],
    ['Delta Freight', '1', '16%', '1m 02s', '5m 40s', 'Better', C.success, 'arrow-down']
  ];
  for (var r = 0; r < rows.length; r++) {
    var ry = 62 + r * 40;
    if (r > 0) hline(tb, 0, ry, 772, C.hair);
    T(tb, 16, ry + 13, rows[r][0], { size: 11.5, fw: 'm', color: C.ink });
    T(tb, 210, ry + 13, rows[r][1], { size: 11, mono: true, color: C.ink2 });
    T(tb, 290, ry + 13, rows[r][2], { size: 11, mono: true, color: C.ink });
    T(tb, 380, ry + 13, rows[r][3], { size: 11, color: r === 1 ? C.failed : C.ink2 });
    T(tb, 480, ry + 13, rows[r][4], { size: 11, color: r === 1 ? C.failed : C.ink2 });
    svgIcon(tb, rows[r][7], 630, ry + 15, 12, rows[r][6]);
    T(tb, 648, ry + 13, rows[r][5], { size: 10.5, color: rows[r][6] });
  }
  hline(m, 0, 640, 820, C.hair);
  T(m, 24, 662, '42,180 turns · updated 10:42', { size: 10.5, color: C.muted });
  btn(m, 820 - 24 - 130 - 10 - 84, 654, 'Close', { h: 34, size: 12, w: 84 });
  btn(m, 820 - 24 - 130, 654, 'Download PDF', { h: 34, size: 12, v: 'primary', w: 130, icon: 'download' });
}

var BATCH2B = [
  { name: 'CD-117 · Customer 360', idx: 8, fn: draw117 },
  { name: 'CD-118 · Fair-share report', idx: 9, fn: draw118 }
];
return await buildScreens(BATCH2B);
