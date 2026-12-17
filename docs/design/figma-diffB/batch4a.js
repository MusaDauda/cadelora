// ================= BATCH 4A: CD-138, CD-139 =================
var BATCH4A = [
  'CD-138 · Incident tools — Fence epoch',
  'CD-139 · Rotate epoch wizard'
];

function paintIncidentTools(f) {
  sidebar(f, 'settings');
  topbar(f, ['Acme Production', 'Settings', 'Incident tools']);
  header(f, 'Incident tools', 'Quarantine workers and rotate the fence epoch during failover or a suspected split-brain. Owner and Admin only.', [
    { label: 'Failover runbook ↗', variant: 'secondary', w: 142 },
    { label: 'Rotate fence epoch', variant: 'primary', w: 158 }
  ]);
  settingsTabsB(f, 'Incident tools', 124);

  // Current epoch card
  var ec = cardBox(f, 'Current epoch', 236, 176, 760, 176);
  fieldLbl(ec, 'CURRENT EPOCH', 20, 16);
  T(ec, 'Epoch 4', 20, 32, 28, 'Bold', C.ink);
  chip(ec, 154, 40, 'Active', 'success', 'check-circle', { h: 24 });
  T(ec, 'Rotated Nov 12, 2026 · 16 days ago by Musa Adeyemi', 20, 74, 10.5, 'Regular', C.muted);
  P(ec, 'Every attempt and effect authorization carries the epoch it was issued under. Rotating makes every older worker stale.', 20, 96, 350, 11, 'Regular', C.ink2, 145);
  chip(ec, 20, 138, 'Owner + step-up required to rotate', 'cancelled', 'lock', { h: 22, size: 10.5 });

  fieldLbl(ec, 'ACTIVE LEASES BY EPOCH', 404, 16);
  var lrows = [['e-4', 100, '14 leases', C.ink2, C.ink2], ['e-3', 0, '0 leases', C.muted, C.muted]];
  for (var i = 0; i < lrows.length; i++) {
    T(ec, lrows[i][0], 404, 38 + i * 24, 10.5, 'Mono', C.ink2, { h: 16 });
    bar(ec, 440, 43 + i * 24, 160, 6, lrows[i][1], lrows[i][3], '1A1A1A');
    T(ec, lrows[i][2], 0, 38 + i * 24, 10.5, 'Mono', lrows[i][4], { w: 760 - 20, h: 16, align: 'RIGHT' });
  }
  fieldLbl(ec, 'WORKERS BY EPOCH', 404, 96);
  var wrows = [['e-4', 87, '13 enrolled', C.ink2], ['e-3', 13, '2 stale', C.retry]];
  for (var j = 0; j < wrows.length; j++) {
    T(ec, wrows[j][0], 404, 118 + j * 22, 10.5, 'Mono', C.ink2, { h: 16 });
    bar(ec, 440, 123 + j * 22, 160, 6, wrows[j][1], wrows[j][3], '1A1A1A');
    T(ec, wrows[j][2], 0, 118 + j * 22, 10.5, 'Mono', wrows[j][3], { w: 760 - 20, h: 16, align: 'RIGHT' });
  }
  T(ec, '2 workers quarantined · their completions are rejected', 404, 162, 9.5, 'Regular', C.muted);

  // Failover readiness
  var fr = cardBox(f, 'Failover readiness', 1012, 176, 400, 176);
  T(fr, 'Failover readiness', 18, 14, 13, 'Semi Bold', C.ink);
  var ready = [
    ['Last restore drill', 'Nov 3, 2026 · passed in 14m', 'Passed', C.success],
    ['Epoch age', '16 days', 'Within 30d', C.success],
    ['Worker version skew', 'v2.4.1 (3) · v2.4.3 (12)', '1 minor behind', C.retry],
    ['Last DR test', 'Staging · 6 days ago', 'Staging', C.muted]
  ];
  for (var r = 0; r < ready.length; r++) {
    T(fr, ready[r][0], 18, 36 + r * 28, 9.5, 'Regular', C.muted);
    T(fr, ready[r][1], 18, 48 + r * 28, 10.5, 'Regular', C.ink2);
    T(fr, ready[r][2], 0, 36 + r * 28, 10, 'Mono', ready[r][3], { w: 400 - 18, h: 14, align: 'RIGHT' });
  }
  T(fr, 'Run staging drill →', 18, 156, 10.5, 'Semi Bold', C.ink);
  tag(fr, 400 - 18 - 68, 153, 'Enterprise', { mono: false, color: C.muted });

  // Quarantine banner
  var qb = frame(f, 'Quarantine banner', 236, 368, 1176, 52, mix(C.card, C.retry, 0.06), 10, mix(C.card, C.retry, 0.28), 1, true);
  icon(qb, 'alert-triangle', 16, 18, 16, C.retry, 2);
  T(qb, '2 workers on epoch 3 are quarantined — their completions are rejected and their leases were released. Re-enroll them to resume work.', 42, 0, 11.5, 'Regular', C.ink2, { w: 960, h: 52 });
  T(qb, 'View quarantined workers →', 0, 0, 11, 'Semi Bold', C.ink, { w: 1176 - 18, h: 52, align: 'RIGHT' });

  // Workers table
  var wt = cardBox(f, 'Workers & leases', 236, 436, 1176, 388);
  T(wt, 'Workers & leases', 18, 12, 13, 'Semi Bold', C.ink);
  T(wt, 'Active leases by epoch and worker enrollment. Telemetry as of 10:42:03 UTC.', 18, 31, 10.5, 'Regular', C.muted);
  chip(wt, 860, 15, 'Live · as of 10:42:03', 'success', 'pulse', { h: 22, size: 10.5 });
  select(wt, 1040, 12, 118, 28, 'All epochs', { bg: C.sunken });
  tableHeaderRow(wt, 0, 56, 1176, [[18, 'WORKER'], [190, 'EPOCH'], [290, 'STATUS'], [530, 'ACTIVE LEASES'], [670, 'LAST HEARTBEAT'], [850, 'VERSION'], [990, 'ACTION']]);
  var rows = [
    { w: 'w-07', e: 'e-4', st: 'Active', k: 'success', ic: 'check-circle', l: '2 leases', hb: '2s ago', v: 'v2.4.3', act: 'Quarantine' },
    { w: 'w-05', e: 'e-4', st: 'Active', k: 'success', ic: 'check-circle', l: '3 leases', hb: '4s ago', v: 'v2.4.3', act: 'Quarantine' },
    { w: 'w-11', e: 'e-4', st: 'Draining', k: 'cancelled', ic: 'clock', l: '1 lease', hb: '9s ago', v: 'v2.4.1', act: 'Quarantine' },
    { w: 'w-02', e: 'e-4', st: 'Active', k: 'success', ic: 'check-circle', l: '0 leases', hb: '1m ago', v: 'v2.4.1', act: 'Quarantine' },
    { w: 'w-08', e: 'e-4', st: 'Active', k: 'success', ic: 'check-circle', l: '1 lease', hb: '3s ago', v: 'v2.4.3', act: 'Quarantine' },
    { w: 'w-14', e: 'e-3', st: 'Quarantined — stale epoch', k: 'failed', ic: 'ban', l: '0 leases', hb: '3h ago', v: 'v2.4.1', act: 'Re-enroll' },
    { w: 'w-16', e: 'e-3', st: 'Quarantined — stale epoch', k: 'failed', ic: 'ban', l: '0 leases', hb: '3h ago', v: 'v2.4.1', act: 'Re-enroll' }
  ];
  for (var w = 0; w < rows.length; w++) {
    var d = rows[w];
    var y = 88 + w * 38;
    T(wt, d.w, 18, y, 11.5, 'Mono', d.e === 'e-3' ? C.ink2 : C.ink, { h: 38 });
    T(wt, d.e, 190, y, 10.5, 'Mono', d.e === 'e-3' ? C.failed : C.ink2, { h: 38 });
    chip(wt, 290, y + 8, d.st, d.k, d.ic, { h: 22, size: 10.5 });
    T(wt, d.l, 530, y, 10.5, 'Mono', C.ink2, { h: 38 });
    T(wt, d.hb, 670, y, 10.5, 'Regular', C.muted, { h: 38 });
    T(wt, d.v, 850, y, 10.5, 'Mono', C.muted, { h: 38 });
    btn(wt, 990, y + 7, d.act === 'Re-enroll' ? 84 : 90, 24, d.act, d.act === 'Re-enroll' ? 'primary' : 'default', { size: 10.5, r: 6 });
    if (w < rows.length - 1) hline(wt, 0, y + 38, 1176);
  }
  hline(wt, 0, 354, 1176);
  T(wt, 'Showing 7 of 15 workers · 14 active leases on epoch e-4 · 0 stale completions accepted in the last hour', 18, 354, 10.5, 'Regular', C.muted, { h: 34 });
  T(wt, 'Quarantine by worker ID →', 0, 354, 10.5, 'Semi Bold', C.ink, { w: 1176 - 18, h: 34, align: 'RIGHT' });

  icon(f, 'info', 236, 841, 14, C.muted, 2);
  T(f, 'Rotating the epoch fences every worker from the previous epoch. It does not copy data or change your database.', 256, 839, 11, 'Regular', C.muted);
  T(f, 'Read the failover runbook ↗', 0, 839, 11, 'Semi Bold', C.ink, { w: 1412, h: 16, align: 'RIGHT' });
}

