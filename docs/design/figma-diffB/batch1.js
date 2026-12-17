// ================= BATCH 1: CD-126 .. CD-129 =================
var BATCH1 = [
  'CD-126 · Billing → Spend controls',
  'CD-127 · Create spend policy drawer',
  'CD-128 · Usage ledger — Why charged?',
  'CD-129 · Schedule — Upcoming & DST proof'
];

function spendTabs(f, active) {
  return tabsRow(f, 236, 124, 1176, ['Usage', 'Invoices', 'Spend controls', 'Payment'], active);
}

function thresholdChip(parent, x, y, labelText) {
  var c = frame(parent, 'Threshold/' + labelText, x, y, 10, 26, C.sunken, 99, C.strong, 1, true);
  icon(c, 'check', 9, 7, 12, C.success, 2.6);
  var t = T(c, labelText, 26, 0, 11, 'Semi Bold', C.ink);
  t.y = (26 - t.height) / 2;
  c.resize(26 + t.width + 12, 26);
  return c;
}

function paintSpendControls(f) {
  sidebar(f, 'usage');
  topbar(f, ['Acme Production', 'Usage & billing', 'Spend controls']);
  header(f, 'Spend controls', 'Set the ceiling before the bill arrives. Running jobs finish; new work follows the policy.', [
    { label: 'Invoice simulator', variant: 'secondary', w: 132 },
    { label: 'Create policy', variant: 'primary', w: 122 }
  ]);
  spendTabs(f, 'Spend controls');

  // Forecast card
  var fc = cardBox(f, 'Forecast card', 236, 176, 576, 126);
  T(fc, 'Forecast — November 2026', 18, 14, 12.5, 'Semi Bold', C.ink);
  chip(fc, 0, 12, 'Overage projected', 'retry', 'alert-triangle', { h: 22 }).x = 576 - 18 - 146;
  T(fc, '182,000 / 150,000 min by Nov 28', 18, 42, 16, 'Bold', C.ink);
  T(fc, '≈ $48 overage', 330, 46, 12.5, 'Semi Bold', C.retry);
  bar(fc, 18, 78, 540, 8, 82.4, C.ink, '1A1A1A');
  rect(fc, 18 + Math.round(540 * 0.824), 78, Math.round(540 * 0.176), 8, C.retry, 4);
  rect(fc, 18 + Math.round(540 * 0.824) - 1, 72, 2, 20, C.strong, 1);
  T(fc, 'cap 150k', 18 + Math.round(540 * 0.824) - 22, 90, 9.5, 'Regular', C.muted);
  T(fc, "At the current rate you'll pass 150k minutes on Nov 22.", 18, 104, 11, 'Regular', C.muted);
  T(fc, 'Simulate invoice →', 0, 104, 11, 'Semi Bold', C.ink, { w: 576 - 18, h: 14, align: 'RIGHT' });

  // Spike card
  var sp = cardBox(f, 'Spike card', 828, 176, 584, 126);
  T(sp, 'Spike detected · 3.1× at 14:20', 18, 14, 12.5, 'Semi Bold', C.ink);
  chip(sp, 0, 12, 'Anomaly', 'retry', 'pulse', { h: 22 }).x = 584 - 18 - 92;
  T(sp, '62% of the spike came from tenant acme · invoice.render', 18, 40, 11.5, 'Regular', C.ink2);
  var vals = [6, 8, 7, 10, 9, 12, 11, 14, 10, 13, 16, 12, 18, 14, 11, 22, 36, 28, 15, 12, 9, 8, 7, 6];
  for (var i = 0; i < vals.length; i++) {
    var bh = Math.round(vals[i] * 0.72);
    rect(sp, 18 + i * 11, 104 - bh, 7, bh, i === 16 || i === 17 ? C.retry : '2A2A2A', 2);
  }
  T(sp, '3.1×', 436, 40, 24, 'Bold', C.retry);
  T(sp, 'vs 7-day median', 436, 72, 10, 'Regular', C.muted);
  T(sp, 'View tenant P&L →', 0, 100, 11, 'Semi Bold', C.ink, { w: 584 - 18, h: 14, align: 'RIGHT' });

  // Policy table
  var tc = cardBox(f, 'Spend policies', 236, 318, 1176, 430);
  T(tc, 'Spend policies', 20, 14, 13, 'Semi Bold', C.ink);
  T(tc, 'Applies to worker-minutes. When policies overlap, the most restrictive one wins.', 20, 34, 11, 'Regular', C.muted);
  input(tc, 842, 14, 186, 28, 'Search policies…', { placeholder: true, icon: 'search', bg: C.sunken });
  select(tc, 1040, 14, 116, 28, 'All scopes', { bg: C.sunken });
  tableHeaderRow(tc, 0, 58, 1176, [[20, 'SCOPE'], [430, 'CAP'], [590, 'CURRENT USE'], [820, 'ACTION AT CAP'], [994, 'ALERTS'], [1096, 'OWNER']]);
  var rows = [
    { lvl: 0, name: 'Acme Production', sub: 'Organisation · all queues', cap: '150,000 min / mo', pct: 13, use: '13% · 19,530 min', action: 'Hold new work', alerts: '70 · 85 · 95%', owner: 'Musa A.', col: C.ink },
    { lvl: 1, name: 'acme', sub: 'Tenant · all queues', cap: '$250.00 / mo', pct: 35, use: '35% · $88.40', action: 'Reject at admission (402)', alerts: '70 · 90%', owner: 'Lena K.', col: C.ink },
    { lvl: 2, name: 'invoices', sub: 'Queue · 2 handlers', cap: '25,000 min / mo', pct: 86, use: '86% · 21,600 min', action: 'Throttle to 1 slot', alerts: '70 · 85%', owner: 'Lena K.', col: C.retry },
    { lvl: 1, name: 'reports', sub: 'Queue · 3 handlers', cap: '40,000 min / mo', pct: 46, use: '46% · 18,200 min', action: 'Hold new work', alerts: '85%', owner: 'Diego F.', col: C.ink },
    { lvl: 2, name: 'invoice.render', sub: 'Handler · queue invoices', cap: '8,000 min / mo', pct: 99, use: '99% · 7,920 min', action: 'Pause handler', alerts: '70 · 90 · 95%', owner: 'Priya R.', col: C.failed },
    { lvl: 1, name: 'nightly-settlement', sub: 'Schedule · queue invoices', cap: '6,000 min / mo', pct: 18, use: '18% · 1,100 min', action: 'Hold new work', alerts: '85%', owner: 'Priya R.', col: C.ink }
  ];
  for (var r = 0; r < rows.length; r++) {
    var d = rows[r];
    var ry = 96 + r * 50;
    var ix = 20 + d.lvl * 14;
    if (d.lvl > 0) T(tc, '↳', ix - 12, ry, 11, 'Regular', C.muted, { h: 50 });
    T(tc, d.name, ix, ry + 8, 12, 'Semi Bold', d.lvl === 0 ? C.ink : C.ink, { h: 16 });
    T(tc, d.sub, ix, ry + 26, 10.5, 'Regular', C.muted, { h: 14 });
    T(tc, d.cap, 430, ry, 11.5, d.lvl === 0 ? 'Semi Bold' : 'Mono', d.lvl === 0 ? C.ink : C.ink2, { h: 50 });
    bar(tc, 590, ry + 22, 78, 4, d.pct, d.col === C.ink ? C.ink2 : d.col, '1A1A1A');
    T(tc, d.use, 678, ry, 10.5, 'Medium', d.col === C.ink ? C.ink2 : d.col, { h: 50 });
    T(tc, d.action, 820, ry, 11.5, 'Regular', C.ink2, { h: 50 });
    T(tc, d.alerts, 994, ry, 10.5, 'Mono', C.muted, { h: 50 });
    T(tc, d.owner, 1096, ry, 11, 'Regular', C.ink2, { h: 50 });
    icon(tc, 'more', 1142, ry + 18, 15, C.muted, 2);
    if (r < rows.length - 1) hline(tc, 0, ry + 50, 1176);
  }
  hline(tc, 0, 396, 1176);
  T(tc, '6 policies · most restrictive wins · every change is written to the audit log', 20, 396, 11, 'Regular', C.muted, { h: 34 });
  T(tc, 'Chargeback export (CSV) →', 0, 396, 11, 'Semi Bold', C.ink, { w: 1176 - 20, h: 34, align: 'RIGHT' });

  // At-cap banner
  var bc = frame(f, 'At-cap banner', 236, 760, 1176, 76, mix(C.card, C.retry, 0.06), 10, mix(C.card, C.retry, 0.28), 1, true);
  icon(bc, 'alert-triangle', 18, 18, 18, C.retry, 2);
  T(bc, '1 policy at cap — invoice.render is at 99% of its 8,000 min ceiling', 46, 13, 12, 'Semi Bold', C.ink);
  T(bc, 'New dispatches pause at 8,000 min. 2 running jobs will finish. Blocked runs return 402 with the policy ID and reset time.', 46, 34, 11, 'Regular', C.ink2);
  T(bc, 'View blocked runs (402) →', 0, 0, 11.5, 'Semi Bold', C.ink, { w: 1176 - 20, h: 76, align: 'RIGHT' });

  T(f, 'Spend caps, alerts, and the usage ledger are included on every plan. Forecast is included on Pro and above.', 236, 850, 11, 'Regular', C.muted);
}

