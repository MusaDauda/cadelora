// Billing shared helpers (requires figma-prelude.js)
var BILL_TABS = ['Usage', 'Invoices', 'Spend limit', 'Payment'];

function billingShell(num, name, activeTab, opts) {
  opts = opts || {};
  var root = newScreen(page, name, (num - 69) * 1500);
  sidebar(root, 'Usage & billing');
  topbar(root, ['Acme Production', 'Usage & billing']);
  T(root, 236, 66, 'Usage & billing', { size: 19, fw: 'b', color: C.ink, ls: -0.2 });
  T(root, 236, 92, opts.subtitle || "Your plan, this month's worker-minutes, and invoices.", { size: 12, color: C.muted });
  if (opts.primaryAction === 'pay') {
    btn(root, 1090, 64, 'Export CSV', { w: 96, icon: 'download' });
    btn(root, 1198, 64, 'Pay $49.00 now', { v: 'primary', w: 114 });
  } else if (opts.noActions) {
    // no top actions
  } else {
    btn(root, 1092, 64, 'Manage billing in Stripe →', { w: 170 });
    btn(root, 1274, 64, 'Change plan', { v: 'primary', w: 114 });
  }
  var tx = 236;
  for (var i = 0; i < BILL_TABS.length; i++) {
    var on = BILL_TABS[i] === activeTab;
    T(root, tx, 132, BILL_TABS[i], { size: 11.5, fw: on ? 'sb' : 'm', color: on ? C.ink : C.muted });
    if (on) rect(root, tx, 150, BILL_TABS[i].length * 6.4 + 8, 2, C.ink);
    tx += BILL_TABS[i].length * 6.4 + 44;
  }
  hline(root, 236, 152, 1176, C.hair);
  return root;
}

function planCard(root, opts) {
  opts = opts || {};
  var c = card(root, 236, opts.y || 172, 340, 112, { fill: C.card, border: C.hair, r: 10 });
  T(c, 16, 14, opts.label || 'Current plan', { size: 10.5, fw: 'm', color: C.muted });
  T(c, 16, 30, 'Pro', { size: 18, fw: 'b', color: C.ink });
  chip(c, 68, 32, opts.chip || 'Active', opts.chipColor || C.success);
  T(c, 16, 60, opts.price || '$49/mo · renews Feb 1, 2026', { size: 11, color: C.muted });
  T(c, 16, 78, opts.included || '25,000 worker-minutes included · 10 slots · 5 seats', { size: 10.5, color: C.muted });
  T(c, 16, 96, opts.link || 'Change plan →', { size: 10.5, fw: 'm', color: C.ink2 });
  return c;
}

function meterCard(root, opts) {
  opts = opts || {};
  var c = card(root, 596, opts.y || 172, 816, 112, { fill: C.card, border: C.hair, r: 10 });
  T(c, 16, 14, 'Worker-minutes', { size: 11.5, fw: 'sb', color: C.ink });
  T(c, 16, 34, opts.used || '19,530 of 25,000 worker-minutes used (78%)', { size: 11, color: C.ink2 });
  chip(c, 700, 14, opts.chip || 'On track', opts.chipColor || C.success);
  T(c, 0, 35, opts.reset || 'Resets Feb 1 · 8 days left', { size: 9.5, color: C.muted, w: 220, align: 'RIGHT' }).x = 580;
  var track = card(c, 16, 58, 784, 6, { fill: '#1A1A1A', border: false, r: 3 });
  rect(track, 0, 0, Math.round(784 * (opts.pct || 0.78)), 6, opts.barColor || C.ink, { r: 3 });
  T(c, 512, 80, '70%', { size: 8.5, color: C.muted, mono: true });
  T(c, 620, 80, '85%', { size: 8.5, color: C.muted, mono: true });
  T(c, 700, 80, '95%', { size: 8.5, color: C.muted, mono: true });
  if (opts.note) {
    T(c, 34, 88, opts.note, { size: 10.5, color: opts.noteColor || C.muted });
  }
  return c;
}

function usageByQueue(root, y) {
  var c = card(root, 236, y, 696, 278, { fill: C.card, border: C.hair, r: 10 });
  T(c, 16, 14, 'Usage by queue', { size: 12.5, fw: 'sb', color: C.ink });
  T(c, 16, 34, 'Worker-minutes consumed per queue this cycle.', { size: 10.5, color: C.muted });
  ['QUEUE', 'RUNS', 'WORKER-MIN', 'SHARE', '%'].forEach(function (h, i) { T(c, [16, 180, 280, 420, 634][i], 58, h, { size: 9.5, fw: 'sb', color: C.muted, ls: 0.7 }); });
  var rows = [['payments', '4820', '9840', '50.4%'], ['reports', '2148', '5210', '26.7%'], ['emails', '1960', '2140', '11.0%'], ['exports', '620', '1460', '7.5%'], ['webhooks', '410', '620', '3.2%'], ['billing', '180', '260', '1.3%']];
  rows.forEach(function (r, i) {
    var yy = 86 + i * 34;
    if (i > 0) hline(c, 16, yy - 8, 664, '#141414');
    T(c, 16, yy, r[0], { size: 11, fw: 'm', color: C.ink2 });
    T(c, 180, yy, r[1], { size: 10.5, color: C.ink2, mono: true });
    T(c, 280, yy, r[2], { size: 10.5, color: C.ink2, mono: true });
    rect(c, 420, yy + 5, 180, 4, '#1A1A1A', { r: 2 });
    rect(c, 420, yy + 5, Math.round(180 * parseFloat(r[3]) / 50.4), 4, C.ink, { r: 2 });
    T(c, 634, yy, r[3], { size: 10.5, color: C.ink2, mono: true });
  });
  T(c, 16, 300, 'Last aggregated at 10:42:03 UTC · refreshes every 60s', { size: 10, color: C.muted });
  T(c, 0, 300, 'View runs →', { size: 10.5, fw: 'm', color: C.ink2, w: 120, align: 'RIGHT' }).x = 576;
  return c;
}

function explainerCard(root, y, title) {
  var c = card(root, 948, y, 464, 278, { fill: C.card, border: C.hair, r: 10 });
  T(c, 16, 14, title || 'What is a worker-minute?', { size: 12.5, fw: 'sb', color: C.ink });
  T(c, 16, 38, 'One worker-minute is one worker slot busy for 60 seconds. Queue wait, retries, and idle slots are not billed.', { size: 10.5, color: C.muted, w: 420, lh: 16 });
  [['Included in Pro', '25,000 min / mo'], ['Used this cycle', '19,530 min'], ['Overage rate', '$0.004 / min'], ['Estimated next invoice', '$49.00']].forEach(function (r, i) {
    var yy = 104 + i * 34;
    hline(c, 16, yy - 8, 432, '#141414');
    T(c, 16, yy, r[0], { size: 10.5, color: C.muted });
    T(c, 0, yy, r[1], { size: 11, fw: i === 3 ? 'sb' : 'm', color: C.ink2, w: 200, align: 'RIGHT' }).x = 248;
  });
  T(c, 16, 246, 'View usage docs ↗', { size: 10.5, fw: 'm', color: C.ink2 });
  T(c, 16, 264, 'Estimated next invoice is charged on Feb 1, 2026.', { size: 9.5, color: C.muted });
  return c;
}
