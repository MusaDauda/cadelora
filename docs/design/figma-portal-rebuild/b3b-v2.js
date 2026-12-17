// Batch 3B v2: CD-121 Settings → Customer portal, CD-122 Share link — Create & manage
// Admin console (212 sidebar + 46 topbar), content grid x=236..1412 (1176), readable scale.

function settingsTabsV2(f, active, y) {
  var items = ['General', 'Members', 'Roles', 'API keys', 'Webhooks', 'Audit log', 'SSO', 'Data & privacy', 'Customer portal'];
  var x = 236;
  var gap = 22;
  for (var i = 0; i < items.length; i++) {
    var on = items[i] === active;
    var t = T(f, x, y, items[i], { size: 13, fw: on ? 'm' : 'r', color: on ? C.ink : C.ink2 });
    if (on) rect(f, x, y + 24, Math.round(t.width), 2, C.ink);
    x += t.width + gap;
  }
  hline(f, 236, y + 26, 1176, C.hair);
}

function draw121(f) {
  sidebar(f, 'Settings');
  topbar(f, ['Acme Production', 'Settings', 'Customer portal']);

  T(f, 236, 62, 'Customer portal', { size: 26, fw: 'b', color: C.ink, ls: -0.4 });
  T(f, 236, 98, 'Choose what your customers can see and do.', { size: 14, color: C.ink2 });

  var previewBtn = pvBtn(f, 0, 64, 'Preview as customer', { icon: 'eye', h: 36, size: 13, pad: 15, v: 'primary' });
  previewBtn.x = 1412 - previewBtn.width;
  var openBtn = pvBtn(f, 0, 64, 'Open portal', { icon: 'external-link', h: 36, size: 13, pad: 14 });
  openBtn.x = previewBtn.x - 12 - openBtn.width;

  settingsTabsV2(f, 'Customer portal', 134);

  // Portal access & branding
  var c1 = pvCard(f, 236, 184, 744, 196);
  T(c1, 24, 20, 'Portal access', { size: 16, fw: 'sb', color: C.ink });
  T(c1, 684 - 10 - 60, 24, 'Enabled', { size: 13, fw: 'm', color: C.ink2, w: 60, align: 'RIGHT' });
  pvToggle(c1, 684, 21, true);

  T(c1, 24, 58, 'Custom domain', { size: 12.5, fw: 'm', color: C.ink2 });
  pvInput(c1, 24, 78, 340, 'portal.acme.com', { h: 38, size: 13, mono: true, icon: 'globe' });
  pvChip(c1, 376, 83, 'Verified', C.success, 'check-circle', { h: 28, size: 12 });
  T(c1, 480, 88, 'HTTPS enabled', { size: 12.5, color: C.muted });

  T(c1, 24, 126, 'Branding', { size: 12.5, fw: 'm', color: C.ink2 });
  card(c1, 24, 144, 32, 32, { fill: C.sunken, border: C.hair, r: 7 });
  T(c1, 24, 150, 'A', { size: 13, fw: 'b', color: C.ink, w: 32, align: 'CENTER' });
  T(c1, 66, 140, 'acme-logo.svg', { size: 13.5, fw: 'sb', color: C.ink });
  T(c1, 66, 160, 'Shown in the portal header', { size: 12, color: C.muted });

  T(c1, 400, 126, 'Support link', { size: 12.5, fw: 'm', color: C.ink2 });
  pvInput(c1, 400, 144, 320, 'support@acme.dev', { h: 38, size: 13, icon: 'mail' });

  // Fields customers can see
  var c2 = pvCard(f, 236, 396, 744, 480);
  T(c2, 24, 20, 'Fields customers can see', { size: 16, fw: 'sb', color: C.ink });
  T(c2, 24, 44, 'Choose what customers see. Hidden fields never leave Cadelora.', { size: 13, color: C.ink2 });

  var cols = [['Hidden', 466], ['Redacted', 572], ['Visible', 678]];
  T(c2, 24, 82, 'Field', { size: 12, fw: 'm', color: C.muted });
  for (var c = 0; c < cols.length; c++) {
    T(c2, cols[c][1] - 50, 82, cols[c][0], { size: 12, fw: 'm', color: C.muted, w: 100, align: 'CENTER' });
  }
  hline(c2, 0, 104, 744, C.hair);
  var vis = [
    ['Payload', 'Input data sent with the run', 1],
    ['Result', 'Outputs and return values', 2],
    ['Logs', 'Run log lines', 1],
    ['Files', 'Files produced by the run', 2],
    ['Worker', 'Which worker ran the task', 0],
    ['Queue details', 'Queue and scheduling details', 0],
    ['Usage', 'Usage and billing impact', 2]
  ];
  for (var r = 0; r < vis.length; r++) {
    var ry = 104 + r * 46;
    if (r > 0) hline(c2, 0, ry, 744, C.hair);
    T(c2, 24, ry + 6, vis[r][0], { size: 13.5, fw: 'sb', color: C.ink });
    T(c2, 24, ry + 24, vis[r][1], { size: 12, color: C.muted });
    for (var k = 0; k < 3; k++) {
      pvRadio(c2, cols[k][1] - 9, ry + 14, k === vis[r][2]);
    }
  }
  hline(c2, 0, 440, 744, C.hair);
  T(c2, 24, 452, 'Hidden fields are removed before the page loads.', { size: 12.5, color: C.muted });
  T(c2, 744 - 24 - 140, 452, 'Preview as customer →', { size: 12.5, fw: 'm', color: C.ink2, w: 140, align: 'RIGHT' });

  // Preview as customer
  var pv = pvCard(f, 1000, 184, 412, 244);
  T(pv, 24, 20, 'Preview as customer', { size: 16, fw: 'sb', color: C.ink });
  var live = pvChip(pv, 0, 16, 'Live', C.running, 'eye', { h: 28, size: 12 });
  live.x = 412 - 24 - live.width;

  var mock = card(pv, 24, 56, 364, 116, { fill: C.bg, border: C.hair, r: 10, clip: true });
  card(mock, 0, 0, 364, 28, { fill: C.sunken, border: false, r: 0 });
  hline(mock, 0, 27, 364, C.hair);
  brandMark(mock, 10, 8, 12, C.ink);
  T(mock, 26, 6, 'cadelora', { size: 11, fw: 'b', color: C.ink, ls: -0.2 });
  T(mock, 364 - 12 - 50, 6, 'Acme', { size: 11, fw: 'm', color: C.ink2, w: 50, align: 'RIGHT' });
  T(mock, 12, 38, 'Your work with Acme', { size: 13, fw: 'sb', color: C.ink });
  var tiles = [['Running', '2'], ['Waiting', '5'], ['Attention', '1']];
  for (var t = 0; t < tiles.length; t++) {
    var tc = card(mock, 12 + t * 116, 60, 108, 44, { fill: C.card, border: C.hair, r: 7 });
    T(tc, 10, 6, tiles[t][0], { size: 11, color: C.muted });
    T(tc, 10, 20, tiles[t][1], { size: 15, fw: 'b', color: C.ink });
  }
  T(pv, 24, 180, 'What customers see at portal.acme.com', { size: 12.5, color: C.muted });
  pvBtn(pv, 24, 202, 'View as customer', { icon: 'external-link', h: 34, size: 12.5, pad: 12 });

  // Allowed actions
  var aa = pvCard(f, 1000, 444, 412, 232);
  T(aa, 24, 20, 'Allowed actions', { size: 16, fw: 'sb', color: C.ink });
  T(aa, 24, 44, 'What customers can do in the portal', { size: 12.5, color: C.muted });
  var acts = [['View runs', true], ['Download files', true], ['Cancel waiting runs', true], ['Request a replay', false], ['Manage webhooks', false]];
  for (var a = 0; a < acts.length; a++) {
    var ay = 76 + a * 28;
    pvCheckbox(aa, 24, ay - 1, acts[a][1]);
    T(aa, 52, ay - 2, acts[a][0], { size: 13, color: acts[a][1] ? C.ink : C.muted });
  }

  // Sessions & sharing
  var ss = pvCard(f, 1000, 692, 412, 184);
  T(ss, 24, 20, 'Sessions & sharing', { size: 16, fw: 'sb', color: C.ink });
  T(ss, 412 - 24 - 120, 22, 'Manage links →', { size: 12.5, fw: 'm', color: C.ink2, w: 120, align: 'RIGHT' });
  T(ss, 24, 54, 'Session lifetime', { size: 12.5, fw: 'm', color: C.ink2 });
  pvInput(ss, 24, 74, 140, '7 days', { h: 36, size: 13, chevron: true });
  T(ss, 200, 54, 'Watermark shared links', { size: 13, fw: 'sb', color: C.ink });
  T(ss, 200, 74, 'Adds the viewer\'s email to shared pages', { size: 12, color: C.muted, w: 140, lh: 16 });
  pvToggle(ss, 412 - 24 - 38, 56, true);
  hline(ss, 24, 126, 364, C.hair);
  T(ss, 24, 138, 'Shared links expire automatically and can be revoked at any time.', { size: 12, color: C.muted, w: 364, lh: 17 });
}

