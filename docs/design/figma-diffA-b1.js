// Batch 1: CD-109..CD-113 Effects
function effectTable(f, rows, y, h, cols) {
  var c = card(f, 236, y, 1176, h, { fill: C.card, border: C.hair, r: 10 });
  // header
  var hh = 38;
  card(c, 0, 0, 1176, hh, { fill: C.sunken, border: false, r: 0 });
  hline(c, 0, hh, 1176, C.hair);
  checkbox(c, 16, 11, false);
  var heads = [['EFFECT KEY', 48], ['RUN', 244], ['TENANT', 376], ['HANDLER', 486], ['FENCE', 610], ['STATUS', 672], ['IMPACT', 826], ['AGE', 1012]];
  for (var i = 0; i < heads.length; i++) T(c, heads[i][1], 13, heads[i][0], { size: 9.5, fw: 'sb', color: C.muted, ls: 0.8 });
  var rh = 54;
  for (var r = 0; r < rows.length; r++) {
    var row = rows[r];
    var ry = hh + r * rh;
    if (r > 0) hline(c, 0, ry, 1176, C.hair);
    checkbox(c, 16, ry + 19, false);
    T(c, 48, ry + 18, row.key, { size: 11, mono: true, color: C.ink });
    T(c, 244, ry + 18, row.run, { size: 10.5, mono: true, color: C.ink2 });
    T(c, 376, ry + 18, row.tenant, { size: 11.5, color: C.ink2 });
    T(c, 486, ry + 18, row.handler, { size: 10.5, mono: true, color: C.ink2 });
    T(c, 610, ry + 18, row.fence, { size: 10.5, mono: true, color: C.muted });
    var chipMap = {
      unknown: ['Unknown', C.retry, 'alert-circle'],
      applied: ['Confirmed applied', C.success, 'check-circle'],
      absent: ['Confirmed absent', C.cancelled, 'minus'],
      replaying: ['Replaying', C.running, 'refresh']
    };
    var cm = chipMap[row.status];
    chip(c, 672, ry + 15, cm[0], cm[1], cm[2], { size: 10, h: 24, pad: 8 });
    T(c, 826, ry + 18, row.impact, { size: 11, color: row.impactStrong ? C.ink : C.ink2 });
    T(c, 1012, ry + 18, row.age, { size: 11, color: C.muted });
    if (row.status === 'unknown') {
      btn(c, 1108, ry + 13, 'Resolve', { h: 28, size: 11, pad: 10 });
    } else {
      T(c, 1108, ry + 18, 'View', { size: 11, fw: 'm', color: C.ink2 });
      svgIcon(c, 'chevron-right', 1144, ry + 20, 12, C.muted);
    }
  }
  return c;
}