function build126(page) {
  var f = screen(page, BATCH1[0], 0);
  paintSpendControls(f);
}

function build127(page) {
  var f = screen(page, BATCH1[1], 1);
  paintSpendControls(f);
  fullScrim(f, 0.76);

  var d = drawerShell(f, 920, 520, { name: 'Drawer — Create spend policy' });
  T(d, 'NEW SPEND POLICY', 24, 20, 10, 'Semi Bold', C.muted, { ls: 6 });
  iconButton(d, 520 - 24 - 28, 18, 28, 'x', C.ink2);
  T(d, 'Create spend policy', 24, 38, 18, 'Bold', C.ink);
  P(d, 'Cap spend for one tenant, queue, handler or schedule. Running jobs always finish.', 24, 68, 456, 11.5, 'Regular', C.muted, 150);
  hline(d, 0, 112, 520);

  // SCOPE
  fieldLbl(d, 'SCOPE', 24, 126);
  inp(d, 24, 144, 472, 36, 'Queue · invoices', { icon: 'layers', chevron: true });
  T(d, 'Acme Production  →  Tenant acme  →  Queue invoices', 24, 188, 10.5, 'Regular', C.muted);
  T(d, 'Applies to 14 runs/day on average · 2 handlers', 24, 204, 10.5, 'Regular', C.muted);

  // CAP
  fieldLbl(d, 'CAP', 24, 232);
  inp(d, 24, 250, 250, 40, '25,000', { focus: true, mono: true, suffix: 'min' });
  select(d, 284, 250, 212, 40, 'worker-minutes / month', { bg: C.sunken });
  T(d, 'Current use this cycle: 21,600 min (86%). 3,400 min remain before the cap.', 24, 298, 11, 'Regular', C.muted);

  // ACTION AT CAP
  fieldLbl(d, 'ACTION AT CAP', 24, 324);
  var acts = [
    { t: 'Hold new work in this queue', s: 'New runs wait until the cycle resets. Running jobs finish.', on: true },
    { t: 'Reject at admission (402)', s: 'New runs are refused immediately with a clear error callers can handle.', on: false },
    { t: 'Throttle to 1 slot', s: 'Keep the queue moving at one worker at a time instead of stopping.', on: false }
  ];
  for (var i = 0; i < acts.length; i++) {
    var a = acts[i];
    var ay = 342 + i * 66;
    var ac = frame(d, 'Action/' + a.t, 24, ay, 472, 58, a.on ? mix(C.card, C.ink, 0.045) : C.sunken, 9, a.on ? C.focus : C.hair, a.on ? 1.5 : 1, true);
    radioDot(ac, 16, 21, a.on);
    T(ac, a.t, 46, 10, 12, 'Semi Bold', C.ink);
    T(ac, a.s, 46, 29, 10.5, 'Regular', C.muted);
  }

  // Priority floor
  T(d, 'Keep priority-floor work running', 24, 548, 11.5, 'Semi Bold', C.ink);
  T(d, 'Runs with priority 8 or higher still dispatch at cap.', 24, 566, 10.5, 'Regular', C.muted);
  toggle(d, 460, 548, true);

  // Alerts
  fieldLbl(d, 'ALERT THRESHOLDS', 24, 600);
  var tx = 24;
  var ths = ['70%', '85%', '95%'];
  for (var j = 0; j < ths.length; j++) {
    var tc = thresholdChip(d, tx, 618, ths[j]);
    tx += tc.width + 8;
  }
  var addT = frame(d, 'Add threshold', tx, 618, 10, 26, C.card, 99, C.strong, 1, true);
  icon(addT, 'plus', 9, 7, 12, C.ink2, 2);
  var at = T(addT, 'Add threshold', 26, 0, 11, 'Medium', C.ink2);
  at.y = (26 - at.height) / 2;
  addT.resize(26 + at.width + 12, 26);
  toggle(d, 24, 660, true);
  T(d, 'Daily spike alert (3× normal usage)', 70, 656, 11.5, 'Semi Bold', C.ink);
  T(d, 'Notifies billing@acme.dev and #ops-alerts.', 70, 674, 10.5, 'Regular', C.muted);

  // Preview
  var pv = frame(d, 'What happens at cap', 24, 704, 472, 88, C.sunken, 8, C.hair, 1, true);
  T(pv, 'What happens at cap', 14, 12, 11.5, 'Semi Bold', C.ink);
  T(pv, '86% of cap', 0, 12, 10.5, 'Mono', C.retry, { w: 472 - 14, h: 14, align: 'RIGHT' });
  P(pv, 'At cap, new work in queue invoices waits in the queue. Running jobs finish. 3,400 worker-minutes remain before the cap.', 14, 32, 444, 11, 'Regular', C.ink2, 145);
  bar(pv, 14, 70, 444, 5, 86, C.retry, '1A1A1A');

  // Footer
  hline(d, 0, 828, 520);
  P(d, 'Changes are written to the audit log.', 24, 846, 210, 10.5, 'Regular', C.muted, 140);
  btn(d, 278, 848, 80, 34, 'Cancel', 'default');
  btn(d, 368, 848, 128, 34, 'Create policy', 'primary');
}

