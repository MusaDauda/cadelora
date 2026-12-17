/* CD-168 · Sandboxes — Active (page 18) */
await loadFonts();
var page = figma.root.children.find(function (p) { return p.name === '18 - Sandboxes & AI compute'; });
if (!page) { page = figma.createPage(); page.name = '18 - Sandboxes & AI compute'; }
await figma.setCurrentPageAsync(page);

function sec(parent, label, y) {
  T(parent, 16, y === undefined ? 14 : y, label, { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
}
function tagChip(parent, x, y, label, color, iconName, o) {
  o = o || {};
  var h = o.h || 22, size = o.size || 10, pad = o.pad || 8;
  var hasIcon = !!iconName;
  var w = o.w || Math.round(pad * 2 + label.length * size * 0.56 + (hasIcon ? 15 : 0));
  var f = card(parent, x, y, w, h, { fill: o.fill || mix(color, C.card, 0.11), border: o.border || mix(color, C.card, 0.32), r: o.r === undefined ? 6 : o.r });
  if (hasIcon) svgIcon(f, iconName, pad - 1, Math.round((h - 11) / 2), 11, color);
  T(f, hasIcon ? pad + 13 : pad, Math.round((h - size * 1.36) / 2) - 0.5, label, { size: size, fw: o.fw || 'm', color: color });
  return f;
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
function noteLine(root, y, text) {
  svgIcon(root, 'info', 236, y, 14, C.muted);
  T(root, 258, y - 1, text, { size: 10.5, color: C.muted, w: 1000 });
}

var root = newScreen(page, 'CD-168 · Sandboxes — Active', 0);
sidebar(root, 'Sandboxes');
topbar(root, ['Acme Production', 'Sandboxes']);
headX(root, 'Sandboxes', 'Isolated spaces where you or an AI app can run a short command or a full sandbox. You pay only while one runs.', [
  { label: 'New sandbox', w: 136, v: 'primary', icon: 'plus' }
]);

/* Summary */
metric(root, 236, 124, 285, 'Running now', '3', '2 short commands · 1 full sandbox', { h: 78 });
metric(root, 533, 124, 285, 'Cost today', '$0.17', '10 sandboxes ran today', { h: 78 });
metric(root, 830, 124, 285, 'Stopped today', '7', 'No charge after you stop one', { h: 78 });
metric(root, 1127, 124, 285, 'Longest time left', '23h 48m', 'model-eval-lab · full sandbox', { h: 78 });

/* Table */
var tbl = card(root, 236, 218, 1176, 464, { fill: C.card, border: C.hair, r: 10 });
rect(tbl, 0, 0, 1176, 36, C.sunken);
hline(tbl, 0, 36, 1176, C.hair);
var heads = [['SANDBOX', 16], ['TYPE', 264], ['STATUS', 388], ['STARTED BY', 502], ['STARTED', 632], ['TIME LEFT', 742], ['COST SO FAR', 852]];
for (var h = 0; h < heads.length; h++) T(tbl, heads[h][1], 12, heads[h][0], { size: 9.5, fw: 'sb', color: C.muted, ls: 0.7 });

var rows = [
  ['invoice-retry-check', 'Convert the customer export to CSV', 'Short command', 'terminal', 'Running', 'running', 'play-circle', 'You', '2 min ago', '2m 20s left', '<$0.01 so far', 'running'],
  ['data-export-run', 'Clean up a 12,000-row customer list', 'Short command', 'terminal', 'Running', 'running', 'play-circle', 'Claude Desktop', '6 min ago', '1 min left', '<$0.01 so far', 'running'],
  ['model-eval-lab', 'Test prompts against 40 samples', 'Full sandbox', 'box', 'Running', 'running', 'play-circle', 'Codex', '12 min ago', '23h 48m left', '$0.05 so far', 'running'],
  ['payments-test-fix', 'Fix a failing test in payments', 'Full sandbox', 'box', 'Paused', 'retry', 'pause', 'You', '1 hr ago', 'Paused · 20h left', '$0.12 so far', 'paused'],
  ['nightly-shipments', 'Pull shipment status pages', 'Short command', 'terminal', 'Finished', 'success', 'check-circle', 'You', 'Today, 6:12 am', 'Stopped at 5 min', '<$0.01 total', 'finished'],
  ['support-summaries', 'Summarize 12 support tickets', 'Full sandbox', 'box', 'Finished', 'cancelled', 'check-circle', 'Gemini', 'Yesterday', 'Ran 2h 40m', '$0.64 total', 'finished']
];
for (var r = 0; r < rows.length; r++) {
  var d = rows[r], ry = 36 + r * 64;
  var tile = card(tbl, 16, ry + 16, 32, 32, { fill: '#101010', border: C.hair, r: 8 });
  svgIcon(tile, d[3], 8, 8, 16, d[10] === 'running' ? C.ink : C.muted);
  T(tbl, 60, ry + 12, d[0], { size: 12, fw: 'sb', color: C.ink });
  T(tbl, 60, ry + 31, d[1], { size: 10.5, color: C.muted });
  tagChip(tbl, 264, ry + 21, d[2], d[2] === 'Full sandbox' ? C.running : C.ink2, d[3], { h: 22, size: 9.5, pad: 7 });
  chip(tbl, 388, ry + 21, d[4], C[d[5]], d[6], { h: 22, size: 9.5, pad: 7 });
  T(tbl, 502, ry + 26, d[7], { size: 11, color: d[7] === 'You' ? C.ink : C.ink2, fw: d[7] === 'You' ? 'm' : 'r' });
  T(tbl, 632, ry + 26, d[8], { size: 10.5, color: C.ink2 });
  T(tbl, 742, ry + 26, d[9], { size: 10.5, color: d[11] === 'paused' ? C.retry : C.ink2 });
  T(tbl, 852, ry + 26, d[10], { size: 10.5, color: C.ink2 });
  if (d[11] === 'running') {
    btn(tbl, 960, ry + 18, 'Open', { v: 'secondary', w: 58, h: 28, size: 10.5, pad: 12 });
    btn(tbl, 1026, ry + 18, 'Pause', { v: 'ghost', w: 62, h: 28, size: 10.5, pad: 12 });
    btn(tbl, 1096, ry + 18, 'Stop', { v: 'secondary', w: 64, h: 28, size: 10.5, pad: 12 });
  } else if (d[11] === 'paused') {
    btn(tbl, 960, ry + 18, 'Open', { v: 'secondary', w: 58, h: 28, size: 10.5, pad: 12 });
    btn(tbl, 1026, ry + 18, 'Resume', { v: 'primary', w: 72, h: 28, size: 10.5, pad: 12 });
    btn(tbl, 1106, ry + 18, 'Stop', { v: 'secondary', w: 54, h: 28, size: 10.5, pad: 12 });
  } else {
    btn(tbl, 960, ry + 18, 'Open', { v: 'secondary', w: 58, h: 28, size: 10.5, pad: 12 });
    T(tbl, 1028, ry + 25, 'View cost →', { size: 10.5, fw: 'm', color: C.ink2 });
  }
  if (r < rows.length - 1) hline(tbl, 16, ry + 63, 1144, C.hair);
}
hline(tbl, 0, 420, 1176, C.hair);
T(tbl, 16, 438, '3 running · 7 stopped today', { size: 10.5, color: C.muted });
T(tbl, 380, 438, 'You are not charged after you stop a sandbox.', { size: 10.5, color: C.muted });
var billLink = T(tbl, 0, 438, 'View sandbox billing →', { size: 10.5, fw: 'm', color: C.ink2 });
billLink.x = 1160 - billLink.width;

/* Safe-by-default callout */
var cl = card(root, 236, 698, 1176, 86, { fill: C.card, border: C.hair, r: 10 });
var ct = card(cl, 16, 22, 38, 38, { fill: '#101010', border: C.strong, r: 9 });
svgIcon(ct, 'shield-check', 11, 11, 16, C.success);
T(cl, 68, 18, 'Safe by default', { size: 12.5, fw: 'sb', color: C.ink });
T(cl, 68, 38, 'Outbound network is blocked and secrets are added only when needed. AI apps ask before they start a sandbox.', { size: 11.5, color: C.ink2, w: 760 });
var pl = T(cl, 0, 34, 'Sandbox policy →', { size: 11.5, fw: 'm', color: C.ink });
pl.x = 1160 - pl.width;

noteLine(root, 802, 'Sandboxes are on for every workspace. Pro includes 2 hours + 2,500 commands a month, then a full sandbox is $0.24/hour (1 CPU / 2 GB) and commands are $0.25 per 1,000. You are not charged after you stop one.');
