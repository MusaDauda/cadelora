// Batch 2: CD-114..CD-118 Fair share
function drawStackedChart(parent, x, y, w, h, buckets) {
  var colors = [C.ink, C.running, C.retry, C.unknown];
  // gridlines
  for (var g = 0; g <= 4; g++) {
    var gy = y + Math.round(h * g / 4);
    hline(parent, x, gy, w, C.hair);
  }
  var n = buckets.length;
  var gap = 28;
  var bw = Math.round((w - gap * (n - 1)) / n);
  for (var i = 0; i < n; i++) {
    var bx = x + i * (bw + gap);
    var total = h;
    var cur = y + h;
    for (var s = 0; s < 4; s++) {
      var sh = Math.round(total * buckets[i][s] / 100);
      if (s === 3) sh = cur - y;
      cur -= sh;
      rect(parent, bx, cur, bw, sh, colors[s], { r: 0 });
    }
  }
}

function fairChrome(f, opts) {
  opts = opts || {};
  sidebar(f, 'Queues');
  topbar(f, ['Acme Production', 'Queues', 'payments']);
  T(f, 236, 64, '← Queues', { size: 11.5, fw: 'sb', color: C.ink2 });
  T(f, 298, 64, '/', { size: 11.5, color: C.muted });
  T(f, 312, 64, 'q_payments', { size: 11.5, mono: true, color: C.muted });
  T(f, 236, 86, 'payments', { size: 20, fw: 'b', color: C.ink, ls: -0.3 });
  chip(f, 352, 88, 'Active', C.success, 'check-circle', { h: 22, size: 10 });
  chip(f, 426, 88, 'Fair share on', C.running, 'scale', { h: 22, size: 10 });
  btn(f, 1412 - 112, 86, 'Edit settings', { h: 32, size: 12, w: 112 });
  btn(f, 1412 - 112 - 10 - 122, 86, 'Pause queue', { h: 32, size: 12, w: 122, icon: 'pause' });
  T(f, 236, 122, '6 workers connected · 48 slots · created Oct 2, 2025 · updated 2d ago', { size: 11.5, color: C.muted });
  var tabs = ['Overview', 'Fair share', 'Settings'];
  var tx = 236;
  for (var i = 0; i < tabs.length; i++) {
    var on = tabs[i] === 'Fair share';
    var t = T(f, tx, 148, tabs[i], { size: 12, fw: on ? 'm' : 'r', color: on ? C.ink : C.ink2 });
    if (on) rect(f, tx, 171, Math.round(t.width), 2, C.ink);
    tx += t.width + 28;
  }
  hline(f, 236, 173, 1176, C.hair);
  // explainer
  var ex = card(f, 236, 188, 1176, 64, { fill: C.card, border: C.hair, r: 10 });
  circle(ex, 20, 18, 28, C.sunken, C.hair, 1);
  svgIcon(ex, 'scale', 26, 24, 16, C.ink2);
  T(ex, 64, 13, 'Fair share keeps one busy customer from delaying everyone else.', { size: 12, fw: 'sb', color: C.ink });
  T(ex, 64, 34, 'Each customer earns a turn based on weight. A busy customer can\'t take more than their share while someone else is waiting.', { size: 11, color: C.ink2 });
  T(ex, 1176 - 16 - 150, 25, 'How fair share works →', { size: 10.5, fw: 'm', color: C.ink2, w: 150, align: 'RIGHT' });
  toggle(ex, 1176 - 16 - 36, 22, true);
  T(ex, 1176 - 16 - 36 - 26, 24, 'On', { size: 11, fw: 'm', color: C.ink2 });
  // KPI strip
  var kpis = [
    ['Customers sharing', '4', '3 active · 1 waiting'],
    ['Top share', '34%', 'Acme · last 1,000 dispatches'],
    ['Starvation risk', '1', 'Beta · waited 12m'],
    ['p95 wait', '4m 10s', 'Beta · last hour']
  ];
  for (var k = 0; k < kpis.length; k++) metric(f, 236 + k * 298, 268, 282, kpis[k][0], kpis[k][1], kpis[k][2]);
  // chart card
  var ch = card(f, 236, 360, 760, 232, { fill: C.card, border: C.hair, r: 10 });
  T(ch, 16, 14, 'Service share over the last hour', { size: 12.5, fw: 'sb', color: C.ink });
  var legend = [['Acme', C.ink], ['Beta', C.running], ['Gamma', C.retry], ['Delta', C.unknown]];
  var lx = 760 - 16;
  for (var l = legend.length - 1; l >= 0; l--) {
    var lw = legend[l][0].length * 6.2 + 14;
    lx -= lw;
    circle(ch, lx, 20, 6, legend[l][1]);
    T(ch, lx + 10, 16, legend[l][0], { size: 10, color: C.muted });
    lx -= 10;
  }
  var buckets = [
    [32, 30, 22, 16], [35, 29, 21, 15], [33, 31, 20, 16], [31, 33, 21, 15],
    [36, 27, 22, 15], [34, 29, 22, 15], [32, 30, 23, 15], [34, 28, 22, 16]
  ];
  drawStackedChart(ch, 30, 62, 700, 128, buckets);
  var labels = ['-60m', '-50m', '-40m', '-30m', '-20m', '-10m', '-5m', 'now'];
  var bw = Math.round((700 - 28 * 7) / 8);
  for (var b = 0; b < 8; b++) {
    T(ch, 30 + b * (bw + 28), 198, labels[b], { size: 9.5, color: C.muted, w: bw, align: 'CENTER' });
  }
  // deficit ledger
  var dl = card(f, 236, 608, 760, 268, { fill: C.card, border: C.hair, r: 10 });
  T(dl, 16, 14, 'Deficit ledger', { size: 12.5, fw: 'sb', color: C.ink });
  T(dl, 760 - 16 - 280, 16, 'Credits carry forward when a customer misses a turn', { size: 10.5, color: C.muted, w: 280, align: 'RIGHT' });
  var dHeads = [['CUSTOMER', 16], ['WEIGHT', 208], ['DEFICIT', 298], ['SLOTS', 390], ['P95 WAIT', 474], ['LAST DECISION', 590]];
  for (var dh = 0; dh < dHeads.length; dh++) T(dl, dHeads[dh][1], 48, dHeads[dh][0], { size: 9, fw: 'sb', color: C.muted, ls: 0.8 });
  hline(dl, 0, 66, 760, C.hair);
  var led = [
    ['Acme Production', 'Your workspace', '5', '0', '412', '12s', 'Acme · 10:42:06Z', false],
    ['Beta Labs', 'External partner', '2', '420', '188', '4m 10s', 'Beta · 10:42:03Z', true],
    ['Gamma Studio', 'External partner', '3', '120', '240', '48s', 'Gamma · 10:42:09Z', false],
    ['Delta Freight', 'External partner', '1', '60', '92', '1m 02s', 'Delta · 10:42:12Z', false]
  ];
  for (var r = 0; r < led.length; r++) {
    var ry = 66 + r * 44;
    if (r > 0) hline(dl, 0, ry, 760, C.hair);
    var d = led[r];
    T(dl, 16, ry + 8, d[0], { size: 11.5, fw: 'm', color: C.ink });
    T(dl, 16, ry + 24, d[1], { size: 9.5, color: C.muted });
    // weight control
    card(dl, 208, ry + 9, 54, 26, { fill: C.sunken, border: C.strong, r: 6 });
    T(dl, 208, ry + 14, d[2], { size: 11, fw: 'm', color: C.ink, w: 32, align: 'CENTER' });
    svgIcon(dl, 'chevron-down', 242, ry + 16, 12, C.muted);
    T(dl, 298, ry + 15, d[3], { size: 11, mono: true, color: d[7] ? C.retry : C.ink2 });
    T(dl, 390, ry + 15, d[4], { size: 11, mono: true, color: C.ink2 });
    T(dl, 474, ry + 15, d[5], { size: 11, color: d[7] ? C.retry : C.ink2 });
    T(dl, 590, ry + 15, d[6], { size: 10.5, mono: true, color: C.muted });
    svgIcon(dl, 'chevron-right', 760 - 16 - 12, ry + 17, 12, C.muted);
  }
  T(dl, 16, 66 + 4 * 44 + 8, 'Weight sets each customer\'s share of turns. Edits require a reason and are written to the audit log.', { size: 10, color: C.muted });
  // right column
  var alert = card(f, 1012, 360, 400, 152, { fill: mix(C.retry, C.card, 0.07), border: mix(C.retry, C.card, 0.34), r: 10 });
  svgIcon(alert, 'alert-triangle', 16, 16, 18, C.retry);
  T(alert, 42, 14, 'Beta is waiting', { size: 12.5, fw: 'sb', color: C.ink });
  chip(alert, 400 - 16 - 112, 13, 'Starvation risk', C.retry, 'clock', { size: 10, h: 22, pad: 8, bg: C.card });
  T(alert, 16, 46, 'Behind by 420 credits · p95 wait 4m 10s', { size: 11, fw: 'm', color: C.ink2 });
  T(alert, 16, 66, 'Beta has waited 12m while Acme took 3 turns in a row. Lower Acme\'s weight or raise Beta\'s to restore balance.', { size: 10.5, color: C.muted, w: 368, lh: 15 });
  btn(alert, 16, 108, 'Open simulator', { h: 30, size: 11.5, w: 128 });
  btn(alert, 154, 108, 'Apply weight', { h: 30, size: 11.5, v: 'primary', w: 114 });
  var nt = card(f, 1012, 524, 400, 164, { fill: C.card, border: C.hair, r: 10 });
  T(nt, 16, 14, 'Next turns', { size: 12.5, fw: 'sb', color: C.ink });
  T(nt, 16, 34, 'Who gets the next worker slots', { size: 10.5, color: C.muted });
  chip(nt, 400 - 16 - 48, 13, 'Live', C.running, 'dot', { size: 10, h: 22, pad: 8 });
  var turns = [
    ['1', 'Beta Labs', 'Behind by 2 turns — served first', C.retry],
    ['2', 'Acme Production', 'On target — 62% of recent turns', C.success],
    ['3', 'Gamma Studio', 'Ahead by 1 turn — waits for next round', C.muted]
  ];
  for (var n = 0; n < turns.length; n++) {
    var ty = 56 + n * 28;
    circle(nt, 16, ty + 2, 18, C.sunken, C.hair, 1);
    T(nt, 16, ty + 5, turns[n][0], { size: 9.5, fw: 'm', color: C.ink2, w: 18, align: 'CENTER' });
    T(nt, 42, ty + 2, turns[n][1], { size: 11.5, fw: 'm', color: C.ink });
    T(nt, 42, ty + 16, turns[n][2], { size: 10, color: turns[n][3] });
  }
  T(nt, 16, 144, 'A round is one pass through the customers with runs waiting. Next round in ~12s.', { size: 9.5, color: C.muted, w: 368 });
  var how = card(f, 1012, 700, 400, 176, { fill: C.card, border: C.hair, r: 10 });
  T(how, 16, 14, 'How turns are decided', { size: 12.5, fw: 'sb', color: C.ink });
  var steps = [
    'Each customer gets a turn per round based on their weight.',
    'A customer that couldn\'t run carries its turn forward as credits.',
    'The next free slot goes to the customer that has waited longest.'
  ];
  for (var s = 0; s < steps.length; s++) {
    var sy = 44 + s * 34;
    circle(how, 16, sy + 1, 18, C.sunken, C.hair, 1);
    T(how, 16, sy + 4, String(s + 1), { size: 9.5, fw: 'm', color: C.ink2, w: 18, align: 'CENTER' });
    T(how, 42, sy + 1, steps[s], { size: 10.5, color: C.ink2, w: 330, lh: 15 });
  }
  T(how, 16, 152, 'Changes take effect within one round (~30s).', { size: 9.5, color: C.muted });
}

