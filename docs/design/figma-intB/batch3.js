// ================= BATCH 3: CD-162, CD-163 =================
var BATCH3 = [
  'CD-162 · Workers — Reset worker access',
  'CD-163 · Data status states'
];

function build162(page) {
  var f = newScreen(page, BATCH3[0], 6000);

  // Background: Workers
  sidebar(f, 'Workers');
  topbar(f, ['Acme Production', 'Workers']);
  screenHeader(f, 'Workers', 'Workers connected to Acme Production. 14 of 16 responding.', [
    { label: 'Add worker', v: 'secondary', icon: 'plus', w: 124 },
    { label: 'Reset worker access', v: 'danger', icon: 'refresh', w: 176 }
  ]);

  var metrics = [
    ['WORKERS', '16', 'Connected to this workspace'],
    ['RESPONDING', '14', 'Sending a signal in the last 30s'],
    ['STOPPED RESPONDING', '2', 'Runs will be released for retry'],
    ['ACTIVE RUNS', '42', 'Claimed by workers right now']
  ];
  for (var i = 0; i < metrics.length; i++) {
    statTile(f, 236 + i * 297, 160, 285, 72, metrics[i][0], metrics[i][1], metrics[i][2], i === 2 ? C.failed : C.ink);
  }

  var tc = cardBox(f, 'Workers table', 236, 248, 760, 414);
  T(tc, 20, 14, 'Connected workers', { size: 13, fw: 'sb', color: C.ink });
  T(tc, 20, 33, 'Workers claim runs from the queues you allow.', { size: 10.5, color: C.muted });
  T(tc, 0, 15, 'Last seen in UTC', { size: 10.5, color: C.muted, w: 760 - 20, align: 'RIGHT' });
  rect(tc, 0, 56, 760, 34, C.sunken);
  eyebrow(tc, 'WORKER', 20, 67);
  eyebrow(tc, 'STATUS', 170, 67);
  eyebrow(tc, 'QUEUES', 310, 67);
  eyebrow(tc, 'ACTIVE RUNS', 490, 67);
  eyebrow(tc, 'LAST SEEN', 620, 67);

  var rows = [
    ['w-01', 'default', 'Responding', C.success, 'check-circle', 'invoices, reports', '8', '2s ago'],
    ['w-02', 'default', 'Responding', C.success, 'check-circle', 'invoices, reports', '7', '3s ago'],
    ['w-03', 'default', 'Responding', C.success, 'check-circle', 'emails, webhooks', '5', '5s ago'],
    ['w-04', 'default', 'Responding', C.success, 'check-circle', 'invoices', '6', '2s ago'],
    ['w-05', 'reports', 'Stopped responding', C.failed, 'x-circle', 'reports', '3', '2m 14s ago'],
    ['w-06', 'default', 'Responding', C.success, 'check-circle', 'invoices, exports', '4', '4s ago']
  ];
  for (var r = 0; r < rows.length; r++) {
    var d = rows[r];
    var y = 90 + r * 48;
    T(tc, 20, y + 8, d[0], { size: 11.5, mono: true, color: C.ink, lh: 15 });
    T(tc, 20, y + 25, d[1], { size: 10, color: C.muted, lh: 14 });
    chip(tc, 170, y + 13, d[2], d[3], d[4], { h: 22, size: 10 });
    T(tc, 310, y, d[5], { size: 11, color: C.ink2, h: 48 });
    T(tc, 490, y, d[6], { size: 11.5, mono: true, color: C.ink, h: 48 });
    T(tc, 620, y, d[7], { size: 10.5, color: C.muted, h: 48 });
    if (r < rows.length - 1) hline(tc, 0, y + 48, 760);
  }
  hline(tc, 0, 378, 760);
  T(tc, 20, 378, 'Showing 6 of 16 workers', { size: 10.5, color: C.muted, h: 36 });
  T(tc, 236, 378, 'View all workers →', { size: 10.5, fw: 'm', color: C.ink, w: 760 - 20, h: 36, align: 'RIGHT' });

  // Recent resets
  var rr = cardBox(f, 'Recent resets', 1020, 248, 392, 280);
  T(rr, 16, 14, 'Recent resets', { size: 12.5, fw: 'sb', color: C.ink });
  T(rr, 16, 33, 'Worker lock resets in the last 30 days.', { size: 10.5, color: C.muted });
  var resets = [
    ['Nov 21, 14:02 UTC', '3 workers · 9 runs released', 'by ada@acme.dev'],
    ['Nov 12, 09:18 UTC', '1 worker · 2 runs released', 'by ops@acme.dev'],
    ['Oct 30, 16:40 UTC', '2 workers · 5 runs released', 'by ada@acme.dev']
  ];
  for (var q = 0; q < resets.length; q++) {
    var ry = 60 + q * 62;
    T(rr, 16, ry + 6, resets[q][0], { size: 11, fw: 'm', color: C.ink, lh: 15 });
    T(rr, 16, ry + 23, resets[q][1], { size: 10.5, color: C.ink2, lh: 14 });
    T(rr, 16, ry + 39, resets[q][2], { size: 10, color: C.muted, lh: 14 });
    if (q < resets.length - 1) hline(rr, 16, ry + 58, 360);
  }
  hline(rr, 0, 244, 392);
  T(rr, 16, 244, 'Every reset is recorded in the audit log.', { size: 10.5, color: C.muted, h: 36 });

  // What a reset does
  var wr = cardBox(f, 'What a reset does', 1020, 544, 392, 118);
  T(wr, 16, 14, 'What a reset does', { size: 12.5, fw: 'sb', color: C.ink });
  T(wr, 16, 38, 'Disconnects every worker in this workspace. Running runs are released and retried. Workers must reconnect before taking new work.', { size: 10.5, color: C.ink2, w: 360, lh: 15 });

  T(f, 236, 846, 'Workers must reconnect before taking new work. Resets are recorded in the audit log.', { size: 10.5, color: C.muted });
  T(f, 236, 846, 'View audit log →', { size: 10.5, fw: 'm', color: C.ink, w: 1176, align: 'RIGHT' });

  // Confirm modal
  scrim(f, 0.74);
  var m = modalBox(f, 420, 170, 600, 550, 'Modal — Reset worker access');
  eyebrow(m, 'WORKER ACCESS', 28, 22);
  iconBtn(m, 600 - 24 - 28, 18, 28, 'x', C.ink2);
  T(m, 28, 40, 'Reset worker access?', { size: 19, fw: 'b', color: C.ink, ls: -0.2 });
  T(m, 28, 70, '14 workers will be disconnected. 42 runs they claimed will be released and retried. Workers must reconnect before taking new work.', { size: 11.5, color: C.muted, w: 540, lh: 16 });
  hline(m, 0, 114, 600);

  var cc = card(m, 28, 128, 544, 112, { fill: C.sunken, border: C.hair, r: 9 });
  var cons = [
    ['x-circle', C.failed, '14 workers disconnected immediately'],
    ['refresh', C.running, '42 running runs stop at their next check-in and are retried'],
    ['check-circle', C.success, 'Finished runs, schedules, and files are kept']
  ];
  for (var c = 0; c < cons.length; c++) {
    svgIcon(cc, cons[c][0], 14, 16 + c * 30, 15, cons[c][1]);
    T(cc, 38, 14 + c * 30, cons[c][2], { size: 11, color: C.ink2, w: 490, lh: 16 });
  }
  svgIcon(m, 'alert-triangle', 28, 254, 14, C.retry);
  T(m, 50, 252, 'This can\'t be undone. The reset is recorded in the audit log.', { size: 10.5, color: C.ink2 });

  eyebrow(m, 'TYPE ACME PRODUCTION TO CONFIRM', 28, 292);
  input(m, 28, 310, 544, 'Acme Production', { focus: true, h: 40 });
  T(m, 28, 356, 'This confirms you want to reset access for every worker in Acme Production.', { size: 10.5, color: C.muted });

  eyebrow(m, 'REASON (OPTIONAL)', 28, 390);
  input(m, 28, 408, 544, 'Workers stopped responding', { h: 36, placeholder: true });
  T(m, 28, 448, 'Adds context for people reading the audit log later.', { size: 10, color: C.muted });

  hline(m, 0, 472, 600);
  btn(m, 310, 488, 'Cancel', { v: 'secondary', w: 84, h: 36 });
  btn(m, 402, 488, 'Reset worker access', { v: 'dangerSolid', w: 170, h: 36 });
}

