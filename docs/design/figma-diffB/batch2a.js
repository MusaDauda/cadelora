// ================= BATCH 2A: CD-130, CD-131 =================
var BATCH2A = [
  'CD-130 · Schedule — Occurrence ledger',
  'CD-131 · Admit missed occurrence dialog'
];

function paintScheduleChromeB(f, activeTab) {
  sidebar(f, 'schedules');
  topbar(f, ['Acme Production', 'Schedules', 'nightly-settlement']);
  icon(f, 'arrow-left', 236, 67, 13, C.ink2, 2);
  T(f, 'Schedules', 256, 64, 12, 'Medium', C.ink2);
  T(f, '/', 318, 64, 12, 'Regular', C.strong);
  T(f, 'nightly-settlement', 330, 64, 12, 'Regular', C.muted);
  var tt = T(f, 'nightly-settlement', 236, 86, 19, 'Bold', C.ink);
  chip(f, 236 + Math.round(tt.width) + 14, 88, 'Active', 'success', 'check-circle');
  T(f, 'Cron 30 2 * * *  ·  America/New_York  ·  settlement.run v4  ·  Next run in 9h 12m  ·  2 in-flight runs pinned to v3', 236, 118, 11.5, 'Regular', C.muted);
  btnI(f, 1412 - 112, 86, 112, 32, 'Edit schedule', 'primary', 'sliders');
  btnI(f, 1412 - 112 - 10 - 110, 86, 110, 32, 'Export proof', 'default', 'download');
  btn(f, 1412 - 112 - 10 - 110 - 10 - 84, 86, 84, 32, 'Run now', 'default');
  return tabsRow(f, 236, 140, 1176, ['Overview', 'Upcoming & DST proof', 'Occurrence ledger', 'Versions', 'Alerts'], activeTab);
}

