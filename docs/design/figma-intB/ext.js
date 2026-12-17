// ---- Integrated App B (CD-158..CD-167) shared helpers, built on lib.js ----
function eyebrow(parent, str, x, y, color) {
  return T(parent, x, y, str, { size: 9.5, fw: 'sb', color: color || C.muted, ls: 1.1 });
}
function screenHeader(f, title, subtitle, actions) {
  T(f, 236, 62, title, { size: 20, fw: 'b', color: C.ink, ls: -0.3 });
  if (subtitle) T(f, 236, 90, subtitle, { size: 12, color: C.muted, w: 860, lh: 17 });
  if (actions && actions.length) {
    var total = 0;
    for (var i = 0; i < actions.length; i++) total += (actions[i].w || btnW(actions[i].label, 12, actions[i].icon));
    total += (actions.length - 1) * 8;
    var ax = 1412 - total;
    for (var j = 0; j < actions.length; j++) {
      var a = actions[j];
      var w = a.w || btnW(a.label, 12, a.icon);
      btn(f, ax, 64, a.label, { v: a.v || 'secondary', icon: a.icon, w: w, h: 32 });
      ax += w + 8;
    }
  }
}
function titleWithChip(f, title, chipLabel, chipColor, chipIcon, sub) {
  var t = T(f, 236, 62, title, { size: 20, fw: 'b', color: C.ink, ls: -0.3 });
  var c = chip(f, 236 + Math.round(t.width) + 12, 65, chipLabel, chipColor, chipIcon, { h: 24, size: 11 });
  if (sub) T(f, 236, 90, sub, { size: 12, color: C.muted, w: 900, lh: 17 });
  return c;
}
var SETTINGS_TABS = ['Members', 'Roles & permissions', 'API keys', 'Webhooks', 'Audit log', 'SSO', 'Data & privacy', 'AI access', 'Compliance', 'AI assistant'];
function settingsTabs(f, active, y) {
  y = y === undefined ? 120 : y;
  var x = 236;
  for (var i = 0; i < SETTINGS_TABS.length; i++) {
    var on = SETTINGS_TABS[i] === active;
    var t = T(f, x, y + 7, SETTINGS_TABS[i], { size: 12, fw: on ? 'sb' : 'm', color: on ? C.ink : C.ink2 });
    if (on) rect(f, x, y + 30, Math.round(t.width), 2, C.ink);
    x += t.width + 20;
  }
  hline(f, 236, y + 32, 1176);
  return y + 52;
}
function cardBox(parent, name, x, y, w, h, opts) {
  opts = opts || {};
  opts.name = name;
  return card(parent, x, y, w, h, opts);
}
function shadowLeft(node) {
  node.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.72 }, offset: { x: -24, y: 0 }, radius: 56, spread: 0, visible: true, blendMode: 'NORMAL' }];
}
function drawerBox(f, x, w, name) {
  var d = card(f, x, 0, w, 900, { fill: C.card, border: null, r: 0, clip: true, name: name || 'Drawer' });
  vline(d, 0, 0, 900, C.strong);
  shadowLeft(d);
  return d;
}
function modalBox(f, x, y, w, h, name) {
  return card(f, x, y, w, h, { fill: C.card, border: C.strong, r: 12, shadow: 0.74, clip: true, name: name || 'Modal' });
}
function iconBtn(parent, x, y, size, iconName, color) {
  var b = card(parent, x, y, size, size, { fill: C.card, border: C.strong, r: 7 });
  svgIcon(b, iconName, Math.round((size - 14) / 2), Math.round((size - 14) / 2), 14, color || C.ink2);
  return b;
}
function tag(parent, x, y, label, opts) {
  opts = opts || {};
  var h = opts.h || 22;
  var f = card(parent, x, y, 40, h, { fill: C.sunken, border: C.hair, r: 5 });
  var t = T(f, 8, Math.round((h - (opts.size || 10.5) * 1.36) / 2) - 0.5, label, { size: opts.size || 10.5, mono: opts.mono !== false, fw: opts.fw || 'r', color: opts.color || C.ink2 });
  f.resize(16 + Math.ceil(t.width), h);
  return f;
}
function statusDotRow(parent, x, y, color, title, sub, w) {
  circle(parent, x, y + 4, 6, color);
  T(parent, x + 16, y, title, { size: 11.5, fw: 'sb', color: C.ink, w: (w || 280) - 16, lh: 16 });
  if (sub) T(parent, x + 16, y + 17, sub, { size: 10.5, color: C.muted, w: (w || 280) - 16, lh: 15 });
}
function kvLine(parent, x, y, w, label, value, opts) {
  opts = opts || {};
  T(parent, x, y, label, { size: opts.size || 11.5, color: opts.labelColor || C.muted, w: w - 120, lh: 16 });
  T(parent, x + w - 140, y, value, { size: opts.size || 11.5, fw: opts.fw || 'm', mono: opts.mono, color: opts.color || C.ink, w: 140, align: 'RIGHT', lh: 16 });
}
function statTile(parent, x, y, w, h, label, value, sub, color) {
  var c = card(parent, x, y, w, h, { fill: C.card, border: C.hair, r: 10 });
  eyebrow(c, label, 16, 12);
  T(c, 16, 25, value, { size: 20, fw: 'b', color: color || C.ink, ls: -0.3 });
  if (sub) T(c, 16, h - 22, sub, { size: 10.5, color: C.muted, w: w - 32, lh: 14 });
  return c;
}
function checkRow(parent, x, y, checked, label, helper, w) {
  checkbox(parent, x, y + 1, checked);
  var t = T(parent, x + 26, y, label, { size: 11.5, fw: 'm', color: C.ink, lh: 16 });
  if (helper) T(parent, x + 26 + Math.round(t.width) + 8, y + 1, helper, { size: 10.5, color: C.muted, w: (w || 520) - 34 - t.width, lh: 15 });
}
function radioCard(parent, x, y, w, h, selected, title, helper, iconName) {
  var c = card(parent, x, y, w, h, { fill: selected ? mix(C.focus, C.card, 0.07) : C.sunken, border: selected ? C.focus : C.hair, r: 9, bw: selected ? 1.5 : 1 });
  radio(c, 14, 14, selected);
  if (iconName) svgIcon(c, iconName, w - 28, 14, 14, selected ? C.focus : C.muted);
  T(c, 40, 10, title, { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  if (helper) T(c, 14, 38, helper, { size: 10.5, color: selected ? C.ink2 : C.muted, w: w - 28, lh: 15 });
  return c;
}
function sectionLabel(parent, x, y, label, rightText) {
  eyebrow(parent, label, x, y);
  if (rightText) T(parent, x, y, rightText, { size: 10.5, color: C.muted, w: 1176 - (x - 236), align: 'RIGHT' });
}
function rightActions(f, actions, y) {
  y = y === undefined ? 64 : y;
  var total = 0;
  for (var i = 0; i < actions.length; i++) total += (actions[i].w || btnW(actions[i].label, 12, actions[i].icon));
  total += (actions.length - 1) * 8;
  var ax = 1412 - total;
  for (var j = 0; j < actions.length; j++) {
    var a = actions[j];
    var w = a.w || btnW(a.label, 12, a.icon);
    btn(f, ax, y, a.label, { v: a.v || 'secondary', icon: a.icon, w: w, h: 32 });
    ax += w + 8;
  }
}
