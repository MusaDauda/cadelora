/* CD-171 · AI action — Run in sandbox (page 18) */
await loadFonts();
var page = figma.root.children.find(function (p) { return p.name === '18 - Sandboxes & AI compute'; });
function tagChip(parent, x, y, label, color, iconName, o) {
  o = o || {};
  var h = o.h || 22, size = o.size || 10, pad = o.pad || 8;
  var w = o.w || Math.round(pad * 2 + label.length * size * 0.56 + (iconName ? 15 : 0));
  var f = card(parent, x, y, w, h, { fill: mix(color, C.card, 0.11), border: mix(color, C.card, 0.32), r: o.r === undefined ? 6 : o.r });
  if (iconName) svgIcon(f, iconName, pad - 1, Math.round((h - 11) / 2), 11, color);
  T(f, iconName ? pad + 13 : pad, Math.round((h - size * 1.36) / 2) - 0.5, label, { size: size, fw: 'm', color: color });
  return f;
}
function kv(parent, x, y, label, val, o) {
  o = o || {};
  T(parent, x, y, label, { size: 10.5, color: C.muted });
  T(parent, x + 150, y, val, { size: 11, color: o.color || C.ink, fw: o.fw || 'r' });
}

var root = newScreen(page, 'CD-171 · AI action — Run in sandbox', 4500);
sidebar(root, 'Sandboxes');
topbar(root, ['Acme Production', 'Sandboxes']);

/* Dimmed list behind the dialog */
T(root, 236, 62, 'Sandboxes', { size: 19, fw: 'b', color: C.ink, ls: -0.2 });
T(root, 236, 89, 'Isolated spaces where you or an AI app can run a short command or a full sandbox.', { size: 12, color: C.muted });
btn(root, 1412 - 136, 66, 'New sandbox', { v: 'primary', w: 136, h: 30, size: 11.5, icon: 'plus' });
for (var k = 0; k < 4; k++) {
  metric(root, 236 + k * 297, 124, 285, ['Running now', 'Cost today', 'Stopped today', 'Longest time left'][k], ['3', '$0.17', '7', '23h 48m'][k], '', { h: 78 });
}
var bg = card(root, 236, 218, 1176, 330, { fill: C.card, border: C.hair, r: 10 });
rect(bg, 0, 0, 1176, 36, C.sunken);
var bh = [['SANDBOX', 16], ['TYPE', 264], ['STATUS', 388], ['STARTED BY', 502], ['STARTED', 632], ['TIME LEFT', 742], ['COST SO FAR', 852]];
for (var h = 0; h < bh.length; h++) T(bg, bh[h][1], 12, bh[h][0], { size: 9.5, fw: 'sb', color: C.muted, ls: 0.7 });
var brows = [
  ['invoice-retry-check', 'Convert the customer export to CSV', 'Short command', 'Running', 'You', '2 min ago', '2m 20s left', '<$0.01 so far'],
  ['data-export-run', 'Clean up a 12,000-row customer list', 'Short command', 'Running', 'Claude Desktop', '6 min ago', '1 min left', '<$0.01 so far'],
  ['model-eval-lab', 'Test prompts against 40 samples', 'Full sandbox', 'Running', 'Codex', '12 min ago', '23h 48m left', '$0.05 so far'],
  ['payments-test-fix', 'Fix a failing test in payments', 'Full sandbox', 'Paused', 'You', '1 hr ago', 'Paused', '$0.12 so far']
];
for (var r = 0; r < brows.length; r++) {
  var d = brows[r], ry = 36 + r * 64;
  T(bg, 16, ry + 18, d[0], { size: 12, fw: 'sb', color: C.ink });
  T(bg, 16, ry + 36, d[1], { size: 10.5, color: C.muted });
  T(bg, 264, ry + 26, d[2], { size: 10.5, color: C.ink2 });
  T(bg, 388, ry + 26, d[3], { size: 10.5, color: C.ink2 });
  T(bg, 502, ry + 26, d[4], { size: 10.5, color: C.ink2 });
  T(bg, 632, ry + 26, d[5], { size: 10.5, color: C.ink2 });
  T(bg, 742, ry + 26, d[6], { size: 10.5, color: C.ink2 });
  T(bg, 852, ry + 26, d[7], { size: 10.5, color: C.ink2 });
  if (r < brows.length - 1) hline(bg, 16, ry + 63, 1144, C.hair);
}

/* Scrim + dialog */
rect(root, 0, 0, 1440, 900, '#000000', { opacity: 0.78 });
var m = card(root, 430, 148, 580, 584, { fill: C.card, border: C.strong, r: 12, shadow: 0.55 });
svgIcon(m, 'x', 580 - 36, 24, 16, C.muted);

/* Header */
var ic = card(m, 28, 26, 38, 38, { fill: '#101010', border: C.strong, r: 9 });
svgIcon(ic, 'message', 11, 11, 16, C.ink);
tagChip(m, 78, 26, 'Approval needed', C.retry, 'clock', { h: 22, size: 10, pad: 8 });
T(m, 78, 54, 'Claude Desktop', { size: 11.5, fw: 'm', color: C.ink2 });
T(m, 28, 84, 'Run a command in a new sandbox?', { size: 18, fw: 'b', color: C.ink, ls: -0.2 });
T(m, 28, 112, 'You approve this once. Claude Desktop runs what is listed below, then the sandbox stops.', { size: 11.5, color: C.ink2, w: 524, lh: 16 });

/* Command well */
var well = card(m, 28, 148, 524, 86, { fill: C.sunken, border: C.hair, r: 8 });
T(well, 14, 12, 'WHAT IT WILL RUN', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.8 });
T(well, 14, 32, 'node convert.js --input export.json --format csv', { size: 11.5, mono: true, color: C.ink });
T(well, 14, 56, 'Converts 1,204 rows of the customer export to CSV.', { size: 10.5, color: C.muted });

/* Details */
kv(m, 28, 254, 'Runtime', 'Node 22');
kv(m, 28, 280, 'Runs for', 'Up to 5 minutes, stops on its own');
kv(m, 28, 306, 'Outbound network', 'Blocked by default');
kv(m, 28, 332, 'Secrets', 'None for now');
kv(m, 28, 358, 'Workspace', 'Acme Production files');
kv(m, 28, 384, 'Customer scope', 'acme · invoices only');
hline(m, 28, 416, 524, C.hair);

/* Cost + note */
T(m, 28, 430, 'Estimated cost', { size: 11, color: C.muted });
T(m, 0, 429, 'Under $0.01  ·  stops at $10.00 cap', { size: 11.5, fw: 'm', color: C.ink, w: 524, align: 'RIGHT' });
T(m, 28, 448, 'Pro includes 2 hours + 2,500 commands a month, used first. $35.04 of $40.00 budget used.', { size: 10.5, color: C.muted, w: 524, lh: 14 });
svgIcon(m, 'shield-check', 28, 474, 14, C.success);
T(m, 50, 473, 'Approved actions are logged in the audit log with your name and the time.', { size: 10.5, color: C.muted, w: 480 });

/* Buttons */
btn(m, 28, 522, 'Reject', { v: 'secondary', w: 108, h: 36, size: 12 });
T(m, 152, 533, 'This request expires in 4 min', { size: 10.5, color: C.muted });
btn(m, 580 - 28 - 176, 522, 'Approve and run', { v: 'primary', w: 176, h: 36, size: 12 });
