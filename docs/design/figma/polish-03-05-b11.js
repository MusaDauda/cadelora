/* Batch 11 — Page 05: CD-045..CD-047 Run now confirm, Pause confirm, Schedules empty */
var page = figma.root.children.find(function (p) { return p.name === '05 - Flow 03: Schedules'; });
await figma.setCurrentPageAsync(page);
await loadFonts();

/* ============================ CD-045 · Run now confirm ============================ */
(function () {
  var root = newScreen(page, 'CD-045 · Run now confirm', 8);
  scheduleHeader(root, 'Overview');
  scheduleOverviewBody(root);
  var f = modalFrame(root, 520, 360, { y: 270 });
  modalHeader(f, 520, 'Run Payroll export now?', 'Creates 1 run immediately. The schedule stays unchanged.');
  var sum = card(f, 24, 120, 472, 100, { fill: C.sunken, border: '#242424', r: 10 });
  var rows = [['Task', 'Generate payroll · v2.4.1'], ['Queue', 'payments · 2 waiting'], ['Next scheduled run', 'Thu, Dec 17 · 02:30 EST']];
  for (var i = 0; i < rows.length; i++) {
    var y = 14 + i * 26;
    T(sum, 16, y, rows[i][0], { size: 11, color: C.muted, lh: 16 });
    T(sum, 0, y, rows[i][1], { size: 11, fw: 'm', color: C.ink2, w: 456, align: 'RIGHT', lh: 16 });
  }
  svgIcon(f, 'info', 24, 240, 14, C.muted);
  T(f, 46, 239, 'The run counts as 1 run toward your monthly limit.', { size: 12, color: C.muted, lh: 16 });
  modalFooter(f, 520, 360, { label: 'Run now', v: 'primary', icon: 'play' }, { label: 'Cancel', v: 'secondary' });
})();

/* ============================ CD-046 · Pause schedule ============================ */
(function () {
  var root = newScreen(page, 'CD-046 · Pause schedule', 9);
  scheduleHeader(root, 'Overview');
  scheduleOverviewBody(root);
  var f = modalFrame(root, 520, 360, { y: 270 });
  modalHeader(f, 520, 'Pause Payroll export?', 'No new runs will start while paused. 1 running run will finish.');
  var sum = card(f, 24, 120, 472, 100, { fill: C.sunken, border: '#242424', r: 10 });
  var rows = [['Next run', 'Thu, Dec 17 · 02:30 EST'], ['Running now', '1 run'], ['Missed runs while paused', 'Recorded, not replayed']];
  for (var i = 0; i < rows.length; i++) {
    var y = 14 + i * 26;
    T(sum, 16, y, rows[i][0], { size: 11, color: C.muted, lh: 16 });
    T(sum, 0, y, rows[i][1], { size: 11, fw: 'm', color: C.ink2, w: 456, align: 'RIGHT', lh: 16 });
  }
  svgIcon(f, 'info', 24, 240, 14, C.muted);
  T(f, 46, 239, 'You can resume at any time. The schedule keeps its settings and version.', { size: 12, color: C.muted, lh: 16 });
  modalFooter(f, 520, 360, { label: 'Pause schedule', v: 'primary', icon: 'pause' }, { label: 'Keep active', v: 'secondary' });
})();

/* ============================ CD-047 · Schedules — Empty ============================ */
(function () {
  var root = newScreen(page, 'CD-047 · Schedules — Empty', 10);
  sidebar(root, 'Schedules');
  topbar(root, { crumbs: [{ label: 'Schedules', icon: 'calendar' }] });
  pageHeader(root, 'Schedules', 'Recurring runs in Acme Production. Times show in each schedule\'s time zone.', [
    { label: 'Import cron', icon: 'upload', v: 'secondary' },
    { label: 'Create your first schedule', icon: 'plus', v: 'primary' }
  ]);
  var ec = card(root, 236, 148, 1176, 236, { fill: C.card, border: C.hair, r: 10 });
  var tile = card(ec, 588, 32, 48, 48, { fill: '#141414', border: '#242424', r: 12 });
  svgIcon(tile, 'calendar-clock', 12, 12, 24, C.ink2);
  T(ec, 0, 96, 'No schedules yet', { size: 20, fw: 'sb', color: C.ink, ls: -0.2, lh: 28, w: 1176, align: 'CENTER' });
  T(ec, 0, 132, 'Run a task on a schedule. Cadelora handles retries, time zones, and daylight saving changes.', { size: 13, color: C.ink2, lh: 20, w: 1176, align: 'CENTER' });
  T(ec, 0, 180, 'Read the scheduling guide', { size: 12, fw: 'sb', color: C.ink2, lh: 16, w: 1176, align: 'CENTER' });

  T(root, 236, 412, 'Start from a template', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  var tpl = [
    { icon: 'receipt', title: 'Daily report', desc: 'Run a report every morning at 06:00 UTC.', cron: '0 6 * * *' },
    { icon: 'refresh', title: 'Hourly sync', desc: 'Sync data every hour at :15.', cron: '15 * * * *' },
    { icon: 'mail', title: 'Weekday digest', desc: 'Send a digest at 08:00 on weekdays.', cron: '0 8 * * 1-5' }
  ];
  for (var i = 0; i < tpl.length; i++) {
    var c = card(root, 236 + i * 397, 444, 381, 216, { fill: C.card, border: C.hair, r: 10 });
    var it = card(c, 16, 16, 32, 32, { fill: '#141414', border: '#242424', r: 8 });
    svgIcon(it, tpl[i].icon, 8, 8, 16, C.ink2);
    T(c, 16, 60, tpl[i].title, { size: 15, fw: 'sb', color: C.ink, lh: 20 });
    T(c, 16, 86, tpl[i].desc, { size: 12, color: C.ink2, lh: 18, w: 349 });
    var cw = card(c, 16, 126, 168, 32, { fill: C.sunken, border: '#242424', r: 8 });
    T(cw, 12, 8, tpl[i].cron, { size: 12, mono: true, color: C.ink2, lh: 16 });
    btn(c, 16, 170, 'Use template', { h: 32, v: 'secondary', icon: 'plus', size: 12 });
  }
  var hc = card(root, 236, 692, 1176, 96, { fill: C.card, border: C.hair, r: 10 });
  var ht = card(hc, 16, 28, 40, 40, { fill: '#141414', border: '#242424', r: 10 });
  svgIcon(ht, 'book-open', 10, 10, 20, C.ink2);
  T(hc, 72, 22, 'How scheduling works', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(hc, 72, 48, 'Schedules use the time zone you choose and show how daylight saving changes affect future runs.', { size: 12, color: C.ink2, lh: 16 });
  T(hc, 0, 40, '3 min read', { size: 11, color: C.muted, w: 1144, align: 'RIGHT', lh: 16 });
})();
