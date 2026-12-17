/* Page 09 — Usage & Billing: CD-069..CD-075 */
var page = figma.root.children.find(function (p) { return p.name === '09 - Flow 07: Usage & Billing'; });
await figma.setCurrentPageAsync(page);
await loadFonts();
var BASE = { plan: 'Pro', price: '$240/month', renews: 'Jan 1, 2027', seats: '12 of 20 seats', included: '50,000 worker-minutes', reset: 'Resets Jan 1, 2027 · 16 days left' };

function billingHeader(root, active, o) {
  o = o || {};
  var crumbs = [{ label: 'Usage & billing', icon: 'credit-card' }];
  if (active !== 'Usage') crumbs.push({ label: active });
  pShell(root, 'Usage & billing', crumbs);
  pHeader(root, {
    title: o.title || 'Usage & billing',
    sub: o.sub || 'Your plan, worker-minutes, and invoices for Acme Production.',
    actions: o.actions === undefined ? [{ label: 'Manage billing in Stripe', v: 'secondary' }, { label: 'Change plan', v: 'primary' }] : o.actions
  });
  pTabs(root, BILLING_TABS, active, 136);
}
function billingShell(num, name, active, o) {
  var root = newScreen(page, name, (num - 69) * 1500);
  billingHeader(root, active, o);
  return root;
}
function planCard(root, y, o) {
  o = o || {};
  var c = card(root, 236, y, 340, 132, { fill: C.card, border: C.hair, r: 10 });
  pTxt(c, 16, 14, o.label || 'Current plan', { size: 11, lh: 16, fw: 'm', color: C.muted });
  pTxt(c, 16, 30, o.plan || BASE.plan, { size: 20, lh: 28, fw: 'sb', color: C.ink, ls: -0.2 });
  var cp = pChip(c, 16 + (o.plan || BASE.plan).length * 12 + 10, 32, o.chip || 'Active', o.chipTone || 'success', o.chipIcon || 'check-circle', { h: 24 });
  pTxt(c, 16, 64, (o.price || BASE.price) + ' · renews ' + (o.renews || BASE.renews), { size: 12, lh: 16, color: C.ink2 });
  pTxt(c, 16, 86, o.included || '50,000 worker-minutes · 50 GB storage · 12 of 20 seats', { size: 11, lh: 16, color: C.muted });
  pTxt(c, 16, 108, o.link || 'Change plan →', { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
  return c;
}
function meterCard(root, y, o) {
  o = o || {};
  var c = card(root, 596, y, 816, 132, { fill: C.card, border: C.hair, r: 10 });
  pTxt(c, 16, 14, 'Worker-minutes', { size: 14, lh: 20, fw: 'sb', color: C.ink });
  pTxt(c, 16, 38, o.used || '34,120 of 50,000 used (68%)', { size: 12, lh: 16, color: C.ink2 });
  var cp = pChip(c, 0, 14, o.chip || 'Limit projected', o.chipTone || 'retry', o.chipIcon || 'alert-triangle', { h: 24 });
  cp.x = 800 - cp.width;
  pTxt(c, 0, 38, o.reset || BASE.reset, { size: 11, lh: 16, color: C.muted, w: 420, align: 'RIGHT' });
  var pct = o.pct === undefined ? 0.68 : o.pct;
  var track = card(c, 16, 64, 784, 8, { fill: '#1A1A1A', border: false, r: 4 });
  rect(track, 0, 0, Math.max(8, Math.round(784 * pct)), 8, o.barColor || C.ink, { r: 4 });
  [70, 85, 95].forEach(function (v) {
    var tx = 16 + Math.round(784 * v / 100);
    rect(c, tx, 62, 1, 12, '#4A4A4A');
    pTxt(c, tx - 14, 78, v + '%', { size: 11, lh: 14, color: C.muted, w: 28, align: 'CENTER', mono: true });
  });
  pTxt(c, 16, 100, o.note || 'At your current rate you will reach the 50,000 limit on Dec 23, 2026 (in 7 days).', { size: 12, lh: 16, color: o.noteColor || C.retry });
  return c;
}
function queueCard(root, y, o) {
  o = o || {};
  var c = card(root, 236, y, 696, 322, { fill: C.card, border: C.hair, r: 10 });
  pTxt(c, 16, 14, 'Usage by queue', { size: 14, lh: 20, fw: 'sb', color: C.ink });
  pTxt(c, 16, 36, 'Worker-minutes consumed per queue this cycle.', { size: 11, lh: 16, color: C.muted });
  var cols = [[16, 'Queue', 'LEFT'], [176, 'Runs', 'RIGHT'], [320, 'Worker min', 'RIGHT'], [470, 'Share', 'LEFT']];
  cols.forEach(function (col) { pTxt(c, col[0], 58, col[1], { size: 11, lh: 16, fw: 'sb', color: C.muted, w: col[2] === 'RIGHT' ? 120 : undefined, align: col[2] }); });
  var rows = o.rows || [
    ['payments', '482', '16,840', '49.4%'], ['reports', '318', '9,120', '26.7%'], ['emails', '246', '3,760', '11.0%'],
    ['exports', '142', '2,560', '7.5%'], ['webhooks', '68', '1,100', '3.2%'], ['billing', '28', '740', '2.2%']
  ];
  var maxPct = 49.4;
  rows.forEach(function (r, i) {
    var yy = 84 + i * 32;
    if (i) hline(c, 16, yy - 8, 664, '#141414');
    pTxt(c, 16, yy, r[0], { size: 12, lh: 16, fw: 'm', color: C.ink2 });
    pTxt(c, 176, yy, r[1], { size: 12, lh: 16, color: C.ink2, w: 100, align: 'RIGHT', mono: true });
    pTxt(c, 300, yy, r[2], { size: 12, lh: 16, color: C.ink2, w: 140, align: 'RIGHT', mono: true });
    var bw = Math.round(120 * parseFloat(r[3]) / maxPct);
    rect(c, 470, yy + 6, 120, 5, '#1A1A1A', { r: 2.5 });
    rect(c, 470, yy + 6, Math.max(4, bw), 5, C.ink, { r: 2.5 });
    pTxt(c, 600, yy, r[3], { size: 12, lh: 16, color: C.ink2, w: 80, align: 'RIGHT', mono: true });
  });
  pTxt(c, 16, 292, 'Last aggregated at 14:42:03 UTC · refreshes every 60s', { size: 11, lh: 16, color: C.muted });
  pTxt(c, 0, 292, 'View runs →', { size: 12, lh: 16, fw: 'sb', color: C.ink2, w: 120, align: 'RIGHT' }).x = 560;
  return c;
}
function explainerCard(root, y, o) {
  o = o || {};
  var c = card(root, 948, y, 464, 322, { fill: C.card, border: C.hair, r: 10 });
  pTxt(c, 16, 14, 'What is a worker-minute?', { size: 14, lh: 20, fw: 'sb', color: C.ink });
  pTxt(c, 16, 40, 'One worker-minute is one worker slot busy for 60 seconds. Queue wait, retries, and idle slots are not billed.', { size: 12, lh: 18, color: C.ink2, w: 428 });
  var rows = o.rows || [['Included in Pro', '50,000 min'], ['Used this cycle', '34,120 min'], ['Overage rate', '$0.004 / min'], ['Estimated next invoice', '$240.00']];
  rows.forEach(function (r, i) {
    var yy = 108 + i * 38;
    hline(c, 16, yy - 8, 432, '#141414');
    pTxt(c, 16, yy, r[0], { size: 12, lh: 16, color: C.muted });
    pTxt(c, 0, yy, r[1], { size: i === rows.length - 1 ? 13 : 12, lh: 16, fw: i === rows.length - 1 ? 'sb' : 'm', color: C.ink2, w: 200, align: 'RIGHT' }).x = 248;
  });
  pTxt(c, 16, 268, 'View usage docs ↗', { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
  pTxt(c, 16, 290, 'Estimated next invoice is charged on Jan 1, 2027.', { size: 11, lh: 16, color: C.muted });
  return c;
}
function recentCard(root, y, h, rows) {
  var c = card(root, 236, y, 1176, h, { fill: C.card, border: C.hair, r: 10 });
  pTxt(c, 16, 14, 'Recent billing activity', { size: 14, lh: 20, fw: 'sb', color: C.ink });
  pTxt(c, 0, 16, 'Open audit log ↗', { size: 12, lh: 16, fw: 'm', color: C.ink2, w: 140, align: 'RIGHT' }).x = 1020;
  rows.forEach(function (r, i) {
    var yy = 48 + i * 30;
    if (i) hline(c, 16, yy - 8, 1144, '#141414');
    pTxt(c, 16, yy, r[0], { size: 11, lh: 16, color: C.muted, w: 110 });
    pTxt(c, 140, yy, r[1], { size: 12, lh: 16, fw: 'm', color: C.ink2, w: 140 });
    pTxt(c, 300, yy, r[2], { size: 12, lh: 16, color: C.ink2 });
    pTxt(c, 0, yy, r[3], { size: 11, lh: 16, color: C.muted, w: 110, align: 'RIGHT', mono: true }).x = 1050;
  });
  return c;
}

/* CD-069 Usage overview */
var f69 = billingShell(69, 'CD-069 · Usage overview', 'Usage');
planCard(f69, 182);
meterCard(f69, 182);
queueCard(f69, 330);
explainerCard(f69, 330);
recentCard(f69, 668, 182, [
  ['Dec 16, 2026', 'Musa Adeyemi', 'Raised monthly spend limit to $250.00', '10:14 UTC'],
  ['Dec 1, 2026', 'System', 'Invoice INV-2041 paid — $240.00', '00:03 UTC'],
  ['Nov 1, 2026', 'Musa Adeyemi', 'Invoice INV-1978 paid — $240.00', '00:03 UTC']
]);

/* CD-070 Meter at 70% */
var f70 = billingShell(70, 'CD-070 · Meter at 70%', 'Usage');
pCallout(f70, 236, 182, 1176, 64, 'retry', 'alert-triangle', "You've used 70% of this month's worker-minutes", '35,000 of 50,000 used. At your current rate you will reach the limit on Dec 23, 2026 (in 7 days).');
planCard(f70, 262);
meterCard(f70, 262, {
  pct: 0.70, used: '35,000 of 50,000 used (70%)', chip: 'Limit projected', chipTone: 'retry', chipIcon: 'alert-triangle',
  note: 'Projected to reach 50,000 on Dec 23, 2026 — 7 days before reset.'
});
queueCard(f70, 410, {
  rows: [['payments', '482', '17,300', '49.4%'], ['reports', '318', '9,350', '26.7%'], ['emails', '246', '3,850', '11.0%'],
    ['exports', '142', '2,620', '7.5%'], ['webhooks', '68', '1,130', '3.2%'], ['billing', '28', '750', '2.1%']]
});
explainerCard(f70, 410, { rows: [['Included in Pro', '50,000 min'], ['Used this cycle', '35,000 min'], ['Overage rate', '$0.004 / min'], ['Estimated next invoice', '$240.00']] });
recentCard(f70, 748, 112, [
  ['Dec 16, 2026', 'Musa Adeyemi', 'Raised monthly spend limit to $250.00', '10:14 UTC'],
  ['Dec 1, 2026', 'System', 'Invoice INV-2041 paid — $240.00', '00:03 UTC']
]);

/* CD-071 Meter at 85% */
var f71 = billingShell(71, 'CD-071 · Meter at 85%', 'Usage');
pCallout(f71, 236, 182, 1176, 64, 'retry', 'alert-triangle', '85% of worker-minutes used. New runs pause at 50,000.', '42,500 of 50,000 used. At the current rate you will reach the limit in about 3 days (Dec 19, 2026).');
planCard(f71, 262);
meterCard(f71, 262, {
  pct: 0.85, used: '42,500 of 50,000 used (85%)', chip: 'At risk', chipTone: 'degraded', chipIcon: 'alert-circle',
  note: "At this rate you'll reach the limit in about 3 days. 20,800 more worker-minutes projected over the remaining 16 days."
});
var wl = card(f71, 236, 410, 560, 240, { fill: C.card, border: C.hair, r: 10 });
pTxt(wl, 16, 16, 'What happens at the limit', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pTxt(wl, 16, 42, 'New runs wait in the queue until you add capacity.', { size: 12, lh: 18, color: C.ink2 });
var lim = [['clock', 'Running runs finish normally.'], ['pause', 'New runs wait in the queue.'], ['calendar', 'Scheduled triggers are paused.']];
lim.forEach(function (r, i) { pIcon(wl, r[0], 16, 78 + i * 30, 15, C.muted); pTxt(wl, 40, 77 + i * 30, r[1], { size: 12, lh: 16, color: C.ink2 }); });
pTxt(wl, 16, 196, 'Upgrade to Team →', { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
var av = card(f71, 812, 410, 600, 240, { fill: C.card, border: C.hair, r: 10 });
pTxt(av, 20, 16, 'Avoid interruption', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pTxt(av, 20, 44, 'Add a top-up now, or upgrade to Team for 200,000 worker-minutes and 50 seats.', { size: 12, lh: 18, color: C.ink2, w: 540 });
pBtn(av, 20, 92, 'Add 5,000 min', { icon: 'plus', h: 36 });
pBtn(av, 172, 92, 'Upgrade to Team', { v: 'primary', icon: 'arrow-right', h: 36 });
pTxt(av, 20, 152, 'Top-ups are added immediately. Plan changes are prorated.', { size: 11, lh: 16, color: C.muted });
pTxt(av, 20, 196, 'Compare plans →', { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
recentCard(f71, 666, 180, [
  ['Dec 16, 2026', 'Musa Adeyemi', 'Raised monthly spend limit to $250.00', '10:14 UTC'],
  ['Dec 1, 2026', 'System', 'Invoice INV-2041 paid — $240.00', '00:03 UTC'],
  ['Nov 1, 2026', 'Musa Adeyemi', 'Invoice INV-1978 paid — $240.00', '00:03 UTC']
]);

/* CD-072 Limit reached (402) */
var f72 = billingShell(72, 'CD-072 · Limit reached (402)', 'Usage', {
  actions: [{ label: 'Manage billing in Stripe', v: 'secondary' }]
});
var b72 = card(f72, 236, 182, 1176, 68, { fill: ST.failed.bg, border: ST.failed.bd, r: 10 });
pIcon(b72, 'alert-circle', 20, 24, 18, C.failed);
pTxt(b72, 48, 12, 'Monthly limit reached — new runs are paused', { size: 13, lh: 18, fw: 'sb', color: C.ink });
pTxt(b72, 48, 34, '50,000 of 50,000 worker-minutes used. Existing runs finish normally. Upgrade or add a top-up to start new runs.', { size: 12, lh: 16, color: C.ink2 });
pBtn(b72, 780, 18, 'View usage', { v: 'ghost', h: 32 });
pBtn(b72, 868, 18, 'Add 5,000 min', { icon: 'plus', h: 32 });
pBtn(b72, 1012, 18, 'Upgrade to Team', { v: 'primary', icon: 'arrow-right', h: 32 });
planCard(f72, 266);
meterCard(f72, 266, { pct: 1, used: '50,000 of 50,000 used (100%)', chip: 'Limit reached', chipTone: 'failed', chipIcon: 'alert-triangle', barColor: C.failed, note: 'New runs wait in the queue until you upgrade or add a top-up.', noteColor: C.failed });
var wr = card(f72, 236, 414, 696, 328, { fill: C.card, border: C.hair, r: 10 });
pTxt(wr, 16, 14, 'Runs waiting for capacity', { size: 14, lh: 20, fw: 'sb', color: C.ink });
var wcp = pChip(wr, 0, 14, '14 waiting', 'retry', 'clock'); wcp.x = 680 - wcp.width;
pTxt(wr, 16, 36, 'New runs are paused. Waiting runs start automatically when capacity is added.', { size: 11, lh: 16, color: C.muted });
pTableHead(wr, [{ x: 16, label: 'Run' }, { x: 176, label: 'Task' }, { x: 360, label: 'Queue' }, { x: 490, label: 'Waiting', align: 'RIGHT', w: 80 }, { x: 590, label: 'Status' }], 36, 60);
var wrows = [['run_44b0…d912', 'charge_card', 'billing', '2h 14m'], ['run_9a12…c7e0', 'send_invoice', 'payments', '1h 48m'], ['run_2f77…b103', 'deliver_webhook', 'webhooks', '52m'], ['run_77aa…e410', 'export_data', 'exports', '21m'], ['run_1c09…a3f2', 'generate_report', 'reports', '8m']];
wrows.forEach(function (r, i) {
  var yy = 100 + i * 36;
  pTxt(wr, 16, yy, r[0], { size: 11, lh: 16, mono: true, color: C.ink });
  pTxt(wr, 176, yy, r[1], { size: 12, lh: 16, fw: 'm', color: C.ink });
  pTxt(wr, 360, yy, r[2], { size: 11, lh: 16, color: C.muted });
  pTxt(wr, 450, yy, r[3], { size: 11, lh: 16, color: C.ink2, w: 120, align: 'RIGHT', mono: true });
  pChip(wr, 590, yy - 4, 'Waiting', 'cancelled', 'clock');
  if (i < 4) hline(wr, 0, yy + 28, 696, '#141414');
});
pTxt(wr, 16, 292, '+9 more waiting · runs start automatically', { size: 11, lh: 16, color: C.muted });
pTxt(wr, 0, 292, 'View all 14 →', { size: 12, lh: 16, fw: 'sb', color: C.ink2, w: 120, align: 'RIGHT' }).x = 560;
var wk = card(f72, 948, 414, 464, 328, { fill: C.card, border: C.hair, r: 10 });
pTxt(wk, 16, 14, 'What still works', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pTxt(wk, 16, 36, 'Billing, exports, and support stay available.', { size: 11, lh: 16, color: C.muted });
pEyebrow(wk, 16, 66, 'Available', { ls: 0.7 });
['View runs, logs & files', 'Export CSV & invoices', 'Contact support'].forEach(function (s, i) { pIcon(wk, 'check', 16, 92 + i * 28, 14, C.success); pTxt(wk, 38, 91 + i * 28, s, { size: 12, lh: 16, color: C.ink2 }); });
pEyebrow(wk, 16, 186, 'Paused', { ls: 0.7 });
['New runs', 'Scheduled & batch triggers'].forEach(function (s, i) { pIcon(wk, 'pause', 16, 212 + i * 28, 14, C.retry); pTxt(wk, 38, 211 + i * 28, s, { size: 12, lh: 16, color: C.ink2 }); });
pBtn(wk, 16, 274, 'Compare plans', { v: 'secondary', icon: 'arrow-right', h: 32 });
pTxt(f72, 236, 760, 'Developer details: API requests return 402 until the limit resets or capacity is added.', { size: 11, lh: 16, color: C.muted });
pTxt(f72, 0, 760, 'API error reference ↗', { size: 12, lh: 16, fw: 'sb', color: C.ink2, w: 160, align: 'RIGHT' }).x = 1252;

/* CD-073 Change plan — proration */
function drawUsageBase(root) {
  pShell(root, 'Usage & billing', [{ label: 'Usage & billing', icon: 'credit-card' }]);
  pHeader(root, { title: 'Usage & billing', sub: 'Your plan, worker-minutes, and invoices for Acme Production.', actions: [{ label: 'Manage billing in Stripe', v: 'secondary' }, { label: 'Change plan', v: 'primary' }] });
  pTabs(root, BILLING_TABS, 'Usage', 136);
  planCard(root, 182);
  meterCard(root, 182);
  queueCard(root, 330);
  explainerCard(root, 330);
}
var f73 = newScreen(page, 'CD-073 · Change plan — proration', 6000);
drawUsageBase(f73);
pScrim(f73, 0.72);
var m73 = pModal(f73, 410, 150, 620, 560, { name: 'Change plan dialog' });
pTxt(m73, 24, 22, 'Change plan to Team', { size: 18, lh: 24, fw: 'sb', color: C.ink, ls: -0.2 });
pTxt(m73, 24, 50, 'Team · 50 seats included · renews Jan 1, 2027', { size: 12, lh: 16, color: C.muted });
pIcon(m73, 'x', 576, 26, 18, C.muted);
var mrows = [['Pro monthly', 'Unused Dec 16 – Jan 1', '−$123.87'], ['Team monthly', 'Dec 16 – Jan 1, prorated', '+$412.90'], ['Usage this cycle', '34,120 worker-minutes included', '$0.00']];
mrows.forEach(function (r, i) {
  var yy = 88 + i * 30;
  pTxt(m73, 24, yy, r[0], { size: 12, lh: 16, color: C.ink2 });
  pTxt(m73, 160, yy, r[1], { size: 11, lh: 16, color: C.muted });
  pTxt(m73, 0, yy, r[2], { size: 12, lh: 16, color: C.ink2, mono: true, w: 100, align: 'RIGHT' }).x = 496;
});
hline(m73, 24, 182, 572, C.hair);
pTxt(m73, 24, 196, 'Charged today', { size: 13, lh: 18, fw: 'sb', color: C.ink });
pTxt(m73, 0, 190, '$289.03', { size: 24, lh: 30, fw: 'sb', color: C.ink, w: 160, align: 'RIGHT' }).x = 436;
pTxt(m73, 24, 238, 'Next invoice · Jan 1, 2027', { size: 12, lh: 16, color: C.muted });
pTxt(m73, 0, 238, '$800.00', { size: 12, lh: 16, color: C.ink2, mono: true, w: 100, align: 'RIGHT' }).x = 496;
pTxt(m73, 24, 266, '200,000 worker-minutes · 50 seats · SSO, audit log & 90-day retention', { size: 11, lh: 16, color: C.muted, w: 572 });
hline(m73, 24, 300, 572, C.hair);
[['200,000 worker-minutes/month', 'from 50,000'], ['50 seats', 'from 20'], ['SSO & audit log', 'new']].forEach(function (r, i) {
  var yy = 318 + i * 36;
  pIcon(m73, 'check-circle', 24, yy, 15, C.success);
  pTxt(m73, 48, yy - 1, r[0], { size: 12, lh: 16, fw: 'm', color: C.ink });
  pTxt(m73, 0, yy, r[1], { size: 11, lh: 16, color: C.muted, w: 120, align: 'RIGHT' }).x = 476;
});
var pay = card(m73, 24, 438, 572, 48, { fill: C.sunken, border: C.hair, r: 8 });
pLogo(pay, 'visa', 14, 15, 18, C.ink);
pTxt(pay, 40, 15, 'Visa •••• 4242', { size: 12, lh: 16, fw: 'm', color: C.ink });
pTxt(pay, 0, 15, 'Change payment method', { size: 12, lh: 16, fw: 'sb', color: C.ink2, w: 180, align: 'RIGHT' }).x = 378;
hline(m73, 0, 500, 620, C.hair);
pBtn(m73, 24, 516, 'Cancel', { h: 36 });
var cbtn = pBtn(m73, 0, 516, 'Confirm change', { v: 'primary', icon: 'arrow-right', h: 36 });
cbtn.x = 596 - cbtn.width;

/* CD-074 Checkout waiting */
var f74 = newScreen(page, 'CD-074 · Checkout waiting', 7500);
pShell(f74, 'Usage & billing', [{ label: 'Usage & billing', icon: 'credit-card' }, { label: 'Change plan' }]);
pHeader(f74, { title: 'Change plan', sub: 'Confirming your plan change.' });
var w74 = card(f74, 420, 220, 600, 330, { fill: C.card, border: C.hair, r: 14 });
var sp74 = card(w74, 276, 40, 48, 48, { fill: C.sunken, border: C.strong, r: 24 });
pIcon(sp74, 'loader', 13, 13, 22, C.ink2);
pTxt(w74, 0, 112, 'Confirming your payment', { size: 20, lh: 28, fw: 'sb', color: C.ink, w: 600, align: 'CENTER', ls: -0.2 });
pTxt(w74, 80, 148, "We're confirming your change to Team. This usually takes a few seconds. Keep this tab open.", { size: 12, lh: 18, color: C.ink2, w: 440, align: 'CENTER' });
pTxt(w74, 0, 210, 'Taking longer than expected? Check your connection or open billing.', { size: 11, lh: 16, color: C.muted, w: 600, align: 'CENTER' });
pBtn(w74, 236, 250, 'Open billing', { icon: 'external-link', h: 36 });

/* CD-075 Checkout success */
var f75 = newScreen(page, 'CD-075 · Checkout success', 9000);
pShell(f75, 'Usage & billing', [{ label: 'Usage & billing', icon: 'credit-card' }, { label: 'Change plan' }]);
pHeader(f75, { title: 'Change plan', sub: 'Payment confirmed.' });
var ok75 = card(f75, 420, 190, 600, 480, { fill: C.card, border: C.hair, r: 14 });
var tile75 = card(ok75, 276, 36, 48, 48, { fill: ST.success.bg, border: ST.success.bd, r: 24 });
pIcon(tile75, 'check-circle', 13, 13, 22, C.success);
pTxt(ok75, 0, 100, "You're on Team", { size: 20, lh: 28, fw: 'sb', color: C.ink, w: 600, align: 'CENTER', ls: -0.2 });
pTxt(ok75, 0, 134, 'Payment confirmed. Team is active until Jan 1, 2027.', { size: 12, lh: 18, color: C.muted, w: 600, align: 'CENTER' });
var rc75 = card(ok75, 60, 178, 480, 112, { fill: C.sunken, border: C.hair, r: 10 });
pTxt(rc75, 16, 14, 'Receipt', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pLogo(rc75, 'stripe', 446, 14, 18, '#7A73FF');
pTxt(rc75, 16, 38, 'Team monthly · Dec 16, 2026 – Jan 1, 2027', { size: 12, lh: 16, color: C.ink2 });
pTxt(rc75, 16, 62, '$289.03 charged today · next invoice $800.00 on Jan 1, 2027', { size: 11, lh: 16, color: C.muted });
pTxt(rc75, 16, 84, '200,000 worker-minutes · 50 seats · SSO, audit log', { size: 11, lh: 16, color: C.muted });
var al75 = card(ok75, 60, 304, 480, 58, { fill: ST.success.bg, border: ST.success.bd, r: 10 });
pIcon(al75, 'check-circle', 16, 20, 18, C.success);
pTxt(al75, 42, 10, '200,000 worker-minutes included this cycle', { size: 12, lh: 16, fw: 'sb', color: C.success });
pTxt(al75, 42, 30, 'New runs can start immediately.', { size: 11, lh: 16, color: C.ink2 });
pBtn(ok75, 172, 392, 'Go to usage', { v: 'primary', icon: 'arrow-right', h: 36 });
pBtn(ok75, 308, 392, 'View invoice', { icon: 'file-text', h: 36 });
pTxt(ok75, 0, 444, 'Receipt emailed to billing@acme.dev', { size: 11, lh: 16, color: C.muted, w: 600, align: 'CENTER' });

return 'built CD-069..075';