function build138(page) {
  var f = screen(page, BATCH4A[0], 12);
  paintIncidentTools(f);
}

function build139(page) {
  var f = screen(page, BATCH4A[1], 13);
  paintIncidentTools(f);
  fullScrim(f, 0.8);

  var m = modalShell(f, 340, 85, 760, 730, 'Modal — Rotate epoch wizard');
  T(m, 'INCIDENT TOOLS · ROTATE FENCE EPOCH', 28, 20, 10, 'Semi Bold', C.muted, { ls: 5 });
  iconButton(m, 760 - 24 - 28, 16, 28, 'x', C.ink2);
  T(m, 'Rotate fence epoch', 28, 38, 18, 'Bold', C.ink);
  P(m, 'Fences every worker from the previous epoch. It does not copy data or change your database.', 28, 68, 640, 11.5, 'Regular', C.muted, 150);
  hline(m, 0, 100, 760);
  stepper(m, 28, 112, 704, ['Quiesce', 'Rotate', 'Verify'], 1);

  // Impact card
  var ic = frame(m, 'Impact preview', 28, 150, 440, 224, C.sunken, 9, C.hair, 1, true);
  T(ic, 'Impact preview', 14, 12, 11.5, 'Semi Bold', C.ink);
  tag(ic, 440 - 14 - 82, 10, 'e-4 → e-5', { mono: true, size: 10, h: 22 });
  var items = [
    ['shield', C.ink2, '14 active leases on epoch e-4 will be fenced. Their workers\u2019 next completion is rejected as stale.'],
    ['users', C.ink2, '3 workers must re-enroll before claiming new work: w-11, w-14 and w-16.'],
    ['refresh', C.ink2, 'Runs held by fenced leases return to their queues and are re-dispatched under epoch e-5.'],
    ['help-circle', C.unknown, 'Effects with unconfirmed receipts become unknown and appear in Effects — 0 expected from current leases.'],
    ['info', C.muted, 'No data is copied, restored or deleted.']
  ];
  var iy = 40;
  for (var i = 0; i < items.length; i++) {
    icon(ic, items[i][0], 14, iy + 1, 14, items[i][1], 2);
    var tx = P(ic, items[i][2], 36, iy, 388, 10.5, 'Regular', C.ink2, 140);
    iy += Math.max(16, tx.height) + 6;
  }

  // Quiesce recap
  var qr = frame(m, 'Quiesce recap', 28, 386, 440, 40, C.sunken, 8, C.hair, 1, true);
  icon(qr, 'check-circle', 12, 13, 14, C.success, 2);
  T(qr, 'Quiesce applied — dispatch paused for 60s in all queues.', 34, 0, 11, 'Regular', C.ink2, { w: 396, h: 40 });

  fieldLbl(m, 'TYPE ROTATE EPOCH TO CONFIRM', 28, 442);
  inp(m, 28, 460, 440, 42, 'ROTATE EPOCH', { focus: true, mono: true });
  T(m, 'This cannot be undone. The previous epoch can never be reused.', 28, 510, 10.5, 'Regular', C.muted);

  var su = frame(m, 'Step-up', 28, 536, 440, 48, C.sunken, 8, C.hair, 1, true);
  icon(su, 'lock', 12, 17, 14, C.ink2, 2);
  T(su, 'Step-up required — confirm with your passkey or authenticator when you submit.', 34, 0, 10.5, 'Regular', C.ink2, { w: 316, h: 48 });
  tag(su, 360, 13, 'Passkey', { mono: false, color: C.ink2, h: 22 });

  icon(m, 'info', 28, 600, 14, C.muted, 2);
  T(m, 'Audit receipt will include actor, reason, lease count, worker count and timestamp.', 48, 598, 10.5, 'Regular', C.muted, { w: 420, h: 30 });

  // Right card
  var rc = frame(m, 'After rotation', 492, 150, 240, 432, C.sunken, 10, C.hair, 1, true);
  T(rc, 'After rotation', 14, 14, 12.5, 'Semi Bold', C.ink);
  var b1 = frame(rc, 'Old epoch', 14, 44, 84, 48, C.card, 7, C.hair, 1, true);
  T(b1, 'CURRENT', 8, 8, 8, 'Semi Bold', C.muted, { ls: 5 });
  T(b1, 'e-4', 8, 23, 13, 'Mono', C.ink);
  T(rc, '→', 104, 57, 16, 'Regular', C.muted);
  var b2 = frame(rc, 'New epoch', 128, 44, 84, 48, mix(C.card, C.focus, 0.08), 7, mix(C.card, C.focus, 0.4), 1, true);
  T(b2, 'NEW', 8, 8, 8, 'Semi Bold', C.focus, { ls: 5 });
  T(b2, 'e-5', 8, 23, 13, 'Mono', C.ink);
  var ar = [
    ['Old epoch', 'e-4 · permanently retired'],
    ['New epoch', 'e-5 · all new leases'],
    ['Workers to re-enroll', '3 (w-11, w-14, w-16)'],
    ['Leases fenced', '14'],
    ['Rollback', 'Not available — rotation is monotonic']
  ];
  for (var a = 0; a < ar.length; a++) {
    T(rc, ar[a][0], 14, 112 + a * 44, 9.5, 'Regular', C.muted);
    T(rc, ar[a][1], 14, 127 + a * 44, 10.5, 'Regular', C.ink2, { w: 212, h: 28 });
  }
  hline(rc, 14, 344, 212);
  P(rc, 'The audit receipt is written before dispatch resumes.', 14, 356, 212, 10, 'Regular', C.muted, 140);

  hline(m, 0, 640, 760);
  T(m, 'Step 2 of 3 · Rotate', 28, 660, 11, 'Regular', C.muted, { h: 36 });
  btn(m, 760 - 28 - 126 - 10 - 72, 660, 72, 36, 'Back', 'default');
  btnI(m, 760 - 28 - 126, 660, 126, 36, 'Rotate epoch', 'danger', 'refresh');
}
