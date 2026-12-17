// Billing screens CD-069..CD-075
var page = figma.root.children.find(function (p) { return p.name === '09 - Flow 07: Usage & Billing'; });
await figma.setCurrentPageAsync(page);
await loadFonts();

function recentActivity(root, y) {
  var c = card(root, 236, y, 1176, 150, { fill: C.card, border: C.hair, r: 10 });
  T(c, 16, 14, 'Recent billing activity', { size: 12.5, fw: 'sb', color: C.ink });
  T(c, 0, 16, 'Open audit log ↗', { size: 10.5, fw: 'm', color: C.ink2, w: 180, align: 'RIGHT' }).x = 980;
  var rows = [['Jan 12, 2026', 'Mika Okafor', 'Raised monthly spend limit to $250.00', '10:14 UTC'], ['Jan 1, 2026', 'System', 'Invoice INV-2041 paid — $49.00', '00:03 UTC'], ['Jan 1, 2026', 'Mika Okafor', 'Plan changed from Free to Pro', '00:01 UTC']];
  rows.forEach(function (r, i) {
    var yy = 46 + i * 30;
    T(c, 16, yy, r[0], { size: 10.5, color: C.muted });
    T(c, 110, yy, r[1], { size: 10.5, fw: 'm', color: C.ink2 });
    T(c, 260, yy, r[2], { size: 10.5, color: C.ink2 });
    T(c, 0, yy, r[3], { size: 10, color: C.muted, mono: true, w: 100, align: 'RIGHT' }).x = 1060;
  });
  return c;
}

/* CD-069 Usage overview */
var f69 = billingShell(69, 'CD-069 · Usage overview', 'Usage');
planCard(f69);
meterCard(f69, { pct: 0.78, used: '19,530 of 25,000 worker-minutes used (78%)', note: 'At your current rate you will reach the limit on Jan 29, 2026 (in about 2 days).' });
usageByQueue(f69, 304);
explainerCard(f69, 304);
recentActivity(f69, 602);

/* CD-070 Meter at 70% */
var f70 = billingShell(70, 'CD-070 · Meter at 70%', 'Usage');
var b70 = card(f70, 236, 172, 1176, 54, { fill: '#14110A', border: '#3A2F14', r: 10 });
svgIcon(b70, 'alert-triangle', 20, 18, 16, C.retry);
T(b70, 44, 11, "You've used 70% of this month's worker-minutes", { size: 11.5, fw: 'sb', color: C.ink });
T(b70, 44, 29, '17,500 of 25,000 used. At your current rate you will reach the limit on Jan 29, 2026 (in about 2 days).', { size: 10.5, color: C.ink2 });
planCard(f70, { y: 238, price: '$49/mo · renews Feb 1, 2026' });
meterCard(f70, { y: 238, pct: 0.70, used: '17,500 of 25,000 worker-minutes used (70%)', note: 'Projected to reach the 25,000 limit on Jan 29, 2026 at 10:00 UTC — about 2 days from now.' });
usageByQueue(f70, 366);
explainerCard(f70, 366);
recentActivity(f70, 664);

