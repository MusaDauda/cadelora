/* CD-172 · Billing — Sandbox usage (page 18) */
await loadFonts();
var page = figma.root.children.find(function (p) { return p.name === '18 - Sandboxes & AI compute'; });
function sec(parent, label, y) {
  T(parent, 16, y === undefined ? 14 : y, label, { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
}
function headX(root, title, sub, buttons) {
  T(root, 236, 62, title, { size: 19, fw: 'b', color: C.ink, ls: -0.2 });
  if (sub) T(root, 236, 89, sub, { size: 12, color: C.muted, w: 880 });
  if (buttons) {
    var total = 0;
    for (var i = 0; i < buttons.length; i++) total += buttons[i].w + (i ? 8 : 0);
    var bx = 1412 - total;
    for (var j = 0; j < buttons.length; j++) {
      var b = buttons[j];
      btn(root, bx, 66, b.label, { v: b.v || 'secondary', w: b.w, h: 30, size: 11.5, icon: b.icon });
      bx += b.w + 8;
    }
  }
}
function tabsAt(root, x, y, items, active) {
  var cx = x;
  for (var i = 0; i < items.length; i++) {
    var lab = items[i], on = lab === active;
    var t = T(root, cx, y, lab, { size: 11.5, fw: on ? 'm' : 'r', color: on ? C.ink : C.muted });
    if (on) rect(root, cx, y + 21, Math.round(t.width), 2, C.ink);
    cx += Math.round(t.width) + 26;
  }
  hline(root, x, y + 25, 1176, C.hair);
}

var root = newScreen(page, 'CD-172 · Billing — Sandbox usage', 6000);
sidebar(root, 'Usage & billing');
topbar(root, ['Acme Production', 'Usage & billing', 'Sandbox usage']);
headX(root, 'Sandbox usage', 'Your plan includes 2 hours + 2,500 commands a month. Extra usage is added to your monthly invoice while a sandbox runs.', [
  { label: 'Export usage (CSV)', w: 164, v: 'secondary', icon: 'download' },
  { label: 'Set sandbox limit', w: 154, v: 'primary' }
]);
tabsAt(root, 236, 122, ['Usage', 'Invoices', 'Spend limits', 'Sandbox usage', 'Payment'], 'Sandbox usage');

/* KPIs */
metric(root, 236, 164, 285, 'Sandbox cost this month', '$35.04', 'November 1–30 · add-on', { h: 78 });
metric(root, 533, 164, 285, 'Full sandbox time', '148 hours', 'Across 9 full sandboxes', { h: 78 });
metric(root, 830, 164, 285, 'Short commands', '214', 'Within your 2,500 included', { h: 78 });
metric(root, 1127, 164, 285, 'Sandbox limit', '$40.00', '88% used · $35.04 so far', { h: 78 });

/* Left: breakdown */
var bd = card(root, 236, 258, 764, 164, { fill: C.card, border: C.hair, r: 10 });
T(bd, 16, 14, 'What you paid for', { size: 12.5, fw: 'sb', color: C.ink });
T(bd, 0, 16, 'November 1–30', { size: 10.5, color: C.muted, w: 748, align: 'RIGHT' });
var rows = [
  ['Short commands', '214 runs', 'Included (2,500/mo) · $0.25 per 1,000 after', '$0.00'],
  ['Full sandboxes', '148 hours', '2 h included + 146 h × $0.24', '$35.04']
];
for (var r = 0; r < rows.length; r++) {
  var ry = 46 + r * 32;
  T(bd, 16, ry, rows[r][0], { size: 11.5, fw: 'm', color: C.ink });
  T(bd, 160, ry + 1, rows[r][1], { size: 10.5, color: C.muted });
  T(bd, 380, ry + 1, rows[r][2], { size: 10.5, color: C.muted });
  T(bd, 0, ry, rows[r][3], { size: 12, mono: true, color: C.ink, w: 748, align: 'RIGHT' });
}
hline(bd, 16, 116, 732, C.hair);
T(bd, 16, 128, 'Total sandbox cost', { size: 11.5, fw: 'sb', color: C.ink });
T(bd, 0, 128, '$35.04', { size: 13, fw: 'b', color: C.ink, w: 748, align: 'RIGHT' });

/* Left: by customer */
var tb = card(root, 236, 434, 764, 288, { fill: C.card, border: C.hair, r: 10 });
T(tb, 16, 14, 'By customer', { size: 12.5, fw: 'sb', color: C.ink });
T(tb, 0, 16, 'Costs before tax · updated 4 min ago', { size: 10.5, color: C.muted, w: 748, align: 'RIGHT' });
rect(tb, 0, 42, 764, 28, C.sunken);
hline(tb, 0, 70, 764, C.hair);
var th = [['CUSTOMER', 16, 280, 'LEFT'], ['SHORT COMMANDS', 320, 140, 'RIGHT'], ['FULL SANDBOX TIME', 480, 140, 'RIGHT'], ['COST', 620, 128, 'RIGHT']];
for (var h = 0; h < th.length; h++) T(tb, th[h][1], 51, th[h][0], { size: 9.5, fw: 'sb', color: C.muted, ls: 0.7, w: th[h][2], align: th[h][3] });
var cust = [
  ['Acme Production', 'Workspace', '54 runs', '32 h', '$7.20'],
  ['Northwind Labs', 'Customer', '74 runs', '62 h', '$14.88'],
  ['Gamma Studio', 'Customer', '48 runs', '30 h', '$7.20'],
  ['Delta Freight', 'Customer', '38 runs', '24 h', '$5.76']
];
for (var c = 0; c < cust.length; c++) {
  var cy = 70 + c * 44;
  T(tb, 16, cy + 8, cust[c][0], { size: 11.5, fw: 'm', color: C.ink });
  T(tb, 16, cy + 24, cust[c][1], { size: 10, color: C.muted });
  T(tb, 320, cy + 15, cust[c][2], { size: 10.5, mono: true, color: C.ink2, w: 140, align: 'RIGHT' });
  T(tb, 480, cy + 15, cust[c][3], { size: 10.5, mono: true, color: C.ink2, w: 140, align: 'RIGHT' });
  T(tb, 620, cy + 15, cust[c][4], { size: 11, mono: true, color: C.ink, w: 128, align: 'RIGHT' });
  if (c < cust.length - 1) hline(tb, 16, cy + 43, 732, C.hair);
}
hline(tb, 0, 246, 764, C.hair);
T(tb, 16, 260, 'Totals: 214 runs · 148 h · $35.04', { size: 10.5, color: C.muted });
var tl = T(tb, 0, 260, 'View all usage →', { size: 10.5, fw: 'm', color: C.ink2 });
tl.x = 764 - 16 - tl.width;

/* Left bottom note */
svgIcon(root, 'shield-check', 236, 742, 14, C.success);
T(root, 258, 741, 'You are not charged after you stop a sandbox. Files stay in your workspace — storage is $0.50 per GiB-month.', { size: 10.5, color: C.muted });

/* Right: limit */
var lim = card(root, 1016, 258, 396, 192, { fill: C.card, border: C.hair, r: 10 });
T(lim, 16, 14, 'Sandbox limit', { size: 12.5, fw: 'sb', color: C.ink });
T(lim, 16, 40, '$35.04', { size: 22, fw: 'b', color: C.ink, ls: -0.3 });
T(lim, 110, 49, 'of $40.00 this month', { size: 11, color: C.muted });
bar(lim, 16, 78, 364, 6, 88, C.running);
T(lim, 16, 94, '88% used', { size: 10.5, color: C.ink2 });
T(lim, 0, 94, 'Resets December 1', { size: 10.5, color: C.muted, w: 380, align: 'RIGHT' });
T(lim, 16, 118, 'We email you at 70%, 85%, and 95%. Running sandboxes pause at the limit.', { size: 10.5, color: C.ink2, w: 364, lh: 15 });
btn(lim, 16, 150, 'Change limit', { v: 'secondary', w: 116, h: 28, size: 10.5, pad: 12 });

/* Right: prices */
var pr = card(root, 1016, 466, 396, 172, { fill: C.card, border: C.hair, r: 10 });
T(pr, 16, 14, 'Prices', { size: 12.5, fw: 'sb', color: C.ink });
T(pr, 16, 42, 'Short command', { size: 11, fw: 'm', color: C.ink });
T(pr, 16, 58, 'Up to 5 min · $0.25 per 1,000 commands', { size: 10, color: C.muted });
T(pr, 0, 46, 'Under $0.01 each', { size: 11, mono: true, color: C.ink2, w: 380, align: 'RIGHT' });
hline(pr, 16, 84, 364, C.hair);
T(pr, 16, 98, 'Full sandbox', { size: 11, fw: 'm', color: C.ink });
T(pr, 16, 114, '1 CPU / 2 GB · billed per second while running', { size: 10, color: C.muted });
T(pr, 0, 102, '$0.24 / hour', { size: 11, mono: true, color: C.ink2, w: 380, align: 'RIGHT' });
T(pr, 16, 146, 'Storage $0.50 per GiB-month · Egress $0.15 per GB', { size: 10, color: C.muted });

/* Right: largest */
var lg = card(root, 1016, 654, 396, 170, { fill: C.card, border: C.hair, r: 10 });
T(lg, 16, 14, 'Largest full sandboxes', { size: 12.5, fw: 'sb', color: C.ink });
var big = [['model-eval-lab', '40 h', '$9.60'], ['data-migrations', '32 h', '$7.68'], ['nightly-backfill', '24 h', '$5.76'], ['support-triage', '18 h', '$4.32']];
for (var b = 0; b < big.length; b++) {
  var ly = 44 + b * 28;
  T(lg, 16, ly, big[b][0], { size: 10.5, color: C.ink2 });
  T(lg, 250, ly, big[b][1], { size: 10.5, mono: true, color: C.muted, w: 60, align: 'RIGHT' });
  T(lg, 0, ly, big[b][2], { size: 10.5, mono: true, color: C.ink, w: 380, align: 'RIGHT' });
}
