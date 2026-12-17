// Batch 4: CD-123..CD-125 Approvals
function draw123(f) {
  sidebar(f, 'Approvals');
  topbar(f, ['Acme Production', 'Approvals']);
  pageHead(f, 'Approvals', 'Approve high-risk actions before they happen.');
  btn(f, 1412 - 108, 64, 'New policy', { h: 32, size: 12, v: 'primary', w: 108, icon: 'plus' });
  btn(f, 1412 - 108 - 10 - 152, 64, 'Approval policies', { h: 32, size: 12, w: 152, icon: 'sliders' });
  var co = callout(f, 236, 122, 1176, 52, C.running, 'shield-check', 'Approvals are tied to this exact run and payload. If the run retries with different data, the approval expires.', '', { tint: 0.07, iconY: 17, bodyY: 18 });
  // KPI strip
  var kpis = [['Waiting on me', '3', '1 expires within 3h'], ['All open', '5', '2 tenants · 3 queues'], ['Median decision', '6m', 'last 7 days'], ['Approved this week', '14', '0 rejected']];
  for (var i = 0; i < kpis.length; i++) metric(f, 236 + i * 298, 190, 282, kpis[i][0], kpis[i][1], kpis[i][2]);
  // tabs
  var tabItems = [['Waiting on me', '3', true], ['All open', '5', false], ['Resolved', '128', false]];
  var tx = 236;
  for (var t = 0; t < tabItems.length; t++) {
    var it = tabItems[t];
    var tt = T(f, tx, 294, it[0], { size: 12, fw: it[2] ? 'm' : 'r', color: it[2] ? C.ink : C.ink2 });
    badgeNum(f, tx + tt.width + 7, 296, 0, it[2] ? C.retry : C.cancelled, it[1]);
    if (it[2]) rect(f, tx, 317, Math.round(tt.width), 2, C.ink);
    tx += tt.width + 38 + 28;
  }
  hline(f, 236, 319, 1176, C.hair);
  // filters
  input(f, 236, 332, 292, 'Search approvals, runs, requesters…', { icon: 'search', placeholder: true, h: 32, size: 11.5 });
  input(f, 540, 332, 130, 'All risks', { chevron: true, h: 32, size: 11.5, color: C.ink2 });
  input(f, 682, 332, 130, 'All tenants', { chevron: true, h: 32, size: 11.5, color: C.ink2 });
  input(f, 824, 332, 150, 'All policies', { chevron: true, h: 32, size: 11.5, color: C.ink2 });
  T(f, 1412 - 124, 340, 'Sort: Expires soon ▾', { size: 11, color: C.muted, w: 124, align: 'RIGHT' });
  // approval cards
  var cards = [
    { title: 'Refund $420.00 to Acme', sub: 'run_9f3k · send_refund · payments · invoice inv_8821', icon: 'credit-card', risk: 'High risk', riskColor: C.failed, exp: 'Expires in 3h', expColor: C.retry, wait: 'Waiting 2h 14m', tenant: 'Acme Production', requester: 'worker w-07', policy: 'Refunds > $250' },
    { title: 'Replay 12 runs in invoices', sub: 'batch_4b8d · invoices · proposed by agent claude-code', icon: 'refresh', risk: 'Medium risk', riskColor: C.retry, exp: 'Expires in 9h', expColor: C.cancelled, wait: 'Waiting 46m', tenant: 'Acme Production', requester: 'agent claude-code', policy: 'Bulk replay > 10' },
    { title: 'Delete 1,240 archived runs', sub: 'workspace cleanup · exports queue · requested by Daniel Reyes', icon: 'trash', risk: 'High risk', riskColor: C.failed, exp: 'Expires in 22h', expColor: C.cancelled, wait: 'Waiting 18m', tenant: 'Acme Production', requester: 'Daniel Reyes', policy: 'Destructive actions' }
  ];
  for (var c = 0; c < cards.length; c++) {
    var cd = cards[c];
    var y = 368 + c * 116;
    var cardF = card(f, 236, y, 1176, 108, { fill: C.card, border: C.hair, r: 10 });
    circle(cardF, 16, 16, 36, C.sunken, C.hair, 1);
    svgIcon(cardF, cd.icon, 26, 26, 16, C.ink2);
    T(cardF, 66, 14, cd.title, { size: 13.5, fw: 'sb', color: C.ink });
    T(cardF, 66, 35, cd.sub, { size: 11, color: C.ink2 });
    var cx = 66;
    var ch1 = chip(cardF, cx, 64, cd.risk, cd.riskColor, 'alert-triangle', { size: 10, h: 24, pad: 8 }); cx += ch1.width + 8;
    var ch2 = chip(cardF, cx, 64, cd.exp, cd.expColor, 'clock', { size: 10, h: 24, pad: 8 }); cx += ch2.width + 8;
    var ch3 = chip(cardF, cx, 64, cd.wait, C.unknown, 'history', { size: 10, h: 24, pad: 8 });
    // columns
    T(cardF, 700, 20, 'TENANT', { size: 8.5, fw: 'sb', color: C.muted, ls: 0.8 });
    T(cardF, 700, 38, cd.tenant, { size: 11, color: C.ink2 });
    T(cardF, 832, 20, 'REQUESTED BY', { size: 8.5, fw: 'sb', color: C.muted, ls: 0.8 });
    T(cardF, 832, 38, cd.requester, { size: 11, color: C.ink2 });
    T(cardF, 964, 20, 'POLICY', { size: 8.5, fw: 'sb', color: C.muted, ls: 0.8 });
    T(cardF, 964, 38, cd.policy, { size: 11, color: C.ink2 });
    btn(cardF, 1176 - 16 - 86, 18, 'Review', { h: 30, size: 11.5, v: 'primary', w: 86 });
    T(cardF, 1176 - 16 - 86, 60, 'Step-up required', { size: 9.5, color: C.muted, w: 86, align: 'CENTER' });
  }
  // waiting on another approver
  T(f, 236, 734, 'WAITING ON ANOTHER APPROVER · 2', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
  var rows = [
    ['Payout $1,280.00 to Northwind Labs', 'apr_3d9a · 1 of 2 approvals · approver Daniel Reyes', 'Medium risk', C.retry, 'Expires in 14h'],
    ['Rotate fence epoch · production', 'apr_8c1e · owner only · approver Priya Shah', 'High risk', C.failed, 'Expires in 2d']
  ];
  for (var r = 0; r < rows.length; r++) {
    var ry = 754 + r * 48;
    var rf = card(f, 236, ry, 1176, 42, { fill: C.card, border: C.hair, r: 8 });
    T(rf, 16, 13, rows[r][0], { size: 11.5, fw: 'm', color: C.ink2 });
    T(rf, 420, 14, rows[r][1], { size: 10.5, color: C.muted });
    chip(rf, 850, 10, rows[r][2], rows[r][3], 'alert-triangle', { size: 9.5, h: 22, pad: 7 });
    chip(rf, 960, 10, rows[r][4], C.cancelled, 'clock', { size: 9.5, h: 22, pad: 7 });
    T(rf, 1176 - 16 - 60, 14, 'View', { size: 10.5, fw: 'm', color: C.ink2, w: 60, align: 'RIGHT' });
  }
}

function draw124(f) {
  sidebar(f, 'Approvals');
  topbar(f, ['Acme Production', 'Approvals', 'apr_7f2c']);
  T(f, 236, 64, '← Approvals', { size: 11.5, fw: 'sb', color: C.ink2 });
  T(f, 308, 64, '/', { size: 11.5, color: C.muted });
  T(f, 322, 64, 'apr_7f2c', { size: 11.5, mono: true, color: C.muted });
  var st = chip(f, 236, 88, 'Waiting on you', C.retry, 'clock', { h: 24, size: 10.5 });
  T(f, 236 + st.width + 14, 86, 'Refund $420.00 to Acme', { size: 20, fw: 'b', color: C.ink, ls: -0.3 });
  btn(f, 1412 - 86, 86, 'Reject', { h: 32, size: 12, v: 'danger', w: 86 });
  btn(f, 1412 - 86 - 10 - 98, 86, 'Approve', { h: 32, size: 12, v: 'primary', w: 98, icon: 'check' });
  T(f, 236, 126, 'Requested by worker w-07 · run_9f3k · expires in 3h · policy Refunds over $250', { size: 11.5, color: C.muted });
  // left column
  var wh = card(f, 236, 154, 760, 176, { fill: C.card, border: C.hair, r: 10 });
  T(wh, 16, 14, 'What will happen', { size: 12.5, fw: 'sb', color: C.ink });
  var wf = [['Action', 'Refund $420.00 to Acme Production'], ['Destination', 'Original card ••••4242 · Visa'], ['Reason', 'Duplicate charge for invoice inv_8821'], ['Effect', 'eff_9f3k_c21a · provider refund'], ['Runs when', 'You approve — the worker resumes under fence 42']];
  for (var i = 0; i < wf.length; i++) {
    var fy = 44 + i * 24;
    T(wh, 16, fy, wf[i][0], { size: 10.5, color: C.muted });
    T(wh, 132, fy, wf[i][1], { size: 11.5, color: C.ink2, w: 610 });
  }
  // payload diff
  var pd = card(f, 236, 346, 760, 180, { fill: C.card, border: C.hair, r: 10 });
  T(pd, 16, 14, 'Payload diff', { size: 12.5, fw: 'sb', color: C.ink });
  chip(pd, 760 - 16 - 86, 12, 'Version v3', C.unknown, 'git-branch', { size: 10, h: 22, pad: 8 });
  var well = card(pd, 16, 44, 728, 120, { fill: C.sunken, border: C.hair, r: 8 });
  var diff = [
    ['  ', '  {'],
    ['- ', '    "amount": 240.00,'],
    ['+ ', '    "amount": 420.00,'],
    ['  ', '    "currency": "USD",'],
    ['  ', '    "invoice": "inv_8821",'],
    ['  ', '    "customer": "cus_acme"'],
    ['  ', '  }']
  ];
  for (var d = 0; d < diff.length; d++) {
    var col = diff[d][0] === '-' ? C.failed : diff[d][0] === '+' ? C.success : C.ink2;
    T(well, 12, 10 + d * 14, diff[d][0] + diff[d][1], { size: 10.5, mono: true, color: col });
  }
  // why
  var wy = card(f, 236, 542, 760, 112, { fill: mix(C.retry, C.card, 0.07), border: mix(C.retry, C.card, 0.3), r: 10 });
  svgIcon(wy, 'shield', 16, 16, 18, C.retry);
  T(wy, 44, 14, 'Policy · Refunds over $250', { size: 12, fw: 'sb', color: C.ink });
  T(wy, 44, 34, 'Refunds over $250 require a human approver. Approvals are tied to this exact run and payload. If the run retries with different data, the approval expires.', { size: 10.5, color: C.ink2, w: 696, lh: 15 });
  // prior attempts
  var pa = card(f, 236, 670, 760, 206, { fill: C.card, border: C.hair, r: 10 });
  T(pa, 16, 14, 'Prior attempts', { size: 12.5, fw: 'sb', color: C.ink });
  var ph = [['WHEN', 16], ['BY', 150], ['RESULT', 300], ['NOTE', 410]];
  for (var h = 0; h < ph.length; h++) T(pa, ph[h][1], 44, ph[h][0], { size: 9, fw: 'sb', color: C.muted, ls: 0.8 });
  hline(pa, 0, 60, 760, C.hair);
  var pr = [
    ['Dec 14 · 09:12', 'Maya Okafor', 'Approved', '$240.00 refund to Acme', C.success, 'check-circle'],
    ['Dec 16 · 10:42', 'worker w-07', 'Waiting', '$420.00 refund to Acme', C.retry, 'clock']
  ];
  for (var p = 0; p < pr.length; p++) {
    var ry = 60 + p * 44;
    if (p > 0) hline(pa, 0, ry, 760, C.hair);
    T(pa, 16, ry + 14, pr[p][0], { size: 10.5, mono: true, color: C.muted });
    T(pa, 150, ry + 14, pr[p][1], { size: 11, color: C.ink2 });
    chip(pa, 300, ry + 10, pr[p][2], pr[p][4], pr[p][5], { size: 10, h: 22 });
    T(pa, 410, ry + 14, pr[p][3], { size: 11, color: C.ink2 });
  }
  T(pa, 16, 170, 'Only the current attempt can be approved. Earlier decisions stay in the audit log.', { size: 10, color: C.muted });
  T(pa, 760 - 16 - 100, 170, 'View full history →', { size: 10, fw: 'm', color: C.ink2, w: 100, align: 'RIGHT' });
  // right column
  var rc = card(f, 1012, 154, 400, 252, { fill: C.card, border: C.hair, r: 10 });
  T(rc, 16, 14, 'Run context', { size: 12.5, fw: 'sb', color: C.ink });
  var cr = [['Run', 'run_9f3k', true], ['Attempt', '2 · fence 42', false], ['Effect', 'eff_9f3k_c21a', true], ['Queue', 'payments', false], ['Job version', 'v3', true]];
  for (var c = 0; c < cr.length; c++) {
    var cy = 44 + c * 26;
    T(rc, 16, cy, cr[c][0], { size: 10.5, color: C.muted });
    T(rc, 150, cy, cr[c][1], { size: 11, mono: cr[c][2], color: C.ink2 });
  }
  T(rc, 16, 174, 'Effect status', { size: 10.5, color: C.muted });
  chip(rc, 150, 170, 'Unknown', C.retry, 'alert-circle', { size: 10, h: 22, pad: 8 });
  hline(rc, 16, 208, 368, C.hair);
  T(rc, 16, 220, 'Advanced · Lease & fence', { size: 10.5, fw: 'm', color: C.ink2 });
  T(rc, 16, 236, 'fencing_token 7f2c… · control_epoch 7', { size: 9.5, mono: true, color: C.muted });
  var rb = card(f, 1012, 422, 400, 162, { fill: C.card, border: C.hair, r: 10 });
  T(rb, 16, 14, 'Requested by', { size: 12.5, fw: 'sb', color: C.ink });
  circle(rb, 16, 42, 32, '#1F1F1F', C.strong, 1);
  T(rb, 16, 51, 'W', { size: 11, fw: 'b', color: C.ink, w: 32, align: 'CENTER' });
  T(rb, 58, 42, 'worker w-07', { size: 12, fw: 'm', color: C.ink });
  T(rb, 58, 59, 'payments queue · us-east-1', { size: 10, color: C.muted });
  var rbRows = [['Requested', '10:42:03 UTC'], ['Approval ID', 'apr_7f2c'], ['Step-up', 'Required to approve or reject']];
  for (var b = 0; b < rbRows.length; b++) {
    T(rb, 16, 90 + b * 22, rbRows[b][0], { size: 10.5, color: C.muted });
    T(rb, 150, 90 + b * 22, rbRows[b][1], { size: 10.5, mono: b === 1, color: C.ink2 });
  }
  var ad = card(f, 1012, 600, 400, 166, { fill: C.card, border: C.hair, r: 10 });
  T(ad, 16, 14, 'After you decide', { size: 12.5, fw: 'sb', color: C.ink });
  svgIcon(ad, 'check-circle', 16, 44, 16, C.success);
  T(ad, 40, 42, 'Approve', { size: 11.5, fw: 'sb', color: C.ink });
  T(ad, 40, 59, 'The worker resumes and the refund executes under fence 42. The run moves to Succeeded.', { size: 10.5, color: C.ink2, w: 344, lh: 15 });
  svgIcon(ad, 'x-circle', 16, 106, 16, C.failed);
  T(ad, 40, 104, 'Reject', { size: 11.5, fw: 'sb', color: C.ink });
  T(ad, 40, 121, 'The run fails with approval_rejected. Nothing is sent to the provider.', { size: 10.5, color: C.ink2, w: 344, lh: 15 });
  var dn = card(f, 1012, 782, 400, 94, { fill: C.card, border: C.hair, r: 10 });
  T(dn, 16, 14, 'Decision note', { size: 12.5, fw: 'sb', color: C.ink });
  input(dn, 16, 38, 368, 'Add a note for the audit log (optional)', { h: 30, size: 10.5, placeholder: true });
  T(dn, 16, 74, 'Step-up will ask for your passkey before recording the decision.', { size: 9, color: C.muted });
}

function draw125(f) {
  sidebar(f, 'Settings');
  topbar(f, ['Acme Production', 'Settings', 'Approval policies']);
  pageHead(f, 'Approval policies', 'Ask a human before money moves.');
  btn(f, 1412 - 114, 64, 'New policy', { h: 32, size: 12, v: 'primary', w: 114, icon: 'plus' });
  tabsRow(f, 236, 124, ['General', 'Members', 'Roles', 'API keys', 'Webhooks', 'Audit log', 'SSO', 'Data & privacy', 'Approval policies'], 'Approval policies', { w: 1176, gap: 22 });
  // left list
  var lp = card(f, 236, 164, 400, 452, { fill: C.card, border: C.hair, r: 10 });
  T(lp, 16, 14, 'Policies', { size: 12.5, fw: 'sb', color: C.ink });
  T(lp, 16, 34, '4 policies · 2 active', { size: 10.5, color: C.muted });
  var pols = [
    ['Refunds over $250', 'Active', C.success, 'Queue payments · amount > $250.00', '2 approvers · 1 of 2 · 24h timeout', true],
    ['Payouts over $1,000', 'Active', C.success, 'Queue payouts · amount > $1,000.00', '2 approvers · 1 of 2 · 12h timeout', false],
    ['Production deploys', 'Draft', C.retry, 'Queue deploys · env = production', '3 approvers · 2 of 3 · 4h timeout', false],
    ['Bulk deletes', 'Disabled', C.cancelled, 'Workspace · action = delete', 'Owner only · 1 of 1 · 24h timeout', false]
  ];
  for (var i = 0; i < pols.length; i++) {
    var py = 56 + i * 96;
    var pc = card(lp, 12, py, 376, 88, { fill: pols[i][5] ? '#111111' : C.card, border: pols[i][5] ? C.strong : C.hair, r: 8 });
    T(pc, 14, 12, pols[i][0], { size: 12, fw: 'sb', color: C.ink });
    var ch = chip(pc, 376 - 14 - 10, 11, pols[i][1], pols[i][2], pols[i][2] === C.success ? 'check-circle' : pols[i][2] === C.retry ? 'edit' : 'minus', { size: 9.5, h: 20, pad: 7 });
    ch.x = 376 - 14 - ch.width;
    T(pc, 14, 34, pols[i][3], { size: 10.5, color: C.ink2 });
    T(pc, 14, 54, pols[i][4], { size: 9.5, color: C.muted });
    T(pc, 14, 70, i === 0 ? 'Edited 2h ago by Maya' : i === 1 ? 'Edited 3d ago by Daniel' : i === 2 ? 'Created by Maya · not active' : 'Paused by Daniel · Dec 2', { size: 9, color: C.muted });
  }
  // how policies apply
  var hp = card(f, 236, 632, 400, 244, { fill: C.card, border: C.hair, r: 10 });
  T(hp, 16, 14, 'How policies apply', { size: 12.5, fw: 'sb', color: C.ink });
  var steps = [
    'The most specific scope wins: run, then queue, then workspace.',
    'If two policies match, the most restrictive condition wins.',
    'Approvers must not be the requester — four-eyes is always on for money.',
    'Approvals expire when the timeout passes or the run data changes.'
  ];
  for (var s = 0; s < steps.length; s++) {
    var sy = 44 + s * 40;
    circle(hp, 16, sy + 1, 18, C.sunken, C.hair, 1);
    T(hp, 16, sy + 4, String(s + 1), { size: 9.5, fw: 'm', color: C.ink2, w: 18, align: 'CENTER' });
    T(hp, 42, sy, steps[s], { size: 10.5, color: C.ink2, w: 340, lh: 15 });
  }
  T(hp, 16, 216, 'Changes apply to new requests only.', { size: 9.5, color: C.muted });
  // right builder
  var bd = card(f, 652, 164, 760, 712, { fill: C.card, border: C.hair, r: 10 });
  T(bd, 16, 14, 'Edit policy', { size: 12.5, fw: 'sb', color: C.ink });
  chip(bd, 760 - 16 - 66, 12, 'Active', C.success, 'check-circle', { size: 10, h: 22, pad: 8 });
  hline(bd, 0, 44, 760, C.hair);
  T(bd, 16, 56, 'Policy name', { size: 10, fw: 'm', color: C.muted });
  input(bd, 16, 72, 728, 'Refunds over $250', { h: 34, size: 12 });
  T(bd, 16, 120, 'Scope', { size: 10, fw: 'm', color: C.muted });
  input(bd, 16, 138, 352, 'Queue · payments', { h: 34, size: 11.5, chevron: true, color: C.ink });
  T(bd, 392, 120, 'Condition', { size: 10, fw: 'm', color: C.muted });
  input(bd, 392, 138, 108, 'Amount', { h: 34, size: 11.5, chevron: true, color: C.ink });
  input(bd, 508, 138, 156, 'is greater than', { h: 34, size: 11.5, chevron: true, color: C.ink });
  input(bd, 672, 138, 72, '$250.00', { h: 34, size: 11.5, mono: true });
  T(bd, 16, 186, 'Approvers', { size: 10, fw: 'm', color: C.muted });
  T(bd, 760 - 16 - 220, 187, 'Must be different from the requester', { size: 9.5, color: C.muted, w: 220, align: 'RIGHT' });
  var approvers = [['Maya Okafor', 'MO', 132], ['Daniel Reyes', 'DR', 142]];
  var ax = 16;
  for (var a = 0; a < approvers.length; a++) {
    var ac = card(bd, ax, 204, approvers[a][2], 32, { fill: C.sunken, border: C.hair, r: 99 });
    circle(ac, 6, 6, 20, '#1F1F1F');
    T(ac, 6, 10, approvers[a][1], { size: 8.5, fw: 'm', color: C.ink, w: 20, align: 'CENTER' });
    T(ac, 32, 9, approvers[a][0], { size: 10.5, color: C.ink2 });
    svgIcon(ac, 'x', approvers[a][2] - 22, 10, 12, C.muted);
    ax += approvers[a][2] + 8;
  }
  var addA = card(bd, ax, 204, 132, 32, { fill: null, border: C.strong, r: 99 });
  svgIcon(addA, 'plus', 12, 9, 14, C.ink2);
  T(addA, 32, 9, 'Add approver', { size: 10.5, color: C.ink2 });
  T(bd, 16, 250, 'Quorum', { size: 10, fw: 'm', color: C.muted });
  input(bd, 16, 268, 220, '1 of 2 approvers', { h: 34, size: 11.5, chevron: true, color: C.ink });
  T(bd, 252, 250, 'Timeout', { size: 10, fw: 'm', color: C.muted });
  input(bd, 252, 268, 180, '24 hours', { h: 34, size: 11.5, chevron: true, color: C.ink });
  T(bd, 448, 250, 'On timeout', { size: 10, fw: 'm', color: C.muted });
  input(bd, 448, 268, 296, 'Expire request', { h: 34, size: 11.5, chevron: true, color: C.ink });
  var fe = card(bd, 16, 316, 728, 56, { fill: C.sunken, border: C.hair, r: 8 });
  T(fe, 14, 10, 'Require four-eyes', { size: 11.5, fw: 'm', color: C.ink });
  T(fe, 14, 28, 'The requester cannot approve their own request', { size: 10, color: C.muted });
  toggle(fe, 728 - 14 - 36, 18, true);
  T(bd, 16, 388, 'Notify approvers on', { size: 10, fw: 'm', color: C.muted });
  var chans = [['Email', true], ['Slack', true], ['Webhook', false], ['In-app', true]];
  var chx = 16;
  for (var c = 0; c < chans.length; c++) {
    checkbox(bd, chx, 408, chans[c][1]);
    T(bd, chx + 24, 407, chans[c][0], { size: 11, color: chans[c][1] ? C.ink2 : C.muted });
    chx += 112;
  }
  var cons = callout(bd, 16, 442, 728, 72, C.running, 'info', 'At approval time, the run pauses and frees its slot until someone decides.', 'If nobody decides within 24 hours, the request expires and the run fails with approval_expired.', { tint: 0.07, titleY: 12, bodyY: 32 });
  T(bd, 16, 526, 'Approvers will see', { size: 10, fw: 'm', color: C.muted });
  var pv = card(bd, 16, 544, 728, 76, { fill: C.sunken, border: C.hair, r: 8 });
  T(pv, 14, 10, 'Refund $420.00 to Acme', { size: 11.5, fw: 'sb', color: C.ink });
  T(pv, 14, 28, 'run_9f3k · payments · requested by worker w-07', { size: 10, color: C.muted });
  var pc1 = chip(pv, 14, 46, 'High risk', C.failed, 'alert-triangle', { size: 9.5, h: 20, pad: 7 });
  var pc2 = chip(pv, 14 + pc1.width + 8, 46, '1 of 2 approvers', C.running, 'users', { size: 9.5, h: 20, pad: 7 });
  chip(pv, 14 + pc1.width + 8 + pc2.width + 8, 46, '24h timeout', C.cancelled, 'clock', { size: 9.5, h: 20, pad: 7 });
  hline(bd, 0, 640, 760, C.hair);
  T(bd, 16, 668, 'Last edited by Maya · 2h ago', { size: 10, color: C.muted });
  btn(bd, 760 - 16 - 124 - 10 - 84, 656, 'Cancel', { h: 34, size: 12, w: 84 });
  btn(bd, 760 - 16 - 124, 656, 'Save policy', { h: 34, size: 12, v: 'primary', w: 124 });
}

var BATCH4 = [
  { name: 'CD-123 · Approvals inbox', idx: 14, fn: draw123 },
  { name: 'CD-124 · Approval detail', idx: 15, fn: draw124 },
  { name: 'CD-125 · Settings → Approval policies', idx: 16, fn: draw125 }
];
return await buildScreens(BATCH4);