function paintOccurrenceLedger(f) {
  paintScheduleChromeB(f, 'Occurrence ledger');
  kpi(f, 236, 190, 285, 64, '139', 'Admitted this month');
  kpi(f, 533, 190, 285, 64, '3', 'Skipped — 1 DST gap · 1 misfire · 1 overflow', C.retry);
  kpi(f, 830, 190, 285, 64, '1', 'Blocked by spend cap', C.retry);
  kpi(f, 1127, 190, 285, 64, '99.3%', 'On time · p95 lateness 0.8s');

  var card = cardBox(f, 'Occurrence ledger table', 236, 268, 1176, 554);
  T(card, 'Occurrence ledger', 18, 12, 13, 'Semi Bold', C.ink);
  T(card, 'Every time this schedule was due — admitted, skipped, or blocked — with the policy that decided.', 18, 31, 10.5, 'Regular', C.muted);
  input(card, 868, 12, 170, 28, 'Search date or run…', { placeholder: true, icon: 'search', bg: C.sunken });
  select(card, 1046, 12, 112, 28, 'All states', { bg: C.sunken });
  tableHeaderRow(card, 0, 56, 1176, [[18, 'SCHEDULED FOR'], [232, 'DETECTED AT'], [362, 'LATENESS'], [450, 'STATE'], [634, 'POLICY APPLIED'], [800, 'RESULT'], [960, 'WHY?']]);

  var rows = [
    { d: 'Nov 28 · 02:30 EST', u: '07:30 UTC', det: '07:30:00', late: '0.4s', st: 'Admitted', key: 'success', ic: 'check-circle', pol: 'catch_up: 3', run: 'run_9f3k…c21a' },
    { d: 'Nov 27 · 02:30 EST', u: '07:30 UTC', det: '07:30:00', late: '0.6s', st: 'Admitted', key: 'success', ic: 'check-circle', pol: 'catch_up: 3', run: 'run_8c2e…41b0' },
    { d: 'Nov 26 · 02:30 EST', u: '07:30 UTC', det: '07:30:00', late: '0.5s', st: 'Admitted', key: 'success', ic: 'check-circle', pol: 'catch_up: 3', run: 'run_7a1d…9f02' },
    { d: 'Nov 25 · 02:30 EST', u: '07:30 UTC', det: '07:30:00', late: '0.7s', st: 'Admitted', key: 'success', ic: 'check-circle', pol: 'catch_up: 3', run: 'run_6f4b…2c77' },
    { d: 'Nov 24 · 02:30 EST', u: '07:30 UTC', det: '08:14:22', late: '44m 22s', st: 'Skipped — misfire', key: 'retry', ic: 'alert-triangle', pol: 'skip · paused', run: '—', exp: true },
    { d: 'Nov 23 · 02:30 EST', u: '07:30 UTC', det: '07:30:00', late: '0.3s', st: 'Admitted', key: 'success', ic: 'check-circle', pol: 'catch_up: 3', run: 'run_5d9a…8e14' },
    { d: 'Nov 22 · 02:30 EST', u: '07:30 UTC', det: '07:30:00', late: '0.5s', st: 'Admitted', key: 'success', ic: 'check-circle', pol: 'catch_up: 3', run: 'run_4e2c…77a9' },
    { d: 'Nov 21 · 02:30 EST', u: '07:30 UTC', det: '07:30:04', late: '4.1s', st: 'Blocked — spend cap', key: 'retry', ic: 'credit-card', pol: 'spend policy · invoices', run: 'Usage →', link: true },
    { d: 'Nov 20 · 02:30 EST', u: '07:30 UTC', det: '07:30:00', late: '0.5s', st: 'Admitted', key: 'success', ic: 'check-circle', pol: 'catch_up: 3', run: 'run_3b7f…1d40' }
  ];
  var y = 88;
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (r.exp) {
      rect(card, 0, y, 1176, 38, mix(C.card, C.retry, 0.06), 0);
      rect(card, 0, y, 3, 38, C.retry, 0);
    }
    T(card, r.d, 18, y + 4, 11, 'Medium', r.exp ? C.retry : C.ink, { h: 16 });
    T(card, r.u, 18, y + 19, 10, 'Mono', C.muted, { h: 14 });
    T(card, r.det, 232, y, 10.5, 'Mono', r.exp ? C.retry : C.ink2, { h: 38 });
    T(card, r.late, 362, y, 10.5, 'Mono', r.exp ? C.retry : C.ink2, { h: 38 });
    chip(card, 450, y + 8, r.st, r.key, r.ic, { h: 22, size: 10.5 });
    T(card, r.pol, 634, y, 10.5, 'Mono', C.ink2, { h: 38 });
    if (r.link) T(card, r.run, 800, y, 10.5, 'Semi Bold', C.retry, { h: 38 });
    else if (r.run === '—') T(card, '—', 800, y, 11, 'Regular', C.muted, { h: 38 });
    else T(card, r.run + ' ↗', 800, y, 10.5, 'Mono', C.ink, { h: 38 });
    if (r.exp) T(card, 'Why? ▴', 960, y, 10.5, 'Semi Bold', C.ink, { h: 38 });
    else T(card, '—', 960, y, 11, 'Regular', C.muted, { h: 38 });
    y += 38;
    if (r.exp) {
      var panel = frame(card, 'Why did not run', 18, y + 4, 1140, 76, C.sunken, 8, C.hair, 1, true);
      T(panel, "Why didn't it run?", 14, 8, 11.5, 'Semi Bold', C.ink);
      P(panel, 'The scheduler was paused from 02:00 to 08:00 UTC for maintenance. This 07:30 UTC occurrence was detected late (44m 22s) and policy skip applied — no catch-up run was created.', 14, 26, 780, 11, 'Regular', C.ink2, 145);
      btn(panel, 1140 - 14 - 196, 10, 196, 30, 'Admit missed occurrence now', 'primary', { size: 11.5 });
      T(panel, 'View pause history →', 0, 46, 10.5, 'Semi Bold', C.ink, { w: 1140 - 14, h: 20, align: 'RIGHT' });
      y += 76 + 8;
    }
    if (i < rows.length - 1) hline(card, 0, y, 1176);
  }
  hline(card, 0, 518, 1176);
  T(card, '142 occurrences in November · 3 skipped · 1 blocked · proof export included on every plan', 18, 518, 10.5, 'Regular', C.muted, { h: 36 });
  T(card, 'Download proof (CSV) →', 0, 518, 10.5, 'Semi Bold', C.ink, { w: 1176 - 18, h: 36, align: 'RIGHT' });

  T(f, 'Times shown in America/New_York with UTC below. Occurrence records and missed-run admission are included on every plan.', 236, 848, 11, 'Regular', C.muted);
}

