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


// ================= BATCH 4: CD-164, CD-165 =================
var BATCH4 = [
  'CD-164 · Settings — Compliance evidence',
  'CD-165 · Run detail — Ask Cadelora'
];

function checkItem(parent, x, y, checked, label, helper) {
  checkbox(parent, x, y + 1, checked);
  T(parent, x + 26, y, label, { size: 11.5, fw: 'm', color: C.ink, lh: 16 });
  T(parent, x + 26, y + 17, helper, { size: 10, color: C.muted, w: 320, lh: 14 });
}

function build164(page) {
  var f = newScreen(page, BATCH4[0], 9000);
  sidebar(f, 'Settings');
  topbar(f, ['Acme Production', 'Settings', 'Compliance']);
  screenHeader(f, 'Compliance evidence', 'Export a record of changes, approvals, and access for your auditors.', [
    { label: 'View audit log', v: 'secondary', icon: 'file-text', w: 136 },
    { label: 'Generate pack', v: 'primary', icon: 'archive', w: 144 }
  ]);
  settingsTabs(f, 'Compliance', 120);

  // Generator
  var gc = cardBox(f, 'Generate evidence pack', 236, 168, 760, 408);
  T(gc, 20, 16, 'Generate an evidence pack', { size: 13, fw: 'sb', color: C.ink });
  T(gc, 20, 35, 'Choose a date range and what to include. Packs are ready in about 30 seconds.', { size: 10.5, color: C.muted });
  hline(gc, 20, 64, 720);

  eyebrow(gc, 'DATE RANGE', 20, 80);
  T(gc, 20, 102, 'From', { size: 10, color: C.muted });
  input(gc, 20, 120, 180, 'Nov 1, 2026', { icon: 'calendar', h: 36 });
  T(gc, 216, 102, 'To', { size: 10, color: C.muted });
  input(gc, 216, 120, 180, 'Nov 30, 2026', { icon: 'calendar', h: 36 });
  segmented(gc, 420, 122, 300, 32, ['This month', 'Last 30 days', 'This quarter'], 0, { size: 10.5 });
  T(gc, 20, 166, 'Times are in UTC. The pack covers Nov 1, 2026 00:00 to Nov 30, 2026 23:59.', { size: 10.5, color: C.muted });
  hline(gc, 20, 194, 720);

  eyebrow(gc, 'WHAT TO INCLUDE', 20, 208);
  checkItem(gc, 20, 228, true, 'Changes and approvals', 'Who changed what, and who approved it.');
  checkItem(gc, 390, 228, true, 'Sign-ins and access', 'Sign-ins, sessions, and permission changes.');
  checkItem(gc, 20, 274, true, 'Run history and replays', 'Runs, replays, and worker resets.');
  checkItem(gc, 390, 274, true, 'AI actions', 'What connected apps asked for, and what was allowed.');
  checkItem(gc, 20, 320, true, 'Exports and downloads', 'Files and reports people downloaded.');
  hline(gc, 20, 352, 720);
  T(gc, 20, 366, '5 sections selected · 2,418 events · about 30 seconds', { size: 10.5, color: C.ink2 });
  T(gc, 20, 384, 'The pack includes a signed summary that shows it is complete and unchanged.', { size: 10, color: C.muted });

  // Recent packs
  var rc = cardBox(f, 'Recent packs', 1020, 168, 392, 408);
  T(rc, 16, 14, 'Recent packs', { size: 12.5, fw: 'sb', color: C.ink });
  T(rc, 16, 33, 'Downloads are recorded in the audit log.', { size: 10.5, color: C.muted });
  var packs = [
    ['Nov 2026', 'Nov 1 to Nov 30, 2026', 'Generated Nov 28, 10:42 UTC by ada@acme.dev', 'Ready', C.success, 'check-circle', 'Download'],
    ['Oct 2026', 'Oct 1 to Oct 31, 2026', 'Generated Nov 1, 09:12 UTC by ada@acme.dev', 'Ready', C.success, 'check-circle', 'Download'],
    ['Q3 2026', 'Jul 1 to Sep 30, 2026', 'Generated Oct 2, 14:30 UTC by ops@acme.dev', 'Ready', C.success, 'check-circle', 'Download'],
    ['Auditor request · Nov 12', 'Nov 1 to Nov 12, 2026', 'Generated Nov 12, 16:05 UTC by ada@acme.dev', 'Shared', C.running, 'share', 'View']
  ];
  for (var p = 0; p < packs.length; p++) {
    var d = packs[p];
    var py = 56 + p * 76;
    T(rc, 16, py + 6, d[0], { size: 11.5, fw: 'sb', color: C.ink, lh: 15 });
    T(rc, 16, py + 22, d[1], { size: 10.5, color: C.ink2, lh: 14 });
    T(rc, 16, py + 38, d[2], { size: 9.5, color: C.muted, lh: 13 });
    var pc = chip(rc, 0, py + 7, d[3], d[4], d[5], { h: 21, size: 9.5 });
    pc.x = 392 - 16 - pc.width;
    btn(rc, 392 - 16 - 78, py + 38, d[6], { v: 'secondary', w: 78, h: 26, size: 10.5 });
    if (p < packs.length - 1) hline(rc, 16, py + 70, 360);
  }
  hline(rc, 0, 364, 392);
  T(rc, 16, 374, 'Packs are kept for 90 days. Ask an owner to generate an older range.', { size: 10, color: C.muted, w: 360, lh: 14 });

  // Auditor access
  var ac = cardBox(f, 'Auditor access', 236, 592, 760, 230);
  T(ac, 20, 16, 'Auditor access', { size: 12.5, fw: 'sb', color: C.ink });
  T(ac, 20, 35, 'Give an auditor read-only access for a set time. They can view runs, audit events, and evidence packs. They can\'t change anything.', { size: 10.5, color: C.muted, w: 720, lh: 15 });
  hline(ac, 20, 78, 720);
  avatar(ac, 20, 94, 'MC', 32, { size: 10 });
  T(ac, 64, 90, 'Maya Chen', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  T(ac, 64, 108, 'External auditor · maya@auditco.com', { size: 10.5, color: C.muted, lh: 14 });
  T(ac, 360, 98, 'Access ends Dec 12, 2026', { size: 10.5, color: C.ink2 });
  chip(ac, 560, 96, 'Active', C.success, 'check-circle', { h: 22, size: 10 });
  btn(ac, 668, 93, 'Revoke', { v: 'secondary', w: 72, h: 28, size: 11 });
  hline(ac, 20, 150, 720);
  btn(ac, 20, 170, 'Invite auditor', { v: 'secondary', icon: 'plus', w: 132, h: 32 });
  T(ac, 168, 170, 'Auditors can only view. Every view is recorded in the audit log.', { size: 10.5, color: C.muted, w: 570, h: 32 });

  // What's in a pack
  var wp = cardBox(f, 'What is in a pack', 1020, 592, 392, 230);
  T(wp, 16, 16, 'What\'s in a pack', { size: 12.5, fw: 'sb', color: C.ink });
  var items = [
    'Every change, approval, and sign-in in the date range',
    'Who made it, when it happened, and from where',
    'A signed summary that shows the pack is complete and unchanged',
    'A list of files and exports people downloaded'
  ];
  for (var w = 0; w < items.length; w++) {
    svgIcon(wp, 'check', 16, 48 + w * 36, 13, C.success);
    T(wp, 38, 46 + w * 36, items[w], { size: 10.5, color: C.ink2, w: 330, lh: 15 });
  }
  T(wp, 16, 196, 'Available as PDF and CSV.', { size: 10, color: C.muted });

  T(f, 236, 846, 'Packs are kept for 90 days. Downloads are recorded in the audit log.', { size: 10.5, color: C.muted });
  T(f, 236, 846, 'View audit log →', { size: 10.5, fw: 'm', color: C.ink, w: 1176, align: 'RIGHT' });
}

function build165(page) {
  var f = newScreen(page, BATCH4[1], 10500);
  paintFailedRunBehind(f);
  scrim(f, 0.66);

  var d = drawerBox(f, 800, 640, 'Drawer — Ask Cadelora');
  // Header
  brandMark(d, 24, 20, 18, C.ink);
  T(d, 48, 20, 'Ask Cadelora', { size: 15, fw: 'b', color: C.ink, ls: -0.2 });
  var beta = tag(d, 166, 20, 'Beta', { h: 20, size: 9.5, mono: false, color: C.muted });
  iconBtn(d, 640 - 24 - 28, 18, 28, 'x', C.ink2);
  T(d, 24, 48, 'Answers use this run, its attempts, logs, and queue.', { size: 10.5, color: C.muted });
  hline(d, 0, 80, 640);

  // User message
  var ub = card(d, 440, 98, 176, 34, { fill: '#141414', border: C.strong, r: 10 });
  T(d, 456, 107, 'What happened here?', { size: 11.5, fw: 'm', color: C.ink });

  // Tool activity line
  svgIcon(d, 'search', 24, 152, 13, C.muted);
  T(d, 44, 149, 'Checked: run, attempts, logs, queue', { size: 10.5, color: C.muted });
  T(d, 0, 149, '2s', { size: 10.5, color: C.muted, w: 640 - 24, align: 'RIGHT' });

  // Assistant
  brandMark(d, 24, 174, 16, C.ink);
  T(d, 46, 174, 'Cadelora', { size: 11.5, fw: 'sb', color: C.ink });
  T(d, 0, 175, '10:43 UTC', { size: 10, color: C.muted, w: 640 - 24, align: 'RIGHT' });
  T(d, 24, 196, 'The run failed because the report renderer didn\'t respond.', { size: 14, fw: 'sb', color: C.ink, w: 592, lh: 19 });
  T(d, 24, 224, 'Attempt 5 timed out after 38 seconds. Earlier attempts failed for the same reason, so the run stopped after 5 attempts. No report was sent to the customer.', { size: 11.5, color: C.ink2, w: 592, lh: 17 });

  // Timeline
  eyebrow(d, 'TIMELINE', 24, 294);
  vline(d, 29, 324, 102, C.hair);
  var tl = [
    ['10:09:02', 'Run started', 'Worker w-05 picked it up on attempt 1.', C.ink2],
    ['10:12:09', 'Attempt 5 started', 'The renderer call began as usual.', C.ink2],
    ['10:12:47', 'Renderer timed out', 'No response after 38 seconds.', C.retry],
    ['10:12:47', 'Run failed', 'All 5 attempts were used. No report was sent.', C.failed]
  ];
  for (var t = 0; t < tl.length; t++) {
    var ty = 314 + t * 34;
    circle(d, 26, ty + 5, 6, tl[t][3]);
    T(d, 44, ty, tl[t][0], { size: 10, mono: true, color: C.muted, w: 62, lh: 15 });
    T(d, 112, ty, tl[t][1], { size: 11, fw: 'sb', color: C.ink, w: 112, lh: 15 });
    T(d, 228, ty, tl[t][2], { size: 10.5, color: C.ink2, w: 388, lh: 15 });
  }

  // Evidence
  eyebrow(d, 'EVIDENCE', 24, 454);
  T(d, 0, 454, 'Log lines and queue snapshot', { size: 10, color: C.muted, w: 640 - 24, align: 'RIGHT' });
  var ec = card(d, 24, 472, 592, 120, { fill: C.sunken, border: C.hair, r: 9 });
  var ev = [
    ['10:12:47  ERROR UpstreamTimeout — renderer did not respond in 38s', 'Log line', 'file-text'],
    ['10:12:47  attempts exhausted (5/5) · run failed', 'Log line', 'file-text'],
    ['10:42:01  reports queue: 3 waiting, oldest 4m 10s', 'Queue', 'list']
  ];
  for (var e = 0; e < ev.length; e++) {
    var ey = e * 40;
    svgIcon(ec, ev[e][2], 14, ey + 13, 13, C.muted);
    T(ec, 38, ey + 12, ev[e][0], { size: 9.6, mono: true, color: C.ink2, w: 470, lh: 15 });
    T(ec, 0, ey + 12, ev[e][1], { size: 10, color: C.muted, w: 592 - 14, align: 'RIGHT' });
    if (e < ev.length - 1) hline(ec, 0, ey + 40, 592);
  }

  // Likely cause
  var lc = card(d, 24, 608, 592, 64, { fill: mix(C.retry, C.card, 0.08), border: mix(C.retry, C.card, 0.28), r: 9 });
  svgIcon(lc, 'alert-triangle', 16, 20, 16, C.retry);
  T(lc, 42, 12, 'Likely cause', { size: 11.5, fw: 'sb', color: C.ink });
  T(lc, 42, 30, 'The report renderer is slow right now. 3 of the last 20 report runs timed out.', { size: 10.5, color: C.ink2, w: 530, lh: 15 });

  // Next steps
  eyebrow(d, 'SUGGESTED NEXT STEPS', 24, 688);
  btn(d, 24, 706, 'Preview replay', { v: 'primary', icon: 'eye', w: 132, h: 34 });
  btn(d, 164, 706, 'Open logs', { v: 'secondary', icon: 'file-text', w: 104, h: 34 });
  btn(d, 276, 706, 'View queue', { v: 'secondary', icon: 'list', w: 112, h: 34 });
  T(d, 24, 750, 'Answers can be wrong. Check the evidence before you act.', { size: 10, color: C.muted });

  // Input
  hline(d, 0, 782, 640);
  var ib = card(d, 24, 798, 592, 48, { fill: C.sunken, border: C.strong, r: 9 });
  T(ib, 14, 0, 'Ask about this run…', { size: 11.5, color: C.muted, h: 48 });
  var send = card(ib, 592 - 14 - 32, 8, 32, 32, { fill: C.ink, border: C.ink, r: 16 });
  svgIcon(send, 'send', 8, 8, 16, '#0A0A0A');
  T(d, 24, 856, 'Answers use this run\'s logs and queue. Nothing is sent without your approval.', { size: 10, color: C.muted });
}