function drawShareBackdrop(f) {
  sidebar(f, 'Runs');
  topbar(f, ['Acme Production', 'Runs', 'run_9f3k']);

  T(f, 236, 64, '← Runs', { size: 12.5, fw: 'm', color: C.ink2 });
  T(f, 300, 64, '/', { size: 12.5, color: C.strong });
  T(f, 314, 64, 'run_9f3k', { size: 12.5, mono: true, color: C.muted });

  var st = pvChip(f, 236, 92, 'Succeeded', C.success, 'check-circle', { h: 28, size: 12 });
  T(f, 236 + st.width + 14, 88, 'Send receipt', { size: 22, fw: 'b', color: C.ink, ls: -0.3 });
  var share = pvBtn(f, 0, 88, 'Share', { icon: 'share', h: 34, size: 12.5, pad: 13, v: 'primary' });
  share.x = 1412 - share.width;
  var replay = pvBtn(f, 0, 88, 'Replay', { h: 34, size: 12.5, pad: 14 });
  replay.x = share.x - 10 - replay.width;
  T(f, 236, 128, 'Task send_receipt · Queue invoices · Started 2h ago · Completed in 42s', { size: 13, color: C.muted });

  var stats = [
    ['Created', '10:40:11'],
    ['Started', '10:40:11'],
    ['Finished', '10:40:53'],
    ['Duration', '42s'],
    ['Queue', 'invoices']
  ];
  for (var i = 0; i < stats.length; i++) {
    var sc = card(f, 236 + i * 238, 154, 224, 68, { fill: C.card, border: C.hair, r: 10 });
    T(sc, 16, 12, stats[i][0], { size: 11, fw: 'm', color: C.muted });
    T(sc, 16, 34, stats[i][1], { size: 13.5, fw: 'm', color: C.ink });
  }

  var at = card(f, 236, 240, 760, 168, { fill: C.card, border: C.hair, r: 10 });
  T(at, 18, 16, 'Attempts', { size: 14, fw: 'sb', color: C.ink });
  var ar = card(at, 16, 48, 728, 72, { fill: C.sunken, border: C.hair, r: 9 });
  T(ar, 16, 14, 'Attempt 1', { size: 11.5, fw: 'm', color: C.muted });
  T(ar, 92, 10, 'Succeeded in 25s', { size: 13.5, fw: 'sb', color: C.ink });
  T(ar, 92, 32, 'Started 10:40:11 · 1 attempt', { size: 12.5, color: C.muted });
  var ach = pvChip(ar, 0, 21, 'Succeeded', C.success, 'check-circle', { h: 28, size: 12 });
  ach.x = 728 - 16 - ach.width;

  var tabs = ['Summary', 'Logs', 'Payload', 'Events', 'Files'];
  var tx = 236;
  for (var t = 0; t < tabs.length; t++) {
    var on = t === 0;
    var tt = T(f, tx, 430, tabs[t], { size: 13, fw: on ? 'm' : 'r', color: on ? C.ink : C.ink2 });
    if (on) rect(f, tx, 454, Math.round(tt.width), 2, C.ink);
    tx += tt.width + 26;
  }
  hline(f, 236, 456, 760, C.hair);

  var res = card(f, 236, 472, 760, 150, { fill: C.card, border: C.hair, r: 10 });
  T(res, 18, 16, 'Result', { size: 14, fw: 'sb', color: C.ink });
  var rf = [['Receipt', 'rcpt_3a9f7', 18, true], ['Delivered to', 'ada@acme.dev', 204, false], ['Provider reference', 'msg_8821ac', 390, true], ['Files', 'receipt.pdf · 84 KB', 590, false]];
  for (var r = 0; r < rf.length; r++) {
    T(res, rf[r][2], 52, rf[r][0], { size: 11, fw: 'm', color: C.muted });
    T(res, rf[r][2], 72, rf[r][1], { size: 13, mono: rf[r][3], color: C.ink2 });
  }
  T(res, 18, 112, 'Files from this run are kept for 30 days.', { size: 12, color: C.muted });

  var log = card(f, 236, 638, 760, 222, { fill: C.card, border: C.hair, r: 10 });
  T(log, 18, 16, 'Output log', { size: 14, fw: 'sb', color: C.ink });
  var lines = [
    '10:40:11  attempt 1 started',
    '10:40:11  task send_receipt started',
    '10:40:12  loaded invoice inv_8821',
    '10:40:13  rendered receipt.pdf (84 KB)',
    '10:40:53  delivered to ada@acme.dev · ok'
  ];
  for (var li = 0; li < lines.length; li++) T(log, 18, 48 + li * 20, lines[li], { size: 12.5, mono: true, color: li === 4 ? C.success : C.ink2 });

  var prov = card(f, 1012, 240, 400, 176, { fill: C.card, border: C.hair, r: 10 });
  T(prov, 18, 16, 'How it started', { size: 14, fw: 'sb', color: C.ink });
  T(prov, 18, 48, 'Trigger', { size: 11.5, color: C.muted });
  T(prov, 18, 64, 'Schedule · Nightly invoices', { size: 13, color: C.ink2 });
  T(prov, 18, 94, 'Requested by', { size: 11.5, color: C.muted });
  T(prov, 18, 110, 'Schedule', { size: 13, color: C.ink2 });
  T(prov, 18, 140, 'Request ID', { size: 11.5, color: C.muted });
  T(prov, 18, 156, 'req_2b7d91e0', { size: 13, mono: true, color: C.ink2 });

  var vis = card(f, 1012, 432, 400, 172, { fill: C.card, border: C.hair, r: 10 });
  T(vis, 18, 16, 'What people can see', { size: 14, fw: 'sb', color: C.ink });
  T(vis, 18, 44, 'Follows your customer portal visibility settings.', { size: 12, color: C.muted, w: 364, lh: 17 });
  var chips = [['Run summary', C.success, 'check'], ['Logs · redacted', C.success, 'check'], ['Files', C.success, 'check'], ['Payload · hidden', C.cancelled, 'lock']];
  var cx = 18;
  for (var c = 0; c < chips.length; c++) {
    var ch = pvChip(vis, cx, 88, chips[c][0], chips[c][1], chips[c][2], { h: 26, size: 11.5, pad: 9 });
    cx += ch.width + 7;
  }
}