/* CD-071 Meter at 85% */
var f71 = billingShell(71, 'CD-071 · Meter at 85%', 'Usage');
var b71 = card(f71, 236, 172, 1176, 54, { fill: '#14110A', border: '#3A2F14', r: 10 });
svgIcon(b71, 'alert-triangle', 20, 18, 16, C.retry);
T(b71, 44, 11, '85% of worker-minutes used. New runs pause at 25,000.', { size: 11.5, fw: 'sb', color: C.ink });
T(b71, 44, 29, '21,250 of 25,000 used. At the current rate you will reach the limit in about 9 hours (Jan 27, 19:40 UTC).', { size: 10.5, color: C.ink2 });
planCard(f71, { y: 238 });
meterCard(f71, { y: 238, pct: 0.85, chip: '85% used', chipColor: C.retry, used: '21,250 of 25,000 worker-minutes used (85%)', note: "At this rate you'll reach the limit in about 9 hours. 18,000 worker-minutes projected over the remaining 8 days.", noteColor: C.retry });
var pc71 = card(f71, 236, 366, 500, 278, { fill: C.card, border: C.hair, r: 10 });
T(pc71, 16, 14, 'What happens at the limit', { size: 12.5, fw: 'sb', color: C.ink });
T(pc71, 16, 44, 'New runs wait in the queue until you add capacity.', { size: 11, color: C.ink2 });
T(pc71, 16, 70, 'Upgrade to Team →', { size: 10.5, fw: 'm', color: C.ink2 });
var av71 = card(f71, 752, 366, 660, 278, { fill: '#14110A', border: '#3A2F14', r: 10 });
T(av71, 20, 14, 'Avoid interruption', { size: 12.5, fw: 'sb', color: C.ink });
T(av71, 20, 44, 'Add a top-up now, or upgrade to Team for 150,000 worker-minutes and 50 slots.', { size: 11, color: C.ink2, w: 600 });
btn(av71, 20, 90, 'Add 5,000 min', { w: 130 });
btn(av71, 162, 90, 'Upgrade to Team', { v: 'primary', w: 140 });
recentActivity(f71, 664);

/* CD-072 Limit reached (402) */
var f72 = billingShell(72, 'CD-072 · Limit reached (402)', 'Usage');
var b72 = card(f72, 236, 172, 1176, 58, { fill: '#120B0B', border: '#5A2A2A', r: 10 });
svgIcon(b72, 'alert-circle', 20, 20, 16, C.failed);
T(b72, 44, 11, 'Monthly limit reached — new runs are paused', { size: 11.5, fw: 'sb', color: C.ink });
T(b72, 44, 29, '25,000 of 25,000 worker-minutes used. Existing runs finish normally. Upgrade or add a top-up to start new runs.', { size: 10.5, color: C.ink2 });
btn(b72, 790, 15, 'View usage', { w: 90, h: 28, size: 10.5 });
btn(b72, 890, 15, 'Add 5,000 min', { w: 104, h: 28, size: 10.5 });
btn(b72, 1004, 15, 'Upgrade to Team', { v: 'primary', w: 120, h: 28, size: 10.5 });
planCard(f72, { y: 242 });
meterCard(f72, { y: 242, pct: 1, chip: 'Limit reached', chipColor: C.failed, barColor: C.failed, used: '25,000 of 25,000 worker-minutes used (100%)', note: 'New runs wait in the queue until you upgrade or add a top-up.', noteColor: C.failed });
var wr = card(f72, 236, 366, 696, 344, { fill: C.card, border: C.hair, r: 10 });
T(wr, 16, 14, 'Runs waiting for capacity', { size: 12.5, fw: 'sb', color: C.ink });
chip(wr, 580, 14, '14 waiting', C.retry);
T(wr, 16, 34, 'New runs are paused. Waiting runs start automatically when capacity is added.', { size: 10.5, color: C.muted });
['RUN', 'TASK', 'QUEUE', 'WAITING', 'STATUS'].forEach(function (h, i) { T(wr, [16, 180, 350, 490, 600][i], 62, h, { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6 }); });
var wrows = [['run_44b0…d912', 'charge_card', 'billing', '2h 14m'], ['run_9a12…c7e0', 'send_invoice', 'payments', '1h 48m'], ['run_2f77…b103', 'deliver_webhook', 'webhooks', '52m'], ['run_77aa…e410', 'export_data', 'exports', '21m'], ['run_1c09…a3f2', 'generate_report', 'reports', '8m']];
wrows.forEach(function (r, i) {
  var yy = 92 + i * 38;
  T(wr, 16, yy, r[0], { size: 10.5, color: C.ink, mono: true });
  T(wr, 180, yy, r[1], { size: 11, fw: 'm', color: C.ink });
  T(wr, 350, yy, r[2], { size: 10.5, color: C.muted });
  T(wr, 490, yy, r[3], { size: 10.5, color: C.ink2, mono: true });
  chip(wr, 590, yy - 4, 'Waiting', C.cancelled);
});
T(wr, 16, 286, '+9 more waiting · runs start automatically', { size: 10.5, color: C.muted });
T(wr, 0, 286, 'View all 14 →', { size: 10.5, fw: 'm', color: C.ink2, w: 160, align: 'RIGHT' }).x = 520;
var wk = card(f72, 948, 366, 464, 344, { fill: C.card, border: C.hair, r: 10 });
T(wk, 16, 14, 'What still works', { size: 12.5, fw: 'sb', color: C.ink });
T(wk, 16, 34, 'Billing, exports, and cancellation stay available.', { size: 10.5, color: C.muted });
T(wk, 16, 62, 'AVAILABLE', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.8 });
['View runs, logs & files', 'Export CSV & invoices', 'Cancel workspace', 'Contact support'].forEach(function (s, i) { T(wk, 38, 84 + i * 24, '✓  ' + s, { size: 10.5, color: C.ink2 }); });
T(wk, 16, 186, 'PAUSED', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.8 });
['New runs', 'Scheduled & batch triggers'].forEach(function (s, i) { T(wk, 38, 208 + i * 24, '⊘  ' + s, { size: 10.5, color: C.retry }); });
btn(wk, 16, 270, 'Upgrade to Team', { v: 'primary', w: 120, h: 30, size: 10.5 });
T(wk, 152, 278, 'Compare plans →', { size: 10.5, fw: 'm', color: C.ink2 });
var adv = card(f72, 236, 724, 1176, 42, { fill: C.sunken, border: C.hair, r: 8 });
T(adv, 16, 15, 'Advanced: API requests return HTTP 402 (quota_hard_cap_reached) until the limit resets or capacity is added.', { size: 10, color: C.muted, mono: true });
T(adv, 0, 15, 'API error reference ↗', { size: 10.5, fw: 'm', color: C.ink2, w: 180, align: 'RIGHT' }).x = 980;

