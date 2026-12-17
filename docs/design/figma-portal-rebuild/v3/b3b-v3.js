// Batch 3B v3: CD-121 Settings → Customer portal, CD-122 Share link — Create & manage
// Admin console (212 sidebar + 46 topbar), content grid x=236..1412 (1176), 760/16/400 columns.

function settingsTabsV3(f, active, y) {
  var items = ['General', 'Members', 'Roles', 'API keys', 'Webhooks', 'Audit log', 'SSO', 'Data & privacy', 'Customer portal'];
  var x = 236;
  var gap = 22;
  for (var i = 0; i < items.length; i++) {
    var on = items[i] === active;
    var t = T(f, x, y, items[i], { size: 13.5, fw: on ? 'sb' : 'r', color: on ? C.ink : C.ink2 });
    if (on) rect(f, x, y + 25, Math.round(t.width), 2, C.ink, { r: 1 });
    x += t.width + gap;
  }
  hline(f, 236, y + 27, 1176, C.hair);
}

function draw121(f) {
  sidebarV3(f, 'Settings');
  topbarV3(f, ['Acme Production', 'Settings', 'Customer portal']);

  T(f, 236, 62, 'Customer portal', { size: 28, fw: 'b', color: C.ink, ls: -0.6 });
  T(f, 236, 100, 'Choose what customers can see and do in their branded portal.', { size: 14, color: C.ink2 });

  var previewBtn = pvBtn(f, 0, 66, 'Preview as customer', { icon: 'eye', h: 38, size: 13, pad: 15, v: 'primary' });
  previewBtn.x = 1412 - previewBtn.width;
  var openBtn = pvBtn(f, 0, 66, 'Open portal', { icon: 'external-link', h: 38, size: 13, pad: 14 });
  openBtn.x = previewBtn.x - 12 - openBtn.width;

  settingsTabsV3(f, 'Customer portal', 134);

  // ---------- Portal access ----------
  var c1 = pvCard(f, 236, 180, 760, 236);
  T(c1, 24, 18, 'Portal access', { size: 17, fw: 'sb', color: C.ink, ls: -0.2 });
  T(c1, 24, 44, 'Customers can sign in at portal.acme.com.', { size: 13, color: C.ink2 });
  T(c1, 760 - 24 - 38 - 10 - 56, 21, 'Enabled', { size: 13, fw: 'm', color: C.ink2, w: 56, align: 'RIGHT' });
  pvToggle(c1, 760 - 24 - 38, 19, true);

  T(c1, 24, 80, 'Custom domain', { size: 12.5, fw: 'm', color: C.ink2 });
  pvInput(c1, 24, 102, 340, 'portal.acme.com', { h: 42, size: 13.5, mono: true, icon: 'globe' });
  pvChip(c1, 376, 109, 'Verified', C.success, 'check-circle', { h: 28, size: 12.5, pad: 11 });
  T(c1, 484, 116, 'HTTPS active · checked 2 min ago', { size: 12.5, color: C.muted });

  T(c1, 24, 162, 'Branding', { size: 12.5, fw: 'm', color: C.ink2 });
  card(c1, 24, 184, 40, 40, { fill: C.sunken, border: C.strong, r: 8 });
  T(c1, 24, 192, 'A', { size: 15, fw: 'b', color: C.ink, w: 40, align: 'CENTER' });
  T(c1, 74, 182, 'acme-logo.svg', { size: 13.5, fw: 'sb', color: C.ink });
  T(c1, 74, 202, 'Shown in the portal header', { size: 12, color: C.muted });
  pvBtn(c1, 256, 188, 'Replace', { h: 32, size: 12.5, pad: 12 });

  T(c1, 392, 162, 'Support link', { size: 12.5, fw: 'm', color: C.ink2 });
  pvInput(c1, 392, 184, 344, 'support@acme.dev', { h: 40, size: 13.5, icon: 'mail' });

  // ---------- Fields customers can see ----------
  var c2 = pvCard(f, 236, 432, 760, 396);
  T(c2, 24, 18, 'Fields customers can see', { size: 17, fw: 'sb', color: C.ink, ls: -0.2 });
  T(c2, 24, 44, 'Choose what customers see. Hidden fields never leave Cadelora.', { size: 13, color: C.ink2 });

  var centers = [480, 590, 700];
  var colNames = ['Hidden', 'Redacted', 'Visible'];
  T(c2, 24, 80, 'Field', { size: 12, fw: 'm', color: C.muted });
  for (var c = 0; c < 3; c++) {
    T(c2, centers[c] - 45, 80, colNames[c], { size: 12, fw: 'm', color: C.muted, w: 90, align: 'CENTER' });
  }
  hline(c2, 24, 100, 712, C.hair);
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
    var ry = 100 + r * 36;
    if (r > 0) hline(c2, 24, ry, 712, C.hair);
    T(c2, 24, ry + 9, vis[r][0], { size: 13.5, fw: 'sb', color: C.ink });
    T(c2, 150, ry + 10, vis[r][1], { size: 12.5, color: C.muted });
    for (var k = 0; k < 3; k++) {
      pvRadio(c2, centers[k] - 9, ry + 9, k === vis[r][2]);
    }
  }
  hline(c2, 24, 352, 712, C.hair);
  T(c2, 24, 366, 'Hidden fields are removed before the page loads.', { size: 12.5, color: C.muted });
  T(c2, 760 - 24 - 150, 366, 'Preview as customer →', { size: 12.5, fw: 'm', color: C.ink2, w: 150, align: 'RIGHT' });

  // ---------- Preview as customer ----------
  var pv = pvCard(f, 1012, 180, 400, 272);
  T(pv, 20, 18, 'Preview as customer', { size: 17, fw: 'sb', color: C.ink, ls: -0.2 });
  var live = pvChip(pv, 0, 15, 'Live', C.running, 'eye', { h: 26, size: 12, pad: 10 });
  live.x = 400 - 20 - live.width;

  var mock = card(pv, 20, 52, 360, 136, { fill: C.bg, border: C.hair, r: 10, clip: true });
  card(mock, 0, 0, 360, 32, { fill: C.sunken, border: false, r: 0 });
  hline(mock, 0, 31, 360, C.hair);
  brandMark(mock, 12, 9, 14, C.ink);
  T(mock, 30, 8, 'cadelora', { size: 12, fw: 'b', color: C.ink, ls: -0.3 });
  T(mock, 360 - 12 - 60, 9, 'Acme', { size: 11.5, fw: 'm', color: C.ink2, w: 60, align: 'RIGHT' });
  T(mock, 14, 42, 'Your work with Acme', { size: 13.5, fw: 'sb', color: C.ink, ls: -0.2 });
  var tiles = [['Running', '2'], ['Waiting', '5'], ['Attention', '1']];
  for (var t = 0; t < tiles.length; t++) {
    var tc = card(mock, 14 + t * 112, 64, 104, 48, { fill: C.card, border: C.hair, r: 8 });
    T(tc, 10, 6, tiles[t][0], { size: 11.5, color: C.muted });
    T(tc, 10, 21, tiles[t][1], { size: 17, fw: 'b', color: C.ink });
  }
  circle(mock, 14, 123, 5, C.success);
  T(mock, 24, 117, 'Updated 12s ago · 12 runs in the last 24 hours', { size: 11.5, color: C.muted });

  T(pv, 20, 198, 'What customers see at portal.acme.com', { size: 12.5, color: C.muted });
  pvBtn(pv, 20, 220, 'View as customer', { icon: 'external-link', h: 36, size: 13, pad: 13 });

  // ---------- Allowed actions ----------
  var aa = pvCard(f, 1012, 468, 400, 192);
  T(aa, 20, 18, 'Allowed actions', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  T(aa, 20, 42, 'What customers can do in the portal', { size: 12.5, color: C.muted });
  var acts = [['View runs', true], ['Download files', true], ['Cancel waiting runs', true], ['Request a replay', false], ['Manage webhooks', false]];
  for (var a = 0; a < acts.length; a++) {
    var ay = 70 + a * 23;
    pvCheckbox(aa, 20, ay, acts[a][1]);
    T(aa, 48, ay - 2, acts[a][0], { size: 13, color: acts[a][1] ? C.ink : C.muted });
  }

  // ---------- Sessions & sharing ----------
  var ss = pvCard(f, 1012, 676, 400, 152);
  T(ss, 20, 16, 'Sessions and sharing', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  T(ss, 400 - 20 - 100, 19, 'Manage links →', { size: 12.5, fw: 'm', color: C.ink2, w: 100, align: 'RIGHT' });
  T(ss, 20, 50, 'Session lifetime', { size: 12.5, fw: 'm', color: C.ink2 });
  pvInput(ss, 20, 70, 148, '7 days', { h: 38, size: 13, chevron: true });
  T(ss, 196, 50, 'Watermark links', { size: 13, fw: 'sb', color: C.ink });
  T(ss, 196, 70, 'Adds the viewer\'s email to shared pages', { size: 12, color: C.muted, w: 134, lh: 16 });
  pvToggle(ss, 400 - 20 - 38, 50, true);
  hline(ss, 20, 118, 360, C.hair);
  T(ss, 20, 126, 'Links expire automatically and can be revoked.', { size: 12, color: C.muted });

  // ---------- Save bar ----------
  rect(f, 212, 840, 1228, 60, C.sunken);
  hline(f, 212, 840, 1228, C.hair);
  circle(f, 236, 867, 6, C.retry);
  T(f, 250, 859, '3 unsaved changes', { size: 13, fw: 'm', color: C.ink });
  T(f, 400, 860, 'Changes apply to new portal sessions.', { size: 12.5, color: C.muted });
  var save = pvBtn(f, 0, 852, 'Save changes', { h: 36, size: 13, pad: 16, v: 'primary' });
  save.x = 1412 - save.width;
  var disc = pvBtn(f, 0, 852, 'Discard', { h: 36, size: 13, pad: 14 });
  disc.x = save.x - 10 - disc.width;
}

function drawShareBackdrop(f) {
  sidebarV3(f, 'Runs');
  topbarV3(f, ['Acme Production', 'Runs', 'run_9f3k']);

  svgIcon(f, 'arrow-left', 236, 67, 14, C.ink2);
  T(f, 256, 65, 'Runs', { size: 12.5, fw: 'm', color: C.ink2 });
  T(f, 304, 65, '/', { size: 12.5, color: C.strong });
  T(f, 318, 65, 'run_9f3k', { size: 12.5, mono: true, color: C.muted });

  var st = pvChip(f, 236, 92, 'Succeeded', C.success, 'check-circle', { h: 28, size: 12, pad: 10 });
  T(f, 236 + st.width + 14, 88, 'Send receipt', { size: 24, fw: 'b', color: C.ink, ls: -0.4 });
  var share = pvBtn(f, 0, 88, 'Share', { icon: 'share', h: 36, size: 13, pad: 14, v: 'primary' });
  share.x = 1412 - share.width;
  var replay = pvBtn(f, 0, 88, 'Replay', { h: 36, size: 13, pad: 14 });
  replay.x = share.x - 10 - replay.width;
  T(f, 236, 132, 'Task send_receipt · Queue invoices · Started 2h ago · Completed in 42s', { size: 13, color: C.muted });

  var stats = [
    ['Created', '10:40:11'],
    ['Started', '10:40:11'],
    ['Finished', '10:40:53'],
    ['Duration', '42s'],
    ['Queue', 'invoices']
  ];
  for (var i = 0; i < stats.length; i++) {
    var sc = card(f, 236 + i * 238, 158, 224, 70, { fill: C.card, border: C.hair, r: 10 });
    T(sc, 16, 12, stats[i][0], { size: 12, fw: 'm', color: C.muted });
    T(sc, 16, 34, stats[i][1], { size: 14, fw: 'm', color: C.ink });
  }

  var at = card(f, 236, 246, 760, 172, { fill: C.card, border: C.hair, r: 10 });
  T(at, 18, 16, 'Attempts', { size: 15, fw: 'sb', color: C.ink });
  var ar = card(at, 16, 48, 728, 74, { fill: C.sunken, border: C.hair, r: 9 });
  T(ar, 16, 14, 'Attempt 1', { size: 12, fw: 'm', color: C.muted });
  T(ar, 92, 11, 'Succeeded in 25s', { size: 14, fw: 'sb', color: C.ink });
  T(ar, 92, 34, 'Started 10:40:11 · 1 attempt', { size: 12.5, color: C.muted });
  var ach = pvChip(ar, 0, 23, 'Succeeded', C.success, 'check-circle', { h: 28, size: 12, pad: 10 });
  ach.x = 728 - 16 - ach.width;

  var tabs = ['Summary', 'Logs', 'Payload', 'Events', 'Files'];
  var tx = 236;
  for (var t = 0; t < tabs.length; t++) {
    var on = t === 0;
    var tt = T(f, tx, 438, tabs[t], { size: 13.5, fw: on ? 'sb' : 'r', color: on ? C.ink : C.ink2 });
    if (on) rect(f, tx, 462, Math.round(tt.width), 2, C.ink, { r: 1 });
    tx += tt.width + 26;
  }
  hline(f, 236, 464, 760, C.hair);

  var res = card(f, 236, 480, 760, 150, { fill: C.card, border: C.hair, r: 10 });
  T(res, 18, 16, 'Result', { size: 15, fw: 'sb', color: C.ink });
  var rf = [['Receipt', 'rcpt_3a9f7', 18, true], ['Delivered to', 'ada@acme.dev', 204, false], ['Provider reference', 'msg_8821ac', 390, true], ['Files', 'receipt.pdf · 84 KB', 590, false]];
  for (var r = 0; r < rf.length; r++) {
    T(res, rf[r][2], 52, rf[r][0], { size: 12, fw: 'm', color: C.muted });
    T(res, rf[r][2], 72, rf[r][1], { size: 13, mono: rf[r][3], color: C.ink2 });
  }
  T(res, 18, 114, 'Files from this run are kept for 30 days.', { size: 12, color: C.muted });

  var log = card(f, 236, 646, 760, 222, { fill: C.card, border: C.hair, r: 10 });
  T(log, 18, 16, 'Output log', { size: 15, fw: 'sb', color: C.ink });
  var lines = [
    '10:40:11  attempt 1 started',
    '10:40:11  task send_receipt started',
    '10:40:12  loaded invoice inv_8821',
    '10:40:13  rendered receipt.pdf (84 KB)',
    '10:40:53  delivered to ada@acme.dev · ok'
  ];
  for (var li = 0; li < lines.length; li++) T(log, 18, 48 + li * 22, lines[li], { size: 12.5, mono: true, color: li === 4 ? C.success : C.ink2 });

  var prov = card(f, 1012, 246, 400, 176, { fill: C.card, border: C.hair, r: 10 });
  T(prov, 18, 16, 'How it started', { size: 15, fw: 'sb', color: C.ink });
  T(prov, 18, 50, 'Trigger', { size: 12, color: C.muted });
  T(prov, 18, 68, 'Schedule · Nightly invoices', { size: 13, color: C.ink2 });
  T(prov, 18, 98, 'Requested by', { size: 12, color: C.muted });
  T(prov, 18, 116, 'Schedule', { size: 13, color: C.ink2 });
  T(prov, 18, 144, 'Request ID', { size: 12, color: C.muted });
  T(prov, 18, 162, 'req_2b7d91e0', { size: 13, mono: true, color: C.ink2 });

  var vis = card(f, 1012, 438, 400, 176, { fill: C.card, border: C.hair, r: 10 });
  T(vis, 18, 16, 'What people can see', { size: 15, fw: 'sb', color: C.ink });
  T(vis, 18, 46, 'Follows your customer portal visibility settings.', { size: 12.5, color: C.muted, w: 364, lh: 17 });
  var chips = [['Run summary', C.success, 'check'], ['Logs · redacted', C.success, 'check'], ['Files', C.success, 'check'], ['Payload · hidden', C.cancelled, 'lock']];
  var cx = 18;
  for (var c = 0; c < chips.length; c++) {
    var ch = pvChip(vis, cx, 92, chips[c][0], chips[c][1], chips[c][2], { h: 26, size: 11.5, pad: 9 });
    cx += ch.width + 7;
  }
}

function draw122(f) {
  drawShareBackdrop(f);
  scrim(f, 0.80);

  var m = pvCard(f, 264, 30, 912, 840, { fill: C.card, border: C.strong, r: 16, shadow: 0.8 });

  // Header
  var ht = card(m, 24, 22, 40, 40, { fill: mix(C.ink, C.card, 0.07), border: C.strong, r: 10 });
  svgIcon(ht, 'link', 11, 11, 18, C.ink2);
  T(m, 78, 20, 'Share this run', { size: 24, fw: 'b', color: C.ink, ls: -0.5 });
  T(m, 78, 52, 'Anyone with the link can view this run until it expires or is revoked.', { size: 13.5, color: C.ink2 });
  pvIconBtn(m, 912 - 24 - 32, 24, 32, 'x', { fill: null, border: C.hair, iconSize: 18, color: C.muted });
  hline(m, 0, 88, 912, C.hair);

  // Resource summary
  var sel = card(m, 24, 104, 864, 76, { fill: C.sunken, border: C.hair, r: 10 });
  card(sel, 14, 19, 38, 38, { fill: mix(C.running, C.card, 0.14), border: mix(C.running, C.card, 0.32), r: 9 });
  svgIcon(sel, 'play-circle', 24, 29, 18, C.running);
  T(sel, 64, 15, 'Send receipt', { size: 14.5, fw: 'sb', color: C.ink });
  T(sel, 64, 38, 'run_9f3k', { size: 12.5, mono: true, color: C.muted });
  T(sel, 134, 38, '·  Nightly invoices  ·  completed in 42s', { size: 12.5, color: C.muted });
  var sch = pvChip(sel, 0, 24, 'Succeeded', C.success, 'check-circle', { h: 28, size: 12, pad: 10 });
  sch.x = 864 - 14 - 16 - 10 - sch.width;
  svgIcon(sel, 'chevron-down', 864 - 14 - 16, 30, 16, C.muted);

  // Expiry presets
  T(m, 24, 200, 'Link expires', { size: 13, fw: 'm', color: C.ink2 });
  var ttls = [
    ['1 hour', 'Short-lived', ''],
    ['24 hours', 'Recommended', 'Expires Dec 17 at 10:42 UTC'],
    ['7 days', 'For this week', ''],
    ['30 days', 'Long-lived', '']
  ];
  for (var t = 0; t < ttls.length; t++) {
    var on = t === 1;
    var tc = card(m, 24 + t * 219, 222, 207, 78, {
      fill: on ? '#151515' : C.card,
      border: on ? C.ink : C.hair,
      r: 10
    });
    T(tc, 14, 11, ttls[t][0], { size: 14, fw: 'sb', color: C.ink });
    T(tc, 14, 33, ttls[t][1], { size: 12.5, color: on ? C.ink2 : C.muted });
    if (on) {
      T(tc, 14, 53, ttls[t][2], { size: 11.5, color: C.muted });
      circle(tc, 207 - 14 - 18, 14, 18, C.ink);
      svgIcon(tc, 'check', 207 - 14 - 18 + 3, 17, 12, '#0A0A0A');
    }
  }

  // Watermark option
  var opt = card(m, 24, 316, 864, 72, { fill: C.sunken, border: C.hair, r: 10 });
  T(opt, 16, 13, 'Watermark viewed pages with viewer email', { size: 14, fw: 'sb', color: C.ink });
  T(opt, 16, 35, 'Adds a subtle watermark to logs and files.', { size: 12.5, color: C.muted });
  pvToggle(opt, 864 - 16 - 38, 25, true);

  // Visibility
  T(m, 24, 404, 'What people can see', { size: 13, fw: 'm', color: C.ink2 });
  T(m, 912 - 24 - 130, 404, 'Edit visibility →', { size: 12.5, fw: 'm', color: C.ink2, w: 130, align: 'RIGHT' });
  var chips = [['Run summary', C.success, 'check'], ['Logs · redacted', C.success, 'check'], ['Files', C.success, 'check'], ['Payload · hidden', C.cancelled, 'lock']];
  var cx = 24;
  for (var c = 0; c < chips.length; c++) {
    var ch = pvChip(m, cx, 426, chips[c][0], chips[c][1], chips[c][2], { h: 28, size: 12, pad: 10 });
    cx += ch.width + 8;
  }
  T(m, 24, 464, 'Follows your customer portal visibility settings.', { size: 12.5, color: C.muted });

  // Link preview + copy + create
  T(m, 24, 492, 'Link preview', { size: 13, fw: 'm', color: C.ink2 });
  var lp = card(m, 24, 514, 600, 46, { fill: C.sunken, border: C.strong, r: 9 });
  svgIcon(lp, 'link', 14, 15, 16, C.muted);
  T(lp, 40, 14, 'cadelora.app/s/9f3k-a8f2c1', { size: 13, mono: true, color: C.ink });
  pvIconBtn(lp, 600 - 8 - 30, 8, 30, 'copy', { fill: null, border: C.hair, r: 7, iconSize: 15 });
  var create = pvBtn(m, 0, 514, 'Create link', { icon: 'link', h: 46, size: 13.5, pad: 18, v: 'primary' });
  create.x = 912 - 24 - create.width;
  T(m, 24, 574, 'Anyone with the link can view this run until it expires or is revoked. New links are shown once, so copy before closing.', { size: 12.5, color: C.muted, w: 864, lh: 17 });
  hline(m, 0, 608, 912, C.hair);

  // Existing links
  T(m, 24, 626, 'Existing links for this run', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  T(m, 912 - 24 - 180, 629, '2 active · 1 expired', { size: 12.5, color: C.muted, w: 180, align: 'RIGHT' });

  var tb = card(m, 24, 662, 864, 140, { fill: C.card, border: C.hair, r: 10, clip: true });
  card(tb, 0, 0, 864, 32, { fill: C.sunken, border: false, r: 0 });
  hline(tb, 0, 32, 864, C.hair);
  var th = [['Link', 14], ['Created by', 320], ['Expires', 446], ['Views', 556], ['Status', 610]];
  for (var h = 0; h < th.length; h++) T(tb, th[h][1], 9, th[h][0], { size: 12, fw: 'm', color: C.muted });

  var links = [
    ['cadelora.app/s/9f3k-a8f2c1', 'Maya Okafor', 'in 3h', '12', 'Active', C.success, 'check-circle', true],
    ['cadelora.app/s/9f3k-b4d9e2', 'Daniel Reyes', 'Dec 18, 2026', '4', 'Active', C.success, 'check-circle', true],
    ['cadelora.app/s/9f3k-71c0a4', 'Maya Okafor', 'Expired Dec 14', '7', 'Expired', C.cancelled, 'clock', false]
  ];
  for (var r = 0; r < links.length; r++) {
    var ry = 32 + r * 36;
    if (r > 0) hline(tb, 0, ry, 864, C.hair);
    T(tb, 14, ry + 10, links[r][0], { size: 12.5, mono: true, color: C.ink });
    svgIcon(tb, 'copy', 222, ry + 11, 14, C.muted);
    T(tb, 320, ry + 10, links[r][1], { size: 13, color: C.ink2 });
    T(tb, 446, ry + 10, links[r][2], { size: 13, color: C.ink2 });
    T(tb, 556, ry + 10, links[r][3], { size: 13, mono: true, color: C.ink2 });
    pvChip(tb, 610, ry + 7, links[r][4], links[r][5], links[r][6], { h: 24, size: 11.5, pad: 9 });
    if (links[r][7]) {
      var rv = pvBtn(tb, 0, ry + 5, 'Revoke', { h: 28, size: 12, pad: 10, v: 'danger' });
      rv.x = 864 - 14 - rv.width;
    } else {
      T(tb, 864 - 14 - 60, ry + 10, '—', { size: 13, color: C.muted, w: 60, align: 'RIGHT' });
    }
  }

  T(m, 24, 824, 'Links only work for this run. Revoking takes effect immediately.', { size: 12.5, color: C.muted });
  var close = pvBtn(m, 0, 814, 'Done', { h: 32, size: 12.5, pad: 16 });
  close.x = 912 - 24 - close.width;
}

var BATCH3B = [
  { name: 'CD-121 · Settings → Customer portal', idx: 12, fn: draw121 },
  { name: 'CD-122 · Share link — Create & manage', idx: 13, fn: draw122 }
];
return await buildScreens(BATCH3B);