function paintUsageLedger(f) {
  sidebar(f, 'usage');
  topbar(f, ['Acme Production', 'Usage & billing', 'Usage ledger']);
  header(f, 'Usage ledger', "Every line item behind your bill — including runs we didn't charge for.", [
    { label: 'Export CSV', variant: 'secondary', w: 110 },
    { label: 'Invoice simulator', variant: 'primary', w: 140 }
  ]);
  spendTabs(f, 'Usage ledger');

  kpi(f, 236, 176, 285, 64, '19,530', 'worker-min billed this cycle');
  kpi(f, 533, 176, 285, 64, '$0.00', 'zero-charge · 214 runs', C.success);
  kpi(f, 830, 176, 285, 64, '4', 'zero-charge reasons applied');
  kpi(f, 1127, 176, 285, 64, '10:42:03', 'last aggregated UTC · live via SSE');

  input(f, 236, 254, 260, 32, 'Search run ID, handler, tenant…', { placeholder: true, icon: 'search', bg: C.card });
  select(f, 508, 254, 140, 32, 'All line items');
  select(f, 660, 254, 146, 32, 'Nov 1 – Nov 30');
  T(f, '1,284 line items · refreshed 10:42:03 UTC', 0, 254, 11.5, 'Regular', C.muted, { w: 1412, h: 32, align: 'RIGHT' });

  var card = cardBox(f, 'Usage ledger table', 236, 302, 1176, 548);
  tableHeaderRow(card, 0, 0, 1176, [[20, 'RUN'], [205, 'HANDLER / QUEUE'], [420, 'TENANT'], [520, 'BILLED MIN'], [612, 'AMOUNT'], [700, 'CHARGE'], [1000, 'DATE']]);
  var rows = [
    { run: 'run_8c2e…41b0', h: 'invoice.render', q: 'invoices · acme', t: 'acme', min: '0.0', amt: '$0.00', zero: true, code: 'cancelled_free', date: 'Nov 28 · 10:42 UTC', sel: true },
    { run: 'run_7a1d…9f02', h: 'report.export', q: 'reports · northwind', t: 'northwind', min: '24.0', amt: '$0.12', zero: false, code: '$0.004 / min', date: 'Nov 28 · 10:38 UTC' },
    { run: 'run_6f4b…2c77', h: 'email.send', q: 'emails · acme', t: 'acme', min: '0.0', amt: '$0.00', zero: true, code: 'system_error_free', date: 'Nov 28 · 10:31 UTC' },
    { run: 'run_5d9a…8e14', h: 'invoice.render', q: 'invoices · acme', t: 'acme', min: '18.5', amt: '$0.09', zero: false, code: '$0.004 / min', date: 'Nov 28 · 10:24 UTC' },
    { run: 'run_4e2c…77a9', h: 'sync.crm', q: 'webhooks · globex', t: 'globex', min: '0.0', amt: '$0.00', zero: true, code: 'idempotent_replay_free', date: 'Nov 28 · 10:12 UTC' },
    { run: 'run_3b7f…1d40', h: 'render.pdf', q: 'reports · acme', t: 'acme', min: '32.0', amt: '$0.16', zero: false, code: '$0.004 / min', date: 'Nov 28 · 10:05 UTC' },
    { run: 'run_2a8e…6c31', h: 'export.csv', q: 'exports · northwind', t: 'northwind', min: '0.0', amt: '$0.00', zero: true, code: 'cached_free', date: 'Nov 28 · 09:58 UTC' },
    { run: 'run_1f9d…5b82', h: 'invoice.render', q: 'invoices · acme', t: 'acme', min: '9.8', amt: '$0.05', zero: false, code: '$0.004 / min', date: 'Nov 28 · 09:44 UTC' },
    { run: 'run_0c4a…3e61', h: 'digest.send', q: 'emails · acme', t: 'acme', min: '14.2', amt: '$0.07', zero: false, code: '$0.004 / min', date: 'Nov 28 · 09:31 UTC' }
  ];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var y = 36 + i * 52;
    if (r.sel) rect(card, 0, y, 1176, 52, '121212', 0);
    T(card, r.run, 20, y, 11.5, 'Mono', C.ink, { h: 52 });
    T(card, r.h, 205, y + 10, 11.5, 'Regular', C.ink2, { h: 16 });
    T(card, r.q, 205, y + 27, 10.5, 'Regular', C.muted, { h: 14 });
    T(card, r.t, 420, y, 11.5, 'Regular', C.ink2, { h: 52 });
    T(card, r.min, 520, y, 11.5, 'Mono', r.zero ? C.muted : C.ink, { h: 52 });
    T(card, r.amt, 612, y, 11.5, 'Mono', r.zero ? C.muted : C.ink, { h: 52 });
    if (r.zero) chip(card, 700, y + 6, 'Zero charge', 'cancelled', 'minus-circle', { h: 22 });
    else chip(card, 700, y + 6, 'Billed', 'success', 'check-circle', { h: 22 });
    T(card, r.code, 700, y + 29, 10, 'Mono', C.muted, { h: 14 });
    T(card, r.date, 1000, y, 11, 'Regular', C.muted, { h: 52 });
    icon(card, 'more', 1142, y + 18, 15, C.muted, 2);
    if (i < rows.length - 1) hline(card, 0, y + 52, 1176);
  }
  hline(card, 0, 504, 1176);
  T(card, 'Last aggregated 10:42:03 UTC · refreshes every 60s · zero-charge reasons are kept for the life of the workspace.', 20, 504, 11, 'Regular', C.muted, { h: 44 });
  T(card, 'How zero-charge works →', 0, 504, 11, 'Semi Bold', C.ink, { w: 1176 - 20, h: 44, align: 'RIGHT' });
}

