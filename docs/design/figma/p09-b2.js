/* Page 09 — Usage & Billing: CD-076..CD-080 */
var page = figma.root.children.find(function (p) { return p.name === '09 - Flow 07: Usage & Billing'; });
await figma.setCurrentPageAsync(page);
await loadFonts();
var BILL_TABS = ['Usage', 'Invoices', 'Spend limit', 'Payment'];
function pHeader2(root, o) {
  var crumbs = o.crumbs || [{ label: 'Usage & billing', icon: 'credit-card' }];
  pShell(root, 'Usage & billing', crumbs);
  pHeader(root, { title: o.title || 'Usage & billing', sub: o.sub || 'Your plan, worker-minutes, and invoices for Acme Production.', actions: o.actions });
  pTabs(root, BILL_TABS, o.tab || 'Usage', 136);
}
function pHeader3(root, o) {
  var crumbs = o.crumbs || [{ label: 'Usage & billing', icon: 'credit-card' }];
  pShell(root, 'Usage & billing', crumbs);
  pHeader(root, { title: o.title || 'Usage & billing', sub: o.sub || 'Your plan, worker-minutes, and invoices for Acme Production.', actions: [] });
  var made = [];
  for (var i = 0; i < (o.actions || []).length; i++) {
    var a = o.actions[i];
    made.push(a.logo ? pLogoBtn(root, 0, 74, a.label, a.logo, { v: a.v }) : pBtn(root, 0, 74, a.label, { v: a.v, icon: a.icon, h: 32 }));
  }
  var total = 0; for (var j = 0; j < made.length; j++) total += made[j].width + (j ? 8 : 0);
  var ax = 1412 - total;
  for (var k = 0; k < made.length; k++) { made[k].x = ax; ax += made[k].width + 8; }
  pTabs(root, BILL_TABS, o.tab || 'Usage', 136);
}
function planCard2(root, y, o) {
  o = o || {};
  var c = card(root, 236, y, 340, 132, { fill: C.card, border: C.hair, r: 10 });
  pTxt(c, 16, 14, o.label || 'Current plan', { size: 11, lh: 16, fw: 'm', color: C.muted });
  pTxt(c, 16, 30, 'Pro', { size: 20, lh: 28, fw: 'sb', color: C.ink, ls: -0.2 });
  pChip(c, 54, 32, o.chip || 'Active', o.chipTone || 'success', o.chipIcon || 'check-circle', { h: 24 });
  pTxt(c, 16, 64, o.price || '$240/month · renews Jan 1, 2027', { size: 12, lh: 16, color: C.ink2 });
  pTxt(c, 16, 86, '50,000 worker-minutes · 50 GB storage · 12 of 20 seats', { size: 11, lh: 16, color: C.muted });
  pTxt(c, 16, 108, o.link || 'Change plan →', { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
  return c;
}
function meterCard2(root, y, o) {
  o = o || {};
  var c = card(root, 596, y, 816, 132, { fill: C.card, border: C.hair, r: 10 });
  pTxt(c, 16, 14, 'Worker-minutes', { size: 14, lh: 20, fw: 'sb', color: C.ink });
  pTxt(c, 16, 38, o.used || '34,120 of 50,000 used (68%)', { size: 12, lh: 16, color: C.ink2 });
  var cp = pChip(c, 0, 14, o.chip || 'Limit projected', o.chipTone || 'retry', o.chipIcon || 'alert-triangle', { h: 24 });
  cp.x = 800 - cp.width;
  pTxt(c, 0, 38, 'Resets Jan 1, 2027 · 16 days left', { size: 11, lh: 16, color: C.muted, w: 420, align: 'RIGHT' });
  var pct = o.pct === undefined ? 0.68 : o.pct;
  var track = card(c, 16, 64, 784, 8, { fill: '#1A1A1A', border: false, r: 4 });
  rect(track, 0, 0, Math.max(8, Math.round(784 * pct)), 8, o.barColor || C.ink, { r: 4 });
  [70, 85, 95].forEach(function (v) {
    var tx = 16 + Math.round(784 * v / 100);
    rect(c, tx, 62, 1, 12, '#4A4A4A');
    pTxt(c, tx - 14, 78, v + '%', { size: 11, lh: 14, color: C.muted, w: 28, align: 'CENTER', mono: true });
  });
  pTxt(c, 16, 100, o.note || 'Runs continue during the grace period.', { size: 12, lh: 16, color: o.noteColor || C.muted });
  return c;
}
function checkPill(parent, x, y, label, on) {
  var h = 28, iconSize = 14, gap = 6, lh = 16;
  var f = card(parent, x, y, 10, h, { fill: on ? C.raised : C.card, border: on ? C.strong : C.hair, r: h / 2 });
  var ic = on ? pIcon(f, 'check', 0, 0, iconSize, C.ink) : null;
  var t = pTxt(f, 0, 0, label, { size: 11, lh: lh, fw: 'sb', color: on ? C.ink : C.ink2 });
  var contentW = (ic ? iconSize + gap : 0) + Math.ceil(t.width);
  var w = contentW + 24;
  f.resize(w, h);
  var sx = Math.round((w - contentW) / 2);
  if (ic) ic.x = sx;
  t.x = sx + (ic ? iconSize + gap : 0);
  t.y = Math.round((h - lh) / 2);
  return f;
}

/* CD-076 Spend limit settings */
var f76 = newScreen(page, 'CD-076 · Spend limit settings', 10500);
pHeader2(f76, { tab: 'Spend limit', crumbs: [{ label: 'Usage & billing', icon: 'credit-card' }, { label: 'Spend limit' }], sub: 'Set limits on worker-minutes for Acme Production.', actions: [{ label: 'View usage', v: 'secondary', icon: 'arrow-up-right' }] });
var main76 = card(f76, 236, 182, 696, 620, { fill: C.card, border: C.hair, r: 10 });
pTxt(main76, 20, 18, 'Monthly spend limit', { size: 16, lh: 24, fw: 'sb', color: C.ink });
pTxt(main76, 20, 44, 'Choose what happens when this cycle reaches 50,000 worker-minutes.', { size: 12, lh: 16, color: C.muted });
var o1 = card(main76, 20, 74, 656, 88, { fill: C.sunken, border: C.focus, r: 10 });
circle(o1, 16, 18, 14, C.focus); circle(o1, 20, 22, 6, C.card);
pTxt(o1, 42, 10, 'Stop new runs at included usage', { size: 13, lh: 18, fw: 'sb', color: C.ink });
pTxt(o1, 42, 32, 'New runs wait in the queue until capacity is added.', { size: 12, lh: 16, color: C.ink2 });
pTxt(o1, 42, 58, '50,000 worker-minutes · Overage $0.00 · Stop new runs at limit', { size: 11, lh: 16, color: C.muted });
var cur = pChip(o1, 0, 12, 'Current', 'success', 'check-circle'); cur.x = 640 - cur.width;
var o2 = card(main76, 20, 174, 656, 112, { fill: C.sunken, border: C.hair, r: 10 });
circle(o2, 16, 18, 14, null, C.strong, 1.5);
pTxt(o2, 42, 10, 'Allow overage up to a spend limit', { size: 13, lh: 18, fw: 'sb', color: C.ink });
pTxt(o2, 42, 32, 'Runs keep going and overage is billed at $0.004 per worker-minute.', { size: 12, lh: 16, color: C.muted });
pField(o2, 42, 58, 150, '$ 250.00', { h: 36, size: 12, mono: true });
pTxt(o2, 208, 68, 'Allows about 62,500 extra worker-minutes before the limit.', { size: 11, lh: 16, color: C.muted });
var o3 = card(main76, 20, 298, 656, 72, { fill: C.sunken, border: C.hair, r: 10 });
circle(o3, 16, 18, 14, null, C.strong, 1.5);
pTxt(o3, 42, 10, 'Unlimited overage', { size: 13, lh: 18, fw: 'sb', color: C.ink });
pTxt(o3, 42, 32, 'Available on Enterprise plans with a custom agreement.', { size: 12, lh: 16, color: C.muted });
var ent = pChip(o3, 0, 20, 'Enterprise only', 'cancelled', null); ent.x = 640 - ent.width;
hline(main76, 20, 392, 656, C.hair);
pTxt(main76, 20, 408, 'Usage alerts', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pTxt(main76, 20, 430, 'Notify billing@acme.dev and #ops-alerts when usage crosses:', { size: 12, lh: 16, color: C.muted });
checkPill(main76, 20, 456, '70%', true);
checkPill(main76, 104, 456, '85%', true);
checkPill(main76, 188, 456, '95%', false);
var spike = card(main76, 20, 502, 656, 56, { fill: C.sunken, border: C.hair, r: 8 });
pTxt(spike, 16, 9, 'Daily spike alert (3× normal usage)', { size: 12, lh: 16, fw: 'm', color: C.ink });
pTxt(spike, 16, 29, 'Send an alert when daily usage is 3× the 30-day average.', { size: 11, lh: 16, color: C.muted });
pToggle(spike, 604, 18, true);
hline(main76, 20, 578, 656, C.hair);
pTxt(main76, 20, 594, '2 unsaved changes · Last changed by Musa Adeyemi on Dec 16, 2026', { size: 11, lh: 16, color: C.muted });
var save76 = pBtn(main76, 0, 588, 'Save changes', { v: 'primary', h: 32 });
save76.x = 676 - save76.width;
var disc76 = pBtn(main76, 0, 588, 'Discard', { v: 'ghost', h: 32 });
disc76.x = save76.x - 8 - disc76.width;
var est = card(f76, 948, 182, 464, 210, { fill: C.card, border: C.hair, r: 10 });
pTxt(est, 16, 16, 'Estimated overage', { size: 14, lh: 20, fw: 'sb', color: C.ink });
[['Usage this cycle', '34,120 min'], ['Included in Pro', '50,000 min'], ['Projected at reset', '68,200 min']].forEach(function (r, i) {
  pTxt(est, 16, 52 + i * 30, r[0], { size: 12, lh: 16, color: C.muted });
  pTxt(est, 0, 52 + i * 30, r[1], { size: 12, lh: 16, color: C.ink2, mono: true, w: 140, align: 'RIGHT' }).x = 300;
});
hline(est, 16, 146, 432, C.hair);
pTxt(est, 16, 160, 'Estimated overage', { size: 12, lh: 16, fw: 'm', color: C.ink });
pTxt(est, 0, 156, '$72.80', { size: 16, lh: 20, fw: 'sb', color: C.retry, w: 140, align: 'RIGHT' }).x = 300;
pTxt(est, 16, 184, 'If overage is enabled at $0.004 per worker-minute.', { size: 11, lh: 16, color: C.muted });
var hl = card(f76, 948, 408, 464, 140, { fill: C.card, border: C.hair, r: 10 });
pTxt(hl, 16, 16, 'How limits work', { size: 14, lh: 20, fw: 'sb', color: C.ink });
[['Limits apply to worker minutes, not dollars.'], ['Running runs always finish. Only new runs pause.']].forEach(function (r, i) { pIcon(hl, 'info', 16, 52 + i * 32, 15, C.muted); pTxt(hl, 40, 51 + i * 32, r[0], { size: 12, lh: 16, color: C.ink2, w: 400 }); });
pTxt(hl, 16, 110, 'View usage →', { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
var gd = card(f76, 948, 564, 464, 130, { fill: C.card, border: C.hair, r: 10 });
pTxt(gd, 16, 16, 'Guardrails', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pTxt(gd, 16, 42, 'Spend limit changes are written to the audit log with actor, before and after values.', { size: 12, lh: 18, color: C.ink2, w: 432 });
pTxt(gd, 16, 92, 'Read policy docs ↗', { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
pTxt(f76, 236, 818, 'Spend limits are enforced by Cadelora before a run starts.', { size: 11, lh: 16, color: C.muted });

/* CD-077 Invoices */
var f77 = newScreen(page, 'CD-077 · Invoices', 12000);
pHeader3(f77, { tab: 'Invoices', crumbs: [{ label: 'Usage & billing', icon: 'credit-card' }, { label: 'Invoices' }], sub: 'Invoices, receipts, and payment history for Acme Production.', actions: [{ label: 'Manage billing in Stripe', v: 'secondary', logo: 'stripe' }, { label: 'Change plan', v: 'primary' }] });
var k1 = card(f77, 236, 182, 384, 96, { fill: C.card, border: C.hair, r: 10 });
pTxt(k1, 16, 14, 'Next invoice', { size: 11, lh: 16, fw: 'm', color: C.muted });
pTxt(k1, 16, 34, '$240.00', { size: 22, lh: 28, fw: 'sb', color: C.ink, ls: -0.2 });
pTxt(k1, 16, 68, 'Due Jan 1, 2027 · Pro monthly', { size: 11, lh: 16, color: C.muted });
var k2 = card(f77, 632, 182, 384, 96, { fill: C.card, border: C.hair, r: 10 });
pTxt(k2, 16, 14, 'Paid in 2026', { size: 11, lh: 16, fw: 'm', color: C.muted });
pTxt(k2, 16, 34, '$1,680.00', { size: 22, lh: 28, fw: 'sb', color: C.ink, ls: -0.2 });
pTxt(k2, 16, 68, '7 invoices · latest Dec 1, 2026', { size: 11, lh: 16, color: C.muted });
var k3 = card(f77, 1028, 182, 384, 96, { fill: C.card, border: C.hair, r: 10 });
pTxt(k3, 16, 14, 'Payment method', { size: 11, lh: 16, fw: 'm', color: C.muted });
pLogo(k3, 'visa', 16, 38, 20, C.ink);
pTxt(k3, 44, 38, 'Visa •••• 4242', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pTxt(k3, 16, 68, 'Expires 08/28 · billing@acme.dev', { size: 11, lh: 16, color: C.muted });
pTxt(k3, 0, 38, 'Update', { size: 12, lh: 20, fw: 'sb', color: C.ink2, w: 80, align: 'RIGHT' }).x = 288;
var inv = card(f77, 236, 294, 1176, 520, { fill: C.card, border: C.hair, r: 10 });
pTxt(inv, 16, 16, 'Invoice history', { size: 14, lh: 20, fw: 'sb', color: C.ink });
var exp77 = pBtn(inv, 0, 12, 'Export CSV', { icon: 'download', h: 32 });
exp77.x = 1160 - exp77.width;
pField(inv, exp77.x - 8 - 220, 12, 220, 'Search invoices...', { icon: 'search', h: 32, placeholder: true });
pTableHead(inv, [{ x: 16, label: 'Invoice' }, { x: 150, label: 'Date' }, { x: 300, label: 'Description' }, { x: 600, label: 'Amount', align: 'RIGHT', w: 160 }, { x: 800, label: 'Status' }, { x: 960, label: 'PDF' }], 36, 60);
var irows = [
  ['INV-2041', 'Dec 1, 2026', 'Pro monthly · Dec 1 – Jan 1', '$240.00', 'Paid', 'Download PDF'],
  ['INV-1978', 'Nov 1, 2026', 'Pro monthly · Nov 1 – Dec 1', '$240.00', 'Paid', 'Download PDF'],
  ['INV-1912', 'Oct 1, 2026', 'Pro monthly · Oct 1 – Nov 1', '$240.00', 'Paid', 'Download PDF'],
  ['INV-1846', 'Sep 1, 2026', 'Pro monthly · Sep 1 – Oct 1', '$240.00', 'Paid', 'Download PDF'],
  ['INV-1780', 'Aug 1, 2026', 'Pro monthly · Aug 1 – Sep 1', '$240.00', 'Paid', 'Download PDF'],
  ['INV-1714', 'Jul 1, 2026', 'Pro monthly · Jul 1 – Aug 1', '$240.00', 'Paid', 'Generating PDF…'],
  ['INV-1648', 'Jun 1, 2026', 'Pro monthly · Jun 1 – Jul 1', '$240.00', 'Paid', 'Download PDF']
];
irows.forEach(function (r, i) {
  var yy = 100 + i * 52;
  if (i) hline(inv, 0, yy - 4, 1176, '#141414');
  pTxt(inv, 16, yy + 14, r[0], { size: 12, lh: 16, fw: 'm', mono: true, color: C.ink });
  pTxt(inv, 150, yy + 14, r[1], { size: 12, lh: 16, color: C.ink2 });
  pTxt(inv, 300, yy + 14, r[2], { size: 12, lh: 16, color: C.ink2 });
  pTxt(inv, 600, yy + 14, r[3], { size: 12, lh: 16, mono: true, color: C.ink, w: 160, align: 'RIGHT' });
  pChip(inv, 800, yy + 10, r[4], 'success', 'check-circle');
  if (i === 5) { pIcon(inv, 'loader', 960, yy + 14, 14, C.retry); pTxt(inv, 982, yy + 13, r[5], { size: 12, lh: 16, fw: 'm', color: C.retry }); }
  else { pIcon(inv, 'download', 960, yy + 14, 14, C.ink2); pTxt(inv, 982, yy + 13, r[5], { size: 12, lh: 16, fw: 'm', color: C.ink2 }); }
});
hline(inv, 0, 468, 1176, C.hair);
pTxt(inv, 16, 484, 'Showing 7 of 7 invoices · amounts in USD', { size: 11, lh: 16, color: C.muted });
pTxt(inv, 0, 484, 'Questions about a charge? Contact support →', { size: 12, lh: 16, fw: 'm', color: C.ink2, w: 360, align: 'RIGHT' }).x = 800;
pTxt(f77, 236, 834, 'Invoices and receipts are stored for 7 years.', { size: 11, lh: 16, color: C.muted });

/* CD-078 Top-up */
var f78 = newScreen(page, 'CD-078 · Top-up', 13500);
pHeader2(f78, { tab: 'Usage', actions: [{ label: 'Manage billing in Stripe', v: 'secondary' }] });
planCard2(f78, 182);
meterCard2(f78, 182);
var m78 = pModal(f78, 400, 130, 640, 624, { name: 'Top-up dialog' });
pTxt(m78, 24, 22, 'Add worker-minutes', { size: 18, lh: 24, fw: 'sb', color: C.ink, ls: -0.2 });
pTxt(m78, 24, 52, "At your current rate you'll reach the 50,000 limit in about 7 days. Overage is off, so new runs wait at the limit.", { size: 12, lh: 18, color: C.ink2, w: 592 });
pIcon(m78, 'x', 596, 26, 18, C.muted);
var amts = [['$10', '2,500 min'], ['$25', '6,250 min'], ['$50', '12,500 min']];
amts.forEach(function (a, i) {
  var sel = i === 1;
  var p = card(m78, 24 + i * 196, 104, 184, 72, { fill: C.sunken, border: sel ? C.ink : C.hair, r: 10 });
  pTxt(p, 14, 12, a[0], { size: 18, lh: 24, fw: 'sb', color: C.ink });
  pTxt(p, 14, 42, a[1], { size: 11, lh: 16, color: C.muted });
  if (sel) pIcon(p, 'check-circle', 152, 14, 18, C.ink);
});
pTxt(m78, 24, 196, 'Custom amount', { size: 11, lh: 16, fw: 'sb', color: C.muted });
pField(m78, 24, 216, 260, '$ 25.00', { h: 40, size: 13, mono: true });
pTxt(m78, 300, 228, 'Minimum $5 · 250 worker-minutes per $1', { size: 11, lh: 16, color: C.muted });
var sum78 = card(m78, 24, 276, 592, 144, { fill: C.sunken, border: C.hair, r: 10 });
pTxt(sum78, 16, 14, 'Summary', { size: 12, lh: 16, fw: 'sb', color: C.ink });
[['Worker-minutes', '6,250 worker-minutes'], ['Charged today', '$25.00'], ['Added to', 'Pro · this cycle']].forEach(function (r, i) {
  pTxt(sum78, 16, 46 + i * 30, r[0], { size: 12, lh: 16, color: C.muted });
  pTxt(sum78, 0, 46 + i * 30, r[1], { size: 12, lh: 16, fw: i === 1 ? 'sb' : 'm', color: C.ink2, w: 220, align: 'RIGHT' }).x = 356;
});
pBtn(m78, 24, 440, 'Pay $25.00', { v: 'primary', w: 592, h: 40 });
pTxt(m78, 24, 492, 'Minutes are added as soon as payment succeeds.', { size: 11, lh: 16, color: C.muted });
pLogo(m78, 'stripe', 24, 520, 16, '#7A73FF');
pTxt(m78, 46, 520, 'Secure checkout by Stripe', { size: 11, lh: 16, color: C.muted });
pTxt(m78, 0, 520, 'Payment issue? View billing help ↗', { size: 11, lh: 16, color: C.muted, w: 220, align: 'RIGHT' }).x = 396;
hline(m78, 0, 552, 640, C.hair);
pBtn(m78, 24, 568, 'Cancel', { h: 36 });

/* CD-079 Past due (grace) */
var f79 = newScreen(page, 'CD-079 · Past due (grace)', 15000);
pHeader2(f79, { tab: 'Usage', actions: [{ label: 'Manage billing in Stripe', v: 'secondary' }] });
var b79 = card(f79, 236, 182, 1176, 68, { fill: ST.failed.bg, border: ST.failed.bd, r: 10 });
pIcon(b79, 'alert-circle', 20, 24, 18, C.failed);
pTxt(b79, 48, 12, 'Payment failed — workspace is in a 5-day grace period', { size: 13, lh: 18, fw: 'sb', color: C.ink });
pTxt(b79, 48, 34, 'Invoice INV-2041 for $240.00 failed on Dec 15, 2026. Update your payment method before Dec 20, 2026 to avoid interruption.', { size: 12, lh: 16, color: C.ink2 });
pBtn(b79, 0, 18, 'Update payment method', { v: 'primary', h: 32 }).x = 0;
var up79 = b79.children[b79.children.length - 1]; up79.x = 1160 - up79.width;
planCard2(f79, 266, { chip: 'Past due · grace', chipTone: 'retry', chipIcon: 'clock', price: '$240/month · invoice INV-2041 unpaid', link: 'Update payment method →' });
meterCard2(f79, 266, { chip: 'Service active', chipTone: 'retry', chipIcon: 'clock', note: 'Runs continue during the grace period. Access becomes read-only after Dec 20 if unpaid.', noteColor: C.ink2 });
var pm = card(f79, 236, 414, 560, 220, { fill: C.card, border: C.hair, r: 10 });
pTxt(pm, 16, 16, 'Payment method', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pTxt(pm, 16, 40, 'Your bank declined the charge.', { size: 12, lh: 16, color: C.muted });
var pmc = card(pm, 16, 66, 528, 72, { fill: C.sunken, border: C.hair, r: 8 });
pLogo(pmc, 'visa', 16, 16, 22, C.ink);
pTxt(pmc, 48, 14, 'Visa •••• 4242', { size: 13, lh: 18, fw: 'sb', color: C.ink });
pTxt(pmc, 48, 36, 'Expires 08/28 · billing@acme.dev', { size: 11, lh: 16, color: C.muted });
var dec = pChip(pmc, 0, 22, 'Declined', 'failed', 'alert-circle'); dec.x = 512 - dec.width;
pBtn(pm, 16, 160, 'Add backup card', { icon: 'plus', h: 36 });
pBtn(pm, 164, 160, 'Retry charge now', { v: 'ghost', icon: 'refresh', h: 36 });
var nxt = card(f79, 812, 414, 600, 220, { fill: C.card, border: C.hair, r: 10 });
pTxt(nxt, 16, 16, 'What happens next', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pTxt(nxt, 16, 40, 'Grace ends Dec 20, 2026 at 14:42 UTC.', { size: 12, lh: 16, color: C.muted });
[['Dec 15 · Payment failed (retry 1 of 3)', 'Done', C.retry, C.muted], ['Dec 17 · Automatic retry (retry 2 of 3)', 'Upcoming', C.retry, C.retry], ['Dec 20 · Workspace becomes read-only', 'Scheduled', C.failed, C.failed]].forEach(function (r, i) {
  var yy = 76 + i * 40;
  circle(nxt, 18, yy + 4, 8, r[2]);
  pTxt(nxt, 36, yy, r[0], { size: 12, lh: 16, color: C.ink2 });
  pTxt(nxt, 0, yy, r[1], { size: 11, lh: 16, fw: 'm', color: r[3], w: 100, align: 'RIGHT' }).x = 480;
});
var ri = card(f79, 236, 650, 1176, 200, { fill: C.card, border: C.hair, r: 10 });
pTxt(ri, 16, 16, 'Recent invoices', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pTxt(ri, 0, 18, 'View all invoices →', { size: 12, lh: 16, fw: 'm', color: C.ink2, w: 160, align: 'RIGHT' }).x = 1000;
pTableHead(ri, [{ x: 16, label: 'Invoice' }, { x: 140, label: 'Date' }, { x: 280, label: 'Description' }, { x: 640, label: 'Amount', align: 'RIGHT', w: 120 }, { x: 800, label: 'Status' }, { x: 980, label: 'Action' }], 32, 48);
var r79 = [['INV-2041', 'Dec 1, 2026', 'Pro monthly · Dec 1 – Jan 1', '$240.00', 'Past due', 'View', 'failed'], ['INV-1978', 'Nov 1, 2026', 'Pro monthly · Nov 1 – Dec 1', '$240.00', 'Paid', 'View', 'success']];
r79.forEach(function (r, i) {
  var yy = 112 + i * 44;
  if (i) hline(ri, 0, yy - 8, 1176, '#141414');
  pTxt(ri, 16, yy, r[0], { size: 12, lh: 16, mono: true, fw: 'm', color: C.ink });
  pTxt(ri, 140, yy, r[1], { size: 12, lh: 16, color: C.ink2 });
  pTxt(ri, 280, yy, r[2], { size: 12, lh: 16, color: C.ink2 });
  pTxt(ri, 640, yy, r[3], { size: 12, lh: 16, mono: true, color: C.ink, w: 120, align: 'RIGHT' });
  pChip(ri, 800, yy - 4, r[4], r[6], r[6] === 'failed' ? 'alert-circle' : 'check-circle');
  pTxt(ri, 980, yy, r[5], { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
});

/* CD-080 Restricted mode */
var f80 = newScreen(page, 'CD-080 · Restricted mode', 16500);
pHeader2(f80, { tab: 'Usage', sub: 'Read-only mode. Billing, exports, and support stay available.', actions: [{ label: 'Export CSV', v: 'secondary', icon: 'download' }] });
var b80 = card(f80, 236, 182, 1176, 68, { fill: ST.failed.bg, border: ST.failed.bd, r: 10 });
pIcon(b80, 'lock', 20, 24, 18, C.failed);
pTxt(b80, 48, 12, 'Workspace is read-only — payment required', { size: 13, lh: 18, fw: 'sb', color: C.ink });
pTxt(b80, 48, 34, 'Grace period ended on Dec 20, 2026. New runs are paused and changes are blocked. Your data, exports, and billing stay available.', { size: 12, lh: 16, color: C.ink2 });
var up80 = pBtn(b80, 0, 18, 'Update payment method', { v: 'secondary', h: 32 });
var pay80 = pBtn(b80, 0, 18, 'Pay $240.00 now', { v: 'primary', h: 32 });
pay80.x = 1160 - pay80.width; up80.x = pay80.x - 8 - up80.width;
var ac = card(f80, 236, 266, 660, 290, { fill: C.card, border: C.hair, r: 10 });
pTxt(ac, 20, 18, 'What is available and what is locked', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pTxt(ac, 20, 42, 'Locked features stay visible so you can see what resumes after payment.', { size: 12, lh: 16, color: C.muted });
pEyebrow(ac, 20, 76, 'Available now', { ls: 0.7 });
['View runs, logs & files', 'Export CSV & invoices', 'Pay invoice & update card', 'Contact support'].forEach(function (s, i) { pIcon(ac, 'check', 20, 104 + i * 28, 14, C.success); pTxt(ac, 42, 103 + i * 28, s, { size: 12, lh: 16, color: C.ink2 }); });
pEyebrow(ac, 350, 76, 'Locked until paid', { ls: 0.7 });
['New runs', 'Schedules & triggers', 'Batches & queues', 'Worker enrollment', 'API keys — read-only'].forEach(function (s, i) { pIcon(ac, 'lock', 350, 104 + i * 28, 14, C.muted); pTxt(ac, 372, 103 + i * 28, s, { size: 12, lh: 16, color: C.muted }); });
pTxt(ac, 20, 230, 'Exports, invoices, support, and cancellation are never paywalled.', { size: 11, lh: 16, color: C.muted });
pTxt(ac, 20, 252, 'View billing policy ↗', { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
var oi = card(f80, 920, 266, 492, 140, { fill: C.card, border: C.hair, r: 10 });
pTxt(oi, 16, 16, 'Outstanding invoice', { size: 14, lh: 20, fw: 'sb', color: C.ink });
var pd = pChip(oi, 0, 14, 'Past due', 'failed', 'alert-circle'); pd.x = 476 - pd.width;
pTxt(oi, 16, 44, 'INV-2041', { size: 11, lh: 16, mono: true, color: C.muted });
pTxt(oi, 16, 62, '$240.00', { size: 24, lh: 30, fw: 'sb', color: C.ink, ls: -0.2 });
pTxt(oi, 0, 74, 'Pro monthly · due Dec 20, 2026', { size: 11, lh: 16, color: C.muted, w: 220, align: 'RIGHT' }).x = 256;
pBtn(oi, 16, 100, 'View invoice', { icon: 'file-text', h: 32 });
var pm2 = card(f80, 920, 422, 492, 134, { fill: C.card, border: C.hair, r: 10 });
pTxt(pm2, 16, 16, 'Payment method', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pLogo(pm2, 'visa', 16, 46, 20, C.ink);
pTxt(pm2, 44, 46, 'Visa •••• 4242', { size: 12, lh: 16, fw: 'sb', color: C.ink });
pTxt(pm2, 16, 72, 'Declined · expires 08/28', { size: 11, lh: 16, color: C.failed });
pTxt(pm2, 16, 100, 'Update payment method →', { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
var lm = card(f80, 236, 572, 1176, 280, { fill: C.card, border: C.hair, r: 10 });
pTxt(lm, 16, 16, 'Locked module preview — Runs', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pTxt(lm, 16, 40, 'New runs are paused. You can still inspect history and export CSV.', { size: 12, lh: 16, color: C.muted });
var rt = pBtn(lm, 0, 14, 'Run a task', { v: 'disabled', icon: 'lock', h: 32 });
rt.x = 1160 - rt.width;
var ec = pBtn(lm, 0, 14, 'Export CSV', { icon: 'download', h: 32 });
ec.x = rt.x - 8 - ec.width;
pTableHead(lm, [{ x: 16, label: 'Status' }, { x: 130, label: 'Run' }, { x: 300, label: 'Task' }, { x: 470, label: 'Queue' }, { x: 620, label: 'Waiting', align: 'RIGHT', w: 100 }, { x: 760, label: 'Access' }], 32, 66);
var lrows = [['run_44b0…d912', 'charge_card', 'billing', '2h 14m'], ['run_9a12…c7e0', 'send_invoice', 'payments', '1h 48m'], ['run_2f77…b103', 'deliver_webhook', 'webhooks', '52m'], ['run_77aa…e410', 'export_data', 'exports', '21m']];
lrows.forEach(function (r, i) {
  var yy = 112 + i * 40;
  pChip(lm, 16, yy, 'Waiting', 'cancelled', 'clock');
  pTxt(lm, 130, yy + 4, r[0], { size: 11, lh: 16, mono: true, color: C.ink2 });
  pTxt(lm, 300, yy + 4, r[1], { size: 12, lh: 16, color: C.ink2 });
  pTxt(lm, 470, yy + 4, r[2], { size: 11, lh: 16, color: C.muted });
  pTxt(lm, 600, yy + 4, r[3], { size: 11, lh: 16, color: C.ink2, w: 120, align: 'RIGHT', mono: true });
  pIcon(lm, 'lock', 760, yy + 4, 14, C.muted);
  pTxt(lm, 782, yy + 4, 'Read-only', { size: 11, lh: 16, color: C.muted });
  if (i < 3) hline(lm, 0, yy + 32, 1176, '#141414');
});
pTxt(lm, 16, 252, 'Showing 4 of 1,284 runs · read-only', { size: 11, lh: 16, color: C.muted });

return 'built CD-076..080';
