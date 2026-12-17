// Batch 3B: CD-121..CD-122 Customer portal settings + Share link (plain-English copy)
function draw121(f) {
  sidebar(f, 'Settings');
  topbar(f, ['Acme Production', 'Settings', 'Customer portal']);
  pageHead(f, 'Customer portal', 'Choose what your customers can see and do.');
  btn(f, 1412 - 176, 64, 'Preview as customer', { h: 32, size: 12, v: 'primary', icon: 'eye', w: 176 });
  btn(f, 1412 - 176 - 10 - 124, 64, 'Open portal', { h: 32, size: 12, icon: 'external-link', w: 124 });
  settingsTabs(f, 'Customer portal', 124);
  var c1 = card(f, 236, 164, 744, 188, { fill: C.card, border: C.hair, r: 10 });
  T(c1, 16, 14, 'Portal access & branding', { size: 12.5, fw: 'sb', color: C.ink });
  toggle(c1, 744 - 16 - 36, 12, true);
  T(c1, 744 - 16 - 36 - 62, 15, 'Enabled', { size: 10.5, fw: 'm', color: C.ink2, w: 52, align: 'RIGHT' });
  T(c1, 16, 48, 'Custom domain', { size: 10, fw: 'm', color: C.muted });
  input(c1, 16, 66, 300, 'portal.acme.com', { h: 32, size: 11.5, mono: true, icon: 'globe' });
  chip(c1, 328, 70, 'Verified', C.success, 'check-circle', { size: 10, h: 24, pad: 8 });
  T(c1, 424, 74, 'HTTPS enabled', { size: 11, color: C.muted, lh: 14 });
  T(c1, 16, 114, 'Branding', { size: 10, fw: 'm', color: C.muted });
  card(c1, 16, 132, 32, 32, { fill: C.sunken, border: C.hair, r: 6 });
  T(c1, 16, 140, 'A', { size: 12, fw: 'b', color: C.ink, w: 32, align: 'CENTER' });
  T(c1, 58, 130, 'acme-logo.svg', { size: 11, fw: 'm', color: C.ink });
  T(c1, 58, 146, 'Shown in the portal header', { size: 11, color: C.muted, lh: 14 });
  T(c1, 380, 114, 'Support link', { size: 10, fw: 'm', color: C.muted });
  input(c1, 380, 132, 348, 'support@acme.dev', { h: 32, size: 11.5, icon: 'mail' });
  var c2 = card(f, 236, 364, 744, 372, { fill: C.card, border: C.hair, r: 10 });
  T(c2, 16, 14, 'Field visibility', { size: 12.5, fw: 'sb', color: C.ink });
  T(c2, 16, 34, 'Choose what customers see. Hidden fields never leave Cadelora.', { size: 10.5, color: C.muted, w: 680, lh: 15 });
  T(c2, 16, 74, 'FIELD', { size: 9, fw: 'sb', color: C.muted, ls: 0.8 });
  var cols = [['Hidden', 345], ['Redacted', 470], ['Visible', 595]];
  for (var c = 0; c < cols.length; c++) T(c2, cols[c][1] - 45, 74, cols[c][0], { size: 11, fw: 'sb', color: C.muted, w: 90, align: 'CENTER', lh: 14 });
  hline(c2, 0, 92, 744, C.hair);
  var vis = [
    ['Input', 'Data sent with the run', 1],
    ['Result', 'Outputs and return values', 2],
    ['Logs', 'Run log lines', 1],
    ['Files', 'Files produced by the run', 2],
    ['Worker ID', 'Which worker ran the task', 0],
    ['Run details', 'Internal scheduling details', 0],
    ['Usage & spend', 'Usage and billing impact', 2]
  ];
  for (var r = 0; r < vis.length; r++) {
    var ry = 92 + r * 38;
    if (r > 0) hline(c2, 0, ry, 744, C.hair);
    T(c2, 16, ry + 5, vis[r][0], { size: 11.5, fw: 'm', color: C.ink });
    T(c2, 16, ry + 21, vis[r][1], { size: 9.5, color: C.muted });
    for (var k = 0; k < 3; k++) {
      var cx = cols[k][1] - 8;
      if (k === vis[r][2]) radio(c2, cx, ry + 11, true);
      else circle(c2, cx, ry + 11, 16, null, C.strong, 1);
    }
  }
  var c3 = card(f, 236, 752, 744, 124, { fill: C.card, border: C.hair, r: 10 });
  T(c3, 16, 14, 'Sessions & sharing', { size: 12.5, fw: 'sb', color: C.ink });
  T(c3, 16, 48, 'Session lifetime', { size: 10.5, color: C.muted });
  input(c3, 16, 66, 150, '7 days', { h: 30, size: 11.5, chevron: true, color: C.ink });
  T(c3, 220, 46, 'Watermark shared links', { size: 11, fw: 'm', color: C.ink });
  T(c3, 220, 63, 'Adds the viewer\'s email to shared pages', { size: 9.5, color: C.muted });
  toggle(c3, 744 - 16 - 36, 50, true);
  T(c3, 16, 102, 'Shared links expire automatically and can be revoked at any time.', { size: 10, color: C.muted });
  var pv = card(f, 1000, 164, 412, 190, { fill: C.card, border: C.hair, r: 10 });
  T(pv, 16, 14, 'Preview as customer', { size: 12.5, fw: 'sb', color: C.ink });
  var pch = chip(pv, 0, 12, 'Live preview', C.running, 'eye', { size: 10, h: 22, pad: 8 });
  pch.x = 412 - 16 - pch.width;
  var mock = card(pv, 16, 44, 380, 110, { fill: P.bg, border: P.hair, r: 8, clip: true });
  card(mock, 0, 0, 380, 24, { fill: P.card, border: false, r: 0 });
  hline(mock, 0, 24, 380, P.hair);
  brandMark(mock, 10, 6, 12, P.ink);
  T(mock, 26, 4, 'cadelora', { size: 11, fw: 'b', color: P.ink, ls: -0.2, lh: 14 });
  T(mock, 320, 5, 'Acme', { size: 11, fw: 'm', color: P.ink2, w: 48, align: 'RIGHT', lh: 14 });
  T(mock, 12, 34, 'Your work with Acme.', { size: 12, fw: 'sb', color: P.ink, lh: 16 });
  var tiles = [['Running', '2'], ['Queued', '5'], ['Attention', '1']];
  for (var t = 0; t < tiles.length; t++) {
    var tc = card(mock, 12 + t * 120, 58, 112, 40, { fill: P.card, border: P.hair, r: 6 });
    T(tc, 8, 5, tiles[t][0], { size: 11, color: P.muted, lh: 14 });
    T(tc, 8, 20, tiles[t][1], { size: 12, fw: 'sb', color: P.ink, lh: 15 });
  }
  T(pv, 16, 162, 'What customers see at portal.acme.com', { size: 11, color: P.muted, lh: 14 });
  btn(pv, 16, 180, 'View as customer', { h: 30, size: 11.5, icon: 'external-link', w: 156 });
  var aa = card(f, 1000, 370, 412, 204, { fill: C.card, border: C.hair, r: 10 });
  T(aa, 16, 14, 'Allowed actions', { size: 12.5, fw: 'sb', color: C.ink });
  T(aa, 16, 34, 'What customers can do in the portal', { size: 10.5, color: C.muted });
  var acts = [['View runs', true], ['Download files', true], ['Cancel queued runs', true], ['Request a replay', false], ['Manage webhooks', false]];
  for (var a = 0; a < acts.length; a++) {
    var ay = 62 + a * 26;
    checkbox(aa, 16, ay, acts[a][1]);
    T(aa, 42, ay - 1, acts[a][0], { size: 11, color: acts[a][1] ? C.ink : C.ink2 });
  }
  var ss = card(f, 1000, 590, 412, 256, { fill: C.card, border: C.hair, r: 10 });
  T(ss, 16, 14, 'Active sessions & links', { size: 12.5, fw: 'sb', color: C.ink });
  var sh = [['WHO', 16], ['CREATED', 184], ['EXPIRES', 252]];
  for (var s = 0; s < sh.length; s++) T(ss, sh[s][1], 44, sh[s][0], { size: 11, fw: 'sb', color: C.muted, ls: 0.6 });
  hline(ss, 0, 60, 412, C.hair);
  var sess = [['ada@acme.dev', '2h ago', 'Dec 23'], ['maya@acme.dev', '1d ago', 'Dec 22'], ['Share link · run_9f3k', '3h ago', 'Dec 17']];
  for (var i = 0; i < sess.length; i++) {
    var sy = 60 + i * 32;
    if (i > 0) hline(ss, 0, sy, 412, C.hair);
    T(ss, 16, sy + 10, sess[i][0], { size: 10.5, color: C.ink2 });
    T(ss, 184, sy + 10, sess[i][1], { size: 10, color: C.muted });
    T(ss, 252, sy + 10, sess[i][2], { size: 10, color: C.muted });
    T(ss, 412 - 16 - 40, sy + 10, 'Revoke', { size: 10, fw: 'm', color: C.ink2, w: 40, align: 'RIGHT' });
  }
  hline(ss, 16, 168, 380, C.hair);
  T(ss, 16, 182, 'Share links', { size: 10.5, fw: 'sb', color: C.ink2 });
  T(ss, 412 - 16 - 86, 182, 'Manage links →', { size: 10.5, fw: 'm', color: C.ink2, w: 86, align: 'RIGHT' });
  T(ss, 16, 206, 'run_9f3k · cadelora.app/s/9f3k-a8f2c1', { size: 10, mono: true, color: C.ink2 });
  T(ss, 16, 222, 'Expires in 3h · 12 views', { size: 9.5, color: C.muted });
  btn(ss, 412 - 16 - 58, 206, 'Revoke', { h: 24, size: 10, pad: 9, w: 58 });
  T(ss, 16, 244, 'Anyone with a link can view until it expires or is revoked.', { size: 11, color: C.muted });
}

