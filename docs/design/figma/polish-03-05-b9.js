/* Batch 9 — Page 05: CD-037..CD-040 Schedules list + create wizard */
var page = figma.root.children.find(function (p) { return p.name === '05 - Flow 03: Schedules'; });
await figma.setCurrentPageAsync(page);
clearPage(page);
await loadFonts();

function schedShell(root, crumbs, title, sub, actions) {
  sidebar(root, 'Schedules');
  topbar(root, { crumbs: crumbs || [{ label: 'Schedules', icon: 'calendar' }] });
  pageHeader(root, title || 'Schedules', sub || 'Recurring runs in Acme Production. Times show in each schedule\'s time zone.', actions);
}
function stepper(root, y, active) {
  var steps = ['Basics', 'Frequency & timezone', 'Review'];
  var xs = [236, 426, 696];
  for (var i = 0; i < 3; i++) {
    var done = i + 1 < active, on = i + 1 === active;
    var c = card(root, xs[i], y, 24, 24, { fill: done ? mix(C.success, C.card, 0.12) : (on ? C.ink : C.card), border: done ? mix(C.success, C.card, 0.30) : (on ? C.ink : C.strong), r: 12 });
    if (done) svgIcon(c, 'check', 5, 5, 14, C.success);
    else T(c, 0, 4, String(i + 1), { size: 12, fw: 'sb', color: on ? '#0A0A0A' : C.muted, w: 24, align: 'CENTER', lh: 16 });
    var lab = T(root, xs[i] + 34, y + 2, steps[i], { size: 13, fw: on ? 'sb' : 'm', color: on ? C.ink : (done ? C.ink2 : C.muted), lh: 20 });
    if (i < 2) {
      var endX = xs[i] + 34 + Math.ceil(lab.width);
      rect(root, endX + 14, y + 11.5, xs[i + 1] - 14 - (endX + 14), 1, C.hair);
    }
  }
}
function wizardFooter(root, primaryLabel, summary, icon) {
  rect(root, 236, 836, 1176, 64, C.sunken, { name: 'Wizard footer' });
  hline(root, 236, 836, 1176, C.hair);
  btn(root, 260, 852, 'Back', { h: 32, v: 'ghost', icon: 'arrow-left', size: 12 });
  T(root, 236, 856, summary, { size: 12, color: C.muted, w: 1176, align: 'CENTER', lh: 16 });
  var p = btn(root, 0, 852, primaryLabel, { h: 32, v: 'primary', icon: icon || 'arrow-right', size: 12 });
  p.x = 1412 - 24 - p.width;
  return p;
}