function draw114(f) { fairChrome(f); }

function draw115(f) {
  fairChrome(f);
  scrim(f, 0.62);
  var dx = 960, dw = 480;
  var d = card(f, dx, 0, dw, 900, { fill: C.card, border: false, r: 0, shadow: 0.8 });
  vline(d, 0, 0, 900, C.strong);
  T(d, 24, 22, 'Fair-share simulator', { size: 15, fw: 'b', color: C.ink });
  T(d, 24, 46, 'payments · preview only · nothing changes yet', { size: 11, color: C.muted });
  svgIcon(d, 'x', dw - 24 - 16, 24, 16, C.muted);
  hline(d, 0, 72, dw, C.hair);
  // weight control
  T(d, 24, 92, 'What if Acme\'s weight changes?', { size: 11.5, fw: 'sb', color: C.ink });
  T(d, 24, 114, 'Weight', { size: 10.5, color: C.muted });
  T(d, dw - 24 - 100, 114, '2 of 10', { size: 10.5, mono: true, color: C.ink2, w: 100, align: 'RIGHT' });
  // slider
  rect(d, 24, 146, 432, 4, '#1F1F1F', { r: 2 });
  rect(d, 24, 146, Math.round(432 * (2 - 1) / 9), 4, C.ink, { r: 2 });
  circle(d, 24 + Math.round(432 * (2 - 1) / 9) - 8, 140, 16, C.ink);
  T(d, 24, 158, '1', { size: 9.5, color: C.muted });
  T(d, dw - 24 - 20, 158, '10', { size: 9.5, color: C.muted, w: 20, align: 'RIGHT' });
  var presets = ['Low · 1', 'Normal · 2', 'High · 5', 'Guaranteed · 10'];
  var px = 24;
  for (var p = 0; p < presets.length; p++) {
    var on = p === 1;
    var b = card(d, px, 182, 102, 30, { fill: on ? '#151515' : C.card, border: on ? C.ink : C.hair, r: 7 });
    T(b, 0, 8, presets[p], { size: 10, fw: on ? 'm' : 'r', color: on ? C.ink : C.ink2, w: 102, align: 'CENTER' });
    px += 110;
  }
  // backlog
  T(d, 24, 234, 'Backlog at simulation time', { size: 11.5, fw: 'sb', color: C.ink });
  T(d, 24, 258, 'Acme backlog (runs)', { size: 10, color: C.muted });
  input(d, 24, 276, 208, '80', { h: 34, size: 12, mono: true });
  T(d, 248, 258, 'Beta backlog (runs)', { size: 10, color: C.muted });
  input(d, 248, 276, 208, '420', { h: 34, size: 12, mono: true });
  // projected share card
  var pc = card(d, 24, 330, 432, 184, { fill: C.sunken, border: C.hair, r: 9 });
  T(pc, 14, 12, 'Projected share', { size: 11, fw: 'sb', color: C.ink });
  T(pc, 432 - 14 - 140, 14, 'Next 1,000 dispatches', { size: 10, color: C.muted, w: 140, align: 'RIGHT' });
  // stacked bar
  var shares = [11, 44, 27, 18];
  var cols = [C.ink, C.running, C.retry, C.unknown];
  var bx = 14, bw = 404, by = 40, bh = 14, cur = bx;
  for (var s = 0; s < 4; s++) {
    var sw = Math.round(bw * shares[s] / 100);
    if (s === 3) sw = bx + bw - cur;
    rect(pc, cur, by, sw, bh, cols[s], { r: 0 });
    cur += sw;
  }
  var pRows = [
    ['Acme Production', '34% → 11%', '↓ 23 pts', C.failed],
    ['Beta Labs', '28% → 44%', '↑ 16 pts', C.success],
    ['Gamma Studio', '22% → 27%', '↑ 5 pts', C.success],
    ['Delta Freight', '16% → 18%', '↑ 2 pts', C.success]
  ];
  for (var r = 0; r < pRows.length; r++) {
    var ry = 72 + r * 26;
    circle(pc, 14, ry + 4, 6, cols[r]);
    T(pc, 28, ry, pRows[r][0], { size: 10.5, color: C.ink2 });
    T(pc, 170, ry, pRows[r][1], { size: 10.5, mono: true, color: C.ink });
    T(pc, 432 - 14 - 80, ry, pRows[r][2], { size: 10, fw: 'm', color: pRows[r][3], w: 80, align: 'RIGHT' });
  }
  // p95 card
  var wc = card(d, 24, 526, 432, 106, { fill: C.sunken, border: C.hair, r: 9 });
  T(wc, 14, 12, 'Projected p95 wait', { size: 11, fw: 'sb', color: C.ink });
  chip(wc, 432 - 14 - 78, 10, 'Low risk', C.success, 'shield-check', { size: 10, h: 22, pad: 8, bg: C.sunken });
  hline(wc, 14, 42, 404, C.hair);
  T(wc, 14, 54, 'Beta', { size: 10.5, color: C.muted });
  T(wc, 14, 70, '4m 10s → 50s', { size: 14, fw: 'sb', color: C.success });
  T(wc, 220, 54, 'Acme', { size: 10.5, color: C.muted });
  T(wc, 220, 70, '12s → 1m 20s', { size: 14, fw: 'sb', color: C.retry });
  // reason
  T(d, 24, 648, 'Reason for change', { size: 11, fw: 'sb', color: C.ink });
  T(d, dw - 24 - 140, 649, '12 characters minimum', { size: 10, color: C.muted, w: 140, align: 'RIGHT' });
  var ring = card(d, 21, 667, 438, 86, { fill: null, border: C.focus, r: 10 }); ring.opacity = 0.45;
  var ta = card(d, 24, 670, 432, 80, { fill: C.sunken, border: C.focus, r: 8 });
  T(ta, 12, 10, 'Beta has been waiting 12m; lower Acme\'s weight to 2 for one week.', { size: 11.5, color: C.ink, w: 400, lh: 17 });
  rect(ta, 356, 27, 1.5, 15, C.focus);
  T(d, 24, 758, '68 characters · shown in the audit log', { size: 10, color: C.muted });
  // preview result
  var pr = card(d, 24, 782, 432, 58, { fill: mix(C.running, C.card, 0.08), border: mix(C.running, C.card, 0.3), r: 8 });
  svgIcon(pr, 'info', 14, 14, 16, C.running);
  T(pr, 38, 12, 'At weight 2, Acme\'s projected share drops from 34% to 11%; p95 wait for Beta falls from 4m to 50s.', { size: 10.5, color: C.ink2, w: 380, lh: 15 });
  hline(d, 0, 852, dw, C.hair);
  btn(d, 24, 864, 'Cancel', { h: 32, size: 12, w: 86 });
  btn(d, dw - 24 - 140, 864, 'Apply weight', { h: 32, size: 12, v: 'primary', w: 140 });
}

