/* CD-170 · Sandbox detail — Activity & cost (page 18) */
await loadFonts();
var page = figma.root.children.find(function (p) { return p.name === '18 - Sandboxes & AI compute'; });
function sec(parent, label, y) {
  T(parent, 16, y === undefined ? 14 : y, label, { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
}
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
  T(parent, x + 130, y, val, { size: 11, color: o.color || C.ink2, fw: o.fw || 'r' });
}

var root = newScreen(page, 'CD-170 · Sandbox detail — Activity & cost', 3000);
sidebar(root, 'Sandboxes');
topbar(root, ['Acme Production', 'Sandboxes', 'model-eval-lab']);

/* Header */
T(root, 236, 62, '← Sandboxes', { size: 11.5, fw: 'sb', color: C.ink2 });
var title = T(root, 236, 82, 'model-eval-lab', { size: 19, fw: 'b', color: C.ink, ls: -0.2 });
var cx = 236 + Math.round(title.width) + 12;
var ch1 = chip(root, cx, 85, 'Running', C.running, 'play-circle', { h: 22, size: 10, pad: 8 });
cx += ch1.width + 8;
tagChip(root, cx, 85, 'Full sandbox', C.running, 'box', { h: 22, size: 10, pad: 8 });
T(root, 236, 114, 'Run by Codex · approved by you · started at 2:01 pm', { size: 11.5, color: C.muted });
btn(root, 1412 - 76, 84, 'Delete', { v: 'danger', w: 76, h: 30, size: 11.5 });
btn(root, 1412 - 76 - 8 - 64, 84, 'Stop', { v: 'secondary', w: 64, h: 30, size: 11.5 });
btn(root, 1412 - 76 - 8 - 64 - 8 - 80, 84, 'Pause', { v: 'secondary', w: 80, h: 30, size: 11.5, icon: 'pause' });

/* ---- Left ---- */
/* Command output */
var out = card(root, 236, 146, 764, 300, { fill: C.card, border: C.hair, r: 10 });
T(out, 16, 14, 'Command output', { size: 12.5, fw: 'sb', color: C.ink });
tagChip(out, 764 - 16 - 58, 11, 'Live', C.running, 'dot', { h: 20, size: 9.5, pad: 7 });
var well = card(out, 16, 44, 732, 204, { fill: C.sunken, border: C.hair, r: 8 });
var logs = [
  ['$ node eval.js --samples prompts-40.jsonl', C.ink],
  ['Loading 40 prompt samples', C.ink2],
  ['Ran 40 samples · 0 errors', C.ink2],
  ['Writing results.csv · 2.8 MB', C.ink2],
  ['Saved results.csv to workspace files', C.ink2],
  ['Done in 1m 12s · waiting for the next command', C.success]
];
for (var l = 0; l < logs.length; l++) {
  T(well, 16, 14 + l * 22, logs[l][0], { size: 11, mono: true, color: logs[l][1] });
}
svgIcon(out, 'check-circle', 16, 268, 14, C.success);
T(out, 38, 267, 'Exit code 0 · command finished cleanly', { size: 10.5, color: C.ink2 });
T(out, 420, 267, 'Stops at 24 h · pauses after 30 min idle', { size: 10.5, color: C.muted });

/* Files in workspace */
var files = card(root, 236, 458, 764, 194, { fill: C.card, border: C.hair, r: 10 });
T(files, 16, 14, 'Files in workspace', { size: 12.5, fw: 'sb', color: C.ink });
var fl = T(files, 0, 16, 'Open workspace →', { size: 10.5, fw: 'm', color: C.ink2 });
fl.x = 764 - 16 - fl.width;
var frows = [
  ['results.csv', '2.8 MB · created 1 min ago', 'file-text'],
  ['prompts-40.jsonl', '1.1 MB · added 2 min ago', 'file-text']
];
for (var f = 0; f < frows.length; f++) {
  var fy = 44 + f * 44;
  var ft = card(files, 16, fy, 30, 30, { fill: '#101010', border: C.hair, r: 7 });
  svgIcon(ft, frows[f][2], 8, 8, 14, C.ink2);
  T(files, 58, fy - 1, frows[f][0], { size: 11.5, fw: 'm', color: C.ink });
  T(files, 58, fy + 16, frows[f][1], { size: 10, color: C.muted });
  T(files, 0, fy + 8, f === 0 ? 'Output' : 'Input', { size: 9.5, fw: 'm', color: f === 0 ? C.success : C.muted, w: 732, align: 'RIGHT' });
  if (f === 0) hline(files, 16, fy + 39, 732, C.hair);
}
hline(files, 0, 138, 764, C.hair);
T(files, 16, 154, '2 files · 3.9 MB', { size: 10.5, color: C.muted });
T(files, 120, 154, 'Files stay in the workspace after the sandbox stops.', { size: 10.5, color: C.muted });

/* Timeline */
var tl = card(root, 236, 664, 764, 184, { fill: C.card, border: C.hair, r: 10 });
T(tl, 16, 14, 'Timeline', { size: 12.5, fw: 'sb', color: C.ink });
var events = [
  ['2:01 pm', 'Codex asked to run this command'],
  ['2:01 pm', 'You approved it'],
  ['2:01 pm', 'Sandbox started · network blocked · no secrets'],
  ['2:02 pm', 'Command started'],
  ['2:03 pm', 'Command finished · sandbox stays up']
];
for (var e = 0; e < events.length; e++) {
  var ey = 44 + e * 28;
  circle(tl, 18, ey + 4, 8, e === events.length - 1 ? C.running : C.strong);
  if (e < events.length - 1) vline(tl, 21.5, ey + 14, 16, C.hair);
  T(tl, 40, ey, events[e][0], { size: 10.5, mono: true, color: C.muted });
  T(tl, 112, ey, events[e][1], { size: 11, color: C.ink2 });
}

/* ---- Right rail ---- */
var cost = card(root, 1016, 146, 396, 184, { fill: C.card, border: C.hair, r: 10 });
sec(cost, 'COST SO FAR');
T(cost, 16, 36, '$0.05', { size: 26, fw: 'b', color: C.ink, ls: -0.3 });
T(cost, 112, 48, 'of your $10.00 cap', { size: 11, color: C.muted });
bar(cost, 16, 84, 364, 6, 0.5, C.running);
T(cost, 16, 100, 'Elapsed 12m · $0.24/hour', { size: 10.5, color: C.ink2 });
T(cost, 0, 100, '23h 48m left', { size: 10.5, mono: true, color: C.ink2, w: 380, align: 'RIGHT' });
hline(cost, 16, 126, 364, C.hair);
T(cost, 16, 142, 'Your 2 included hours are used this month', { size: 10.5, color: C.ink2 });
svgIcon(cost, 'shield-check', 16, 160, 14, C.success);
T(cost, 38, 159, 'You will not be charged after you stop it.', { size: 10.5, color: C.ink2 });

var det = card(root, 1016, 342, 396, 214, { fill: C.card, border: C.hair, r: 10 });
T(det, 16, 14, 'Details', { size: 12.5, fw: 'sb', color: C.ink });
kv(det, 16, 44, 'Type', 'Full sandbox', { fw: 'm', color: C.ink });
kv(det, 16, 68, 'Runtime', 'Node 22');
kv(det, 16, 92, 'Started', '2:01 pm');
kv(det, 16, 116, 'Time limit', '24 hours · pauses after 30 min idle');
kv(det, 16, 140, 'Outbound network', 'Blocked');
kv(det, 16, 164, 'Secrets', 'None');
kv(det, 16, 188, 'Rate', '$0.24/hour · 1 CPU / 2 GB');

var by = card(root, 1016, 568, 396, 116, { fill: C.card, border: C.hair, r: 10 });
circle(by, 16, 18, 28, '#1B1B1B', C.strong);
T(by, 16, 24, 'CD', { size: 9.5, fw: 'b', color: C.ink, w: 28, align: 'CENTER' });
T(by, 54, 16, 'Created by Codex', { size: 12, fw: 'sb', color: C.ink });
T(by, 54, 35, 'Approved by you at 2:01 pm', { size: 10.5, color: C.muted });
var al = T(by, 16, 84, 'View approval →', { size: 11, fw: 'm', color: C.ink });
var rq = T(by, 0, 86, 'One-time approval · expires in 5 min', { size: 10, color: C.muted });
rq.x = 380 - rq.width;

var adv = card(root, 1016, 696, 396, 52, { fill: C.card, border: C.hair, r: 10 });
T(adv, 16, 17, 'Advanced details', { size: 11.5, fw: 'm', color: C.ink2 });
T(adv, 136, 18, 'Sandbox ID · region · full log', { size: 10.5, color: C.muted });
svgIcon(adv, 'chevron-down', 364, 19, 14, C.muted);