function draw122(f) {
  drawShareBackdrop(f);
  scrim(f, 0.78);

  var m = card(f, 280, 50, 880, 800, { fill: C.card, border: C.strong, r: 14, shadow: 0.75 });
  T(m, 24, 22, 'Share this run', { size: 22, fw: 'b', color: C.ink, ls: -0.3 });
  T(m, 24, 54, 'Anyone with the link can view this run until it expires or is revoked.', { size: 13.5, color: C.ink2 });
  svgIcon(m, 'x', 880 - 24 - 18, 24, 18, C.muted);
  hline(m, 0, 84, 880, C.hair);

  T(m, 24, 104, 'What to share', { size: 12.5, fw: 'm', color: C.ink2 });
  var sel = card(m, 24, 124, 832, 44, { fill: C.sunken, border: C.strong, r: 8 });
  svgIcon(sel, 'play-circle', 14, 14, 16, C.ink2);
  var selT = T(sel, 40, 0, 'run_9f3k · Send receipt · Succeeded', { size: 13.5, color: C.ink });
  selT.y = Math.round((44 - selT.height) / 2);
  svgIcon(sel, 'chevron-down', 832 - 28, 14, 16, C.muted);

  T(m, 24, 184, 'Link expires', { size: 12.5, fw: 'm', color: C.ink2 });
  var ttls = [['1 hour', 'Short-lived'], ['24 hours', 'Recommended'], ['7 days', 'For a week'], ['30 days', 'Long-lived']];
  for (var t = 0; t < ttls.length; t++) {
    var on = t === 1;
    var tc = card(m, 24 + t * 211, 204, 199, 64, {
      fill: on ? '#151515' : C.card,
      border: on ? C.ink : C.hair,
      r: 9
    });
    T(tc, 14, 10, ttls[t][0], { size: 13.5, fw: 'sb', color: C.ink });
    T(tc, 14, 32, ttls[t][1], { size: 12, color: on ? C.ink2 : C.muted });
    if (on) svgIcon(tc, 'check', 199 - 14 - 16, 24, 16, C.ink);
  }

  var opt = card(m, 24, 284, 832, 64, { fill: C.sunken, border: C.hair, r: 9 });
  T(opt, 16, 10, 'Watermark viewed pages with viewer email', { size: 13.5, fw: 'sb', color: C.ink });
  T(opt, 16, 32, 'Adds a subtle watermark to logs and files', { size: 12, color: C.muted });
  pvToggle(opt, 832 - 16 - 38, 21, true);

  T(m, 24, 368, 'What people can see', { size: 12.5, fw: 'm', color: C.ink2 });
  var chips = [['Run summary', C.success, 'check'], ['Logs · redacted', C.success, 'check'], ['Files', C.success, 'check'], ['Payload · hidden', C.cancelled, 'lock']];
  var cx = 24;
  for (var c = 0; c < chips.length; c++) {
    var ch = pvChip(m, cx, 388, chips[c][0], chips[c][1], chips[c][2], { h: 28, size: 12, pad: 10 });
    cx += ch.width + 8;
  }
  T(m, 24, 430, 'Follows your customer portal visibility settings.', { size: 12.5, color: C.muted });

  T(m, 24, 474, 'New links are shown once. Copy the link before closing.', { size: 12.5, color: C.muted });
  var create = pvBtn(m, 0, 462, 'Create link', { icon: 'link', h: 40, size: 13.5, pad: 16, v: 'primary' });
  create.x = 880 - 24 - create.width;
  hline(m, 0, 520, 880, C.hair);

  T(m, 24, 540, 'Existing links for this run', { size: 16, fw: 'sb', color: C.ink });
  T(m, 24, 543, '2 active · 1 expired', { size: 12.5, color: C.muted, w: 832, align: 'RIGHT' });

  var tb = card(m, 24, 574, 832, 160, { fill: C.card, border: C.hair, r: 9 });
  card(tb, 0, 0, 832, 34, { fill: C.sunken, border: false, r: 0 });
  hline(tb, 0, 34, 832, C.hair);
  var th = [['Link', 14], ['Created by', 260], ['Expires', 376], ['Views', 490], ['Status', 538]];
  for (var h = 0; h < th.length; h++) T(tb, th[h][1], 11, th[h][0], { size: 11.5, fw: 'm', color: C.muted });

  var links = [
    ['cadelora.app/s/9f3k-a8f2c1', 'Maya Okafor', 'in 3h', '12', 'Active', C.success, 'check-circle', true],
    ['cadelora.app/s/9f3k-b4d9e2', 'Daniel Reyes', 'Dec 18, 2026', '4', 'Active', C.success, 'check-circle', true],
    ['cadelora.app/s/9f3k-71c0a4', 'Maya Okafor', 'Expired Dec 14', '7', 'Expired', C.cancelled, 'clock', false]
  ];
  for (var r = 0; r < links.length; r++) {
    var ry = 34 + r * 42;
    if (r > 0) hline(tb, 0, ry, 832, C.hair);
    T(tb, 14, ry + 12, links[r][0], { size: 12.5, mono: true, color: C.ink });
    svgIcon(tb, 'copy', 228, ry + 13, 14, C.muted);
    T(tb, 260, ry + 12, links[r][1], { size: 13, color: C.ink2 });
    T(tb, 376, ry + 12, links[r][2], { size: 13, color: C.ink2 });
    T(tb, 490, ry + 12, links[r][3], { size: 13, mono: true, color: C.ink2 });
    pvChip(tb, 538, ry + 8, links[r][4], links[r][5], links[r][6], { h: 26, size: 11.5, pad: 9 });
    if (links[r][7]) {
      var rv = pvBtn(tb, 0, ry + 7, 'Revoke', { h: 28, size: 12, pad: 10, v: 'danger' });
      rv.x = 832 - 14 - rv.width;
    } else {
      T(tb, 832 - 14 - 68, ry + 12, '—', { size: 13, color: C.muted, w: 68, align: 'RIGHT' });
    }
  }

  T(m, 24, 758, 'Links only work for this run · revoking is instant', { size: 12.5, color: C.muted });
  var close = pvBtn(m, 0, 748, 'Close', { h: 36, size: 13, pad: 16, w: 84 });
  close.x = 880 - 24 - 84;
}

var BATCH3B = [
  { name: 'CD-121 · Settings → Customer portal', idx: 12, fn: draw121 },
  { name: 'CD-122 · Share link — Create & manage', idx: 13, fn: draw122 }
];
return await buildScreens(BATCH3B);