function draw109(f) {
  sidebar(f, 'Effects');
  topbar(f, ['Acme Production', 'Effects']);
  pageHead(f, 'Effects', 'Prove what happened. Resolve unknown effects without guessing.');
  btn(f, 1412 - 118, 64, 'Export CSV', { h: 32, size: 12, icon: 'download' });
  // explainer callout
  var co = callout(f, 236, 122, 1176, 52, C.retry, 'info', 'If a worker disappears mid-call, we mark the effect unknown and won\'t re-run it until a person confirms what happened.', '', { tint: 0.07 });
  T(co, 1176 - 16 - 146, 18, 'How resolution works →', { size: 11, fw: 'm', color: C.retry });
  // KPI strip
  var kpis = [
    ['Unknown effects', '7', '4 tenants · 6 handlers'],
    ['Oldest unknown', '2h 14m', 'eff_9f3k_c21a · payments'],
    ['Resolved today', '12', '9 applied · 3 replayed'],
    ['Replaying', '2', 'Attempt 2 in progress']
  ];
  for (var i = 0; i < kpis.length; i++) metric(f, 236 + i * 298, 190, 282, kpis[i][0], kpis[i][1], kpis[i][2]);
  // tabs
  var tabItems = [['Needs resolution', '7', true], ['All effects', '', false], ['Resolved', '', false], ['Replaying', '2', false]];
  var tx = 236;
  for (var t = 0; t < tabItems.length; t++) {
    var it = tabItems[t];
    var tt = T(f, tx, 294, it[0], { size: 12, fw: it[2] ? 'm' : 'r', color: it[2] ? C.ink : C.ink2 });
    if (it[1]) badgeNum(f, tx + tt.width + 7, 296, parseInt(it[1]), it[2] ? C.retry : C.cancelled);
    if (it[2]) rect(f, tx, 317, Math.round(tt.width), 2, C.ink);
    tx += tt.width + (it[1] ? 38 : 0) + 28;
  }
  hline(f, 236, 319, 1176, C.hair);
  // filters
  input(f, 236, 332, 292, 'Search effect key, run, tenant…', { icon: 'search', placeholder: true, h: 32, size: 11.5 });
  input(f, 540, 332, 128, 'All tenants', { chevron: true, h: 32, size: 11.5, color: C.ink2 });
  input(f, 680, 332, 140, 'All handlers', { chevron: true, h: 32, size: 11.5, color: C.ink2 });
  input(f, 832, 332, 136, 'Last 24 hours', { chevron: true, h: 32, size: 11.5, color: C.ink2 });
  chip(f, 980, 333, 'Saved view · Unknown', C.unknown, 'filter', { size: 10.5, h: 30, pad: 10, bg: C.card });
  T(f, 1304, 340, 'Relative time ▾', { size: 11, color: C.muted });
  // table
  var rows = [
    { key: 'eff_9f3k_c21a', run: 'run_9f3k', tenant: 'Acme Production', handler: 'send_refund', fence: '42', status: 'unknown', impact: '$420.00 refund', age: '2h 14m', impactStrong: true },
    { key: 'eff_7a2d_4b81', run: 'run_7a2d', tenant: 'Northwind Labs', handler: 'charge_card', fence: '18', status: 'unknown', impact: '$128.40 charge', age: '1h 52m' },
    { key: 'eff_4c9e_1f20', run: 'run_4c9e', tenant: 'Acme Staging', handler: 'send_email', fence: '27', status: 'unknown', impact: '3 emails', age: '1h 08m' },
    { key: 'eff_2b6f_8d44', run: 'run_2b6f', tenant: 'Globex GmbH', handler: 'create_label', fence: '11', status: 'unknown', impact: 'Shipment label', age: '46m' },
    { key: 'eff_5e8a_9c17', run: 'run_5e8a', tenant: 'Northwind Labs', handler: 'post_ledger', fence: '33', status: 'unknown', impact: 'Ledger entry', age: '31m' },
    { key: 'eff_1d4c_7a92', run: 'run_1d4c', tenant: 'Acme Production', handler: 'upload_export', fence: '44', status: 'unknown', impact: 'export.csv · 2.4 MB', age: '18m' },
    { key: 'eff_6f0b_2e58', run: 'run_6f0b', tenant: 'Initech', handler: 'send_sms', fence: '39', status: 'unknown', impact: '1 SMS', age: '6m' }
  ];
  var tbl = effectTable(f, rows, 380, 38 + 7 * 54 + 44);
  T(tbl, 16, 38 + 7 * 54 + 14, '7 effects need a decision · Showing 1–7 of 7', { size: 11, color: C.muted });
  T(tbl, 1176 - 16 - 120, 38 + 7 * 54 + 14, 'Page 1 of 1 · 50 per page', { size: 11, color: C.muted });
}