function drawShareBackdrop(f) {
  sidebar(f, 'Runs');
  topbar(f, ['Acme Production', 'Runs', 'run_8d21']);
  T(f, 236, 64, '← Runs', { size: 12, fw: 'm', color: C.ink2 });
  T(f, 296, 64, '/', { size: 12, color: C.muted });
  T(f, 310, 64, 'run_8d21', { size: 12, mono: true, color: C.muted });
  chip(f, 236, 88, 'Succeeded', C.success, 'check-circle', { h: 24, size: 11 });
  T(f, 336, 90, 'run_8d21', { size: 14, mono: true, color: C.ink });
  chip(f, 438, 90, 'Final state', C.cancelled, 'dot', { h: 22, size: 11 });
  btn(f, 1412 - 96, 86, 'Share', { h: 32, size: 12, v: 'primary', w: 96, icon: 'share' });
  btn(f, 1412 - 96 - 8 - 84, 86, 'Replay', { h: 32, size: 12, w: 84 });
  T(f, 236, 126, 'Task send_receipt · Queue invoices · Attempt 1 of 1 · Started 3h ago · Worker w-04', { size: 12, color: C.muted });
  var stats = [['CREATED', '10:40:11'], ['STARTED', '10:40:11'], ['FINISHED', '10:40:14'], ['DURATION', '3.2s'], ['QUEUE', 'invoices']];
  for (var i = 0; i < stats.length; i++) {
    var sc = card(f, 236 + i * 154, 154, 146, 52, { fill: C.card, border: C.hair, r: 8 });
    T(sc, 12, 9, stats[i][0], { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6 });
    T(sc, 12, 24, stats[i][1], { size: 12, fw: 'm', color: C.ink });
  }
  var at = card(f, 236, 222, 760, 150, { fill: C.card, border: C.hair, r: 10 });
  T(at, 16, 14, 'Attempts', { size: 12, fw: 'sb', color: C.ink });
  var ar = card(at, 12, 44, 736, 62, { fill: C.sunken, border: C.hair, r: 9 });
  T(ar, 14, 13, 'Attempt 1', { size: 10.5, fw: 'sb', color: C.muted });
  T(ar, 82, 10, 'Succeeded on worker w-04', { size: 12, fw: 'm', color: C.ink });
  T(ar, 82, 29, 'Started 10:40:11 · time limit 30s · finished in 3.2s', { size: 11, color: C.muted });
  chip(ar, 736 - 12 - 96, 19, 'Succeeded', C.success, 'check-circle', { size: 10, h: 22 });
  var tabs = ['Summary', 'Logs', 'Payload', 'Events', 'Files'];
  var tx = 236;
  for (var t = 0; t < tabs.length; t++) {
    var on = t === 0;
    var tt = T(f, tx, 398, tabs[t], { size: 11.5, fw: on ? 'sb' : 'm', color: on ? C.ink : C.muted });
    if (on) rect(f, tx, 418, Math.round(tt.width), 2, C.ink);
    tx += tt.width + 26;
  }
  hline(f, 236, 420, 760, C.hair);
  var res = card(f, 236, 436, 760, 170, { fill: C.card, border: C.hair, r: 10 });
  T(res, 16, 14, 'Result', { size: 12, fw: 'sb', color: C.ink });
  var rf = [['Receipt', 'rcpt_3a9f7'], ['Delivered to', 'ada@acme.dev'], ['Provider reference', 'msg_8821ac'], ['Files', 'receipt.pdf · 84 KB']];
  for (var r = 0; r < rf.length; r++) {
    T(res, 16 + r * 184, 48, rf[r][0], { size: 10, color: C.muted });
    T(res, 16 + r * 184, 66, rf[r][1], { size: 11, color: C.ink2 });
  }
  var log = card(f, 236, 622, 760, 246, { fill: C.card, border: C.hair, r: 10 });
  T(log, 16, 14, 'Output log', { size: 12, fw: 'sb', color: C.ink });
  var lines = ['10:40:11  attempt 1 started on worker w-04', '10:40:11  task send_receipt started', '10:40:12  loaded invoice inv_8821', '10:40:14  receipt delivered · ok'];
  for (var li = 0; li < lines.length; li++) T(log, 16, 44 + li * 20, lines[li], { size: 10.5, mono: true, color: li === 3 ? C.success : C.ink2 });
  var prov = card(f, 1012, 222, 400, 180, { fill: C.card, border: C.hair, r: 10 });
  T(prov, 14, 14, 'HOW IT STARTED', { size: 9.5, fw: 'sb', color: C.muted, ls: 1 });
  T(prov, 14, 42, 'Trigger', { size: 10, color: C.muted }); T(prov, 14, 56, 'Schedule · Nightly invoices', { size: 11, color: C.ink2 });
  T(prov, 14, 84, 'Requested by', { size: 10, color: C.muted }); T(prov, 14, 98, 'Scheduler', { size: 11, color: C.ink2 });
  T(prov, 14, 126, 'Request ID', { size: 10, color: C.muted }); T(prov, 14, 140, 'req_2b7d91e0', { size: 11, mono: true, color: C.ink2 });
}