function build163(page) {
  var f = newScreen(page, BATCH3[1], 7500);
  sidebar(f, '');
  topbar(f, ['Acme Production', 'Data status']);
  titleWithChip(f, 'Data status states', 'Component board', C.ink2, 'grid', 'How Cadelora shows the age, completeness, and certainty of every view.');
  rightActions(f, [{ label: 'How this works', v: 'secondary', icon: 'book', w: 138 }], 64);

  var states = [
    {
      label: 'Up to date', color: C.success, icon: 'check-circle', action: null,
      title: 'Up to date · Last updated 10:42:03 UTC',
      body: 'Live updates are on. New runs appear within 2 seconds.',
      when: 'Use when the view is current. Show the last updated time in UTC.'
    },
    {
      label: 'Out of date', color: C.retry, icon: 'clock', action: 'Refresh',
      title: 'Out of date · Data from 10:41:18 UTC',
      body: 'Live updates are paused. Refresh to see the latest state.',
      when: 'Use when live updates stop. Keep the data visible, show its age, and offer refresh.'
    },
    {
      label: 'Partly loaded', color: C.unknown, icon: 'layers', action: 'Load remaining',
      title: 'Partly loaded · Showing 500 of 1,284 runs',
      body: 'One source is still loading. Load the rest to see all runs.',
      when: 'Use when some results are missing. Say how many loaded and what is still coming.'
    },
    {
      label: 'Unknown', color: C.unknown, icon: 'help-circle', action: 'View details',
      title: 'Unknown · Last checked 10:40:12 UTC',
      body: 'We couldn\'t confirm the result. We\'ll keep checking and update this page.',
      when: 'Use when we can\'t confirm an outcome. Don\'t show 0 or success.'
    },
    {
      label: 'Changed since you opened', color: C.running, icon: 'alert-circle', action: 'Reload latest',
      title: 'Changed since you opened · Updated 10:41:52 UTC',
      body: 'Version 8 was saved by Diego 12 seconds ago. Reload to see the latest before you save.',
      when: 'Use when someone else saved a change first. Show both versions and block blind overwrites.'
    },
    {
      label: 'No access', color: C.cancelled, icon: 'lock', action: 'Request access',
      title: 'No access · View only',
      body: 'You don\'t have permission to view logs or payloads. Ask a workspace owner for access.',
      when: 'Use when a role can\'t see part of a page. Don\'t reveal hidden data.'
    }
  ];

  for (var i = 0; i < states.length; i++) {
    var s = states[i];
    var col = i % 2, row = Math.floor(i / 2);
    var x = 236 + col * 600;
    var y = 148 + row * 216;
    var c = cardBox(f, 'State/' + s.label, x, y, 576, 200);
    chip(c, 18, 16, s.label, s.color, s.icon, { h: 24, size: 10.5 });
    T(c, 0, 21, 'EXAMPLE', { size: 9.5, fw: 'sb', color: C.muted, ls: 1.1, w: 576 - 18, align: 'RIGHT' });
    var b = card(c, 18, 56, 540, 80, { fill: mix(s.color, C.card, 0.08), border: mix(s.color, C.card, 0.28), r: 8 });
    svgIcon(b, s.icon, 14, 16, 18, s.color);
    T(b, 42, 12, s.title, { size: 11.5, fw: 'sb', color: C.ink, w: 480, lh: 16 });
    T(b, 42, 31, s.body, { size: 10.5, color: C.ink2, w: s.action ? 360 : 480, lh: 15 });
    if (s.action) {
      var bw = btnW(s.action, 10.5);
      btn(b, 540 - 14 - bw, 26, s.action, { v: 'secondary', w: bw, h: 28, size: 10.5 });
    }
    T(c, 18, 152, s.when, { size: 10.5, color: C.muted, w: 540, lh: 15 });
  }

  // Right-align EXAMPLE labels by adding after creation: easiest to redo via overlay? We'll instead rely on a helper below.
  T(f, 236, 852, 'Use these labels in the console, exports, and the status page. Each state shows a timestamp when the data was last known.', { size: 10.5, color: C.muted });
}