function draw110(f) {
  sidebar(f, 'Effects');
  topbar(f, ['Acme Production', 'Effects']);
  pageHead(f, 'Effects', 'Every side effect, with the evidence that proves it.');
  btn(f, 1412 - 118, 64, 'Export CSV', { h: 32, size: 12, icon: 'download' });
  // tabs
  var tabItems = [['Needs resolution', '7', false], ['All effects', '1,284', true], ['Resolved', '1,277', false], ['Replaying', '2', false]];
  var tx = 236;
  for (var t = 0; t < tabItems.length; t++) {
    var it = tabItems[t];
    var tt = T(f, tx, 124, it[0], { size: 12, fw: it[2] ? 'm' : 'r', color: it[2] ? C.ink : C.ink2 });
    if (it[1]) badgeNum(f, tx + tt.width + 7, 126, 0, C.cancelled, it[1]);
    if (it[2]) rect(f, tx, 147, Math.round(tt.width), 2, C.ink);
    tx += tt.width + 34 + 28;
  }
  hline(f, 236, 149, 1176, C.hair);
  // saved views
  T(f, 236, 168, 'Saved views', { size: 10.5, fw: 'sb', color: C.muted, ls: 0.4 });
  var views = [['All effects', true], ['Confirmed applied', false], ['Confirmed absent', false], ['Unknown', false], ['This week', false]];
  var vx = 326;
  for (var v = 0; v < views.length; v++) {
    var vc = card(f, vx, 160, 10, 28, { fill: views[v][1] ? '#151515' : C.card, border: views[v][1] ? C.strong : C.hair, r: 99 });
    var vt = T(vc, 11, 7, views[v][0], { size: 10.5, fw: views[v][1] ? 'm' : 'r', color: views[v][1] ? C.ink : C.ink2 });
    vc.resize(Math.round(vt.width + 22), 28);
    vx += vc.width + 8;
  }
  T(f, 1412 - 84, 168, '+ Save view', { size: 11, fw: 'm', color: C.ink2 });
  // filters
  input(f, 236, 204, 280, 'Search effect key, run, tenant…', { icon: 'search', placeholder: true, h: 32, size: 11.5 });
  input(f, 528, 204, 144, 'All statuses', { chevron: true, h: 32, size: 11.5, color: C.ink2 });
  input(f, 684, 204, 132, 'All tenants', { chevron: true, h: 32, size: 11.5, color: C.ink2 });
  input(f, 828, 204, 140, 'All handlers', { chevron: true, h: 32, size: 11.5, color: C.ink2 });
  input(f, 980, 204, 144, 'Last 30 days', { chevron: true, h: 32, size: 11.5, color: C.ink2 });
  T(f, 1412 - 34, 212, 'Reset', { size: 11, fw: 'm', color: C.muted });
  // table
  var rows = [
    { key: 'eff_9f3k_c21a', run: 'run_9f3k', tenant: 'Acme Production', handler: 'send_refund', fence: '42', status: 'unknown', impact: '$420.00 refund', age: '2h 14m', impactStrong: true },
    { key: 'eff_8d31_5a07', run: 'run_8d31', tenant: 'Acme Production', handler: 'send_receipt', fence: '41', status: 'applied', impact: 'Receipt rcpt_3a9f', age: '3h ago' },
    { key: 'eff_3a77_c9e1', run: 'run_3a77', tenant: 'Northwind Labs', handler: 'charge_card', fence: '38', status: 'absent', impact: '0 charges · replayed', age: '4h ago' },
    { key: 'eff_2f9c_7b14', run: 'run_2f9c', tenant: 'Globex GmbH', handler: 'create_label', fence: '43', status: 'replaying', impact: 'Attempt 2 · fence 43', age: '5h ago' },
    { key: 'eff_6c2e_1a88', run: 'run_6c2e', tenant: 'Acme Staging', handler: 'send_email', fence: '36', status: 'applied', impact: '1 email sent', age: '6h ago' },
    { key: 'eff_9b4d_0f22', run: 'run_9b4d', tenant: 'Initech', handler: 'send_refund', fence: '35', status: 'absent', impact: 'Refund not sent', age: '8h ago' },
    { key: 'eff_1e7a_6c35', run: 'run_1e7a', tenant: 'Northwind Labs', handler: 'post_ledger', fence: '31', status: 'applied', impact: 'Ledger entry', age: '9h ago' },
    { key: 'eff_5d0f_2b91', run: 'run_5d0f', tenant: 'Northwind Labs', handler: 'charge_card', fence: '29', status: 'unknown', impact: '$128.40 charge', age: '1d ago' },
    { key: 'eff_7c84_4e63', run: 'run_7c84', tenant: 'Globex GmbH', handler: 'create_label', fence: '28', status: 'applied', impact: 'Shipment label', age: '1d ago' }
  ];
  var tbl = effectTable(f, rows, 250, 38 + 9 * 54 + 44);
  T(tbl, 16, 38 + 9 * 54 + 14, 'Showing 1–9 of 1,284 effects', { size: 11, color: C.muted });
  T(tbl, 1176 - 16 - 200, 38 + 9 * 54 + 14, '‹   1   2   3   …   143   ›', { size: 11, color: C.ink2 });
}