function drawRunBackdrop(f) {
  sidebar(f, 'Runs');
  topbar(f, ['Acme Production', 'Runs', 'run_9f3k']);
  T(f, 236, 64, '← Runs', { size: 11.5, fw: 'sb', color: C.ink2 });
  T(f, 290, 64, '/', { size: 11.5, color: C.muted });
  T(f, 304, 64, 'run_9f3k', { size: 11.5, mono: true, color: C.muted });
  chip(f, 236, 88, 'Running', C.running, 'loader', { h: 24, size: 10.5 });
  T(f, 314, 92, 'run_9f3k', { size: 14, mono: true, color: C.ink });
  chip(f, 414, 90, 'Attempt 1 of 1', C.unknown, 'clock', { h: 22, size: 10 });
  btn(f, 1412 - 106, 86, 'Cancel run', { h: 32, size: 12, v: 'danger', w: 106 });
  btn(f, 1412 - 106 - 10 - 76, 86, 'Replay', { h: 32, size: 12, w: 76 });
  T(f, 236, 126, 'Task send_refund · Queue payments · Attempt 1 of 1 · Started 12s ago · Worker w-07', { size: 11.5, color: C.muted });
  var stats = [['CREATED', '10:41:58 UTC'], ['STARTED', '10:42:03 UTC'], ['DURATION', '12s'], ['ATTEMPTS', '1 of 1'], ['FENCE EPOCH', '7']];
  for (var i = 0; i < stats.length; i++) {
    var sc = card(f, 236 + i * 154, 154, 146, 52, { fill: C.card, border: C.hair, r: 8 });
    T(sc, 12, 9, stats[i][0], { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6 });
    T(sc, 12, 24, stats[i][1], { size: 12, fw: 'm', color: C.ink });
  }
  var at = card(f, 236, 222, 760, 150, { fill: C.card, border: C.hair, r: 10 });
  T(at, 16, 14, 'Attempts', { size: 12, fw: 'sb', color: C.ink });
  T(at, 760 - 16 - 160, 16, 'Running on first attempt', { size: 10.5, color: C.muted, w: 160, align: 'RIGHT' });
  var ar = card(at, 12, 44, 736, 62, { fill: C.sunken, border: C.hair, r: 9 });
  T(ar, 14, 13, 'Attempt 1', { size: 10.5, fw: 'sb', color: C.muted });
  T(ar, 82, 10, 'Leased to worker w-07', { size: 12, fw: 'm', color: C.ink });
  T(ar, 82, 29, 'Lease acquired 10:41:58 · fence epoch 7', { size: 10.5, color: C.muted });
  chip(ar, 736 - 12 - 86, 19, 'Running', C.running, 'loader', { size: 10, h: 22 });
  T(at, 16, 118, 'Fence: epoch 7 accepted ✓   Outbound call started 10:42:03Z', { size: 10.5, mono: true, color: C.muted });
  var tabs = ['Summary', 'Logs', 'Payload', 'Events', 'Artifacts'];
  var tx = 236;
  for (var t = 0; t < tabs.length; t++) {
    var on = t === 0;
    var tt = T(f, tx, 398, tabs[t], { size: 11.5, fw: on ? 'sb' : 'm', color: on ? C.ink : C.muted });
    if (on) rect(f, tx, 418, Math.round(tt.width), 2, C.ink);
    tx += tt.width + 26;
  }
  hline(f, 236, 420, 760, C.hair);
  var res = card(f, 236, 436, 760, 170, { fill: C.card, border: C.hair, r: 10 });
  T(res, 16, 14, 'Result', { size: 12, fw: 'sb', color: C.ink });
  var rf = [['receipt_id', 'Pending'], ['Delivered to', 'ada@acme.dev'], ['Provider message', '—'], ['Artifacts', 'None yet']];
  for (var r = 0; r < rf.length; r++) {
    T(res, 16 + r * 184, 48, rf[r][0], { size: 10, color: C.muted });
    T(res, 16 + r * 184, 66, rf[r][1], { size: 11, color: C.ink2 });
  }
  var log = card(f, 236, 622, 760, 246, { fill: C.card, border: C.hair, r: 10 });
  T(log, 16, 14, 'Output log', { size: 12, fw: 'sb', color: C.ink });
  var lines = ['10:42:03  attempt 1 claimed by worker w-07 (fence epoch 7)', '10:42:03  task send_refund started', '10:42:04  loaded invoice inv_8821', '10:42:04  calling provider refund endpoint…'];
  for (var li = 0; li < lines.length; li++) T(log, 16, 44 + li * 20, lines[li], { size: 10.5, mono: true, color: li === 3 ? C.running : C.ink2 });
  // right cards
  var prov = card(f, 1012, 222, 400, 180, { fill: C.card, border: C.hair, r: 10 });
  T(prov, 14, 14, 'PROVENANCE', { size: 9.5, fw: 'sb', color: C.muted, ls: 1 });
  T(prov, 14, 42, 'Trigger', { size: 10, color: C.muted }); T(prov, 14, 56, 'Schedule · Nightly refunds', { size: 11, color: C.ink2 });
  T(prov, 14, 84, 'Requested by', { size: 10, color: C.muted }); T(prov, 14, 98, 'system scheduler', { size: 11, color: C.ink2 });
  T(prov, 14, 126, 'Idempotency key', { size: 10, color: C.muted }); T(prov, 14, 140, 'idem_2b7d91e0', { size: 11, mono: true, color: C.ink2 });
  var qg = card(f, 1012, 418, 400, 130, { fill: C.card, border: C.hair, r: 10 });
  T(qg, 14, 14, 'QUOTAGUARD', { size: 9.5, fw: 'sb', color: C.muted, ls: 1 });
  T(qg, 14, 42, 'Quota impact', { size: 10, color: C.muted }); T(qg, 14, 56, '1 run unit · released on completion', { size: 11, color: C.ink2 });
  T(qg, 14, 84, 'Spend limit', { size: 10, color: C.muted }); T(qg, 14, 98, '$239.80 of $500 used this month', { size: 11, color: C.ink2 });
}