function build128(page) {
  var f = screen(page, BATCH1[2], 2);
  paintUsageLedger(f);
  fullScrim(f, 0.76);

  var d = drawerShell(f, 912, 528, { name: 'Drawer — Why was I charged?' });
  T(d, 'LINE ITEM · run_8c2e…41b0', 24, 22, 10, 'Mono', C.muted, { ls: 2 });
  iconButton(d, 528 - 24 - 28, 18, 28, 'x', C.ink2);
  T(d, 'Why was I charged?', 24, 42, 18, 'Bold', C.ink);
  P(d, 'We bill for worker time actually used. Here is how this line was calculated.', 24, 72, 456, 11.5, 'Regular', C.muted, 150);
  hline(d, 0, 112, 528);

  // Verdict
  var v = frame(d, 'Verdict', 24, 126, 480, 122, C.sunken, 9, C.hair, 1, true);
  chip(v, 16, 14, 'Zero charge', 'cancelled', 'minus-circle', { h: 24 });
  T(v, '$0.00', 16, 42, 26, 'Bold', C.ink);
  T(v, '0.0 worker-minutes billed', 0, 56, 12.5, 'Semi Bold', C.ink2, { w: 480 - 16, h: 20, align: 'RIGHT' });
  P(v, 'Run was cancelled before it started (cancelled_free). No worker picked it up, so there is nothing to bill.', 16, 86, 448, 11, 'Regular', C.ink2, 145);

  // Breakdown
  var bd = frame(d, 'Breakdown', 24, 260, 480, 198, C.sunken, 9, C.hair, 1, true);
  T(bd, 'How this line was calculated', 16, 13, 11.5, 'Semi Bold', C.ink);
  var br = [
    ['Queue wait', '00:00:14 · not billed'],
    ['Worker time', '00:00:00 · not billed'],
    ['Retries', '0 · not billed']
  ];
  for (var i = 0; i < br.length; i++) {
    T(bd, br[i][0], 16, 40 + i * 24, 11, 'Regular', C.muted);
    T(bd, br[i][1], 0, 40 + i * 24, 11, 'Mono', C.ink2, { w: 480 - 16, h: 16, align: 'RIGHT' });
  }
  hline(bd, 16, 118, 448);
  T(bd, 'Billable worker-minutes', 16, 128, 11, 'Regular', C.ink2);
  T(bd, '0.0', 0, 128, 11, 'Mono', C.ink, { w: 480 - 16, h: 16, align: 'RIGHT' });
  T(bd, 'Rate', 16, 150, 11, 'Regular', C.muted);
  T(bd, '$0.004 / min', 0, 150, 11, 'Mono', C.muted, { w: 480 - 16, h: 16, align: 'RIGHT' });
  hline(bd, 16, 172, 448);
  T(bd, 'Total', 16, 180, 12, 'Semi Bold', C.ink);
  T(bd, '$0.00', 0, 178, 13, 'Bold', C.ink, { w: 480 - 16, h: 18, align: 'RIGHT' });

  // Reason code
  fieldLbl(d, 'REASON CODE', 24, 474);
  tag(d, 24, 492, 'cancelled_free', { mono: true, h: 24, color: C.ink });
  T(d, 'Recorded automatically. Zero-charge reasons never expire from your ledger.', 150, 494, 10.5, 'Regular', C.muted, { w: 354, h: 24 });

  // Linked runs
  fieldLbl(d, 'LINKED RUN', 24, 536);
  var lr = frame(d, 'Linked run', 24, 554, 480, 44, C.sunken, 8, C.hair, 1, true);
  T(lr, 'run_8c2e…41b0', 12, 0, 11.5, 'Mono', C.ink, { h: 44 });
  chip(lr, 170, 11, 'Cancelled', 'cancelled', 'minus-circle', { h: 22 });
  T(lr, 'Open run →', 0, 0, 11, 'Semi Bold', C.ink, { w: 480 - 12, h: 44, align: 'RIGHT' });
  T(d, 'Policy applied: none — the run was cancelled before dispatch.', 24, 606, 10.5, 'Regular', C.muted);

  // Zero-charge reasons
  fieldLbl(d, 'ZERO-CHARGE REASONS WE USE', 24, 640);
  var zc = [
    ['cancelled_free', 'cancelled before a worker started'],
    ['system_error_free', 'platform error, not your handler'],
    ['idempotent_replay_free', 'skipped by the original business key'],
    ['cached_free', 'served from cache, no worker ran']
  ];
  for (var z = 0; z < zc.length; z++) {
    var col = z % 2, row = Math.floor(z / 2);
    var zx = 24 + col * 244, zy = 660 + row * 40;
    T(d, zc[z][0], zx, zy, 10.5, 'Mono', C.ink, { w: 230, h: 14 });
    T(d, zc[z][1], zx, zy + 15, 10, 'Regular', C.muted, { w: 230, h: 14 });
  }

  // Callout + footer
  var co = frame(d, 'Callout', 24, 756, 480, 44, mix(C.card, C.running, 0.06), 8, mix(C.card, C.running, 0.22), 1, true);
  icon(co, 'info', 12, 14, 15, C.running, 2);
  T(co, 'Zero-charge runs still hold a queue slot while queued, but never count toward your bill.', 36, 0, 10.5, 'Regular', C.ink2, { w: 432, h: 44 });
  T(d, 'Exports are never paywalled. Freshness: Live · finalized 10:42:03 UTC.', 24, 812, 10.5, 'Regular', C.muted);
  hline(d, 0, 838, 528);
  btnI(d, 24, 852, 180, 34, 'Download receipt (JSON)', 'default', 'download');
  btn(d, 528 - 24 - 110, 852, 110, 34, 'Open run', 'primary');
}

