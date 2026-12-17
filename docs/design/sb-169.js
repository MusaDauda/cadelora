/* CD-169 · Create sandbox (page 18) */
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

var root = newScreen(page, 'CD-169 · Create sandbox', 1500);
sidebar(root, 'Sandboxes');
topbar(root, ['Acme Production', 'Sandboxes', 'New sandbox']);
headX(root, 'New sandbox', 'Pick what it needs to do. You will see the cost before it starts.', [
  { label: 'Cancel', w: 84, v: 'secondary' },
  { label: 'Start sandbox', w: 138, v: 'primary', icon: 'play' }
]);

/* ---- Left column ---- */
/* Name */
var c1 = card(root, 236, 128, 764, 84, { fill: C.card, border: C.hair, r: 10 });
sec(c1, 'NAME OR PURPOSE');
input(c1, 16, 34, 732, 'Convert the customer export to CSV', { h: 34 });

/* Duration */
var c2 = card(root, 236, 224, 764, 186, { fill: C.card, border: C.hair, r: 10 });
T(c2, 16, 14, 'How long should it run?', { size: 12.5, fw: 'sb', color: C.ink });
var optA = card(c2, 16, 42, 360, 124, { fill: '#141414', border: C.ink, r: 10 });
radio(optA, 14, 14, true);
T(optA, 40, 12, 'Short command', { size: 12.5, fw: 'sb', color: C.ink });
tagChip(optA, 360 - 14 - 78, 11, 'Up to 5 min', C.running, null, { h: 20, size: 9.5, pad: 7 });
T(optA, 40, 40, 'One command in a fresh sandbox. It stops by itself when the command finishes.', { size: 11, color: C.ink2, w: 300, lh: 16 });
T(optA, 40, 92, 'About $0.25 per 1,000 commands', { size: 10.5, mono: true, color: C.muted });
var optB = card(c2, 388, 42, 360, 124, { fill: C.sunken, border: C.hair, r: 10 });
radio(optB, 14, 14, false);
T(optB, 40, 12, 'Full sandbox', { size: 12.5, fw: 'sb', color: C.ink2 });
tagChip(optB, 360 - 14 - 70, 11, 'Up to 24 h', C.cancelled, null, { h: 20, size: 9.5, pad: 7 });
T(optB, 40, 40, 'A computer that stays up for long work. Pause it, come back later, or let it stop at 24 hours.', { size: 11, color: C.ink2, w: 300, lh: 16 });
T(optB, 40, 92, 'About $0.24 per hour · 1 CPU / 2 GB', { size: 10.5, mono: true, color: C.muted });

/* Runtime */
var c3 = card(root, 236, 422, 764, 96, { fill: C.card, border: C.hair, r: 10 });
T(c3, 16, 14, 'Runtime', { size: 12.5, fw: 'sb', color: C.ink });
T(c3, 90, 16, 'What your command needs to run', { size: 10.5, color: C.muted });
var rts = ['Node 22', 'Python 3.12', 'Go 1.24', 'Ubuntu'];
for (var t = 0; t < rts.length; t++) {
  var on = t === 0;
  var tc = card(c3, 16 + t * 130, 42, 122, 34, { fill: on ? '#141414' : C.sunken, border: on ? C.ink : C.hair, r: 8 });
  if (on) svgIcon(tc, 'check', 12, 10, 14, C.ink);
  T(tc, on ? 32 : 16, 8, rts[t], { size: 11.5, fw: on ? 'm' : 'r', color: on ? C.ink : C.ink2 });
}

/* Workspace files */
var c4 = card(root, 236, 530, 764, 64, { fill: C.card, border: C.hair, r: 10 });
toggle(c4, 16, 22, true);
T(c4, 64, 14, 'Include workspace files', { size: 12.5, fw: 'sb', color: C.ink });
T(c4, 64, 36, 'The sandbox starts with this workspace\u2019s files. Files stay after it stops.', { size: 10.5, color: C.muted });

/* Outbound network */
var c5 = card(root, 236, 606, 764, 136, { fill: C.card, border: C.hair, r: 10 });
T(c5, 16, 14, 'Outbound network', { size: 12.5, fw: 'sb', color: C.ink });
var rowA = card(c5, 16, 42, 732, 36, { fill: '#141414', border: C.ink, r: 8 });
radio(rowA, 12, 10, true);
T(rowA, 38, 10, 'Blocked by default', { size: 11.5, fw: 'm', color: C.ink });
T(rowA, 210, 11, 'Recommended · it cannot reach the internet until you allow a site', { size: 10.5, color: C.ink2 });
var rowB = card(c5, 16, 86, 732, 36, { fill: C.sunken, border: C.hair, r: 8 });
radio(rowB, 12, 10, false);
T(rowB, 38, 10, 'Allow specific domains', { size: 11.5, fw: 'm', color: C.ink2 });
T(rowB, 210, 11, 'Add sites like api.stripe.com now or after it starts', { size: 10.5, color: C.muted });