function draw116(f) {
  drawRunBackdrop(f);
  scrim(f, 0.62);
  var dx = 980, dw = 460;
  var d = card(f, dx, 0, dw, 900, { fill: C.card, border: false, r: 0, shadow: 0.8 });
  vline(d, 0, 0, 900, C.strong);
  T(d, 24, 22, 'Why this order?', { size: 15, fw: 'b', color: C.ink });
  T(d, 24, 46, 'run_9f3k · claimed 10:42:03Z', { size: 11, mono: true, color: C.muted });
  svgIcon(d, 'x', dw - 24 - 16, 24, 16, C.muted);
  hline(d, 0, 72, dw, C.hair);
  T(d, 24, 92, 'Deficit snapshot at claim time', { size: 11.5, fw: 'sb', color: C.ink });
  T(d, 24, 112, 'Credits are turns a customer has earned but not used yet.', { size: 10.5, color: C.muted });
  var snap = card(d, 24, 140, 412, 192, { fill: C.sunken, border: C.hair, r: 9 });
  var rows = [
    ['Beta Labs', 420, true],
    ['Gamma Studio', 310, false],
    ['Delta Freight', 150, false],
    ['Acme Production', 80, false]
  ];
  for (var i = 0; i < rows.length; i++) {
    var ry = 10 + i * 44;
    if (rows[i][2]) card(snap, 6, ry, 400, 40, { fill: mix(C.success, C.card, 0.08), border: mix(C.success, C.card, 0.3), r: 6 });
    T(snap, 14, ry + 8, rows[i][0], { size: 11.5, fw: rows[i][2] ? 'sb' : 'm', color: C.ink });
    T(snap, 264, ry + 9, String(rows[i][1]), { size: 11, mono: true, color: rows[i][2] ? C.success : C.ink2, w: 44, align: 'RIGHT' });
    if (rows[i][2]) chip(snap, 412 - 14 - 84, ry + 9, 'Claimed first', C.success, 'check', { size: 9.5, h: 20, pad: 7, bg: C.card });
    rect(snap, 150, ry + 19, 100, 5, '#1F1F1F', { r: 3 });
    rect(snap, 150, ry + 19, Math.round(100 * rows[i][1] / 420), 5, rows[i][2] ? C.success : C.unknown, { r: 3 });
  }
  T(d, 24, 354, 'What happened', { size: 11.5, fw: 'sb', color: C.ink });
  vline(d, 31, 396, 128, C.strong);
  var tl = [
    { y: 382, color: C.muted, title: '10:41:58Z · A worker became free', sub: 'Worker w-07 finished its previous run.' },
    { y: 434, color: C.running, title: '10:42:03Z · Beta was claimed first', sub: 'At 10:42:03Z Beta had 420 credits vs Acme\'s 80, so Beta was claimed first.' },
    { y: 498, color: C.success, title: '10:42:03Z · Attempt 1 started · fence 42', sub: 'The claim was recorded in the dispatch decision log.' }
  ];
  for (var t = 0; t < tl.length; t++) {
    circle(d, 25, tl[t].y + 3, 12, C.card, tl[t].color, 1.5);
    circle(d, 29, tl[t].y + 7, 4, tl[t].color);
    T(d, 52, tl[t].y, tl[t].title, { size: 11.5, fw: 'sb', color: C.ink });
    T(d, 52, tl[t].y + 19, tl[t].sub, { size: 10.5, color: C.ink2, w: 370, lh: 15 });
  }
  var ex = card(d, 24, 566, 412, 100, { fill: mix(C.unknown, C.card, 0.08), border: mix(C.unknown, C.card, 0.3), r: 9 });
  svgIcon(ex, 'info', 14, 14, 16, C.unknown);
  T(ex, 38, 12, 'How credits work', { size: 11, fw: 'sb', color: C.ink });
  T(ex, 38, 32, 'Each customer earns credits based on weight. The customer with the most credits gets the next free worker slot; credits reset when a run is claimed.', { size: 10.5, color: C.ink2, w: 356, lh: 15 });
  btn(d, 24, 686, 'Open queue fairness', { h: 32, size: 11.5, w: 170, icon: 'arrow-right' });
  T(d, 24, 736, 'Decision log retention: 30 days · this decision was sampled', { size: 10, color: C.muted });
  hline(d, 0, 852, dw, C.hair);
  T(d, 24, 868, 'decision_id dsc_4a9f2c · queue q_payments', { size: 10, mono: true, color: C.muted });
}