function paintScheduleChrome(f, activeTab) {
  sidebar(f, 'schedules');
  topbar(f, ['Acme Production', 'Schedules', 'nightly-settlement']);
  icon(f, 'arrow-left', 236, 67, 13, C.ink2, 2);
  T(f, 'Schedules', 256, 64, 12, 'Medium', C.ink2);
  T(f, '/', 318, 64, 12, 'Regular', C.strong);
  T(f, 'nightly-settlement', 330, 64, 12, 'Regular', C.muted);

  var tt = T(f, 'nightly-settlement', 236, 86, 19, 'Bold', C.ink);
  chip(f, 236 + Math.round(tt.width) + 14, 88, 'Active', 'success', 'check-circle');
  T(f, 'Cron 30 2 * * *  ·  America/New_York  ·  settlement.run v4  ·  Next run in 9h 12m  ·  2 in-flight runs pinned to v3', 236, 118, 11.5, 'Regular', C.muted);
  btnI(f, 1412 - 112, 86, 112, 32, 'Edit schedule', 'primary', 'sliders');
  btnI(f, 1412 - 112 - 10 - 110, 86, 110, 32, 'Export proof', 'default', 'download');
  btn(f, 1412 - 112 - 10 - 110 - 10 - 84, 86, 84, 32, 'Run now', 'default');
  return tabsRow(f, 236, 140, 1176, ['Overview', 'Upcoming & DST proof', 'Occurrence ledger', 'Versions', 'Alerts'], activeTab);
}