/* CD-073 Change plan — proration */
var f73 = billingShell(73, 'CD-073 · Change plan — proration', 'Usage');
planCard(f73);
meterCard(f73, { pct: 0.78 });
usageByQueue(f73, 304);
explainerCard(f73, 304);
scrim(f73, 0.72);
var m73 = card(f73, 420, 120, 600, 660, { fill: C.card, border: C.strong, r: 12, shadow: 0.7 });
T(m73, 24, 20, 'Change plan to Team', { size: 16, fw: 'b', color: C.ink });
T(m73, 24, 50, 'Team · 15 seats included', { size: 11.5, color: C.muted });
T(m73, 24, 92, 'Pro monthly', { size: 11.5, color: C.ink2 });
T(m73, 404, 92, '−$12.60', { size: 10.5, color: C.ink2, mono: true, w: 100, align: 'RIGHT' }).x = 300;
T(m73, 24, 118, 'Team monthly', { size: 11.5, color: C.ink2 });
T(m73, 404, 118, '+$51.74', { size: 10.5, color: C.ink2, mono: true, w: 100, align: 'RIGHT' }).x = 300;
T(m73, 24, 144, 'Usage this cycle (19,530 min)', { size: 11.5, color: C.ink2 });
T(m73, 404, 144, '+$3.13', { size: 10.5, color: C.ink2, mono: true, w: 100, align: 'RIGHT' }).x = 300;
hline(m73, 24, 176, 552, C.hair);
T(m73, 24, 192, 'Charged today', { size: 12, fw: 'sb', color: C.ink });
T(m73, 404, 186, '$42.27', { size: 17, fw: 'b', color: C.ink, w: 140, align: 'RIGHT' }).x = 300;
T(m73, 24, 236, 'Next invoice · Feb 1, 2026', { size: 11.5, color: C.muted });
T(m73, 404, 236, '$199.00', { size: 10.5, color: C.ink2, mono: true, w: 100, align: 'RIGHT' }).x = 300;
T(m73, 24, 268, '150,000 worker-minutes · 50 slots · 15 seats · SSO, audit log & 90-day retention', { size: 10.5, color: C.muted, w: 540 });
[['150,000 worker-minutes/month', 'from 25,000'], ['50 slots', 'from 10'], ['SSO & audit log', 'new']].forEach(function (r, i) { T(m73, 44, 316 + i * 44, r[0], { size: 11.5, fw: 'm', color: C.ink }); T(m73, 0, 316 + i * 44, r[1], { size: 10.5, color: C.muted, w: 120, align: 'RIGHT' }).x = 420; });
T(m73, 404, 460, 'Change payment method', { size: 10.5, fw: 'm', color: C.ink2 });
btn(m73, 24, 600, 'Cancel', { w: 80 });
btn(m73, 452, 600, 'Confirm change', { v: 'primary', w: 124 });

