/* CD-146 · Sandbox workspace (page 15) — rebuilt: default-ON, plain English */
await loadFonts();
var page = figma.root.children.find(function (p) { return p.name === '15 - AI & Infrastructure'; });
if (!page) { page = figma.createPage(); page.name = '15 - AI & Infrastructure'; }
await figma.setCurrentPageAsync(page);
/* Replace only CD-146; never touch other frames on this page */
var existing = page.children.filter(function (c) { return c.name === 'CD-146 · Sandbox workspace'; });
for (var i = 0; i < existing.length; i++) existing[i].remove();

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

var root = newScreen(page, 'CD-146 · Sandbox workspace', 6000);
sidebar(root, 'Sandboxes');
topbar(root, ['Acme Production', 'Sandboxes', 'Sandbox workspace']);
headX(root, 'Sandbox workspace', 'Every workspace can run short commands and full sandboxes. You pay only while one runs.', [
  { label: 'Sandbox policy', w: 138, v: 'secondary' },
  { label: 'Save changes', w: 122, v: 'primary' }
]);

/* Enable card */
var en = card(root, 236, 124, 1176, 84, { fill: C.card, border: C.hair, r: 10 });
var et = card(en, 16, 22, 38, 38, { fill: '#101010', border: C.strong, r: 9 });
svgIcon(et, 'box', 11, 11, 16, C.ink2);
T(en, 68, 16, 'Sandboxes are on', { size: 12.5, fw: 'sb', color: C.ink });
var onChip = chip(en, 186, 13, 'On by default', C.success, 'check', { h: 20, size: 9.5, pad: 7 });
T(en, 68, 38, 'On for every workspace. Trusted workers are unchanged.', { size: 11.5, color: C.ink2 });
T(en, 0, 34, '2 running now', { size: 11.5, fw: 'm', color: C.ink2, w: 1068, align: 'RIGHT' });
toggle(en, 1124, 32, true);

/* Execution mode */
var em = card(root, 236, 222, 764, 186, { fill: C.card, border: C.hair, r: 10 });
T(em, 16, 14, 'What runs in a sandbox', { size: 12.5, fw: 'sb', color: C.ink });
var optA = card(em, 16, 42, 360, 124, { fill: '#141414', border: C.ink, r: 10 });
radio(optA, 14, 14, true);
T(optA, 40, 12, 'Short command', { size: 12.5, fw: 'sb', color: C.ink });
tagChip(optA, 360 - 14 - 78, 11, 'Up to 5 min', C.running, null, { h: 20, size: 9.5, pad: 7 });
T(optA, 40, 40, 'One command in a fresh sandbox, then it stops. Good for scripts and quick checks.', { size: 11, color: C.ink2, w: 300, lh: 16 });
T(optA, 40, 92, 'About $0.25 per 1,000 commands', { size: 10.5, mono: true, color: C.muted });
var optB = card(em, 388, 42, 360, 124, { fill: C.sunken, border: C.hair, r: 10 });
radio(optB, 14, 14, false);
T(optB, 40, 12, 'Full sandbox', { size: 12.5, fw: 'sb', color: C.ink2 });
tagChip(optB, 360 - 14 - 70, 11, 'Up to 24 h', C.cancelled, null, { h: 20, size: 9.5, pad: 7 });
T(optB, 40, 40, 'Stays up for long work. Pause it and come back, or let it stop at 24 hours.', { size: 11, color: C.ink2, w: 300, lh: 16 });
T(optB, 40, 92, 'About $0.24 per hour · 1 CPU / 2 GB', { size: 10.5, mono: true, color: C.muted });

/* Files & environment */
var fe = card(root, 236, 420, 764, 150, { fill: C.card, border: C.hair, r: 10 });
T(fe, 16, 14, 'Files & environment', { size: 12.5, fw: 'sb', color: C.ink });
var kv1 = [['Workspace files', 'Included · kept after the sandbox stops'], ['Runtime', 'Node 22 · Python 3.12 · Go 1.24 · Ubuntu'], ['Resources', '1 vCPU · 2 GiB memory · billed per second'], ['Working folder', 'The workspace root']];
for (var a = 0; a < kv1.length; a++) {
  T(fe, 16, 44 + a * 20, kv1[a][0], { size: 10.5, color: C.muted });
  T(fe, 140, 44 + a * 20, kv1[a][1], { size: 10.5, color: C.ink2 });
}
T(fe, 16, 124, 'Files stay in the workspace, not inside the sandbox.', { size: 10, color: C.muted });

/* Network */
var nw = card(root, 236, 582, 764, 140, { fill: C.card, border: C.hair, r: 10 });
T(nw, 16, 14, 'Outbound network', { size: 12.5, fw: 'sb', color: C.ink });
var nwChip = chip(nw, 0, 11, 'Blocked by default', C.success, 'lock', { h: 22, size: 10, pad: 8 });
nwChip.x = 764 - 16 - nwChip.width;
T(nw, 16, 44, 'ALLOWED SITES', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.8 });
var s1 = tagChip(nw, 16, 62, 'pypi.org', C.ink2, null, { h: 24, size: 10, pad: 9 });
var s2 = tagChip(nw, 16 + s1.width + 8, 62, 'files.pythonhosted.org', C.ink2, null, { h: 24, size: 10, pad: 9 });
var s3 = tagChip(nw, 16 + s1.width + 8 + s2.width + 8, 62, 'api.stripe.com', C.running, 'key', { h: 24, size: 10, pad: 9 });
var addX = 16 + s1.width + 8 + s2.width + 8 + s3.width + 14;
T(nw, addX, 67, '+ Add site', { size: 11, fw: 'm', color: C.ink2 });
svgIcon(nw, 'shield', 16, 104, 14, C.muted);
T(nw, 38, 103, 'Sandboxes cannot reach private networks, other sandboxes, or cloud metadata.', { size: 10.5, color: C.muted, w: 700 });