function draw122(f) {
  drawShareBackdrop(f);
  scrim(f, 0.76);
  var m = card(f, 330, 110, 780, 700, { fill: C.card, border: C.strong, r: 12, shadow: 0.7 });
  T(m, 24, 20, 'Share this run', { size: 16, fw: 'b', color: C.ink });
  T(m, 24, 46, 'Anyone with this link can view this run until it expires or is revoked.', { size: 11.5, color: C.ink2 });
  svgIcon(m, 'x', 780 - 24 - 16, 22, 16, C.muted);
  hline(m, 0, 72, 780, C.hair);
  T(m, 24, 88, 'What to share', { size: 10.5, fw: 'm', color: C.ink2 });
  var sel = card(m, 24, 106, 732, 36, { fill: C.sunken, border: C.strong, r: 7 });
  svgIcon(sel, 'play-circle', 12, 11, 14, C.ink2);
  T(sel, 34, 11, 'Run run_8d21 · send_receipt · Succeeded', { size: 12, color: C.ink });
  svgIcon(sel, 'chevron-down', 732 - 26, 11, 14, C.muted);
  T(m, 24, 158, 'Link expires', { size: 10.5, fw: 'm', color: C.ink2 });
  var ttls = [['1 hour', 'Short-lived'], ['24 hours', 'Recommended'], ['7 days', 'For a week'], ['30 days', 'Long-lived']];
  for (var t = 0; t < ttls.length; t++) {
    var on = t === 1;
    var tc = card(m, 24 + t * 186, 176, 174, 44, { fill: on ? '#151515' : C.card, border: on ? C.ink : C.hair, r: 8 });
    T(tc, 14, 8, ttls[t][0], { size: 11.5, fw: 'm', color: C.ink });
    T(tc, 14, 25, ttls[t][1], { size: 9.5, color: on ? C.ink2 : C.muted });
    if (on) svgIcon(tc, 'check', 174 - 14 - 14, 15, 14, C.ink);
  }
  var opt = card(m, 24, 236, 732, 56, { fill: C.sunken, border: C.hair, r: 8 });
  T(opt, 14, 10, 'Watermark viewed pages with viewer email', { size: 11.5, fw: 'm', color: C.ink });
  T(opt, 14, 28, 'Adds a subtle watermark to logs and files', { size: 10, color: C.muted });
  toggle(opt, 732 - 14 - 36, 18, true);
  T(m, 24, 306, 'What people can see', { size: 10.5, fw: 'm', color: C.ink2 });
  var chips = [['Run summary', C.success, 'check'], ['Logs · redacted', C.success, 'check'], ['Files', C.success, 'check'], ['Payload · hidden', C.cancelled, 'lock']];
  var cx = 24;
  for (var c = 0; c < chips.length; c++) {
    var ch = chip(m, cx, 324, chips[c][0], chips[c][1], chips[c][2], { size: 10, h: 24, pad: 8 });
    cx += ch.width + 8;
  }
  T(m, 24, 358, 'Follows your customer portal visibility settings.', { size: 10, color: C.muted });
  T(m, 24, 392, 'New links are shown once. Copy the link before closing.', { size: 10.5, color: C.muted });
  btn(m, 780 - 24 - 124, 384, 'Create link', { h: 34, size: 12, v: 'primary', w: 124, icon: 'link' });
  hline(m, 0, 432, 780, C.hair);
  T(m, 24, 448, 'Existing links for this run', { size: 12.5, fw: 'sb', color: C.ink });
  T(m, 780 - 24 - 140, 450, '2 active · 1 expired', { size: 10.5, color: C.muted, w: 140, align: 'RIGHT' });
  var tb = card(m, 24, 474, 732, 164, { fill: C.card, border: C.hair, r: 8 });
  card(tb, 0, 0, 732, 32, { fill: C.sunken, border: false, r: 0 });
  hline(tb, 0, 32, 732, C.hair);
  var th = [['LINK', 14], ['CREATED BY', 216], ['EXPIRES', 326], ['VIEWS', 428], ['STATUS', 490]];
  for (var h = 0; h < th.length; h++) T(tb, th[h][1], 10, th[h][0], { size: 8.5, fw: 'sb', color: C.muted, ls: 0.8 });
  var links = [
    ['cadelora.app/s/8d21-••••', 'Maya Okafor', 'in 3h', '12', 'Active', C.success, true],
    ['cadelora.app/s/8d21-••••', 'Daniel Reyes', 'Dec 18, 2026', '4', 'Active', C.success, true],
    ['cadelora.app/s/8d21-••••', 'Maya Okafor', 'Expired Dec 14', '7', 'Expired', C.cancelled, false]
  ];
  for (var r = 0; r < links.length; r++) {
    var ry = 32 + r * 42;
    if (r > 0) hline(tb, 0, ry, 732, C.hair);
    T(tb, 14, ry + 14, links[r][0], { size: 10.5, mono: true, color: C.ink });
    svgIcon(tb, 'copy', 174, ry + 14, 12, C.muted);
    T(tb, 216, ry + 14, links[r][1], { size: 10.5, color: C.ink2 });
    T(tb, 326, ry + 14, links[r][2], { size: 10.5, color: C.ink2 });
    T(tb, 428, ry + 14, links[r][3], { size: 10.5, mono: true, color: C.ink2 });
    chip(tb, 490, ry + 10, links[r][4], links[r][5], links[r][6] ? 'check-circle' : 'clock', { size: 9.5, h: 22, pad: 7 });
    if (links[r][6]) btn(tb, 732 - 14 - 58, ry + 9, 'Revoke', { h: 24, size: 10, pad: 9, w: 58, v: 'danger' });
    else T(tb, 732 - 14 - 58, ry + 14, '—', { size: 10.5, color: C.muted, w: 58, align: 'RIGHT' });
  }
  hline(m, 0, 650, 780, C.hair);
  T(m, 24, 668, 'Links only work for this run · revoking is instant', { size: 10.5, color: C.muted });
  btn(m, 780 - 24 - 84, 660, 'Close', { h: 32, size: 12, w: 84 });
}

var BATCH3B = [
  { name: 'CD-121 · Settings → Customer portal', idx: 12, fn: draw121 },
  { name: 'CD-122 · Share link — Create & manage', idx: 13, fn: draw122 }
];
return await buildScreens(BATCH3B);
