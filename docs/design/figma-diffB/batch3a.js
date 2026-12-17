// ================= BATCH 3A: CD-134, CD-135 =================
var BATCH3A = [
  'CD-134 · Batch ledger',
  'CD-135 · Batch — Replay failed only dialog'
];

function paintBatchLedger(f) {
  sidebar(f, 'batches');
  topbar(f, ['Acme Production', 'Batches', 'batch_4f2a…9c10']);
  icon(f, 'arrow-left', 236, 67, 13, C.ink2, 2);
  T(f, 'Batches', 256, 64, 12, 'Medium', C.ink2);
  T(f, '/', 310, 64, 12, 'Regular', C.strong);
  T(f, 'batch_4f2a…9c10', 322, 64, 12, 'Regular', C.muted);

  var tt = T(f, 'Invoice run — November', 236, 84, 19, 'Bold', C.ink);
  chip(f, 236 + Math.round(tt.width) + 14, 86, 'Completed with failures', 'retry', 'alert-triangle');
  T(f, 'batch_4f2a…9c10  ·  Handler invoice.render v12  ·  Queue invoices  ·  Created by maya@acme.dev  ·  Nov 28 09:58 UTC  ·  10,000 members  ·  1 attempt', 236, 116, 11.5, 'Regular', C.muted);
  btnI(f, 1412 - 158, 84, 158, 32, 'Replay failed only', 'primary', 'refresh');
  btnI(f, 1412 - 158 - 10 - 118, 84, 118, 32, 'Export results', 'default', 'download');

  // Summary card
  var s = cardBox(f, 'Batch summary', 236, 150, 1176, 124);
  donut(s, 20, 18, 88, [{ v: 0.9995, c: C.success }, { v: 0.0005, c: C.failed }], 11);
  T(s, '99.95%', 20, 47, 11, 'Bold', C.ink, { w: 88, h: 16, align: 'CENTER' });
  T(s, 'complete', 20, 64, 8, 'Regular', C.muted, { w: 88, h: 12, align: 'CENTER' });
  rect(s, 132, 18, 1, 88, C.hair, 0);
  var counts = [
    ['9,995', 'Succeeded', '99.95%', C.ink],
    ['5', 'Failed', '0.05%', C.failed],
    ['0', 'Unknown effects', 'none to resolve', C.unknown],
    ['0', 'Cancelled', '—', C.cancelled]
  ];
  for (var i = 0; i < counts.length; i++) {
    var cx = 154 + i * 128;
    T(s, counts[i][0], cx, 30, 17, 'Bold', counts[i][3]);
    T(s, counts[i][1], cx, 55, 10.5, 'Medium', C.ink2);
    T(s, counts[i][2], cx, 71, 9.5, 'Regular', C.muted);
  }
  rect(s, 668, 18, 1, 88, C.hair, 0);
  fieldLbl(s, 'THROUGHPUT', 690, 22);
  T(s, '142 runs/s avg · peak 168', 690, 38, 12, 'Semi Bold', C.ink);
  var tv = [12, 18, 26, 34, 42, 50, 58, 62, 68, 66, 70, 64, 68, 62, 66, 60, 52, 40, 28, 16, 8, 4];
  for (var b = 0; b < tv.length; b++) rect(s, 690 + b * 10, 94 - Math.round(tv[b] * 0.36), 6, Math.round(tv[b] * 0.36), b > 16 ? '2A2A2A' : C.ink2, 1);
  T(s, 'Completed in 4m 12s · ETA 0s', 690, 98, 10, 'Regular', C.muted);
  rect(s, 930, 18, 1, 88, C.hair, 0);
  fieldLbl(s, 'FINAL STATE', 950, 22);
  T(s, 'All 10,000 members settled', 950, 38, 12, 'Semi Bold', C.ink);
  T(s, '0 running · 0 queued · 0 retrying', 950, 58, 10.5, 'Regular', C.muted);
  T(s, 'Validation: 10,000 rows accepted · 0 rejected', 950, 76, 10.5, 'Regular', C.muted);
  T(s, 'View schema report →', 950, 96, 10.5, 'Semi Bold', C.ink);

  // Failure clusters
  var cl = cardBox(f, 'Failure clusters', 236, 290, 576, 202);
  T(cl, 'Failure clusters', 18, 14, 13, 'Semi Bold', C.ink);
  T(cl, 'Grouped by error class from worker reports.', 18, 33, 10.5, 'Regular', C.muted);
  chip(cl, 0, 12, '5 failed', 'failed', 'x-circle', { h: 22 }).x = 576 - 18 - 88;
  var clrows = [
    { ic: 'x-circle', col: C.failed, t: 'Upstream 429 — Billing provider rate limit', sub: '4 members · first 10:01:14 · last 10:01:19 · retry after 30s', tag: 'retryable', tagCol: C.ink2 },
    { ic: 'alert-triangle', col: C.retry, t: 'Schema validation — Missing field `period`', sub: '1 member · #004230 · fix the input before replaying', tag: 'needs fix', tagCol: C.retry },
    { ic: 'shield', col: C.muted, t: 'Unknown effects — 0 members', sub: 'Unknown effects go to Effects for review first — never blind-replayed.', tag: 'none', tagCol: C.muted }
  ];
  for (var c = 0; c < clrows.length; c++) {
    var cr = clrows[c];
    var cy = 54 + c * 46;
    if (c > 0) hline(cl, 0, cy, 576);
    icon(cl, cr.ic, 18, cy + 14, 14, cr.col, 2);
    T(cl, cr.t, 40, cy + 8, 11.5, 'Semi Bold', c === 2 ? C.ink2 : C.ink, { w: 440, h: 16 });
    T(cl, cr.sub, 40, cy + 25, 10, 'Regular', C.muted, { w: 470, h: 14 });
    tag(cl, 0, cy + 13, cr.tag, { mono: false, color: cr.tagCol }).x = 576 - 18 - 64;
  }

  // Throughput chart
  var th = cardBox(f, 'Throughput & ETA', 828, 290, 584, 202);
  T(th, 'Throughput & ETA', 18, 14, 13, 'Semi Bold', C.ink);
  T(th, 'Admissions and completions per 30 seconds.', 18, 33, 10.5, 'Regular', C.muted);
  chip(th, 0, 12, 'Complete', 'success', 'check-circle', { h: 22 }).x = 584 - 18 - 102;
  hline(th, 18, 68, 548, '1F1F1F');
  hline(th, 18, 94, 548, '1F1F1F');
  hline(th, 18, 122, 548, '2A2A2A');
  var vals = [8, 16, 24, 30, 38, 46, 54, 62, 68, 74, 78, 76, 80, 78, 74, 76, 70, 62, 50, 36, 22, 12, 6, 3];
  for (var v = 0; v < vals.length; v++) {
    var bh = Math.round(vals[v] * 0.84);
    rect(th, 18 + v * 23, 122 - bh, 15, bh, v > 18 ? '242424' : '3A3A3A', 2);
  }
  T(th, '09:58', 18, 128, 9.5, 'Mono', C.muted);
  T(th, '10:00', 180, 128, 9.5, 'Mono', C.muted);
  T(th, '10:02', 342, 128, 9.5, 'Mono', C.muted);
  T(th, '10:04', 504, 128, 9.5, 'Mono', C.muted);
  T(th, 'peak 168/s', 0, 60, 9.5, 'Mono', C.muted, { w: 584 - 18, h: 12, align: 'RIGHT' });
  miniStat(th, 18, 152, 150, 'AVG', '142 runs/s');
  miniStat(th, 190, 152, 210, 'WORKER-MIN', '1,284 of 1,500 est.');
  miniStat(th, 420, 152, 140, 'DURATION', '4m 12s');

  // Members table
  var mt = cardBox(f, 'Members', 236, 508, 1176, 344);
  T(mt, 'Members', 18, 12, 13, 'Semi Bold', C.ink);
  T(mt, '10,000 total · filtered to failed', 18, 31, 10.5, 'Regular', C.muted);
  input(mt, 822, 12, 200, 28, 'Search members…', { placeholder: true, icon: 'search', bg: C.sunken });
  select(mt, 1030, 12, 128, 28, 'Failed · 5', { bg: C.sunken });
  tableHeaderRow(mt, 0, 54, 1176, [[18, 'MEMBER'], [130, 'BUSINESS KEY'], [330, 'STATE'], [440, 'OUTCOME'], [700, 'EFFECT'], [860, 'ARTIFACT'], [960, 'RUN']]);
  var rows = [
    ['#004182', 'inv_2026_11_4182', 'Failed', 'upstream 429 after 3 attempts', 'run_5a2c…e01'],
    ['#004196', 'inv_2026_11_4196', 'Failed', 'upstream 429 after 3 attempts', 'run_6b3d…f12'],
    ['#004201', 'inv_2026_11_4201', 'Failed', 'upstream 429 after 3 attempts', 'run_7c4e…a23'],
    ['#004218', 'inv_2026_11_4218', 'Failed', 'upstream 429 after 3 attempts', 'run_8d5f…b34'],
    ['#004230', 'inv_2026_11_4230', 'Failed', 'schema: missing `period`', 'run_9e6a…c45']
  ];
  for (var r = 0; r < rows.length; r++) {
    var ry = 86 + r * 44;
    T(mt, rows[r][0], 18, ry, 11.5, 'Mono', C.ink, { h: 44 });
    T(mt, rows[r][1], 130, ry, 11, 'Mono', C.ink2, { h: 44 });
    chip(mt, 330, ry + 11, rows[r][2], 'failed', 'x-circle', { h: 22, size: 10.5 });
    T(mt, rows[r][3], 440, ry, 11, r === 4 ? 'Regular' : 'Regular', r === 4 ? C.retry : C.ink2, { h: 44 });
    T(mt, 'none created', 700, ry, 10.5, 'Regular', C.muted, { h: 44 });
    T(mt, '—', 860, ry, 11, 'Regular', C.muted, { h: 44 });
    T(mt, rows[r][4] + ' ↗', 960, ry, 10.5, 'Mono', C.ink, { h: 44 });
    if (r < rows.length - 1) hline(mt, 0, ry + 44, 1176);
  }
  hline(mt, 0, 306, 1176);
  T(mt, 'Showing 5 failed members · 9,995 succeeded members are hidden and will not re-run.', 18, 306, 10.5, 'Regular', C.muted, { h: 38 });
  T(mt, 'Export results (CSV / JSON) →', 0, 306, 10.5, 'Semi Bold', C.ink, { w: 1176 - 18, h: 38, align: 'RIGHT' });
}