/* Secrets */
var c6 = card(root, 236, 754, 764, 112, { fill: C.card, border: C.hair, r: 10 });
T(c6, 16, 14, 'Secrets', { size: 12.5, fw: 'sb', color: C.ink });
radio(c6, 16, 42, true);
T(c6, 40, 40, 'None for now', { size: 11.5, fw: 'm', color: C.ink });
T(c6, 180, 41, 'Nothing extra is shared with this sandbox', { size: 10.5, color: C.muted });
radio(c6, 16, 74, false);
T(c6, 40, 72, 'Add when needed', { size: 11.5, fw: 'm', color: C.ink2 });
T(c6, 180, 73, 'An approved app can add one while it runs. Secrets never show in the output.', { size: 10.5, color: C.muted });

/* ---- Right rail ---- */
var r1 = card(root, 1016, 128, 396, 200, { fill: C.card, border: C.hair, r: 10 });
sec(r1, 'ESTIMATED COST');
tagChip(r1, 396 - 16 - 64, 11, 'Metered', C.running, null, { h: 20, size: 9.5, pad: 7 });
T(r1, 16, 40, 'Under $0.01', { size: 24, fw: 'b', color: C.ink, ls: -0.3 });
T(r1, 16, 72, 'for 5 minutes, based on what you picked', { size: 11, color: C.muted });
hline(r1, 16, 100, 364, C.hair);
T(r1, 16, 114, 'Short command', { size: 10.5, color: C.muted });
T(r1, 200, 114, 'About $0.25 per 1,000', { size: 10.5, mono: true, color: C.ink2, w: 180, align: 'RIGHT' });
T(r1, 16, 136, 'Full sandbox', { size: 10.5, color: C.muted });
T(r1, 200, 136, 'About $0.24 per hour', { size: 10.5, mono: true, color: C.ink2, w: 180, align: 'RIGHT' });
svgIcon(r1, 'shield-check', 16, 164, 14, C.success);
T(r1, 38, 163, 'You will not be charged after you stop it.', { size: 10.5, color: C.ink2 });

var r2 = card(root, 1016, 344, 396, 130, { fill: C.card, border: C.hair, r: 10 });
sec(r2, 'COST CAP · THIS SANDBOX');
input(r2, 16, 38, 120, '$10.00', { h: 34, mono: true });
T(r2, 152, 40, 'The sandbox pauses on its own at', { size: 10.5, color: C.ink2 });
T(r2, 152, 56, 'this amount. You keep the files.', { size: 10.5, color: C.ink2 });
var caps = ['$1', '$5', '$10'];
for (var cp = 0; cp < caps.length; cp++) {
  var con = cp === 2;
  var cc = card(r2, 16 + cp * 72, 86, 64, 26, { fill: con ? '#141414' : C.sunken, border: con ? C.ink : C.hair, r: 7 });
  T(cc, 0, 5, caps[cp], { size: 10.5, mono: true, color: con ? C.ink : C.ink2, w: 64, align: 'CENTER' });
}

var r3 = card(root, 1016, 490, 396, 196, { fill: C.card, border: C.hair, r: 10 });
sec(r3, 'ON BY DEFAULT');
var saf = ['Outbound network blocked', 'Secrets added only when needed', 'Every run logged in the audit log', 'Pauses on its own at the cost cap', 'Files stay in your workspace', 'Included: 2 hours + 2,500 commands a month'];
for (var s = 0; s < saf.length; s++) {
  svgIcon(r3, 'check', 16, 40 + s * 24, 14, C.success);
  T(r3, 40, 39 + s * 24, saf[s], { size: 11, color: C.ink2 });
}

var r4 = card(root, 1016, 702, 396, 52, { fill: C.card, border: C.hair, r: 10 });
T(r4, 16, 17, 'Advanced options', { size: 11.5, fw: 'm', color: C.ink2 });
T(r4, 130, 18, 'CPU and memory · region · custom image', { size: 10.5, color: C.muted });
svgIcon(r4, 'chevron-down', 364, 19, 14, C.muted);