function draw111(f) {
  sidebar(f, 'Effects');
  topbar(f, ['Acme Production', 'Effects', 'eff_9f3k_c21a']);
  // back row
  T(f, 236, 64, '← Effects', { size: 11.5, fw: 'sb', color: C.ink2 });
  T(f, 298, 64, '/', { size: 11.5, color: C.muted });
  T(f, 312, 64, 'eff_9f3k_c21a', { size: 11.5, mono: true, color: C.muted });
  // header
  chip(f, 236, 88, 'Unknown', C.retry, 'alert-circle', { h: 24, size: 10.5 });
  T(f, 334, 92, 'eff_9f3k_c21a', { size: 15, mono: true, color: C.ink });
  chip(f, 512, 90, 'Needs resolution', C.unknown, 'clock', { h: 22, size: 10 });
  // actions
  btn(f, 1412 - 156, 86, 'Export certificate', { h: 32, size: 12, icon: 'download', w: 156 });
  btn(f, 1412 - 156 - 10 - 126, 86, 'Resolve effect', { h: 32, size: 12, v: 'primary', w: 126 });
  T(f, 236, 128, 'Run run_9f3k · payments · send_refund · $420.00 to Acme Production', { size: 11.5, color: C.muted });
  // left proof chain
  var lc = card(f, 236, 154, 744, 722, { fill: C.card, border: C.hair, r: 10 });
  T(lc, 16, 14, 'Proof chain', { size: 12.5, fw: 'sb', color: C.ink });
  T(lc, 16, 36, 'Effect key computed from tenant, run, business key, and step. Fence 42 could not be reused by a stale worker.', { size: 10.5, color: C.muted, w: 700, lh: 15 });
  T(lc, 744 - 16 - 120, 15, '6 steps · 1 pending', { size: 10.5, color: C.muted });
  // vertical line
  vline(lc, 35, 92, 548, C.strong);
  var nodes = [
    { y: 76, color: C.success, icon: 'check', title: 'Effect key computed', sub: 'eff_9f3k_c21a · from tenant, run, business key, and step', time: '10:41:58Z' },
    { y: 164, color: C.success, icon: 'key', title: 'Attempt 1 · fence 42', sub: 'Leased to worker w-07 · lease 10:41:58Z → 10:42:28Z', time: '10:41:58Z' },
    { y: 252, color: C.success, icon: 'send', title: 'Outbound call started', sub: 'Provider request recorded at 10:42:03Z · no receipt returned', time: '10:42:03Z' },
    { y: 340, color: C.success, icon: 'clock', title: 'Lease expired', sub: 'Worker stopped heartbeating before recording a receipt', time: '10:42:28Z' },
    { y: 428, color: C.retry, icon: 'alert-circle', title: 'Marked unknown', sub: 'We won\'t re-run this effect until a person confirms what happened.', time: '10:42:29Z', dashed: true },
    { y: 540, color: C.unknown, icon: 'user', title: 'Resolution pending', sub: 'Confirm applied or confirm absent and replay. Replay creates Attempt 2 under fence 43. The effect key stays the same.', time: '—', pending: true }
  ];
  for (var i = 0; i < nodes.length; i++) {
    var n = nodes[i];
    if (n.dashed) {
      var d = card(lc, 16, n.y, 712, 88, { fill: mix(C.retry, C.card, 0.06), border: mix(C.retry, C.card, 0.4), r: 8 });
      d.dashPattern = [5, 4];
    }
    circle(lc, 23, n.y + 12, 24, C.card, n.color, 1.5);
    svgIcon(lc, n.icon, 29, n.y + 18, 12, n.color);
    T(lc, 64, n.y + 10, n.title, { size: 12.5, fw: 'sb', color: C.ink });
    T(lc, 64, n.y + 31, n.sub, { size: 11, color: C.ink2, w: 540, lh: 16 });
    T(lc, 744 - 16 - 96, n.y + 12, n.time, { size: 10.5, mono: true, color: C.muted, w: 96, align: 'RIGHT' });
  }
  hline(lc, 16, 656, 712, C.hair);
  T(lc, 16, 672, 'Advanced · Lease & fence', { size: 10.5, fw: 'm', color: C.ink2 });
  T(lc, 190, 672, 'fencing_token 7f2c… · control_epoch 7', { size: 10.5, mono: true, color: C.muted });
  svgIcon(lc, 'chevron-right', 744 - 16 - 12, 673, 12, C.muted);
  // right column
  var rc1 = card(f, 1000, 154, 412, 164, { fill: C.card, border: C.hair, r: 10 });
  T(rc1, 16, 14, 'INPUT SUMMARY', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
  var fields = [['Tenant', 'Acme Production'], ['Run', 'run_9f3k'], ['Task', 'send_refund'], ['Business key', 'invoice:inv_8821'], ['Amount', '$420.00']];
  for (var j = 0; j < fields.length; j++) {
    var fy = 40 + j * 24;
    T(rc1, 16, fy, fields[j][0], { size: 10.5, color: C.muted });
    T(rc1, 142, fy, fields[j][1], { size: 11, mono: j >= 1 && j <= 3, color: j === 4 ? C.ink : C.ink2, fw: j === 4 ? 'sb' : 'r' });
  }
  var rc2 = card(f, 1000, 332, 412, 118, { fill: C.card, border: C.hair, r: 10 });
  T(rc2, 16, 14, 'RECEIPT ARTIFACT', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
  circle(rc2, 16, 42, 34, C.sunken, C.hair, 1);
  svgIcon(rc2, 'file-text', 25, 51, 16, C.muted);
  T(rc2, 62, 42, 'No receipt recorded', { size: 12, fw: 'm', color: C.ink2 });
  T(rc2, 62, 60, 'The worker never confirmed the provider response.', { size: 10.5, color: C.muted, w: 320 });
  T(rc2, 62, 84, 'Resolve effect to attach a receipt reference →', { size: 10.5, fw: 'm', color: C.retry });
  var rc3 = card(f, 1000, 464, 412, 196, { fill: C.card, border: C.hair, r: 10 });
  T(rc3, 16, 14, 'AUDIT TRAIL', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
  var audits = [
    ['10:41:58', 'effect.created', 'worker w-07', C.success],
    ['10:42:03', 'effect.outbound_started', 'worker w-07', C.success],
    ['10:42:29', 'effect.marked_unknown', 'system', C.retry],
    ['10:42:29', 'notification.sent', '#ops-alerts', C.running]
  ];
  for (var a = 0; a < audits.length; a++) {
    var ay = 44 + a * 34;
    circle(rc3, 16, ay + 4, 6, audits[a][3]);
    T(rc3, 30, ay, audits[a][0], { size: 10.5, mono: true, color: C.muted });
    T(rc3, 96, ay, audits[a][1], { size: 11, mono: true, color: C.ink2 });
    T(rc3, 412 - 16 - 100, ay + 1, audits[a][2], { size: 10.5, color: C.muted, w: 100, align: 'RIGHT' });
  }
  var rc4 = card(f, 1000, 674, 412, 202, { fill: C.card, border: C.hair, r: 10 });
  T(rc4, 16, 14, 'CERTIFICATE & EXPORT', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
  T(rc4, 16, 38, 'Effect certificate — generated from the execution ledger', { size: 11.5, color: C.ink2, w: 360, lh: 16 });
  T(rc4, 16, 58, 'Includes hashes, fence, epoch, timestamps, actor, receipt, and audit IDs.', { size: 10.5, color: C.muted, w: 360, lh: 15 });
  btn(rc4, 16, 98, 'Export certificate', { h: 32, size: 12, v: 'primary', w: 170, icon: 'download' });
  btn(rc4, 196, 98, 'JSON', { h: 32, size: 12, w: 76 });
  hline(rc4, 16, 148, 380, C.hair);
  T(rc4, 16, 162, 'audit_8f2c · audit_9a41 · audit_9b07', { size: 10, mono: true, color: C.muted });
  T(rc4, 16, 178, 'epoch 7 · fence 42 · cert_4f8a2c', { size: 10, mono: true, color: C.muted });
}

function draw112(f) {
  draw111(f);
  scrim(f, 0.76);
  var m = card(f, 380, 140, 680, 620, { fill: C.card, border: C.strong, r: 12, shadow: 0.7 });
  T(m, 24, 20, 'Resolve effect', { size: 16, fw: 'b', color: C.ink });
  T(m, 24, 46, 'eff_9f3k_c21a · Unknown since 10:42:29Z', { size: 11, mono: true, color: C.muted });
  svgIcon(m, 'x', 680 - 24 - 16, 22, 16, C.muted);
  T(m, 24, 78, 'What actually happened at the provider? Confirm what you know — we won\'t run this effect again without evidence.', { size: 11.5, color: C.ink2, w: 632, lh: 17 });
  // radio cards
  var ca = card(m, 24, 122, 308, 116, { fill: '#101010', border: C.ink, r: 9 });
  radio(ca, 16, 18, true);
  T(ca, 42, 16, 'Applied', { size: 12.5, fw: 'sb', color: C.ink });
  T(ca, 16, 46, 'The provider processed it. Confirm applied marks the run succeeded without running it again.', { size: 11, color: C.ink2, w: 272, lh: 16 });
  T(ca, 16, 86, 'Receipt reference recommended', { size: 10, color: C.success });
  var cb = card(m, 348, 122, 308, 116, { fill: C.sunken, border: C.hair, r: 9 });
  radio(cb, 16, 18, false);
  T(cb, 42, 16, 'Not applied — replay', { size: 12.5, fw: 'sb', color: C.ink });
  T(cb, 16, 46, 'Nothing happened at the provider. Replaying creates Attempt 2 under fence 43. The effect key stays the same.', { size: 11, color: C.ink2, w: 272, lh: 16 });
  T(cb, 16, 96, 'Typed confirmation required to replay', { size: 10, color: C.muted });
  // receipt ref
  T(m, 24, 250, 'Receipt reference (optional)', { size: 10.5, fw: 'm', color: C.ink2 });
  input(m, 24, 268, 632, 'e.g. rcpt_3a9f or provider message ID', { h: 34, size: 11.5, placeholder: true, icon: 'file-text' });
  // reason
  T(m, 24, 320, 'Reason', { size: 10.5, fw: 'm', color: C.ink2 });
  T(m, 680 - 24 - 140, 320, '12 characters minimum', { size: 10, color: C.muted, w: 140, align: 'RIGHT' });
  // focused textarea
  var ring = card(m, 21, 335, 638, 94, { fill: null, border: C.focus, r: 10 }); ring.opacity = 0.45;
  var ta = card(m, 24, 338, 632, 88, { fill: C.sunken, border: C.focus, r: 8 });
  T(ta, 12, 11, 'Provider confirmed refund rcpt_3a9f by phone with support agent.', { size: 12, color: C.ink, w: 560, lh: 18 });
  rect(ta, 505, 30, 1.5, 15, C.focus);
  T(m, 24, 434, '42 characters · visible in the audit log', { size: 10, color: C.muted });
  T(m, 680 - 24 - 80, 434, '42 / 12 min', { size: 10, color: C.success, w: 80, align: 'RIGHT' });
  // consequence
  var cons = callout(m, 24, 456, 632, 76, C.success, 'check-circle', 'Confirming applied marks the run succeeded without running it again.', 'run_9f3k will move to Succeeded. The effect is recorded as Confirmed applied with receipt rcpt_3a9f.', { tint: 0.08, titleY: 12, bodyY: 32 });
  hline(m, 0, 552, 680, C.hair);
  T(m, 24, 574, 'Takes effect immediately · audited', { size: 10.5, color: C.muted });
  btn(m, 412, 566, 'Cancel', { h: 34, size: 12, w: 84 });
  btn(m, 506, 566, 'Confirm applied', { h: 34, size: 12, v: 'primary', w: 150 });
}

function draw113(f) {
  draw111(f);
  scrim(f, 0.78);
  var m = card(f, 290, 70, 860, 760, { fill: C.card, border: C.strong, r: 12, shadow: 0.7 });
  T(m, 24, 20, 'Effect certificate preview', { size: 15, fw: 'b', color: C.ink });
  T(m, 24, 44, 'eff_9f3k_c21a · generated from the execution ledger', { size: 11, color: C.muted });
  svgIcon(m, 'x', 860 - 24 - 16, 22, 16, C.muted);
  hline(m, 0, 68, 860, C.hair);
  // paper sheet
  var sh = card(m, 24, 84, 812, 600, { fill: '#FAFAF7', border: '#E2E2DC', r: 6 });
  brandMark(sh, 40, 36, 20, P.ink);
  T(sh, 66, 37, 'cadelora', { size: 15, fw: 'b', color: P.ink, ls: -0.4 });
  T(sh, 812 - 40 - 200, 40, 'EFFECT CERTIFICATE', { size: 9.5, fw: 'sb', color: P.muted, ls: 1.4, w: 200, align: 'RIGHT' });
  hline(sh, 40, 70, 732, '#DEDED7');
  T(sh, 40, 88, 'Effect certificate', { size: 28, fw: 'b', color: P.ink, ls: -0.6 });
  T(sh, 40, 126, 'Generated from the execution ledger · 16 Dec 2026, 10:44:02 UTC', { size: 11, color: P.ink2 });
  chip(sh, 812 - 40 - 150, 94, 'Pending resolution', P.retry, 'alert-circle', { h: 24, size: 10.5, bg: '#FAFAF7' });
  // identity grid
  var gx = [40, 286, 532];
  var gy = [168, 220];
  var idFields = [
    ['TENANT', 'Acme Production', false],
    ['RUN', 'run_9f3k', true],
    ['TASK', 'send_refund', true],
    ['BUSINESS KEY', 'invoice:inv_8821', true],
    ['AMOUNT', '$420.00', false],
    ['EFFECT KEY', 'eff_9f3k_c21a', true]
  ];
  for (var i = 0; i < idFields.length; i++) {
    var col = i % 3, row = Math.floor(i / 3);
    var fx = gx[col], fy = gy[row];
    T(sh, fx, fy, idFields[i][0], { size: 8.5, fw: 'sb', color: P.muted, ls: 1 });
    T(sh, fx, fy + 14, idFields[i][1], { size: 11.5, mono: idFields[i][2], color: P.ink, fw: idFields[i][2] ? 'r' : 'sb' });
  }
  hline(sh, 40, 268, 732, '#E4E4DD');
  T(sh, 40, 284, 'EXECUTION PROOF', { size: 9, fw: 'sb', color: P.muted, ls: 1.2 });
  var proof = [
    ['Effect key hash', 'sha256:9f3c41d8…c21a'],
    ['Attempt & fence', 'Attempt 1 · fence 42'],
    ['Control epoch', '7'],
    ['Lease window', '10:41:58Z → 10:42:28Z'],
    ['Outbound started', '10:42:03Z'],
    ['Marked unknown', '10:42:29Z'],
    ['Actor', 'worker w-07 (attempt) · system (unknown)'],
    ['Receipt', 'None recorded'],
    ['Audit IDs', 'audit_8f2c · audit_9a41 · audit_9b07']
  ];
  for (var p = 0; p < proof.length; p++) {
    var py = 310 + p * 25;
    T(sh, 40, py, proof[p][0], { size: 10.5, color: P.ink2 });
    T(sh, 200, py, proof[p][1], { size: 10.5, mono: p !== 6, color: P.ink });
    if (p < proof.length - 1) hline(sh, 40, py + 18, 732, '#ECECE6');
  }
  hline(sh, 40, 544, 732, '#DEDED7');
  T(sh, 40, 556, 'Verify at cadelora.app/verify/eff_9f3k_c21a', { size: 9.5, mono: true, color: P.muted });
  T(sh, 40, 572, 'Ledger signature ed25519:5c2e…8a1f · certificate cert_4f8a2c', { size: 9.5, mono: true, color: P.muted });
  // QR-ish block
  var qx = 812 - 40 - 45, qy = 542;
  for (var qr = 0; qr < 9; qr++) {
    for (var qc = 0; qc < 9; qc++) {
      if (((qr * 7 + qc * 13 + qr * qc) % 3) !== 0 || (qr < 2 && qc < 2) || (qr > 6 && qc > 6) || (qr < 2 && qc > 6)) {
        rect(sh, qx + qc * 5, qy + qr * 5, 4, 4, P.ink);
      }
    }
  }
  // footer
  hline(m, 0, 692, 860, C.hair);
  T(m, 24, 716, 'cert_4f8a2c · JSON or PDF · generated from the ledger', { size: 10.5, color: C.muted });
  btn(m, 860 - 24 - 130 - 10 - 134, 708, 'Download JSON', { h: 34, size: 12, w: 134 });
  btn(m, 860 - 24 - 130, 708, 'Download PDF', { h: 34, size: 12, v: 'primary', w: 130, icon: 'download' });
}

var BATCH1 = [
  { name: 'CD-109 · Effects — Needs resolution', idx: 0, fn: draw109 },
  { name: 'CD-110 · Effects — All / Resolved', idx: 1, fn: draw110 },
  { name: 'CD-111 · Effect detail — Proof chain', idx: 2, fn: draw111 },
  { name: 'CD-112 · Resolve effect dialog', idx: 3, fn: draw112 },
  { name: 'CD-113 · Effect certificate preview', idx: 4, fn: draw113 }
];
return await buildScreens(BATCH1);
