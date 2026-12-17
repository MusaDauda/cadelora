// ================= BATCH 5: CD-166, CD-167 =================
var BATCH5 = [
  'CD-166 · Ask Cadelora — Assistant',
  'CD-167 · Settings — AI assistant'
];

function build166(page) {
  var f = newScreen(page, BATCH5[0], 12000);
  sidebar(f, '');
  topbar(f, ['Acme Production', 'Ask Cadelora']);
  screenHeader(f, 'Ask Cadelora', 'Ask about runs, queues, logs, and usage in Acme Production. Answers include the evidence they\'re based on.', [
    { label: 'New chat', v: 'primary', icon: 'plus', w: 116 }
  ]);

  // Left conversation list
  var lc = cardBox(f, 'Conversations', 236, 120, 248, 752);
  T(lc, 16, 14, 'Conversations', { size: 12.5, fw: 'sb', color: C.ink });
  input(lc, 16, 42, 216, 'Search conversations', { icon: 'search', placeholder: true, h: 32, size: 11 });
  var convs = [
    ['Why did invoice run fail?', '2 min ago · 4 sources', true],
    ['Which queue is slowest?', '1h ago · 3 sources', false],
    ['Usage this month', 'Yesterday · 2 sources', false],
    ['Replay run_66e2…1b4d', 'Nov 26 · 5 sources', false],
    ['Which workers stopped responding?', 'Nov 24 · 3 sources', false]
  ];
  for (var i = 0; i < convs.length; i++) {
    var c = convs[i];
    var cy = 88 + i * 66;
    if (c[2]) {
      var active = card(lc, 12, cy, 224, 56, { fill: '#141414', border: C.strong, r: 8 });
      T(active, 12, 10, c[0], { size: 11.5, fw: 'sb', color: C.ink, w: 200, lh: 15 });
      T(active, 12, 30, c[1], { size: 10, color: C.muted, lh: 14 });
    } else {
      T(lc, 24, cy + 10, c[0], { size: 11.5, color: C.ink2, w: 200, lh: 15 });
      T(lc, 24, cy + 30, c[1], { size: 10, color: C.muted, lh: 14 });
    }
  }
  hline(lc, 16, 676, 216);
  T(lc, 16, 690, 'AI assistant settings →', { size: 10.5, fw: 'm', color: C.ink });
  T(lc, 16, 712, 'Answers use workspace data.', { size: 10, color: C.muted });

  // Main conversation
  var mc = cardBox(f, 'Conversation', 504, 120, 908, 752);
  brandMark(mc, 24, 18, 18, C.ink);
  T(mc, 48, 16, 'Ask Cadelora', { size: 14, fw: 'sb', color: C.ink });
  tag(mc, 160, 16, 'Beta', { h: 20, size: 9.5, mono: false, color: C.muted });
  T(mc, 0, 19, 'Answers use runs, logs, queues, usage, and docs', { size: 10.5, color: C.muted, w: 908 - 24, align: 'RIGHT' });
  hline(mc, 0, 54, 908);

  // User message
  var ub = card(mc, 664, 70, 220, 36, { fill: '#141414', border: C.strong, r: 10 });
  T(ub, 14, 10, 'Why did invoice run fail?', { size: 11.5, fw: 'm', color: C.ink });

  // Assistant header
  brandMark(mc, 24, 126, 16, C.ink);
  T(mc, 46, 126, 'Cadelora', { size: 11.5, fw: 'sb', color: C.ink });
  T(mc, 0, 127, '10:43 UTC · 2s', { size: 10, color: C.muted, w: 908 - 24, align: 'RIGHT' });

  // Run chip + headline
  var fc = chip(mc, 24, 146, 'Failed', C.failed, 'x-circle', { h: 22, size: 10 });
  T(mc, 24 + fc.width + 10, 150, 'run_66e2…1b4d', { size: 11, mono: true, color: C.ink });
  T(mc, 24 + fc.width + 120, 150, 'Task generate_report · Queue reports', { size: 10.5, color: C.muted });
  T(mc, 24, 178, 'The report renderer didn\'t respond in time.', { size: 14, fw: 'sb', color: C.ink, w: 860, lh: 19 });
  T(mc, 24, 204, 'Attempt 5 timed out after 38 seconds. Earlier attempts failed the same way, so the run stopped after 5 attempts. No report was sent to the customer.', { size: 11.5, color: C.ink2, w: 860, lh: 17 });

  // Tool line
  svgIcon(mc, 'search', 24, 254, 13, C.muted);
  T(mc, 44, 251, 'Checked: runs, logs, attempts, queue', { size: 10.5, color: C.muted });
  T(mc, 0, 251, '2s', { size: 10.5, color: C.muted, w: 908 - 24, align: 'RIGHT' });

  // Based on
  eyebrow(mc, 'BASED ON', 24, 282);
  T(mc, 0, 282, '4 sources', { size: 10.5, color: C.muted, w: 908 - 24, align: 'RIGHT' });
  var ec = card(mc, 24, 300, 860, 184, { fill: C.sunken, border: C.hair, r: 9 });
  var ev = [
    ['play-circle', C.failed, 'Run', 'run_66e2…1b4d', 'Failed at 10:12:47 UTC after 5 attempts.', 'Open run', false],
    ['file-text', C.muted, 'Log line · 10:12:47', '', 'ERROR UpstreamTimeout — renderer did not respond in 38s', 'Open logs', true],
    ['history', C.muted, 'Attempts 1 to 5', '', 'All five failed with the same renderer timeout.', 'Open run', false],
    ['list', C.muted, 'Queue reports', '', '3 runs waiting, oldest 4m 10s at 10:42 UTC.', 'View queue', false]
  ];
  for (var e = 0; e < ev.length; e++) {
    var d = ev[e];
    var ey = e * 46;
    svgIcon(ec, d[0], 14, ey + 16, 15, d[1]);
    if (d[3]) {
      T(ec, 40, ey + 8, d[2], { size: 11.5, fw: 'sb', color: C.ink, lh: 16 });
      T(ec, 76, ey + 9, d[3], { size: 10.8, mono: true, color: C.ink, lh: 15 });
    } else {
      T(ec, 40, ey + 8, d[2], { size: 11.5, fw: 'sb', color: C.ink, lh: 16 });
    }
    T(ec, 40, ey + 25, d[4], { size: d[6] ? 9.8 : 10.5, mono: d[6], color: d[6] ? C.ink2 : C.muted, w: 680, lh: 14 });
    T(ec, 0, ey + 14, d[5] + ' →', { size: 10.5, fw: 'm', color: C.ink, w: 860 - 14, align: 'RIGHT' });
    if (e < ev.length - 1) hline(ec, 0, ey + 46, 860);
  }

  // Likely cause
  var lk = card(mc, 24, 496, 860, 64, { fill: mix(C.retry, C.card, 0.08), border: mix(C.retry, C.card, 0.28), r: 9 });
  svgIcon(lk, 'alert-triangle', 16, 20, 16, C.retry);
  T(lk, 42, 12, 'Likely cause', { size: 11.5, fw: 'sb', color: C.ink });
  T(lk, 42, 30, 'The report renderer is slow right now. 3 of the last 20 report runs timed out.', { size: 10.5, color: C.ink2, w: 790, lh: 15 });

  // Suggested actions
  eyebrow(mc, 'SUGGESTED ACTIONS', 24, 578);
  btn(mc, 24, 596, 'Preview replay', { v: 'primary', icon: 'eye', w: 132, h: 34 });
  btn(mc, 164, 596, 'Open logs', { v: 'secondary', icon: 'file-text', w: 104, h: 34 });
  btn(mc, 276, 596, 'View queue', { v: 'secondary', icon: 'list', w: 112, h: 34 });
  T(mc, 24, 642, 'Answers use workspace data. Check the evidence before you act.', { size: 10, color: C.muted });

  // Input area
  hline(mc, 0, 664, 908);
  T(mc, 24, 678, 'Try', { size: 10, color: C.muted });
  btn(mc, 52, 672, 'Why did invoice run fail?', { v: 'secondary', w: 172, h: 28, size: 10.5 });
  btn(mc, 232, 672, 'Which queue is slowest?', { v: 'secondary', w: 152, h: 28, size: 10.5 });
  btn(mc, 392, 672, 'How much did we use this month?', { v: 'secondary', w: 206, h: 28, size: 10.5 });
  var ib = card(mc, 24, 708, 860, 44, { fill: C.sunken, border: C.strong, r: 9 });
  T(ib, 14, 0, 'Ask about a run, queue, or usage…', { size: 11.5, color: C.muted, h: 44 });
  var send = card(ib, 860 - 12 - 32, 6, 32, 32, { fill: C.ink, border: C.ink, r: 16 });
  svgIcon(send, 'send', 8, 8, 16, '#0A0A0A');

  T(f, 236, 882, 'Ask Cadelora can read runs, logs, queues, usage, and docs. It can\'t change billing or delete data.', { size: 10.5, color: C.muted });
  T(f, 236, 882, 'AI assistant settings →', { size: 10.5, fw: 'm', color: C.ink, w: 1176, align: 'RIGHT' });
}

