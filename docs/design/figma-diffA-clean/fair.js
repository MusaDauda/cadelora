// Batch 2A: CD-114..CD-116 Fair share (plain-English copy)
function drawStackedChart(parent, x, y, w, h, buckets) {
  var colors = [C.ink, C.running, C.retry, C.unknown];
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
  T(f, 236, 122, '6 workers · 48 slots · updated 2d ago', { size: 11.5, color: C.muted });
  var tabs = ['Overview', 'Fair share', 'Settings'];
  var tx = 236;
  for (var i = 0; i < tabs.length; i++) {
    var on = tabs[i] === 'Fair share';
    var t = T(f, tx, 148, tabs[i], { size: 12, fw: on ? 'm' : 'r', color: on ? C.ink : C.ink2 });
    if (on) rect(f, tx, 171, Math.round(t.width), 2, C.ink);
    tx += t.width + 28;
  }
  hline(f, 236, 173, 1176, C.hair);
  var ex = card(f, 236, 188, 1176, 64, { fill: C.card, border: C.hair, r: 10 });
  circle(ex, 20, 18, 28, C.sunken, C.hair, 1);
  svgIcon(ex, 'scale', 26, 24, 16, C.ink2);
  T(ex, 64, 13, 'Fair share keeps one busy customer from delaying everyone else.', { size: 12, fw: 'sb', color: C.ink });
  T(ex, 64, 34, 'Each customer gets turns based on their weight. No one can take more than their share while others are waiting.', { size: 11, color: C.ink2 });
  T(ex, 932, 25, 'How fair share works →', { size: 10.5, fw: 'm', color: C.ink2, w: 150, align: 'RIGHT' });
  toggle(ex, 1176 - 16 - 36, 22, true);
  T(ex, 1176 - 16 - 36 - 26, 24, 'On', { size: 11, fw: 'm', color: C.ink2 });
  var kpis = [
    ['Customers sharing', '4', '3 active · 1 waiting'],
    ['Largest share', '34%', 'Acme · last 1,000 turns'],
    ['Longest wait', '12m', 'Beta Labs · payments'],
    ['Typical wait', '4m 10s', '95% of runs wait under']
  ];
  for (var k = 0; k < kpis.length; k++) metric(f, 236 + k * 298, 268, 282, kpis[k][0], kpis[k][1], kpis[k][2]);
  var ch = card(f, 236, 360, 760, 232, { fill: C.card, border: C.hair, r: 10 });
  T(ch, 16, 14, 'Share of turns over the last hour', { size: 12.5, fw: 'sb', color: C.ink });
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
  var dl = card(f, 236, 608, 760, 268, { fill: C.card, border: C.hair, r: 10 });
  T(dl, 16, 14, 'Customers', { size: 12.5, fw: 'sb', color: C.ink });
  T(dl, 760 - 16 - 280, 16, 'Unused turns carry over to the next round', { size: 10.5, color: C.muted, w: 280, align: 'RIGHT' });
  var dHeads = [['CUSTOMER', 16], ['WEIGHT', 208], ['TURNS SAVED', 298], ['RUNS', 390], ['TYPICAL WAIT', 474], ['LAST TURN', 590]];
  for (var dh = 0; dh < dHeads.length; dh++) T(dl, dHeads[dh][1], 48, dHeads[dh][0], { size: 9, fw: 'sb', color: C.muted, ls: 0.8 });
  hline(dl, 0, 66, 760, C.hair);
  var led = [
    ['Acme Production', 'Your workspace', '5', '2', '412', '12s', '10:42:06', false],
    ['Beta Labs', 'External partner', '2', '14', '188', '4m 10s', '10:42:03', true],
    ['Gamma Studio', 'External partner', '3', '9', '240', '48s', '10:42:09', false],
    ['Delta Freight', 'External partner', '1', '4', '92', '1m 02s', '10:42:12', false]
  ];
  for (var r = 0; r < led.length; r++) {
    var ry = 66 + r * 44;
    if (r > 0) hline(dl, 0, ry, 760, C.hair);
    var d = led[r];
    T(dl, 16, ry + 8, d[0], { size: 11.5, fw: 'm', color: C.ink });
    T(dl, 16, ry + 24, d[1], { size: 9.5, color: C.muted });
    card(dl, 208, ry + 9, 54, 26, { fill: C.sunken, border: C.strong, r: 6 });
    T(dl, 208, ry + 14, d[2], { size: 11, fw: 'm', color: C.ink, w: 32, align: 'CENTER' });
    svgIcon(dl, 'chevron-down', 242, ry + 16, 12, C.muted);
    T(dl, 298, ry + 15, d[3], { size: 11, mono: true, color: d[7] ? C.retry : C.ink2 });
    T(dl, 390, ry + 15, d[4], { size: 11, mono: true, color: C.ink2 });
    T(dl, 474, ry + 15, d[5], { size: 11, color: d[7] ? C.retry : C.ink2 });
    T(dl, 590, ry + 15, d[6], { size: 10.5, mono: true, color: C.muted });
    svgIcon(dl, 'chevron-right', 760 - 16 - 12, ry + 17, 12, C.muted);
  }
  T(dl, 16, 66 + 4 * 44 + 8, 'Weight sets each customer\'s share of turns. Changes need a reason and are saved to activity.', { size: 10, color: C.muted });
  var alert = card(f, 1012, 360, 400, 152, { fill: mix(C.retry, C.card, 0.07), border: mix(C.retry, C.card, 0.34), r: 10 });
  svgIcon(alert, 'alert-triangle', 16, 16, 18, C.retry);
  T(alert, 42, 14, 'Beta is waiting', { size: 12.5, fw: 'sb', color: C.ink });
  chip(alert, 400 - 16 - 96, 13, 'Waiting 12m', C.retry, 'clock', { size: 10, h: 22, pad: 8, bg: C.card });
  T(alert, 16, 46, '14 turns saved · typical wait 4m 10s', { size: 11, fw: 'm', color: C.ink2 });
  T(alert, 16, 66, 'Beta has waited 12m while Acme took 3 turns in a row. Lower Acme\'s weight or raise Beta\'s to even it out.', { size: 10.5, color: C.muted, w: 368, lh: 15 });
  btn(alert, 16, 108, 'Open simulator', { h: 30, size: 11.5, w: 128 });
  btn(alert, 154, 108, 'Apply weight', { h: 30, size: 11.5, v: 'primary', w: 114 });
  var nt = card(f, 1012, 524, 400, 164, { fill: C.card, border: C.hair, r: 10 });
  T(nt, 16, 14, 'Next turns', { size: 12.5, fw: 'sb', color: C.ink });
  T(nt, 16, 34, 'Who gets the next free slots', { size: 10.5, color: C.muted });
  chip(nt, 400 - 16 - 48, 13, 'Live', C.running, 'dot', { size: 10, h: 22, pad: 8 });
  var turns = [
    ['1', 'Beta Labs', 'Next in line · 14 turns saved', C.retry],
    ['2', 'Gamma Studio', '9 turns saved', C.ink2],
    ['3', 'Delta Freight', '4 turns saved', C.ink2]
  ];
  for (var n = 0; n < turns.length; n++) {
    var ty = 56 + n * 28;
    circle(nt, 16, ty + 2, 18, C.sunken, C.hair, 1);
    T(nt, 16, ty + 5, turns[n][0], { size: 9.5, fw: 'm', color: C.ink2, w: 18, align: 'CENTER' });
    T(nt, 42, ty + 2, turns[n][1], { size: 11.5, fw: 'm', color: C.ink });
    T(nt, 42, ty + 16, turns[n][2], { size: 10, color: turns[n][3] });
  }
  T(nt, 16, 144, 'A round covers every customer with runs waiting. Next in ~12s.', { size: 9.5, color: C.muted, w: 368 });
  var rp = card(f, 1012, 700, 400, 176, { fill: C.card, border: C.hair, r: 10 });
  T(rp, 16, 14, 'Fair-share report', { size: 12.5, fw: 'sb', color: C.ink });
  T(rp, 16, 34, 'November 2026 · 42,180 turns', { size: 10.5, color: C.muted });
  T(rp, 16, 66, 'Longest wait', { size: 10.5, color: C.muted });
  T(rp, 400 - 16 - 200, 66, '12m 04s · Beta Labs', { size: 10.5, color: C.ink2, w: 200, align: 'RIGHT' });
  T(rp, 16, 88, 'Biggest change', { size: 10.5, color: C.muted });
  T(rp, 400 - 16 - 200, 88, 'Beta · waiting longer', { size: 10.5, color: C.ink2, w: 200, align: 'RIGHT' });
  hline(rp, 16, 114, 368, C.hair);
  btn(rp, 16, 128, 'Open report', { h: 30, size: 11.5, w: 110 });
  T(rp, 138, 136, 'Export CSV', { size: 10.5, fw: 'm', color: C.ink2 });
}
