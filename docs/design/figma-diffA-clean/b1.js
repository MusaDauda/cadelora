// Batch 1: CD-109..CD-113 Actions (plain-English copy)
function effectTable(f, rows, y, h, cols) {
  var c = card(f, 236, y, 1176, h, { fill: C.card, border: C.hair, r: 10 });
  var hh = 38;
  card(c, 0, 0, 1176, hh, { fill: C.sunken, border: false, r: 0 });
  hline(c, 0, hh, 1176, C.hair);
  checkbox(c, 16, 11, false);
  var heads = [['ACTION ID', 48], ['RUN', 244], ['CUSTOMER', 376], ['TASK', 486], ['ATTEMPT', 610], ['STATUS', 672], ['IMPACT', 840], ['AGE', 1012]];
  for (var i = 0; i < heads.length; i++) T(c, heads[i][1], 13, heads[i][0], { size: 9.5, fw: 'sb', color: C.muted, ls: 0.8 });
  var rh = 54;
  for (var r = 0; r < rows.length; r++) {
    var row = rows[r];
    var ry = hh + r * rh;
    if (r > 0) hline(c, 0, ry, 1176, C.hair);
    checkbox(c, 16, ry + 19, false);
    T(c, 48, ry + 18, row.key, { size: 11, mono: true, color: C.ink });
    T(c, 244, ry + 18, row.run, { size: 10.5, mono: true, color: C.ink2 });
    T(c, 376, ry + 18, row.customer, { size: 11.5, color: C.ink2 });
    T(c, 486, ry + 18, row.task, { size: 10.5, mono: true, color: C.ink2 });
    T(c, 610, ry + 18, row.attempt, { size: 10.5, color: C.ink2 });
    var chipMap = {
      unknown: ['Needs a check', C.retry, 'alert-circle'],
      applied: ['Confirmed', C.success, 'check-circle'],
      absent: ['Not sent', C.cancelled, 'minus'],
      replaying: ['Replaying', C.running, 'refresh']
    };
    var cm = chipMap[row.status];
    chip(c, 672, ry + 15, cm[0], cm[1], cm[2], { size: 10, h: 24, pad: 8 });
    T(c, 840, ry + 18, row.impact, { size: 11, color: row.impactStrong ? C.ink : C.ink2 });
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
  sidebar(f, 'Actions');
  topbar(f, ['Acme Production', 'Actions']);
  pageHead(f, 'Actions', 'Confirm what happened when a run is interrupted.');
  btn(f, 1412 - 118, 64, 'Export CSV', { h: 32, size: 12, icon: 'download' });
  var co = callout(f, 236, 122, 1176, 52, C.retry, 'info', 'If a worker stops mid-task, we pause the action until someone confirms what happened.', '', { tint: 0.07 });
  T(co, 1176 - 16 - 126, 18, 'How this works →', { size: 11, fw: 'm', color: C.retry });
  var kpis = [
    ['Needs a check', '7', 'Across 4 customers'],
    ['Waiting longest', '2h 14m', 'send_refund · Acme Production'],
    ['Resolved today', '12', '9 confirmed · 3 replayed'],
    ['Replaying', '2', 'Second attempt in progress']
  ];
  for (var i = 0; i < kpis.length; i++) metric(f, 236 + i * 298, 190, 282, kpis[i][0], kpis[i][1], kpis[i][2]);
  var tabItems = [['Needs a check', '7', true], ['All actions', '1,284', false], ['Resolved', '1,275', false], ['Replaying', '2', false]];
  var tx = 236;
  for (var t = 0; t < tabItems.length; t++) {
    var it = tabItems[t];
    var tt = T(f, tx, 294, it[0], { size: 12, fw: it[2] ? 'm' : 'r', color: it[2] ? C.ink : C.ink2 });
    if (it[1]) badgeNum(f, tx + tt.width + 7, 296, parseInt(it[1]), it[2] ? C.retry : C.cancelled);
    if (it[2]) rect(f, tx, 317, Math.round(tt.width), 2, C.ink);
    tx += tt.width + (it[1] ? 38 : 0) + 28;
  }
  hline(f, 236, 319, 1176, C.hair);
  input(f, 236, 332, 292, 'Search by Action ID, run, customer…', { icon: 'search', placeholder: true, h: 32, size: 11.5 });
  input(f, 540, 332, 132, 'All customers', { chevron: true, h: 32, size: 11.5, color: C.ink2 });
  input(f, 684, 332, 122, 'All tasks', { chevron: true, h: 32, size: 11.5, color: C.ink2 });
  input(f, 818, 332, 138, 'Last 24 hours', { chevron: true, h: 32, size: 11.5, color: C.ink2 });
  chip(f, 968, 333, 'Saved view · Needs a check', C.unknown, 'filter', { size: 10.5, h: 30, pad: 10, bg: C.card });
  T(f, 1412 - 92, 340, 'Newest first', { size: 11, color: C.muted, w: 92, align: 'RIGHT' });
  var rows = [
    { key: 'eff_9f3k_c21a', run: 'run_9f3k', customer: 'Acme Production', task: 'send_refund', attempt: 'Attempt 2', status: 'unknown', impact: '$420.00 refund', age: '2h 14m', impactStrong: true },
    { key: 'eff_7a2d_4b81', run: 'run_7a2d', customer: 'Northwind Labs', task: 'charge_card', attempt: 'Attempt 1', status: 'unknown', impact: '$128.40 charge', age: '1h 52m' },
    { key: 'eff_4c9e_1f20', run: 'run_4c9e', customer: 'Acme Staging', task: 'send_email', attempt: 'Attempt 1', status: 'unknown', impact: '3 emails', age: '1h 08m' },
    { key: 'eff_2b6f_8d44', run: 'run_2b6f', customer: 'Globex GmbH', task: 'create_label', attempt: 'Attempt 1', status: 'unknown', impact: 'Shipping label', age: '46m' },
    { key: 'eff_5e8a_9c17', run: 'run_5e8a', customer: 'Northwind Labs', task: 'post_ledger', attempt: 'Attempt 1', status: 'unknown', impact: 'Ledger entry', age: '31m' },
    { key: 'eff_1d4c_7a92', run: 'run_1d4c', customer: 'Acme Production', task: 'upload_export', attempt: 'Attempt 1', status: 'unknown', impact: 'export.csv · 2.4 MB', age: '18m' },
    { key: 'eff_6f0b_2e58', run: 'run_6f0b', customer: 'Initech', task: 'send_sms', attempt: 'Attempt 1', status: 'unknown', impact: '1 SMS', age: '6m' }
  ];
  var tbl = effectTable(f, rows, 380, 38 + 7 * 54 + 44);
  T(tbl, 16, 38 + 7 * 54 + 14, '7 actions need a check · Showing 1–7 of 7', { size: 11, color: C.muted });
  T(tbl, 1176 - 16 - 100, 38 + 7 * 54 + 14, 'Page 1 of 1', { size: 11, color: C.muted, w: 100, align: 'RIGHT' });
}

function draw110(f) {
  sidebar(f, 'Actions');
  topbar(f, ['Acme Production', 'Actions']);
  pageHead(f, 'Actions', 'Every action your runs take, with proof it happened.');
  btn(f, 1412 - 118, 64, 'Export CSV', { h: 32, size: 12, icon: 'download' });
  var tabItems = [['Needs a check', '7', false], ['All actions', '1,284', true], ['Resolved', '1,275', false], ['Replaying', '2', false]];
  var tx = 236;
  for (var t = 0; t < tabItems.length; t++) {
    var it = tabItems[t];
    var tt = T(f, tx, 124, it[0], { size: 12, fw: it[2] ? 'm' : 'r', color: it[2] ? C.ink : C.ink2 });
    if (it[1]) badgeNum(f, tx + tt.width + 7, 126, 0, C.cancelled, it[1]);
    if (it[2]) rect(f, tx, 147, Math.round(tt.width), 2, C.ink);
    tx += tt.width + 34 + 28;
  }
  hline(f, 236, 149, 1176, C.hair);
  T(f, 236, 168, 'Saved views', { size: 10.5, fw: 'sb', color: C.muted, ls: 0.4 });
  var views = [['All actions', true], ['Confirmed', false], ['Not sent', false], ['Needs a check', false], ['This week', false]];
  var vx = 326;
  for (var v = 0; v < views.length; v++) {
    var vc = card(f, vx, 160, 10, 28, { fill: views[v][1] ? '#151515' : C.card, border: views[v][1] ? C.strong : C.hair, r: 99 });
    var vt = T(vc, 11, 7, views[v][0], { size: 10.5, fw: views[v][1] ? 'm' : 'r', color: views[v][1] ? C.ink : C.ink2 });
    vc.resize(Math.round(vt.width + 22), 28);
    vx += vc.width + 8;
  }
  T(f, 1412 - 70, 168, '+ Save view', { size: 11, fw: 'm', color: C.ink2 });
  input(f, 236, 204, 280, 'Search by Action ID, run, customer…', { icon: 'search', placeholder: true, h: 32, size: 11.5 });
  input(f, 528, 204, 136, 'All statuses', { chevron: true, h: 32, size: 11.5, color: C.ink2 });
  input(f, 676, 204, 136, 'All customers', { chevron: true, h: 32, size: 11.5, color: C.ink2 });
  input(f, 824, 204, 122, 'All tasks', { chevron: true, h: 32, size: 11.5, color: C.ink2 });
  input(f, 958, 204, 136, 'Last 30 days', { chevron: true, h: 32, size: 11.5, color: C.ink2 });
  T(f, 1412 - 34, 212, 'Reset', { size: 11, fw: 'm', color: C.muted });
  var rows = [
    { key: 'eff_9f3k_c21a', run: 'run_9f3k', customer: 'Acme Production', task: 'send_refund', attempt: 'Attempt 2', status: 'unknown', impact: '$420.00 refund', age: '2h 14m', impactStrong: true },
    { key: 'eff_8d31_5a07', run: 'run_8d31', customer: 'Acme Production', task: 'send_receipt', attempt: 'Attempt 1', status: 'applied', impact: 'Receipt rcpt_3a9f', age: '3h ago' },
    { key: 'eff_3a77_c9e1', run: 'run_3a77', customer: 'Northwind Labs', task: 'charge_card', attempt: 'Attempt 1', status: 'absent', impact: 'No charge · replayed', age: '4h ago' },
    { key: 'eff_2f9c_7b14', run: 'run_2f9c', customer: 'Globex GmbH', task: 'create_label', attempt: 'Attempt 2', status: 'replaying', impact: 'Attempt 2 · in progress', age: '5h ago' },
    { key: 'eff_6c2e_1a88', run: 'run_6c2e', customer: 'Acme Staging', task: 'send_email', attempt: 'Attempt 1', status: 'applied', impact: '1 email sent', age: '6h ago' },
    { key: 'eff_9b4d_0f22', run: 'run_9b4d', customer: 'Initech', task: 'send_refund', attempt: 'Attempt 1', status: 'absent', impact: 'Refund not sent', age: '8h ago' },
    { key: 'eff_1e7a_6c35', run: 'run_1e7a', customer: 'Northwind Labs', task: 'post_ledger', attempt: 'Attempt 1', status: 'applied', impact: 'Ledger entry', age: '9h ago' },
    { key: 'eff_5d0f_2b91', run: 'run_5d0f', customer: 'Northwind Labs', task: 'charge_card', attempt: 'Attempt 1', status: 'unknown', impact: '$128.40 charge', age: '1d ago' },
    { key: 'eff_7c84_4e63', run: 'run_7c84', customer: 'Globex GmbH', task: 'create_label', attempt: 'Attempt 1', status: 'applied', impact: 'Shipping label', age: '1d ago' }
  ];
  var tbl = effectTable(f, rows, 250, 38 + 9 * 54 + 44);
  T(tbl, 16, 38 + 9 * 54 + 14, 'Showing 1–9 of 1,284 actions', { size: 11, color: C.muted });
  T(tbl, 1176 - 16 - 200, 38 + 9 * 54 + 14, '‹   1   2   3   …   143   ›', { size: 11, color: C.ink2, w: 200, align: 'RIGHT' });
}

function draw111(f) {
  sidebar(f, 'Actions');
  topbar(f, ['Acme Production', 'Actions', 'eff_9f3k_c21a']);
  T(f, 236, 64, '← Actions', { size: 11.5, fw: 'sb', color: C.ink2 });
  T(f, 296, 64, '/', { size: 11.5, color: C.muted });
  T(f, 310, 64, 'eff_9f3k_c21a', { size: 11.5, mono: true, color: C.muted });
  var stc = chip(f, 236, 88, 'Needs a check', C.retry, 'alert-circle', { h: 24, size: 10.5 });
  T(f, 236 + stc.width + 14, 92, 'eff_9f3k_c21a', { size: 15, mono: true, color: C.ink });
  btn(f, 1412 - 136, 86, 'Export receipt', { h: 32, size: 12, icon: 'download', w: 136 });
  btn(f, 1412 - 136 - 10 - 92, 86, 'Resolve', { h: 32, size: 12, v: 'primary', w: 92 });
  T(f, 236, 128, 'run_9f3k · send_refund · $420.00 to Acme Production', { size: 11.5, color: C.muted });
  var lc = card(f, 236, 154, 744, 722, { fill: C.card, border: C.hair, r: 10 });
  T(lc, 16, 14, 'What happened', { size: 12.5, fw: 'sb', color: C.ink });
  T(lc, 16, 36, 'A step-by-step record of this action.', { size: 10.5, color: C.muted, w: 700, lh: 15 });
  T(lc, 744 - 16 - 100, 15, '6 steps · 1 open', { size: 10.5, color: C.muted, w: 100, align: 'RIGHT' });
  vline(lc, 35, 92, 548, C.strong);
  var nodes = [
    { y: 76, color: C.success, icon: 'check', title: 'Action recorded', sub: 'ID eff_9f3k_c21a · tied to run_9f3k and invoice inv_8821', time: '10:41:58' },
    { y: 164, color: C.success, icon: 'key', title: 'Attempt 1 started', sub: 'Picked up by worker w-07 · time limit 30s', time: '10:41:58' },
    { y: 252, color: C.success, icon: 'send', title: 'Sent to provider', sub: 'Request went out at 10:42:03 · no reply was saved', time: '10:42:03' },
    { y: 340, color: C.success, icon: 'clock', title: 'Time limit passed', sub: 'The worker stopped responding before it saved a reply.', time: '10:42:28' },
    { y: 428, color: C.retry, icon: 'alert-circle', title: 'Paused for a check', sub: 'We won\'t run this action again until someone confirms what happened.', time: '10:42:29', dashed: true },
    { y: 540, color: C.unknown, icon: 'user', title: 'Waiting for you', sub: 'Confirm it went through, or confirm it didn\'t and replay. A replay keeps the same Action ID.', time: '—', pending: true }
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
  T(lc, 16, 672, 'Advanced', { size: 10.5, fw: 'm', color: C.ink2 });
  T(lc, 96, 672, 'fencing_token 7f2c… · control_epoch 7', { size: 10.5, mono: true, color: C.muted });
  svgIcon(lc, 'chevron-right', 744 - 16 - 12, 673, 12, C.muted);
  var rc1 = card(f, 1000, 154, 412, 164, { fill: C.card, border: C.hair, r: 10 });
  T(rc1, 16, 14, 'DETAILS', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
  var fields = [['Customer', 'Acme Production'], ['Run', 'run_9f3k'], ['Task', 'send_refund'], ['Reference', 'invoice:inv_8821'], ['Amount', '$420.00']];
  for (var j = 0; j < fields.length; j++) {
    var fy = 40 + j * 24;
    T(rc1, 16, fy, fields[j][0], { size: 10.5, color: C.muted });
    T(rc1, 142, fy, fields[j][1], { size: 11, mono: j >= 1 && j <= 3, color: j === 4 ? C.ink : C.ink2, fw: j === 4 ? 'sb' : 'r' });
  }
  var rc2 = card(f, 1000, 332, 412, 118, { fill: C.card, border: C.hair, r: 10 });
  T(rc2, 16, 14, 'PROVIDER REPLY', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
  circle(rc2, 16, 42, 34, C.sunken, C.hair, 1);
  svgIcon(rc2, 'file-text', 25, 51, 16, C.muted);
  T(rc2, 62, 42, 'No reply saved', { size: 12, fw: 'm', color: C.ink2 });
  T(rc2, 62, 60, 'The worker never saved the provider\'s response.', { size: 10.5, color: C.muted, w: 320 });
  T(rc2, 62, 84, 'Resolve to attach a receipt →', { size: 10.5, fw: 'm', color: C.retry });
  var rc3 = card(f, 1000, 464, 412, 196, { fill: C.card, border: C.hair, r: 10 });
  T(rc3, 16, 14, 'ACTIVITY', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
  var audits = [
    ['10:41:58', 'Action created', 'worker w-07', C.success],
    ['10:42:03', 'Sent to provider', 'worker w-07', C.success],
    ['10:42:29', 'Paused for a check', 'system', C.retry],
    ['10:42:29', 'Alert sent', '#ops-alerts', C.running]
  ];
  for (var a = 0; a < audits.length; a++) {
    var ay = 44 + a * 34;
    circle(rc3, 16, ay + 4, 6, audits[a][3]);
    T(rc3, 30, ay, audits[a][0], { size: 10.5, mono: true, color: C.muted });
    T(rc3, 96, ay, audits[a][1], { size: 11, color: C.ink2 });
    T(rc3, 412 - 16 - 100, ay + 1, audits[a][2], { size: 10.5, color: C.muted, w: 100, align: 'RIGHT' });
  }
  var rc4 = card(f, 1000, 674, 412, 202, { fill: C.card, border: C.hair, r: 10 });
  T(rc4, 16, 14, 'RECEIPT', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
  T(rc4, 16, 38, 'A signed record of what happened, ready to share.', { size: 11.5, color: C.ink2, w: 360, lh: 16 });
  btn(rc4, 16, 76, 'Download PDF', { h: 32, size: 12, v: 'primary', w: 150, icon: 'download' });
  btn(rc4, 176, 76, 'JSON', { h: 32, size: 12, w: 76 });
  hline(rc4, 16, 128, 380, C.hair);
  T(rc4, 16, 142, 'rec_4f8a2c · eff_9f3k_c21a', { size: 10, mono: true, color: C.muted });
  T(rc4, 16, 158, 'Generated 16 Dec 2026, 10:44 UTC', { size: 10, color: C.muted });
}

function draw112(f) {
  draw111(f);
  scrim(f, 0.76);
  var m = card(f, 380, 140, 680, 620, { fill: C.card, border: C.strong, r: 12, shadow: 0.7 });
  T(m, 24, 20, 'Resolve action', { size: 16, fw: 'b', color: C.ink });
  T(m, 24, 46, 'eff_9f3k_c21a · waiting since 10:42:29', { size: 11, mono: true, color: C.muted });
  svgIcon(m, 'x', 680 - 24 - 16, 22, 16, C.muted);
  T(m, 24, 78, 'Tell us what happened with the provider. We won\'t run this action again until you confirm.', { size: 11.5, color: C.ink2, w: 632, lh: 17 });
  var ca = card(m, 24, 116, 308, 116, { fill: '#101010', border: C.ink, r: 9 });
  radio(ca, 16, 18, true);
  T(ca, 42, 16, 'It went through', { size: 12.5, fw: 'sb', color: C.ink });
  T(ca, 16, 44, 'The provider processed it. The run will be marked succeeded, and we won\'t send it again.', { size: 11, color: C.ink2, w: 272, lh: 16 });
  T(ca, 16, 88, 'Receipt reference recommended', { size: 10, color: C.success });
  var cb = card(m, 348, 116, 308, 116, { fill: C.sunken, border: C.hair, r: 9 });
  radio(cb, 16, 18, false);
  T(cb, 42, 16, 'It didn\'t go through — replay', { size: 12.5, fw: 'sb', color: C.ink });
  T(cb, 16, 44, 'Nothing was sent. We\'ll try again as Attempt 2, with the same Action ID.', { size: 11, color: C.ink2, w: 272, lh: 16 });
  T(cb, 16, 88, 'Type to confirm before replaying', { size: 10, color: C.muted });
  T(m, 24, 250, 'Receipt reference (optional)', { size: 10.5, fw: 'm', color: C.ink2 });
  input(m, 24, 268, 632, 'e.g. rcpt_3a9f or provider reference', { h: 34, size: 11.5, placeholder: true, icon: 'file-text' });
  T(m, 24, 320, 'Reason', { size: 10.5, fw: 'm', color: C.ink2 });
  T(m, 680 - 24 - 140, 320, 'At least 12 characters', { size: 10, color: C.muted, w: 140, align: 'RIGHT' });
  var ring = card(m, 21, 335, 638, 94, { fill: null, border: C.focus, r: 10 }); ring.opacity = 0.45;
  var ta = card(m, 24, 338, 632, 88, { fill: C.sunken, border: C.focus, r: 8 });
  T(ta, 12, 11, 'Provider confirmed refund rcpt_3a9f by phone with support agent.', { size: 12, color: C.ink, w: 560, lh: 18 });
  rect(ta, 505, 30, 1.5, 15, C.focus);
  T(m, 24, 434, '42 characters · visible in activity', { size: 10, color: C.muted });
  T(m, 680 - 24 - 80, 434, '42 / 12 min', { size: 10, color: C.success, w: 80, align: 'RIGHT' });
  var cons = callout(m, 24, 456, 632, 76, C.success, 'check-circle', 'The run will be marked succeeded.', 'run_9f3k moves to Succeeded. The action is recorded as confirmed, with receipt rcpt_3a9f.', { tint: 0.08, titleY: 12, bodyY: 32 });
  hline(m, 0, 552, 680, C.hair);
  T(m, 24, 574, 'Takes effect immediately · saved to activity', { size: 10.5, color: C.muted });
  btn(m, 426, 566, 'Cancel', { h: 34, size: 12, w: 84 });
  btn(m, 520, 566, 'Mark as applied', { h: 34, size: 12, v: 'primary', w: 136 });
}

function draw113(f) {
  draw111(f);
  scrim(f, 0.78);
  var m = card(f, 290, 70, 860, 760, { fill: C.card, border: C.strong, r: 12, shadow: 0.7 });
  T(m, 24, 20, 'Action receipt', { size: 15, fw: 'b', color: C.ink });
  T(m, 24, 44, 'eff_9f3k_c21a · ready to download', { size: 11, color: C.muted });
  svgIcon(m, 'x', 860 - 24 - 16, 22, 16, C.muted);
  hline(m, 0, 68, 860, C.hair);
  var sh = card(m, 24, 84, 812, 600, { fill: '#FAFAF7', border: '#E2E2DC', r: 6 });
  brandMark(sh, 40, 36, 20, P.ink);
  T(sh, 66, 37, 'cadelora', { size: 15, fw: 'b', color: P.ink, ls: -0.4 });
  T(sh, 812 - 40 - 200, 40, 'ACTION RECEIPT', { size: 9.5, fw: 'sb', color: P.muted, ls: 1.4, w: 200, align: 'RIGHT' });
  hline(sh, 40, 70, 732, '#DEDED7');
  T(sh, 40, 88, 'Action receipt', { size: 28, fw: 'b', color: P.ink, ls: -0.6 });
  T(sh, 40, 126, 'Generated 16 Dec 2026, 10:44 UTC', { size: 11, color: P.ink2 });
  chip(sh, 812 - 40 - 130, 94, 'Needs a check', P.retry, 'alert-circle', { h: 24, size: 10.5, bg: '#FAFAF7' });
  var gx = [40, 286, 532];
  var gy = [168, 220];
  var idFields = [
    ['CUSTOMER', 'Acme Production', false],
    ['RUN', 'run_9f3k', true],
    ['TASK', 'send_refund', true],
    ['REFERENCE', 'invoice:inv_8821', true],
    ['AMOUNT', '$420.00', false],
    ['ACTION ID', 'eff_9f3k_c21a', true]
  ];
  for (var i = 0; i < idFields.length; i++) {
    var col = i % 3, row = Math.floor(i / 3);
    var fx = gx[col], fy = gy[row];
    T(sh, fx, fy, idFields[i][0], { size: 8.5, fw: 'sb', color: P.muted, ls: 1 });
    T(sh, fx, fy + 14, idFields[i][1], { size: 11.5, mono: idFields[i][2], color: P.ink, fw: idFields[i][2] ? 'r' : 'sb' });
  }
  hline(sh, 40, 268, 732, '#E4E4DD');
  T(sh, 40, 284, 'WHAT HAPPENED', { size: 9, fw: 'sb', color: P.muted, ls: 1.2 });
  var proof = [
    ['Recorded', '16 Dec 2026 · 10:41:58 UTC', true],
    ['Attempt', 'Attempt 1 · worker w-07', false],
    ['Sent to provider', '16 Dec 2026 · 10:42:03 UTC', true],
    ['Time limit', '30 seconds', false],
    ['Paused for a check', '16 Dec 2026 · 10:42:29 UTC', true],
    ['Receipt', 'None yet', false],
    ['Status', 'Waiting for a check', false],
    ['Integrity check', 'Passed · 9f3c41d8…c21a', true],
    ['Receipt ID', 'rec_4f8a2c', true]
  ];
  for (var p = 0; p < proof.length; p++) {
    var py = 310 + p * 25;
    T(sh, 40, py, proof[p][0], { size: 10.5, color: P.ink2 });
    T(sh, 200, py, proof[p][1], { size: 10.5, mono: proof[p][2], color: P.ink });
    if (p < proof.length - 1) hline(sh, 40, py + 18, 732, '#ECECE6');
  }
  hline(sh, 40, 544, 732, '#DEDED7');
  T(sh, 40, 556, 'Verify at cadelora.app/verify/eff_9f3k_c21a', { size: 9.5, mono: true, color: P.muted });
  T(sh, 40, 572, 'Signed by Cadelora · 16 Dec 2026', { size: 9.5, mono: true, color: P.muted });
  var qx = 812 - 40 - 45, qy = 542;
  for (var qr = 0; qr < 9; qr++) {
    for (var qc = 0; qc < 9; qc++) {
      if (((qr * 7 + qc * 13 + qr * qc) % 3) !== 0 || (qr < 2 && qc < 2) || (qr > 6 && qc > 6) || (qr < 2 && qc > 6)) {
        rect(sh, qx + qc * 5, qy + qr * 5, 4, 4, P.ink);
      }
    }
  }
  hline(m, 0, 692, 860, C.hair);
  T(m, 24, 716, 'rec_4f8a2c · PDF or JSON', { size: 10.5, color: C.muted });
  btn(m, 860 - 24 - 130 - 10 - 134, 708, 'Download JSON', { h: 34, size: 12, w: 134 });
  btn(m, 860 - 24 - 130, 708, 'Download PDF', { h: 34, size: 12, v: 'primary', w: 130, icon: 'download' });
}

var BATCH1 = [
  { name: 'CD-109 · Actions — Needs a check', idx: 0, fn: draw109 },
  { name: 'CD-110 · Actions — All / Resolved', idx: 1, fn: draw110 },
  { name: 'CD-111 · Action detail — History', idx: 2, fn: draw111 },
  { name: 'CD-112 · Resolve action dialog', idx: 3, fn: draw112 },
  { name: 'CD-113 · Action receipt preview', idx: 4, fn: draw113 }
];
return await buildScreens(BATCH1);