function draw117(f) {
  sidebar(f, 'Tenants');
  topbar(f, ['Acme Production', 'Tenants', 'Acme Production']);
  T(f, 236, 64, '← Tenants', { size: 11.5, fw: 'sb', color: C.ink2 });
  T(f, 298, 64, '/', { size: 11.5, color: C.muted });
  T(f, 312, 64, 't_acme', { size: 11.5, mono: true, color: C.muted });
  T(f, 236, 86, 'Acme Production', { size: 20, fw: 'b', color: C.ink, ls: -0.3 });
  chip(f, 420, 88, 'Active', C.success, 'check-circle', { h: 22, size: 10 });
  chip(f, 486, 88, 'Portal on', C.running, 'globe', { h: 22, size: 10 });
  chip(f, 564, 88, 'Pro plan', C.cancelled, 'credit-card', { h: 22, size: 10 });
  btn(f, 1412 - 150, 86, 'Open portal session', { h: 32, size: 12, v: 'primary', w: 150 });
  btn(f, 1412 - 150 - 10 - 102, 86, 'Set weight', { h: 32, size: 12, w: 102 });
  btn(f, 1412 - 150 - 10 - 102 - 10 - 112, 86, 'Put on hold', { h: 32, size: 12, w: 112 });
  T(f, 236, 122, 'Tenant t_acme · created Mar 4, 2025 · 3 members · us-east-1 · owner maya@acme.dev', { size: 11.5, color: C.muted });
  tabsRow(f, 236, 148, ['Overview', 'Runs', 'Fair share', 'Usage', 'Effects'], 'Overview', { w: 1176 });
  // KPI strip 5
  var kpis = [['Runs · 30d', '1,284', '1,247 succeeded'], ['Success rate', '97.1%', '+0.4 pts vs Oct'], ['Spend', '$239.80', 'of $500 limit'], ['Fair-share deficit', '80', 'credits · payments'], ['Unknown effects', '2', 'oldest 2h 14m']];
  for (var i = 0; i < kpis.length; i++) metric(f, 236 + i * 238, 186, 224, kpis[i][0], kpis[i][1], kpis[i][2], { h: 78 });
  // left column
  var ps = card(f, 236, 282, 760, 136, { fill: C.card, border: C.hair, r: 10 });
  T(ps, 16, 14, 'Customer portal', { size: 12.5, fw: 'sb', color: C.ink });
  chip(ps, 760 - 16 - 84, 12, 'Enabled', C.success, 'check-circle', { size: 10, h: 22, pad: 8 });
  var pcols = [
    ['DOMAIN', 'portal.acme.com', 16], ['LAST VIEWED', '2h ago · ada@acme.dev', 270],
    ['SESSIONS', '2 active · 7-day TTL', 500], ['SHARE LINKS', '2 active · 1 expired', 16]
  ];
  T(ps, 16, 46, 'DOMAIN', { size: 8.5, fw: 'sb', color: C.muted, ls: 0.8 }); T(ps, 16, 60, 'portal.acme.com', { size: 11, mono: true, color: C.ink2 });
  T(ps, 270, 46, 'LAST VIEWED', { size: 8.5, fw: 'sb', color: C.muted, ls: 0.8 }); T(ps, 270, 60, '2h ago · ada@acme.dev', { size: 11, color: C.ink2 });
  T(ps, 500, 46, 'SESSIONS', { size: 8.5, fw: 'sb', color: C.muted, ls: 0.8 }); T(ps, 500, 60, '2 active · 7-day TTL', { size: 11, color: C.ink2 });
  T(ps, 16, 88, 'SHARE LINKS', { size: 8.5, fw: 'sb', color: C.muted, ls: 0.8 }); T(ps, 16, 102, '2 active · 1 expired', { size: 11, color: C.ink2 });
  T(ps, 270, 88, 'ALLOWED ACTIONS', { size: 8.5, fw: 'sb', color: C.muted, ls: 0.8 }); T(ps, 270, 102, 'View runs · download artifacts · cancel queued', { size: 11, color: C.ink2 });
  // recent runs
  var rr = card(f, 236, 434, 760, 282, { fill: C.card, border: C.hair, r: 10 });
  T(rr, 16, 14, 'Recent runs', { size: 12.5, fw: 'sb', color: C.ink });
  T(rr, 760 - 16 - 70, 16, 'View all →', { size: 10.5, fw: 'm', color: C.ink2 });
  var rheads = [['RUN', 16], ['TASK', 196], ['STATUS', 392], ['STARTED', 560]];
  for (var h = 0; h < rheads.length; h++) T(rr, rheads[h][1], 48, rheads[h][0], { size: 9, fw: 'sb', color: C.muted, ls: 0.8 });
  hline(rr, 0, 66, 760, C.hair);
  var runs = [
    ['run_9f3k', 'send_refund', 'Unknown', C.retry, 'alert-circle', '2h ago'],
    ['run_8d21', 'send_receipt', 'Succeeded', C.success, 'check-circle', '3h ago'],
    ['run_7a10', 'deliver_webhook', 'Retrying', C.retry, 'refresh', '4h ago'],
    ['run_6e2b', 'generate_report', 'Failed', C.failed, 'x-circle', '5h ago'],
    ['run_5c81', 'export_data', 'Queued', C.cancelled, 'clock', '6h ago']
  ];
  for (var r = 0; r < runs.length; r++) {
    var ry = 66 + r * 42;
    if (r > 0) hline(rr, 0, ry, 760, C.hair);
    T(rr, 16, ry + 14, runs[r][0], { size: 11, mono: true, color: C.ink });
    T(rr, 196, ry + 14, runs[r][1], { size: 11, mono: true, color: C.ink2 });
    chip(rr, 392, ry + 10, runs[r][2], runs[r][3], runs[r][4], { size: 10, h: 22 });
    T(rr, 560, ry + 14, runs[r][5], { size: 10.5, color: C.muted });
    svgIcon(rr, 'chevron-right', 760 - 16 - 12, ry + 16, 12, C.muted);
  }
  // effects needing resolution
  var ef = card(f, 236, 732, 760, 144, { fill: C.card, border: C.hair, r: 10 });
  T(ef, 16, 14, 'Effects needing resolution', { size: 12.5, fw: 'sb', color: C.ink });
  T(ef, 760 - 16 - 80, 16, 'View all →', { size: 10.5, fw: 'm', color: C.ink2 });
  var eRows = [
    ['eff_9f3k_c21a', 'send_refund', '$420.00 refund', 'Unknown', '2h 14m'],
    ['eff_1d4c_7a92', 'upload_export', 'export.csv · 2.4 MB', 'Unknown', '18m']
  ];
  for (var e = 0; e < eRows.length; e++) {
    var ey = 44 + e * 42;
    if (e > 0) hline(ef, 0, ey, 760, C.hair);
    T(ef, 16, ey + 13, eRows[e][0], { size: 11, mono: true, color: C.ink });
    T(ef, 196, ey + 13, eRows[e][1], { size: 10.5, mono: true, color: C.ink2 });
    T(ef, 360, ey + 13, eRows[e][2], { size: 11, color: C.ink2 });
    chip(ef, 530, ey + 9, eRows[e][3], C.retry, 'alert-circle', { size: 10, h: 22 });
    T(ef, 616, ey + 13, eRows[e][4], { size: 10.5, color: C.muted });
    btn(ef, 760 - 16 - 68, ey + 7, 'Resolve', { h: 26, size: 10.5, pad: 9, w: 68 });
  }
  // right column
  var fs = card(f, 1012, 282, 400, 190, { fill: C.card, border: C.hair, r: 10 });
  T(fs, 16, 14, 'Fair-share position', { size: 12.5, fw: 'sb', color: C.ink });
  chip(fs, 400 - 16 - 62, 12, 'Fair', C.success, 'check-circle', { size: 10, h: 22, pad: 8 });
  T(fs, 16, 42, '80 credits', { size: 22, fw: 'b', color: C.ink, ls: -0.3 });
  T(fs, 16, 72, 'Behind by 1 turn in payments', { size: 11, color: C.muted });
  hline(fs, 16, 96, 368, C.hair);
  var frows = [['Weight', '5'], ['p95 wait', '12s'], ['Last claim', '10:42:06Z']];
  for (var fr = 0; fr < frows.length; fr++) {
    T(fs, 16, 106 + fr * 22, frows[fr][0], { size: 10.5, color: C.muted });
    T(fs, 400 - 16 - 120, 106 + fr * 22, frows[fr][1], { size: 10.5, mono: true, color: C.ink2, w: 120, align: 'RIGHT' });
  }
  T(fs, 16, 166, 'Open queue fairness →', { size: 10.5, fw: 'm', color: C.ink2 });
  var ul = card(f, 1012, 488, 400, 160, { fill: C.card, border: C.hair, r: 10 });
  T(ul, 16, 14, 'Usage vs limit', { size: 12.5, fw: 'sb', color: C.ink });
  T(ul, 16, 40, '$239.80', { size: 22, fw: 'b', color: C.ink, ls: -0.3 });
  T(ul, 132, 50, 'of $500.00', { size: 11, color: C.muted });
  progress(ul, 16, 82, 368, 8, 0.48, C.ink, '#151515');
  T(ul, 16, 98, '48% used · resets Jan 1', { size: 10.5, color: C.muted });
  hline(ul, 16, 120, 368, C.hair);
  T(ul, 16, 132, 'Forecast $412.00 by Dec 31 · 82% of limit', { size: 10.5, color: C.ink2 });
  var up = card(f, 1012, 664, 400, 212, { fill: C.card, border: C.hair, r: 10 });
  T(up, 16, 14, 'Upcoming', { size: 12.5, fw: 'sb', color: C.ink });
  T(up, 16, 40, 'Tonight 02:00 UTC', { size: 11, fw: 'm', color: C.ink }); T(up, 16, 55, 'Nightly invoices · next run in 9h', { size: 10, color: C.muted });
  T(up, 16, 78, 'Dec 17 · 09:00 UTC', { size: 11, fw: 'm', color: C.ink }); T(up, 16, 93, 'Weekly payout · 8 runs', { size: 10, color: C.muted });
  hline(up, 16, 116, 368, C.hair);
  T(up, 16, 128, 'RECENT ACTIVITY', { size: 9, fw: 'sb', color: C.muted, ls: 0.8 });
  var act = ['2h ago · Ada opened the portal', '2h ago · 1 effect marked unknown', 'Dec 1 · Plan upgraded to Pro'];
  for (var a = 0; a < act.length; a++) T(up, 16, 148 + a * 20, act[a], { size: 10.5, color: C.ink2 });
}

