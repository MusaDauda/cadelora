/* CD-173 · Settings — Sandbox policy (page 18) */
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

var root = newScreen(page, 'CD-173 · Settings — Sandbox policy', 7500);
sidebar(root, 'Settings');
topbar(root, ['Acme Production', 'Settings', 'Sandbox policy']);
headX(root, 'Sandbox policy', 'Sandboxes are on for every workspace. Choose who can use them and set the limits.', [
  { label: 'View audit log', w: 132, v: 'secondary', icon: 'book' },
  { label: 'Save changes', w: 122, v: 'primary' }
]);
tabsAt(root, 236, 122, ['Members', 'Roles & permissions', 'API keys', 'Webhooks', 'Audit log', 'SSO', 'Data & privacy', 'AI access', 'Compliance', 'AI assistant', 'Sandbox policy'], 'Sandbox policy');

/* ---- Left ---- */
/* Availability */
var av = card(root, 236, 160, 764, 96, { fill: C.card, border: C.hair, r: 10 });
toggle(av, 16, 20, true);
T(av, 64, 16, 'Sandboxes are on for this workspace', { size: 12.5, fw: 'sb', color: C.ink });
T(av, 0, 18, 'On by default', { size: 10, fw: 'm', color: C.success, w: 748, align: 'RIGHT' });
T(av, 64, 38, 'New workspaces start with sandboxes on. Turning this off stops new sandboxes and pauses running ones.', { size: 10.5, color: C.ink2, w: 680, lh: 15 });

/* Who can create */
var who = card(root, 236, 268, 764, 166, { fill: C.card, border: C.hair, r: 10 });
T(who, 16, 14, 'Who can create sandboxes', { size: 12.5, fw: 'sb', color: C.ink });
var whoRows = [
  ['Members and AI apps with permission', 'People you invite, plus AI apps you have connected', true],
  ['Members only', 'No AI app can start a sandbox', false],
  ['Admins only', 'Only workspace admins can start one', false]
];
for (var w = 0; w < whoRows.length; w++) {
  var wy = 42 + w * 38;
  if (w === 0) { card(who, 16, wy - 4, 732, 34, { fill: '#141414', border: C.hair, r: 8 }); }
  radio(who, w === 0 ? 28 : 16, wy + 4, whoRows[w][2]);
  T(who, w === 0 ? 52 : 40, wy + 2, whoRows[w][0], { size: 11.5, fw: whoRows[w][2] ? 'm' : 'r', color: whoRows[w][2] ? C.ink : C.ink2 });
  T(who, w === 0 ? 350 : 330, wy + 3, whoRows[w][1], { size: 10.5, color: C.muted });
}

/* Limits */
var lim = card(root, 236, 446, 764, 160, { fill: C.card, border: C.hair, r: 10 });
T(lim, 16, 14, 'Limits', { size: 12.5, fw: 'sb', color: C.ink });
var fields = [
  ['Longest run per sandbox', '24 hours'],
  ['Sandboxes at the same time', '5'],
  ['Monthly spend cap', '$40.00']
];
for (var f = 0; f < fields.length; f++) {
  var fx = 16 + f * 248;
  T(lim, fx, 42, fields[f][0], { size: 10.5, color: C.muted });
  var box = card(lim, fx, 60, 236, 34, { fill: C.sunken, border: C.strong, r: 7 });
  T(box, 12, 8, fields[f][1], { size: 11.5, color: C.ink, mono: f === 2 });
  if (f < 2) svgIcon(box, 'chevron-down', 212, 10, 14, C.muted);
}
T(lim, 16, 104, 'When a sandbox reaches the spend cap it pauses on its own. Files are kept.', { size: 10.5, color: C.muted });
T(lim, 16, 124, 'Idle sandboxes pause after 30 minutes. Pro includes 2 hours + 2,500 commands a month; extra usage is $0.24/hour (1 CPU / 2 GB) and $0.25 per 1,000 commands.', { size: 10.5, color: C.muted, w: 732, lh: 15 });

/* Defaults */
var df = card(root, 236, 618, 764, 138, { fill: C.card, border: C.hair, r: 10 });
T(df, 16, 14, 'Defaults for new sandboxes', { size: 12.5, fw: 'sb', color: C.ink });
var defs = [
  ['Outbound network blocked by default', 'Allow sites only when needed'],
  ['Secrets added only when needed', 'Never inside the sandbox'],
  ['Include workspace files', 'Files stay after it stops']
];
for (var d = 0; d < defs.length; d++) {
  var dy = 44 + d * 28;
  toggle(df, 16, dy, true);
  T(df, 62, dy + 1, defs[d][0], { size: 11, color: C.ink2 });
  T(df, 340, dy + 2, defs[d][1], { size: 10.5, color: C.muted });
}