function build134(page) {
  var f = screen(page, BATCH3A[0], 8);
  paintBatchLedger(f);
}

function build135(page) {
  var f = screen(page, BATCH3A[1], 9);
  paintBatchLedger(f);
  fullScrim(f, 0.78);

  var m = modalShell(f, 420, 150, 600, 572, 'Modal — Replay failed only');
  T(m, 'BATCH · batch_4f2a…9c10', 24, 20, 10, 'Mono', C.muted, { ls: 2 });
  iconButton(m, 600 - 24 - 28, 16, 28, 'x', C.ink2);
  T(m, 'Replay 5 failed runs?', 24, 38, 18, 'Bold', C.ink);
  T(m, 'Only the 5 failed members will run again. Succeeded and cancelled members are skipped.', 24, 68, 11.5, 'Regular', C.muted);
  hline(m, 0, 102, 600);

  var rc = frame(m, 'Replay receipt preview', 24, 116, 552, 152, C.sunken, 9, C.hair, 1, true);
  var rws = [
    ['check-circle', C.success, '5 failed runs will be replayed', '4 upstream 429 · 1 schema validation'],
    ['minus-circle', C.muted, '9,995 succeeded runs will be skipped', 'Succeeded work is never run twice — business keys stay intact.'],
    ['minus-circle', C.muted, '0 cancelled runs · 0 unknown effects', 'Nothing needs resolution in Effects before replaying.'],
    ['shield', C.ink2, 'Business keys: 0 conflicts', 'If a key already succeeded, it is skipped and shown in the receipt.']
  ];
  for (var i = 0; i < rws.length; i++) {
    var y = 12 + i * 33;
    icon(rc, rws[i][0], 14, y + 3, 14, rws[i][1], 2);
    T(rc, rws[i][2], 38, y, 11.5, 'Semi Bold', C.ink, { h: 16 });
    T(rc, rws[i][3], 38, y + 16, 10, 'Regular', C.muted, { h: 14 });
  }

  var wn = frame(m, 'Schema warning', 24, 280, 552, 44, mix(C.card, C.retry || C.retry, 0.06), 8, mix(C.card, C.retry, 0.28), 1, true);
  icon(wn, 'alert-triangle', 12, 14, 15, C.retry, 2);
  T(wn, '1 member failed schema validation (missing `period`). Replaying it will fail again unless the input is fixed.', 34, 0, 10.5, 'Regular', C.ink2, { w: 506, h: 44 });

  fieldLbl(m, 'TYPE REPLAY 5 TO CONFIRM', 24, 342);
  inp(m, 24, 360, 552, 42, 'REPLAY 5', { focus: true, mono: true });
  T(m, 'Replay starts immediately. You can abort from the progress page.', 24, 410, 10.5, 'Regular', C.muted);
  icon(m, 'info', 24, 438, 14, C.muted, 2);
  T(m, 'Replay failed only and exports are included on every plan.', 44, 436, 10.5, 'Regular', C.muted);

  hline(m, 0, 500, 600);
  T(m, 'Uses about 60 worker-min · 1,500 min remain', 24, 518, 10.5, 'Regular', C.muted, { w: 290, h: 36 });
  btn(m, 600 - 24 - 152 - 10 - 84, 518, 84, 36, 'Cancel', 'default');
  btn(m, 600 - 24 - 152, 518, 152, 36, 'Replay 5 failed', 'primary');
}