/* CD-074 Checkout waiting */
var f74 = newScreen(page, 'CD-074 · Checkout waiting', 7500);
sidebar(f74, 'Usage & billing');
topbar(f74, ['Acme Production', 'Usage & billing']);
T(f74, 236, 64, 'Change plan', { size: 19, fw: 'b', color: C.ink, ls: -0.2 });
T(f74, 236, 92, 'Confirming your plan change.', { size: 12, color: C.muted });
var w74 = card(f74, 420, 220, 600, 300, { fill: C.card, border: C.hair, r: 12 });
var sp = card(w74, 276, 36, 48, 48, { fill: C.sunken, border: C.strong, r: 24 });
T(sp, 0, 12, '◌', { size: 20, color: C.ink2, w: 48, align: 'CENTER' });
T(w74, 0, 104, 'Confirming your payment', { size: 18, fw: 'b', color: C.ink, w: 600, align: 'CENTER' });
T(w74, 80, 140, "We're confirming your change to Team. This usually takes a few seconds. Keep this tab open.", { size: 11.5, color: C.ink2, w: 440, align: 'CENTER', lh: 17 });
btn(w74, 240, 216, 'Open billing ↗', { w: 120, h: 32 });

/* CD-075 Checkout success */
var f75 = newScreen(page, 'CD-075 · Checkout success', 9000);
sidebar(f75, 'Usage & billing');
topbar(f75, ['Acme Production', 'Usage & billing']);
T(f75, 236, 64, 'Change plan', { size: 19, fw: 'b', color: C.ink, ls: -0.2 });
var ok75 = card(f75, 420, 200, 600, 420, { fill: C.card, border: C.hair, r: 12 });
var tile75 = card(ok75, 276, 36, 48, 48, { fill: '#0E1B15', border: '#1F4D38', r: 24 });
T(tile75, 0, 11, '✓', { size: 20, color: C.success, w: 48, align: 'CENTER' });
T(ok75, 0, 104, "You're on Team", { size: 18, fw: 'b', color: C.ink, w: 600, align: 'CENTER' });
T(ok75, 0, 134, 'Payment confirmed. Your plan is active until Dec 28, 2026.', { size: 12, color: C.muted, w: 600, align: 'CENTER' });
var rc = card(ok75, 60, 178, 480, 92, { fill: C.sunken, border: C.hair, r: 8 });
T(rc, 16, 16, 'Receipt', { size: 11, fw: 'sb', color: C.muted });
T(rc, 16, 40, '150,000 worker-minutes · 50 slots · 15 seats', { size: 10.5, color: C.ink2 });
T(rc, 16, 64, '$42.27 charged today · next invoice $199.00 on Dec 28', { size: 10.5, color: C.muted });
var al = card(ok75, 60, 286, 480, 54, { fill: '#0E1B15', border: '#1F4D38', r: 8 });
T(al, 16, 10, '150,000 worker-minutes available now', { size: 11, fw: 'sb', color: C.success });
T(al, 16, 28, 'New runs can start immediately.', { size: 10.5, color: C.ink2 });
btn(ok75, 180, 360, 'Go to usage', { v: 'primary', w: 120 });
btn(ok75, 312, 360, 'View invoice', { w: 110 });

return 'built billing CD-069..CD-075';