function build167(page) {
  var f = newScreen(page, BATCH5[1], 13500);
  sidebar(f, 'Settings');
  topbar(f, ['Acme Production', 'Settings', 'AI assistant']);
  screenHeader(f, 'AI assistant', 'Choose what Ask Cadelora can read and do in Acme Production.', [
    { label: 'View audit log', v: 'secondary', icon: 'file-text', w: 136 }
  ]);
  settingsTabs(f, 'AI assistant', 120);

  // Enable card
  var ec = cardBox(f, 'Assistant switch', 236, 168, 1176, 72);
  var iconBox = card(ec, 18, 20, 32, 32, { fill: mix(C.running, C.card, 0.14), border: mix(C.running, C.card, 0.3), r: 8 });
  svgIcon(iconBox, 'message', 8, 8, 16, C.running);
  var tt = T(ec, 64, 16, 'Ask Cadelora is on', { size: 13, fw: 'sb', color: C.ink });
  tag(ec, 64 + Math.round(tt.width) + 10, 18, 'Beta', { h: 20, size: 9.5, mono: false, color: C.muted });
  T(ec, 64, 36, 'People in this workspace can ask about runs, queues, logs, and usage.', { size: 10.5, color: C.muted });
  toggle(ec, 1176 - 24 - 36, 26, true);
  T(ec, 0, 26, 'On', { size: 10.5, color: C.muted, w: 1176 - 24 - 36 - 10, align: 'RIGHT' });

  // What it can read
  var rd = cardBox(f, 'What it can read', 236, 256, 700, 232);
  T(rd, 18, 14, 'What it can read', { size: 12.5, fw: 'sb', color: C.ink });
  T(rd, 18, 33, 'The assistant can only read these sources.', { size: 10.5, color: C.muted });
  var reads = [
    ['Runs', 'Status, attempts, and timing.'],
    ['Logs', 'Run logs and error messages.'],
    ['Queue', 'Waiting, running, and failed counts.'],
    ['Usage', 'Worker-minutes and monthly limit.'],
    ['Docs', 'Cadelora help pages and product docs.']
  ];
  for (var i = 0; i < reads.length; i++) {
    var ry = 62 + i * 30;
    checkbox(rd, 18, ry + 1, true);
    T(rd, 44, ry, reads[i][0], { size: 11.5, fw: 'm', color: C.ink, lh: 16 });
    T(rd, 170, ry + 1, reads[i][1], { size: 10.5, color: C.muted, lh: 15 });
  }

  // Action permissions
  var ap = cardBox(f, 'Action permissions', 236, 500, 700, 232);
  T(ap, 18, 14, 'Action permissions', { size: 12.5, fw: 'sb', color: C.ink });
  T(ap, 18, 33, 'What the assistant can do without asking.', { size: 10.5, color: C.muted });
  var acts = [
    ['Viewing and answering', 'Always allowed when the assistant is on.', 'Allowed', C.success, 'check-circle'],
    ['Preview a replay', 'Shows what a replay would do. Nothing runs.', 'Allowed', C.success, 'check-circle'],
    ['Start a replay or test run', 'Needs approval from a workspace operator.', 'Needs approval', C.retry, 'clock'],
    ['Start a new run or pause a queue', 'Needs approval every time.', 'Needs approval', C.retry, 'clock']
  ];
  for (var a = 0; a < acts.length; a++) {
    var ay = 62 + a * 40;
    T(ap, 18, ay, acts[a][0], { size: 11.5, fw: 'm', color: C.ink, lh: 16 });
    T(ap, 18, ay + 16, acts[a][1], { size: 10, color: C.muted, w: 480, lh: 14 });
    var ch = chip(ap, 0, ay + 8, acts[a][2], acts[a][3], acts[a][4], { h: 22, size: 10 });
    ch.x = 700 - 18 - ch.width;
    if (a < acts.length - 1) hline(ap, 18, ay + 36, 664);
  }

  // What it can't do
  var cd = cardBox(f, 'What it can\'t do', 952, 256, 460, 232);
  T(cd, 18, 14, 'What it can\'t do', { size: 12.5, fw: 'sb', color: C.ink });
  T(cd, 18, 33, 'These limits are always on.', { size: 10.5, color: C.muted });
  var cants = [
    'Change billing, plans, or spend limits',
    'Delete runs, schedules, files, or the workspace',
    'Read file contents or secret values',
    'Invite people or change roles',
    'Act without the permissions below'
  ];
  for (var c = 0; c < cants.length; c++) {
    var cy = 62 + c * 30;
    svgIcon(cd, 'ban', 18, cy + 2, 13, C.muted);
    T(cd, 40, cy, cants[c], { size: 10.8, color: C.ink2, lh: 15 });
  }

  // Data and model
  var dm = cardBox(f, 'Data and model', 952, 500, 460, 232);
  T(dm, 18, 14, 'Data and model', { size: 12.5, fw: 'sb', color: C.ink });
  T(dm, 18, 33, 'How long conversations are kept and which model answers.', { size: 10.5, color: C.muted, w: 424, lh: 15 });
  T(dm, 18, 68, 'Keep conversations', { size: 11.5, fw: 'm', color: C.ink });
  input(dm, 280, 60, 162, '30 days', { h: 30, chevron: true, fill: C.sunken });
  T(dm, 18, 94, 'Conversations are deleted after 30 days.', { size: 10, color: C.muted });
  hline(dm, 18, 114, 424);
  T(dm, 18, 126, 'Quote log lines in answers', { size: 11.5, fw: 'm', color: C.ink });
  toggle(dm, 406, 122, true);
  T(dm, 18, 146, 'Secrets are removed before a log line is shown.', { size: 10, color: C.muted });
  hline(dm, 18, 168, 424);
  T(dm, 18, 182, 'Model provider', { size: 11.5, fw: 'm', color: C.ink });
  T(dm, 280, 182, 'OpenAI · US', { size: 11.5, fw: 'sb', color: C.ink });
  T(dm, 18, 202, 'Your data isn\'t used to train models.', { size: 10, color: C.muted });

  // Audit log
  var al = cardBox(f, 'Audit log', 236, 748, 1176, 84);
  T(al, 20, 16, 'Audit log', { size: 12.5, fw: 'sb', color: C.ink });
  T(al, 20, 36, 'Every question, answer, and action is recorded, including denied requests.', { size: 10.5, color: C.muted });
  T(al, 0, 16, 'Last entry 2 min ago · Claude viewed run_66e2…1b4d', { size: 10, color: C.muted, w: 1176 - 20, align: 'RIGHT' });
  T(al, 0, 36, 'View audit log →', { size: 11, fw: 'm', color: C.ink, w: 1176 - 20, align: 'RIGHT' });

  T(f, 236, 846, 'The assistant can\'t change billing or delete data, even with approval.', { size: 10.5, color: C.muted });
}