function build130(page) {
  var f = screen(page, BATCH2A[0], 4);
  paintOccurrenceLedger(f);
}

function build131(page) {
  var f = screen(page, BATCH2A[1], 5);
  paintOccurrenceLedger(f);
  fullScrim(f, 0.78);

  var m = modalShell(f, 440, 170, 560, 568, 'Modal — Admit missed occurrence');
  T(m, 'MISSED OCCURRENCE · nightly-settlement', 24, 20, 10, 'Semi Bold', C.muted, { ls: 5 });
  iconButton(m, 560 - 24 - 28, 16, 28, 'x', C.ink2);
  T(m, 'Admit missed run now?', 24, 38, 18, 'Bold', C.ink);
  P(m, "This creates a run for an occurrence the scheduler skipped. It won't change the schedule or future occurrences.", 24, 68, 508, 11.5, 'Regular', C.muted, 150);
  hline(m, 0, 110, 560);

  var sum = frame(m, 'Occurrence summary', 24, 124, 512, 124, C.sunken, 9, C.hair, 1, true);
  var srows = [
    ['Scheduled for', 'Nov 24, 2026 · 02:30 EST (07:30 UTC)'],
    ['Detected at', '08:14:22 UTC · 44m 22s late'],
    ['Skip reason', 'Scheduler paused for maintenance · policy skip'],
    ['Handler', 'settlement.run v4 (current)']
  ];
  for (var i = 0; i < srows.length; i++) {
    T(sum, srows[i][0], 14, 12 + i * 26, 11, 'Regular', C.muted, { h: 22 });
    T(sum, srows[i][1], 120, 12 + i * 26, 11, i === 3 ? 'Regular' : 'Medium', C.ink2, { w: 378, h: 22 });
  }

  var q = frame(m, 'Quota impact', 24, 260, 512, 108, C.sunken, 9, C.hair, 1, true);
  T(q, 'Quota impact', 14, 12, 11.5, 'Semi Bold', C.ink);
  chip(q, 0, 10, 'Under spend cap', 'success', 'check-circle', { h: 22 }).x = 512 - 14 - 132;
  bar(q, 14, 46, 484, 6, 86, C.retry, '1A1A1A');
  T(q, 'Queue invoices · 21,600 of 25,000 worker-min used (86%)', 14, 58, 10.5, 'Medium', C.ink2);
  T(q, 'This run uses about 12 worker-min → 86.1% after admission. 3,388 min remain before the cap.', 14, 78, 10.5, 'Regular', C.muted);

  fieldLbl(m, 'TYPE ADMIT TO CONFIRM', 24, 386);
  inp(m, 24, 404, 512, 40, 'ADMIT', { focus: true, mono: true });
  T(m, 'A run is created immediately and attributed to you (Musa Adeyemi).', 24, 450, 10.5, 'Regular', C.muted);
  icon(m, 'info', 24, 476, 14, C.muted, 2);
  T(m, 'Missed-run admission and the occurrence ledger are included on every plan.', 44, 474, 10.5, 'Regular', C.muted);

  hline(m, 0, 502, 560);
  btn(m, 24, 518, 84, 34, 'Cancel', 'default');
  btnI(m, 560 - 24 - 164, 518, 164, 34, 'Admit occurrence', 'primary', 'check');
}