/* ============================ CD-037 · Schedules list ============================ */
(function () {
  var root = newScreen(page, 'CD-037 · Schedules list', 0);
  schedShell(root, null, 'Schedules', 'Recurring runs in Acme Production. Times show in each schedule\'s time zone.', [
    { label: 'Import cron', icon: 'upload', v: 'secondary' }, { label: 'Create schedule', icon: 'plus', v: 'primary' }
  ]);
  kpiCard(root, 236, 148, 381, { label: 'Active schedules', value: '7', sub: '1 needs attention · 1 paused', right: '9 total' });
  kpiCard(root, 633, 148, 381, { label: 'Next run', value: 'in 20h 48m', sub: 'Payroll export · Thu, Dec 17 · 02:30 EST' });
  kpiCard(root, 1030, 148, 381, { label: 'Success rate', value: '97.2%', sub: 'Last 30 days', right: '35 of 36 runs' });
  tabs(root, 236, 256, [{ label: 'All', count: 9 }, { label: 'Active', count: 7 }, { label: 'Needs attention', count: 1 }, { label: 'Paused', count: 1 }], 'All');
  inputField(root, 900, 252, 176, 'Filter schedules…', { icon: 'search', h: 32, placeholder: true, fill: '#0A0A0A', border: '#242424' });
  selectField(root, 1084, 252, 122, 'All owners', { h: 32, fill: '#0A0A0A', border: '#242424' });
  selectField(root, 1214, 252, 150, 'All time zones', { h: 32, icon: 'globe', fill: '#0A0A0A', border: '#242424' });
  iconBtn(root, 1380, 252, 'more', { size: 32, iconSize: 16 });

  var tc = card(root, 236, 302, 1176, 556, { fill: C.card, border: C.hair, r: 10, clip: true });
  rect(tc, 0, 0, 1176, 36, C.sunken); hline(tc, 0, 36, 1176, C.hair);
  T(tc, 20, 10, 'Schedule', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(tc, 370, 10, 'Status', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(tc, 530, 10, 'Next run', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(tc, 760, 10, 'Last run', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(tc, 970, 10, 'Version', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(tc, 1020, 10, 'Owner', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  var rows = [
    ['Payroll export', 'Every day at 02:30', 'success', 'Active', 'Thu, Dec 17 · 02:30 EST', 'in 20h 48m', 'Wed, Dec 16 · 07:30 UTC', 'Succeeded · 42.8s', 'v4', 'PR', 'Priya Raman'],
    ['Invoice reminders', 'Every hour at :15', 'success', 'Active', 'Today · 11:15 UTC', 'in 33m', 'Today · 10:15 UTC', 'Succeeded · 2.1s', 'v2', 'PR', 'Priya Raman'],
    ['Usage report', 'Every day at 06:00', 'success', 'Active', 'Thu, Dec 17 · 06:00 UTC', 'in 19h 18m', 'Wed, Dec 16 · 06:00 UTC', 'Succeeded · 12.4s', 'v3', 'DW', 'Dana Whitfield'],
    ['Trial expiry check', 'Every day at 07:30', 'success', 'Active', 'Thu, Dec 17 · 07:30 UTC', 'in 20h 48m', 'Wed, Dec 16 · 07:30 UTC', 'Succeeded · 1.8s', 'v1', 'MO', 'Musa Okafor'],
    ['Weekly digest', 'Every Monday at 08:00', 'success', 'Active', 'Mon, Dec 21 · 08:00 UTC', 'in 4d 21h', 'Mon, Dec 14 · 08:00 UTC', 'Succeeded · 6.2s', 'v2', 'PR', 'Priya Raman'],
    ['Card expiry sync', 'Every 6 hours', 'success', 'Active', 'Today · 12:00 UTC', 'in 1h 18m', 'Today · 06:00 UTC', 'Succeeded · 9.4s', 'v1', 'JL', 'Jordan Lee'],
    ['Cleanup temp files', 'Every day at 03:00', 'success', 'Active', 'Thu, Dec 17 · 03:00 UTC', 'in 16h 18m', 'Wed, Dec 16 · 03:00 UTC', 'Succeeded · 4.1s', 'v2', 'DW', 'Dana Whitfield'],
    ['Retry failed payouts', 'Every 15 minutes', 'retry', 'Needs attention', 'Today · 10:45 UTC', 'in 3m', 'Today · 10:30 UTC', 'Failed · 4.8s', 'v3', 'PR', 'Priya Raman'],
    ['Legacy CSV import', 'Weekdays at 17:00', 'cancelled', 'Paused', '—', 'Paused', 'Tue, Dec 15 · 17:00 UTC', 'Succeeded · 18.2s', 'v1', 'MO', 'Musa Okafor']
  ];
  for (var i = 0; i < rows.length; i++) {
    var d = rows[i], ry = 36 + i * 52;
    hline(tc, 0, ry, 1176, '#161616');
    T(tc, 20, ry + 7, d[0], { size: 13, fw: 'sb', color: C.ink, lh: 20 });
    T(tc, 20, ry + 27, d[1], { size: 11, color: C.muted, lh: 16 });
    runChip(tc, 370, ry + 14, d[2], d[3], { h: 24, icon: d[2] === 'cancelled' ? 'pause' : (d[2] === 'success' ? 'check-circle' : 'alert-triangle') });
    T(tc, 530, ry + 7, d[4], { size: 12, fw: 'm', color: d[4] === '—' ? C.muted : C.ink2, lh: 16 });
    T(tc, 530, ry + 26, d[5], { size: 11, color: d[5] === 'in 3m' ? C.retry : C.muted, lh: 16 });
    T(tc, 760, ry + 7, d[6], { size: 11, mono: true, color: C.ink2, lh: 16 });
    T(tc, 760, ry + 26, d[7], { size: 11, color: d[7].indexOf('Failed') === 0 ? C.failed : C.muted, lh: 16 });
    T(tc, 970, ry + 16, d[8], { size: 11, mono: true, color: C.ink2, lh: 16 });
    avatar(tc, 1020, ry + 14, 24, d[9], {});
    T(tc, 1052, ry + 18, d[10], { size: 12, color: C.ink2, lh: 16 });
    svgIcon(tc, 'more', 1140, ry + 18, 16, C.muted);
  }
  var fy = 36 + rows.length * 52;
  hline(tc, 0, fy, 1176, C.hair);
  T(tc, 20, fy + 18, 'Showing 1–9 of 9 schedules · 7 active · 1 needs attention · 1 paused', { size: 11, color: C.muted, lh: 16 });
  T(tc, 0, fy + 18, 'Updated 10:42 UTC', { size: 11, color: C.muted, w: 1156, align: 'RIGHT', lh: 16 });
})();

/* ============================ CD-038 · Create schedule — basics ============================ */
(function () {
  var root = newScreen(page, 'CD-038 · Create schedule — basics', 1);
  schedShell(root, [{ label: 'Schedules', icon: 'calendar' }, { label: 'New schedule' }], 'Create schedule', 'Run a task on a schedule. You can change it later.', []);
  stepper(root, 148, 1);
  var fc = card(root, 236, 196, 760, 612, { fill: C.card, border: C.hair, r: 10 });
  T(fc, 24, 22, 'STEP 1 OF 3', { size: 11, fw: 'sb', color: C.muted, ls: 0.8, lh: 16 });
  T(fc, 24, 42, 'Basics', { size: 18, fw: 'sb', color: C.ink, ls: -0.2, lh: 24 });
  T(fc, 24, 72, 'Name the schedule and choose what it runs.', { size: 12, color: C.muted, lh: 16 });
  fieldLabel(fc, 24, 112, 'Schedule name', { color: C.ink2 });
  inputField(fc, 24, 134, 712, 'Payroll export', { h: 40, name: 'Input · Schedule name' });
  T(fc, 24, 182, 'Shown in the schedule list and run history.', { size: 11, color: C.muted, lh: 16 });
  fieldLabel(fc, 24, 218, 'Task', { color: C.ink2 });
  selectField(fc, 24, 240, 712, 'Generate payroll · v2.4.1', { h: 40, hint: 'Queue payments' });
  T(fc, 24, 288, 'Runs the task with the input below.', { size: 11, color: C.muted, lh: 16 });
  fieldLabel(fc, 24, 324, 'Queue', { color: C.ink2 });
  selectField(fc, 24, 346, 712, 'payments · 2 waiting', { h: 40 });
  T(fc, 24, 394, 'Runs wait in this queue until a worker is free.', { size: 11, color: C.muted, lh: 16 });
  fieldLabel(fc, 24, 430, 'Input', { color: C.ink2 });
  T(fc, 0, 430, 'Valid JSON', { size: 11, fw: 'm', color: C.success, w: 736, align: 'RIGHT', lh: 16 });
  var ed = card(fc, 24, 454, 712, 128, { fill: C.sunken, border: '#242424', r: 10 });
  var lines = ['{', '  "period": "2026-12",', '  "currency": "USD",', '  "include_contractors": false', '}'];
  for (var i = 0; i < lines.length; i++) {
    T(ed, 14, 16 + i * 20, String(i + 1), { size: 12, mono: true, color: '#5E5E5E', lh: 20, w: 22, align: 'RIGHT' });
    T(ed, 50, 16 + i * 20, lines[i], { size: 12, mono: true, color: C.ink2, lh: 20 });
  }
  T(fc, 24, 594, 'You can edit the input before each scheduled run.', { size: 11, color: C.muted, lh: 16 });
  wizardFooter(root, 'Continue to frequency', 'Step 1 of 3 · Basics');

  var ac = card(root, 1020, 196, 392, 204, { fill: C.card, border: C.hair, r: 10 });
  T(ac, 20, 16, 'At a glance', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  var rows = [['Name', 'Payroll export'], ['Task', 'Generate payroll · v2.4.1'], ['Queue', 'payments'], ['Input', '3 fields']];
  for (var r = 0; r < rows.length; r++) {
    T(ac, 20, 52 + r * 32, rows[r][0], { size: 11, color: C.muted, lh: 16 });
    T(ac, 0, 52 + r * 32, rows[r][1], { size: 11, fw: 'm', color: C.ink2, w: 372, align: 'RIGHT', lh: 16 });
  }
  var wc = card(root, 1020, 416, 392, 232, { fill: C.card, border: C.hair, r: 10 });
  T(wc, 20, 16, 'What happens next', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  var steps = [['Set frequency and time zone', 'Pick how often it runs and where.'], ['Review daylight saving changes', 'Check skipped and repeated times.'], ['Create the schedule', 'Nothing is saved until you finish.']];
  for (var s = 0; s < steps.length; s++) {
    var sy = 54 + s * 56;
    var num = card(wc, 20, sy, 24, 24, { fill: '#141414', border: '#242424', r: 12 });
    T(num, 0, 4, String(s + 1), { size: 11, fw: 'sb', color: C.ink2, w: 24, align: 'CENTER', lh: 16 });
    T(wc, 56, sy - 1, steps[s][0], { size: 12, fw: 'sb', color: C.ink, lh: 16 });
    T(wc, 56, sy + 19, steps[s][1], { size: 11, color: C.muted, lh: 16 });
  }
  var hc = card(root, 1020, 664, 392, 144, { fill: C.card, border: C.hair, r: 10 });
  T(hc, 20, 16, 'Need a cron instead?', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(hc, 20, 48, 'Choose Custom cron on the next step and paste an expression. We show the next runs before you save.', { size: 12, color: C.ink2, lh: 18, w: 352 });
  T(hc, 20, 108, 'Cron syntax guide', { size: 12, fw: 'sb', color: C.ink2, lh: 16 });
})();

/* ============================ CD-039 · Create schedule — frequency & timezone ============================ */
(function () {
  var root = newScreen(page, 'CD-039 · Create schedule — frequency & timezone', 2);
  schedShell(root, [{ label: 'Schedules', icon: 'calendar' }, { label: 'New schedule' }], 'Create schedule', 'Set when the schedule runs and which time zone it follows.', []);
  stepper(root, 148, 2);
  var fc = card(root, 236, 196, 760, 612, { fill: C.card, border: C.hair, r: 10 });
  T(fc, 24, 22, 'STEP 2 OF 3', { size: 11, fw: 'sb', color: C.muted, ls: 0.8, lh: 16 });
  T(fc, 24, 42, 'Frequency & timezone', { size: 18, fw: 'sb', color: C.ink, ls: -0.2, lh: 24 });
  T(fc, 24, 72, 'Runs follow the local time zone, including clock changes.', { size: 12, color: C.muted, lh: 16 });
  fieldLabel(fc, 24, 112, 'Frequency', { color: C.ink2 });
  segmented(fc, 24, 136, ['Hourly', 'Daily', 'Weekly', 'Monthly', 'Custom'], 'Daily', { equal: 136 });
  fieldLabel(fc, 24, 192, 'Start time', { color: C.ink2 });
  inputField(fc, 24, 214, 200, '02:30', { h: 40, icon: 'clock', mono: true, name: 'Input · Start time' });
  selectField(fc, 240, 214, 496, 'America/New_York (UTC−5)', { h: 40, icon: 'search', hint: 'EST' });
  T(fc, 24, 262, 'New York switches between EST (UTC−5) and EDT (UTC−4).', { size: 11, color: C.muted, lh: 16 });
  fieldLabel(fc, 24, 302, 'Days', { color: C.ink2 });
  T(fc, 0, 302, 'Every day', { size: 11, color: C.muted, w: 736, align: 'RIGHT', lh: 16 });
  var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  for (var d = 0; d < days.length; d++) {
    var dc = card(fc, 24 + d * 102, 326, 94, 36, { fill: '#1A1A1A', border: C.strong, r: 8 });
    T(dc, 0, 10, days[d], { size: 12, fw: 'sb', color: C.ink, w: 94, align: 'CENTER', lh: 16 });
  }
  fieldLabel(fc, 24, 382, 'Ends', { color: C.ink2 });
  segmented(fc, 24, 406, ['Never', 'On a date'], 'Never', { equal: 140 });
  T(fc, 24, 448, 'Runs continue until you pause or delete the schedule.', { size: 11, color: C.muted, lh: 16 });
  var nx = card(fc, 24, 486, 712, 104, { fill: C.sunken, border: '#242424', r: 10 });
  svgIcon(nx, 'calendar-clock', 16, 16, 18, C.ink2);
  T(nx, 42, 14, 'Next 3 runs', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  var nr = ['Thu, Dec 17 · 02:30 EST (07:30 UTC)', 'Fri, Dec 18 · 02:30 EST (07:30 UTC)', 'Sat, Dec 19 · 02:30 EST (07:30 UTC)'];
  for (var n = 0; n < nr.length; n++) T(nx, 42, 40 + n * 20, nr[n], { size: 11, color: C.ink2, lh: 16 });
  wizardFooter(root, 'Continue to review', 'Step 2 of 3 · Frequency & timezone');

  var ac = card(root, 1020, 196, 392, 196, { fill: C.card, border: C.hair, r: 10 });
  T(ac, 20, 16, 'At a glance', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(ac, 20, 52, 'Every day at 02:30', { size: 16, fw: 'sb', color: C.ink, lh: 24 });
  T(ac, 20, 82, 'America/New_York · EST (UTC−5)', { size: 12, color: C.ink2, lh: 16 });
  hline(ac, 20, 112, 352, C.hair);
  T(ac, 20, 126, 'Next run', { size: 11, color: C.muted, lh: 16 });
  T(ac, 20, 146, 'Thu, Dec 17 at 02:30 EST (07:30 UTC)', { size: 12, fw: 'm', color: C.ink2, lh: 16 });
  var cc = card(root, 1020, 408, 392, 208, { fill: C.card, border: C.hair, r: 10 });
  T(cc, 20, 16, 'Daylight saving', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(cc, 20, 48, 'New York moves clocks forward on Mar 14, 2027 and back on Nov 7, 2027. You will preview both on the next step.', { size: 12, color: C.ink2, lh: 18, w: 352 });
  T(cc, 20, 136, 'Skipped times run at the next valid minute.', { size: 11, color: C.muted, lh: 16 });
  T(cc, 20, 158, 'Repeated times run once.', { size: 11, color: C.muted, lh: 16 });
  var tc = card(root, 1020, 632, 392, 144, { fill: C.card, border: C.hair, r: 10 });
  T(tc, 20, 16, 'Time zone help', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(tc, 20, 48, 'Runs use the schedule\'s time zone, not your browser\'s. The next runs above show both local time and UTC.', { size: 12, color: C.ink2, lh: 18, w: 352 });
})();

/* ============================ CD-040 · Create schedule — DST preview ============================ */
(function () {
  var root = newScreen(page, 'CD-040 · Create schedule — DST preview', 3);
  schedShell(root, [{ label: 'Schedules', icon: 'calendar' }, { label: 'New schedule' }], 'Create schedule', 'Review the schedule and how it handles daylight saving changes.', []);
  stepper(root, 148, 3);
  var fc = card(root, 236, 196, 760, 612, { fill: C.card, border: C.hair, r: 10 });
  T(fc, 24, 22, 'STEP 3 OF 3', { size: 11, fw: 'sb', color: C.muted, ls: 0.8, lh: 16 });
  T(fc, 24, 42, 'Review & DST preview', { size: 18, fw: 'sb', color: C.ink, ls: -0.2, lh: 24 });
  T(fc, 24, 72, 'Check the details before creating the schedule.', { size: 12, color: C.muted, lh: 16 });
  var sum = card(fc, 24, 104, 712, 148, { fill: C.sunken, border: '#242424', r: 10 });
  T(sum, 16, 14, 'Schedule', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  T(sum, 0, 14, 'Edit', { size: 11, fw: 'sb', color: C.ink2, w: 696, align: 'RIGHT', lh: 16 });
  var srows = [['Name', 'Payroll export'], ['Task', 'Generate payroll · v2.4.1 · payments'], ['Frequency', 'Every day at 02:30'], ['Time zone', 'America/New_York · EST (UTC−5)'], ['Ends', 'Never']];
  for (var i = 0; i < srows.length; i++) {
    var sy = 38 + i * 21;
    T(sum, 16, sy, srows[i][0], { size: 11, color: C.muted, lh: 16 });
    T(sum, 140, sy, srows[i][1], { size: 11, fw: 'm', color: C.ink2, lh: 16 });
  }
  T(fc, 24, 272, 'Daylight saving preview (2027)', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(fc, 24, 296, 'Times shown in America/New_York and UTC.', { size: 11, color: C.muted, lh: 16 });
  var dt = card(fc, 24, 322, 712, 196, { fill: C.card, border: C.hair, r: 10, clip: true });
  rect(dt, 0, 0, 712, 32, C.sunken); hline(dt, 0, 32, 712, C.hair);
  T(dt, 16, 8, 'Local date', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(dt, 172, 8, 'Local time', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(dt, 312, 8, 'UTC time', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(dt, 420, 8, 'Outcome', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  var drows = [
    ['Sat, Mar 13, 2027', '02:30 EST', '07:30 UTC', 'success', 'Runs as scheduled'],
    ['Sun, Mar 14, 2027', '02:30 to 03:00 EDT', '07:00 UTC', 'retry', 'Skipped time · runs at 03:00'],
    ['Mon, Mar 15, 2027', '02:30 EDT', '06:30 UTC', 'success', 'Runs as scheduled'],
    ['Sun, Nov 7, 2027', '02:30 EDT', '06:30 UTC', 'info', 'Runs once · second 02:30 skipped']
  ];
  for (var d = 0; d < drows.length; d++) {
    var ry = 32 + d * 40;
    hline(dt, 0, ry, 712, '#161616');
    T(dt, 16, ry + 12, drows[d][0], { size: 11, fw: 'm', color: C.ink2, lh: 16 });
    T(dt, 172, ry + 12, drows[d][1], { size: 11, color: C.ink2, lh: 16 });
    T(dt, 312, ry + 12, drows[d][2], { size: 11, mono: true, color: C.ink2, lh: 16 });
    runChip(dt, 420, ry + 8, drows[d][3], drows[d][4], { h: 24 });
  }
  var note = card(fc, 24, 534, 712, 60, { fill: C.sunken, border: '#242424', r: 10 });
  svgIcon(note, 'info', 14, 20, 14, C.muted);
  T(note, 38, 12, '2 clock changes in 2027 affect this schedule.', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  T(note, 38, 32, 'Skipped times run at the next valid minute; repeated times run once.', { size: 11, color: C.ink2, lh: 16 });
  wizardFooter(root, 'Create schedule', 'Step 3 of 3 · Every day at 02:30', 'check');

  var ac = card(root, 1020, 196, 392, 236, { fill: C.card, border: C.hair, r: 10 });
  T(ac, 20, 16, 'At a glance', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(ac, 20, 50, 'Every day', { size: 20, fw: 'sb', color: C.ink, ls: -0.2, lh: 28 });
  T(ac, 20, 82, 'at 02:30 · America/New_York', { size: 12, color: C.ink2, lh: 16 });
  hline(ac, 20, 112, 352, C.hair);
  var arows = [['Next run', 'Thu, Dec 17 · 07:30 UTC'], ['Runs per week', '7'], ['Task', 'Generate payroll · v2.4.1']];
  for (var a = 0; a < arows.length; a++) {
    T(ac, 20, 128 + a * 32, arows[a][0], { size: 11, color: C.muted, lh: 16 });
    T(ac, 0, 128 + a * 32, arows[a][1], { size: 11, fw: 'm', color: C.ink2, w: 372, align: 'RIGHT', lh: 16 });
  }
  var nc = card(root, 1020, 448, 392, 180, { fill: C.card, border: C.hair, r: 10 });
  T(nc, 20, 16, 'After you create it', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  var notes = ['Runs appear in Runs and on the schedule Runs tab.', 'Pause or edit any time from the schedule.', 'Paused schedules do not use worker minutes.'];
  for (var n = 0; n < notes.length; n++) {
    svgIcon(nc, 'check', 20, 54 + n * 34, 14, C.success);
    T(nc, 42, 53 + n * 34, notes[n], { size: 11, color: C.ink2, lh: 16, w: 330 });
  }
  var hc = card(root, 1020, 644, 392, 132, { fill: C.card, border: C.hair, r: 10 });
  T(hc, 20, 16, 'Need a different time?', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(hc, 20, 48, 'Go back to change the time or time zone. Nothing is saved until you create the schedule.', { size: 12, color: C.ink2, lh: 18, w: 352 });
})();