function draw118(f) {
  fairChrome(f);
  scrim(f, 0.76);
  var m = card(f, 310, 96, 820, 704, { fill: C.card, border: C.strong, r: 12, shadow: 0.7 });
  T(m, 24, 20, 'Fair-share report', { size: 16, fw: 'b', color: C.ink });
  T(m, 24, 46, 'November 2026 · payments · q_payments', { size: 11, color: C.muted });
  svgIcon(m, 'x', 820 - 24 - 16, 22, 16, C.muted);
  hline(m, 0, 70, 820, C.hair);
  T(m, 24, 86, 'Range', { size: 10.5, fw: 'm', color: C.ink2 });
  input(m, 24, 104, 224, 'Nov 1 – Nov 30, 2026', { h: 34, size: 11.5, icon: 'calendar', chevron: true });
  chip(m, 260, 106, 'Monthly', C.unknown, 'calendar', { size: 10, h: 28, pad: 10 });
  btn(m, 820 - 24 - 112, 104, 'Export CSV', { h: 34, size: 11.5, w: 112, icon: 'download' });
  // chart card
  var ch = card(m, 24, 158, 772, 218, { fill: C.sunken, border: C.hair, r: 9 });
  T(ch, 16, 14, 'Share of dispatches by customer', { size: 12, fw: 'sb', color: C.ink });
  T(ch, 16, 34, 'Actual share vs configured weight', { size: 10.5, color: C.muted });
  var legend = [['Acme', C.ink], ['Beta', C.running], ['Gamma', C.retry], ['Delta', C.unknown]];
  var lx = 772 - 16;
  for (var l = legend.length - 1; l >= 0; l--) {
    var lw = legend[l][0].length * 6.2 + 14; lx -= lw;
    circle(ch, lx, 20, 6, legend[l][1]); T(ch, lx + 10, 16, legend[l][0], { size: 10, color: C.muted }); lx -= 10;
  }
  var buckets = [[30, 29, 24, 17], [33, 30, 21, 16], [35, 28, 22, 15], [32, 31, 21, 16], [36, 26, 23, 15]];
  drawStackedChart(ch, 30, 58, 712, 118, buckets);
  var labels = ['Nov 1', 'Nov 8', 'Nov 15', 'Nov 22', 'Nov 29'];
  var bw = Math.round((712 - 36 * 4) / 5);
  for (var b = 0; b < 5; b++) T(ch, 30 + b * (bw + 36), 186, labels[b], { size: 9.5, color: C.muted, w: bw, align: 'CENTER' });
  // table
  var tb = card(m, 24, 394, 772, 228, { fill: C.card, border: C.hair, r: 9 });
  T(tb, 16, 14, 'Per-customer share and wait', { size: 12, fw: 'sb', color: C.ink });
  var heads = [['CUSTOMER', 16], ['WEIGHT', 210], ['SHARE', 290], ['P95 WAIT', 380], ['LONGEST WAIT', 480], ['TREND', 630]];
  for (var h = 0; h < heads.length; h++) T(tb, heads[h][1], 46, heads[h][0], { size: 9, fw: 'sb', color: C.muted, ls: 0.8 });
  hline(tb, 0, 62, 772, C.hair);
  var rows = [
    ['Acme Production', '5', '34%', '12s', '1m 10s', 'Flat', C.muted, 'arrow-right'],
    ['Beta Labs', '2', '28%', '4m 10s', '12m 04s', 'Worse', C.failed, 'arrow-up-right'],
    ['Gamma Studio', '3', '22%', '48s', '3m 12s', 'Stable', C.muted, 'arrow-right'],
    ['Delta Freight', '1', '16%', '1m 02s', '5m 40s', 'Better', C.success, 'arrow-down']
  ];
  for (var r = 0; r < rows.length; r++) {
    var ry = 62 + r * 40;
    if (r > 0) hline(tb, 0, ry, 772, C.hair);
    T(tb, 16, ry + 13, rows[r][0], { size: 11.5, fw: 'm', color: C.ink });
    T(tb, 210, ry + 13, rows[r][1], { size: 11, mono: true, color: C.ink2 });
    T(tb, 290, ry + 13, rows[r][2], { size: 11, mono: true, color: C.ink });
    T(tb, 380, ry + 13, rows[r][3], { size: 11, color: r === 1 ? C.failed : C.ink2 });
    T(tb, 480, ry + 13, rows[r][4], { size: 11, color: r === 1 ? C.failed : C.ink2 });
    svgIcon(tb, rows[r][7], 630, ry + 15, 12, rows[r][6]);
    T(tb, 648, ry + 13, rows[r][5], { size: 10.5, color: rows[r][6] });
  }
  hline(m, 0, 640, 820, C.hair);
  T(m, 24, 662, '42,180 dispatches · generated from the dispatch ledger · fresh as of 10:42:03Z', { size: 10.5, color: C.muted });
  btn(m, 820 - 24 - 130 - 10 - 84, 654, 'Close', { h: 34, size: 12, w: 84 });
  btn(m, 820 - 24 - 130, 654, 'Download PDF', { h: 34, size: 12, v: 'primary', w: 130, icon: 'download' });
}

var BATCH2 = [
  { name: 'CD-114 · Queues → Fair share (Control room)', idx: 5, fn: draw114 },
  { name: 'CD-115 · Fair share — Simulator drawer', idx: 6, fn: draw115 },
  { name: 'CD-116 · Why this order? drawer', idx: 7, fn: draw116 },
  { name: 'CD-117 · Tenant 360', idx: 8, fn: draw117 },
  { name: 'CD-118 · Fair-share report', idx: 9, fn: draw118 }
];
return await buildScreens(BATCH2);