function build129(page) {
  var f = screen(page, BATCH1[3], 3);
  paintScheduleChrome(f, 'Upcoming & DST proof');

  // DST proof card
  var dc = cardBox(f, 'DST proof', 236, 190, 1176, 152);
  T(dc, '12-month DST proof — America/New_York', 18, 13, 13, 'Semi Bold', C.ink);
  T(dc, 'Pinned tzdata 2026g · clocks change twice in the next 12 months. Nothing shifts silently.', 18, 33, 10.5, 'Regular', C.muted);
  // legend
  dot(dc, 660, 39, 6, C.ink2); T(dc, 'Normal', 671, 32, 9.5, 'Regular', C.muted);
  dot(dc, 724, 39, 6, C.retry); T(dc, 'DST gap', 735, 32, 9.5, 'Regular', C.muted);
  dot(dc, 792, 39, 6, C.running); T(dc, 'DST repeat', 803, 32, 9.5, 'Regular', C.muted);
  btnI(dc, 1176 - 18 - 100, 14, 100, 28, 'Export iCal', 'default', 'calendar', { size: 11 });
  select(dc, 1176 - 18 - 100 - 10 - 138, 14, 138, 28, 'Compare: UTC', { bg: C.sunken });

  var months = ['DEC 2026', 'JAN 2027', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV'];
  for (var m = 0; m < 12; m++) {
    var cx = 20 + m * 95;
    var isGap = m === 3, isRep = m === 11;
    var cell = frame(dc, 'Month/' + months[m], cx, 60, 91, 46, isGap ? mix(C.card, C.retry, 0.12) : (isRep ? mix(C.card, C.running, 0.12) : C.sunken), 6, isGap ? mix(C.card, C.retry, 0.42) : (isRep ? mix(C.card, C.running, 0.42) : C.hair), 1, true);
    T(cell, months[m], 8, 6, 8.5, 'Semi Bold', isGap ? C.retry : (isRep ? C.running : C.muted), { ls: 4 });
    if (isGap) T(cell, '14 · gap', 8, 21, 10, 'Semi Bold', C.retry);
    else if (isRep) T(cell, '07 · repeat', 8, 21, 10, 'Semi Bold', C.running);
    else T(cell, '02:30', 8, 21, 10, 'Mono', C.ink2);
  }
  T(dc, "Mar 14, 2027: 02:30 doesn't exist in New York → skipped (skipped_dst_gap).  Nov 7, 2027: 01:30 happens twice → first run kept (dst_repeat_policy: first).", 20, 118, 10.5, 'Regular', C.ink2);

  // Upcoming table
  var tc = cardBox(f, 'Upcoming occurrences', 236, 358, 740, 466);
  T(tc, 'Next 12 occurrences', 18, 12, 13, 'Semi Bold', C.ink);
  T(tc, 'Local time and UTC. Annotations explain any run that will not happen.', 18, 31, 10.5, 'Regular', C.muted);
  select(tc, 740 - 18 - 160, 12, 160, 28, 'America/New_York', { bg: C.sunken });
  tableHeaderRow(tc, 0, 56, 740, [[18, 'DATE'], [120, 'LOCAL'], [278, 'UTC'], [378, 'STATE'], [534, 'NOTE']]);
  var rows = [
    ['Fri, Mar 12', '02:30 EST', '07:30 UTC', 'Scheduled', '—', 0],
    ['Sat, Mar 13', '02:30 EST', '07:30 UTC', 'Scheduled', '—', 0],
    ['Sun, Mar 14', '02:30 — no such time', '07:30 UTC', 'Skipped — DST gap', 'skipped_dst_gap', 1],
    ['Mon, Mar 15', '02:30 EDT', '06:30 UTC', 'Scheduled', '—', 0],
    ['Tue, Mar 16', '02:30 EDT', '06:30 UTC', 'Scheduled', '—', 0],
    ['Wed, Mar 17', '02:30 EDT', '06:30 UTC', 'Scheduled', '—', 0],
    ['Thu, Mar 18', '02:30 EDT', '06:30 UTC', 'Scheduled', '—', 0],
    ['Fri, Mar 19', '02:30 EDT', '06:30 UTC', 'Scheduled', '—', 0],
    ['Sat, Mar 20', '02:30 EDT', '06:30 UTC', 'Scheduled', '—', 0],
    ['Sun, Mar 21', '02:30 EDT', '06:30 UTC', 'Scheduled', '—', 0],
    ['Mon, Mar 22', '02:30 EDT', '06:30 UTC', 'Scheduled', '—', 0],
    ['Tue, Mar 23', '02:30 EDT', '06:30 UTC', 'Scheduled', '—', 0]
  ];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var y = 86 + i * 29;
    if (r[5]) rect(tc, 0, y, 740, 29, mix(C.card, C.retry, 0.07), 0);
    T(tc, r[0], 18, y, 11, 'Medium', r[5] ? C.retry : C.ink, { h: 29 });
    T(tc, r[1], 120, y, 11, r[5] ? 'Semi Bold' : 'Mono', r[5] ? C.retry : C.ink2, { h: 29 });
    T(tc, r[2], 278, y, 11, 'Mono', r[5] ? C.retry : C.ink2, { h: 29 });
    if (r[5]) chip(tc, 378, y + 4, r[3], 'retry', 'alert-triangle', { h: 21, size: 10.5 });
    else chip(tc, 378, y + 4, r[3], 'cancelled', 'calendar', { h: 21, size: 10.5 });
    T(tc, r[4], 534, y, 10.5, 'Mono', r[5] ? C.retry : C.muted, { h: 29 });
  }
  hline(tc, 0, 434, 740);
  T(tc, 'Showing 12 of 12 · pinned tzdata 2026g · proof export included on every plan', 18, 434, 10.5, 'Regular', C.muted, { h: 32 });
  T(tc, 'Add to calendar →', 0, 434, 10.5, 'Semi Bold', C.ink, { w: 740 - 18, h: 32, align: 'RIGHT' });

  // Right: why
  var wa = cardBox(f, 'Why explainer', 996, 358, 416, 188);
  T(wa, "Why didn't 02:30 run on Mar 14?", 16, 14, 12.5, 'Semi Bold', C.ink);
  P(wa, "On Mar 14 clocks jump from 01:59 to 03:00 in New York, so 02:30 doesn't exist. Cadelora records the occurrence as skipped instead of guessing a time.", 16, 38, 384, 11, 'Regular', C.ink2, 145);
  var segs = [
    { x: 16, w: 106, t: '01:00–01:59 EST', on: false },
    { x: 126, w: 164, t: '02:00–02:59 does not exist', on: true },
    { x: 294, w: 106, t: '03:00–03:59 EDT', on: false }
  ];
  for (var s = 0; s < segs.length; s++) {
    var sg = segs[s];
    var sf = frame(wa, 'Gap segment', sg.x, 108, sg.w, 26, sg.on ? mix(C.card, C.retry, 0.12) : C.sunken, 5, sg.on ? mix(C.card, C.retry, 0.42) : C.hair, 1, true);
    T(sf, sg.t, 0, 0, 9.5, sg.on ? 'Semi Bold' : 'Mono', sg.on ? C.retry : C.muted, { w: sg.w, h: 26, align: 'CENTER' });
  }
  chip(wa, 16, 146, 'Policy: skip', 'cancelled', 'minus-circle', { h: 22 });
  T(wa, 'Nothing fires twice or silently shifts.', 142, 149, 10.5, 'Regular', C.muted);
  T(wa, 'Change gap policy: shift to 03:00 →', 16, 172, 11, 'Semi Bold', C.ink);

  // Right: compare timezones
  var cb = cardBox(f, 'Compare time zones', 996, 558, 416, 142);
  T(cb, 'Compare time zones', 16, 14, 12.5, 'Semi Bold', C.ink);
  tag(cb, 416 - 16 - 46, 12, 'Team', { mono: false, color: C.muted });
  var tzs = [
    ['New York (schedule)', '02:30 → skipped Mar 14'],
    ['UTC', '07:30 · 06:30 UTC'],
    ['London', '07:30 · 06:30 GMT']
  ];
  for (var t = 0; t < tzs.length; t++) {
    T(cb, tzs[t][0], 16, 44 + t * 26, 11, 'Regular', C.muted);
    T(cb, tzs[t][1], 0, 44 + t * 26, 11, 'Mono', C.ink2, { w: 416 - 16, h: 16, align: 'RIGHT' });
  }
  T(cb, 'Multi-timezone comparison is included on Team and above.', 16, 120, 10, 'Regular', C.muted);

  // Right: alerts
  var al = cardBox(f, 'Alerts', 996, 714, 416, 136);
  T(al, 'Alerts for this schedule', 16, 14, 12.5, 'Semi Bold', C.ink);
  T(al, 'Edit alerts →', 0, 15, 10.5, 'Semi Bold', C.ink, { w: 416 - 16, h: 14, align: 'RIGHT' });
  var als = ['Skipped DST gap', 'Blocked by spend cap', 'Overflow / catch-up skipped'];
  for (var a = 0; a < als.length; a++) {
    icon(al, 'check-circle', 16, 42 + a * 22, 13, C.success, 2);
    T(al, als[a], 36, 40 + a * 22, 11, 'Regular', C.ink2);
  }
  T(al, 'Alerts are included on every plan.', 16, 110, 10, 'Regular', C.muted);
}