/* Runtimes */
var rt = card(root, 236, 768, 764, 78, { fill: C.card, border: C.hair, r: 10 });
T(rt, 16, 14, 'Allowed runtimes', { size: 12.5, fw: 'sb', color: C.ink });
var rts = ['Node 22', 'Python 3.12', 'Go 1.24', 'Ubuntu'];
for (var t = 0; t < rts.length; t++) {
  var on = true;
  var tc = card(rt, 16 + t * 118, 38, 110, 28, { fill: '#141414', border: C.hair, r: 7 });
  svgIcon(tc, 'check', 10, 8, 12, C.success);
  T(tc, 28, 6, rts[t], { size: 10.5, fw: 'm', color: C.ink });
}
T(rt, 496, 44, '+ Add runtime', { size: 10.5, fw: 'm', color: C.ink2 });

/* Bottom note */
svgIcon(root, 'info', 236, 864, 14, C.muted);
T(root, 258, 863, 'Only workspace admins can change these settings. Every change is saved to the audit log.', { size: 10.5, color: C.muted });

/* ---- Right rail ---- */
/* Recent AI requests */
var rq = card(root, 1016, 160, 396, 258, { fill: C.card, border: C.hair, r: 10 });
T(rq, 16, 14, 'Recent AI sandbox requests', { size: 12.5, fw: 'sb', color: C.ink });
var all = T(rq, 0, 16, 'View all →', { size: 10.5, fw: 'm', color: C.ink2 });
all.x = 380 - all.width;
var reqs = [
  ['Claude Desktop', 'Convert the customer export', 'Approved', 'success', '2 min ago'],
  ['Codex', 'Run the payments test suite', 'Approved', 'success', '41 min ago'],
  ['Gemini', 'Check shipment status pages', 'Rejected', 'cancelled', '1 hr ago'],
  ['ChatGPT', 'Summarize 12 support tickets', 'Expired', 'retry', '3 hrs ago']
];
for (var q = 0; q < reqs.length; q++) {
  var qy = 44 + q * 52;
  if (q > 0) hline(rq, 16, qy - 4, 364, C.hair);
  T(rq, 16, qy + 2, reqs[q][0], { size: 11, fw: 'sb', color: C.ink });
  T(rq, 16, qy + 20, reqs[q][1], { size: 10.5, color: C.ink2 });
  var ch = chip(rq, 0, qy, reqs[q][2], C[reqs[q][3]], reqs[q][2] === 'Approved' ? 'check' : (reqs[q][2] === 'Expired' ? 'clock' : 'x'), { h: 20, size: 9.5, pad: 7 });
  ch.x = 380 - ch.width;
  T(rq, 0, qy + 24, reqs[q][4], { size: 10, color: C.muted, w: 380, align: 'RIGHT' });
}

/* Secrets behavior */
var sb = card(root, 1016, 430, 396, 132, { fill: C.card, border: C.hair, r: 10 });
svgIcon(sb, 'key', 16, 15, 15, C.ink2);
T(sb, 40, 14, 'Secrets behavior', { size: 12.5, fw: 'sb', color: C.ink });
T(sb, 16, 42, 'Secrets are added by Cadelora outside the sandbox, only when a step needs one. They never appear in command output or logs.', { size: 10.5, color: C.ink2, w: 364, lh: 15 });
T(sb, 16, 100, 'Manage secrets →', { size: 11, fw: 'm', color: C.ink });

/* What this means */
var wm = card(root, 1016, 574, 396, 132, { fill: C.card, border: C.hair, r: 10 });
T(wm, 16, 14, 'What this means', { size: 12.5, fw: 'sb', color: C.ink });
var notes = ['Anyone you allow can start a sandbox in seconds.', 'AI apps always show what they will run before they start.', 'Every request and approval is in the audit log.'];
for (var n = 0; n < notes.length; n++) {
  svgIcon(wm, 'check', 16, 42 + n * 24, 13, C.success);
  T(wm, 38, 41 + n * 24, notes[n], { size: 10.5, color: C.ink2 });
}

/* Advanced provider note */
var ad = card(root, 1016, 718, 396, 86, { fill: C.sunken, border: C.hair, r: 10 });
sec(ad, 'ADVANCED', 12);
T(ad, 16, 32, 'Sandboxes run on isolated micro VMs with storage from Archil. Provider detail only — nothing here changes how they work for you.', { size: 10, color: C.muted, w: 364, lh: 14 });