/* Safety strip */
var fq = card(root, 236, 734, 764, 114, { fill: C.card, border: C.hair, r: 10 });
svgIcon(fq, 'shield-check', 16, 16, 16, C.success);
T(fq, 42, 14, 'Cadelora stays in control', { size: 12, fw: 'sb', color: C.ink });
T(fq, 42, 36, 'Approvals, action records, and usage limits are handled by Cadelora. The sandbox never controls billing or run state.', { size: 10.5, color: C.ink2, w: 320, lh: 15 });
vline(fq, 392, 16, 82, C.hair);
T(fq, 412, 16, 'BEFORE EACH RUN', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.8 });
var checks = ['Usage limit check — blocks new runs at the limit', 'Customer budget check — pauses new runs', 'Usage recorded for billing'];
for (var s = 0; s < checks.length; s++) {
  svgIcon(fq, 'check', 412, 40 + s * 20, 13, C.success);
  T(fq, 434, 39 + s * 20, checks[s], { size: 10.5, color: C.ink2 });
}

/* ---- Right rail ---- */
var ce = card(root, 1016, 222, 396, 186, { fill: C.card, border: C.hair, r: 10 });
sec(ce, 'COST ESTIMATE');
var mt = chip(ce, 0, 11, 'Metered', C.running, null, { h: 20, size: 9.5, pad: 7 });
mt.x = 396 - 16 - mt.width;
T(ce, 16, 38, '$0.24', { size: 22, fw: 'b', color: C.ink, ls: -0.3 });
T(ce, 92, 46, 'per hour', { size: 11, color: C.muted });
T(ce, 16, 66, 'for a full sandbox (1 CPU / 2 GB)', { size: 10.5, color: C.muted });
hline(ce, 16, 92, 364, C.hair);
svgIcon(ce, 'shield-check', 16, 108, 14, C.success);
T(ce, 38, 107, 'You will not be charged after you stop it.', { size: 10.5, color: C.ink2 });
T(ce, 16, 136, 'Short command', { size: 10.5, color: C.muted });
T(ce, 200, 136, 'About $0.25 per 1,000', { size: 10.5, mono: true, color: C.ink2, w: 180, align: 'RIGHT' });
T(ce, 16, 156, 'Full sandbox', { size: 10.5, color: C.muted });
T(ce, 200, 156, 'About $0.24 per hour', { size: 10.5, mono: true, color: C.ink2, w: 180, align: 'RIGHT' });

var qt = card(root, 1016, 420, 396, 170, { fill: C.card, border: C.hair, r: 10 });
T(qt, 16, 14, 'Limits', { size: 12.5, fw: 'sb', color: C.ink });
T(qt, 16, 42, 'Running now', { size: 10.5, color: C.muted });
T(qt, 0, 42, '2 of 5', { size: 10.5, mono: true, color: C.ink2, w: 380, align: 'RIGHT' });
bar(qt, 16, 60, 364, 4, 40, C.running);
T(qt, 16, 74, 'Sandbox spend this month', { size: 10.5, color: C.muted });
T(qt, 0, 74, '$35.04 of $40.00', { size: 10.5, mono: true, color: C.ink2, w: 380, align: 'RIGHT' });
bar(qt, 16, 92, 364, 4, 88, C.running);
T(qt, 16, 108, 'Longest run', { size: 10.5, color: C.muted });
T(qt, 0, 108, '24 hours', { size: 10.5, mono: true, color: C.ink2, w: 380, align: 'RIGHT' });
T(qt, 16, 128, 'Pro includes 2 hours + 2,500 commands a month.', { size: 10.5, color: C.ink2 });
T(qt, 16, 148, 'Set in Sandbox policy →', { size: 10.5, fw: 'm', color: C.ink2 });

var cb = card(root, 1016, 602, 396, 88, { fill: C.card, border: C.hair, r: 10 });
svgIcon(cb, 'key', 16, 15, 15, C.ink2);
T(cb, 40, 14, 'Secrets', { size: 12.5, fw: 'sb', color: C.ink });
T(cb, 16, 42, 'Secrets are added only when needed, outside the sandbox. They never appear in command output or logs.', { size: 10.5, color: C.ink2, w: 364, lh: 15 });

var sd = card(root, 1016, 698, 396, 96, { fill: C.card, border: C.hair, r: 10 });
sec(sd, 'SAFE BY DEFAULT');
var saf = ['Outbound network blocked', 'No secrets inside the sandbox', 'Pauses at the cost cap · stops at 24 h'];
for (var s2 = 0; s2 < saf.length; s2++) {
  svgIcon(sd, 'check', 16, 38 + s2 * 18, 12, C.success);
  T(sd, 38, 37 + s2 * 18, saf[s2], { size: 10.5, color: C.ink2 });
}

var ad = card(root, 1016, 806, 396, 64, { fill: C.sunken, border: C.hair, r: 10 });
sec(ad, 'ADVANCED', 10);
T(ad, 16, 28, 'Runs on isolated micro VMs · storage provider: Archil', { size: 10, color: C.muted });
