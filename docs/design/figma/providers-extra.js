/* Page 19 — Storage & compute providers: shared shell + helpers */
ICONS['cpu'] = '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>';
ICONS['cloud'] = '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>';
ICONS['map-pin'] = '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>';
ICONS['radio'] = '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>';

function btnC(parent, x, y, w, h, label, o) {
  o = o || {};
  var variant = o.v || 'secondary';
  var size = o.size || 11.5;
  var hasIcon = !!o.icon;
  var bg = variant === 'primary' ? C.ink : variant === 'disabled' ? '#0D0D0D' : variant === 'ghost' ? null : C.card;
  var bd = variant === 'primary' ? C.ink : variant === 'disabled' ? C.hair : variant === 'ghost' ? false : C.strong;
  var fg = variant === 'primary' ? '#0A0A0A' : variant === 'disabled' ? '#5E5E5E' : C.ink;
  var f = card(parent, x, y, w, h, { fill: bg, border: bd, r: o.r === undefined ? 7 : o.r });
  var probe = T(f, 0, 0, label, { size: size, fw: 'm', color: fg });
  var tw = probe.width;
  probe.remove();
  var iw = hasIcon ? 14 : 0;
  var gap = hasIcon ? 7 : 0;
  var total = iw + gap + tw;
  var sx = Math.round((w - total) / 2);
  if (hasIcon) svgIcon(f, o.icon, sx, Math.round((h - iw) / 2), iw, fg);
  T(f, sx + iw + gap, Math.round((h - size * 1.36) / 2) - 0.5, label, { size: size, fw: 'm', color: fg });
  return f;
}

function tagP(parent, x, y, label, w, h, o) {
  o = o || {};
  h = h || 26;
  w = w || 101;
  var f = card(parent, x, y, w, h, { fill: o.fill || '#111111', border: o.border || C.strong, r: o.r === undefined ? 7 : o.r });
  var fg = o.color || C.ink;
  var probe = T(f, 0, 0, label, { size: o.size || 10.5, fw: 'm', color: fg });
  var tw = probe.width;
  probe.remove();
  var iw = o.icon ? 12 : 0;
  var gap = o.icon ? 6 : 0;
  var total = iw + gap + tw;
  var sx = Math.round((w - total) / 2);
  if (o.icon) svgIcon(f, o.icon, sx, Math.round((h - iw) / 2), iw, fg);
  T(f, sx + iw + gap, Math.round((h - (o.size || 10.5) * 1.36) / 2) - 0.5, label, { size: o.size || 10.5, fw: 'm', color: fg });
  return f;
}

function navRowP(s, label, iconName, count, y, active) {
  var f = card(s, 10, y, 192, 30, { fill: active ? '#141414' : null, border: active ? '#242424' : false, r: 6 });
  svgIcon(f, iconName, 10, 8, 15, active ? C.ink : '#8A8A8A');
  T(f, 34, 6, label, { size: 12, fw: active ? 'm' : 'r', color: active ? C.ink : C.ink2 });
  if (count) T(f, 0, 8, count, { size: 10.5, color: active ? C.ink2 : C.muted, w: 170, align: 'RIGHT' });
  return f;
}

function shellSidebar(root, active) {
  var s = card(root, 0, 0, 212, 900, { fill: C.sunken, border: false, r: 0 });
  vline(s, 211, 0, 900, C.hair);
  brandMark(s, 16, 15, 20, C.ink);
  T(s, 42, 14, 'cadelora', { size: 16, fw: 'b', color: C.ink, ls: -0.4 });
  var ws = card(s, 10, 46, 192, 44, { fill: '#0C0C0C', border: '#1E1E1E', r: 8 });
  circle(ws, 12, 11, 22, '#1B1B1B');
  T(ws, 12, 15, 'A', { size: 10, fw: 'b', color: C.ink, w: 22, align: 'CENTER' });
  T(ws, 42, 8, 'Acme Production', { size: 12, fw: 'sb', color: C.ink });
  T(ws, 42, 24, 'us-east-1 · Pro plan', { size: 9.5, color: C.muted });
  svgIcon(ws, 'chevron-down', 170, 15, 14, C.muted);

  var items = [
    ['Runs', 'play-circle', '1,284'],
    ['Actions', 'alert-circle', '7'],
    ['Schedules', 'calendar', '9'],
    ['Batches', 'layers', '2'],
    ['Queues', 'list', '6'],
    ['Workers', 'server', '14'],
    ['Sandboxes', 'box', '3']
  ];
  var y = 102;
  for (var i = 0; i < items.length; i++) {
    navRowP(s, items[i][0], items[i][1], items[i][2], y, active === items[i][0]);
    y += 32;
  }
  T(s, 24, y + 14, 'WORKSPACE', { size: 9.5, fw: 'sb', color: C.muted, ls: 1.1 });
  y += 32;
  navRowP(s, 'Usage & billing', 'credit-card', '', y, active === 'Usage & billing');
  y += 32;
  navRowP(s, 'Settings', 'sliders', '', y, active === 'Settings');

  hline(s, 0, 792, 212, C.hair);
  var foot = [['Status', 'pulse', 806], ['Docs', 'book', 836], ['Light', 'sun', 866]];
  for (var k = 0; k < foot.length; k++) {
    svgIcon(s, foot[k][1], 18, foot[k][2] + 1, 16, k === 2 ? C.muted : C.ink2);
    T(s, 44, foot[k][2] - 1, foot[k][0], { size: 12, color: k === 2 ? C.muted : C.ink2 });
    if (k < 2) svgIcon(s, 'arrow-up-right', 44 + foot[k][0].length * 6.6 + 8, foot[k][2] + 3, 11, C.muted);
  }
  return s;
}

function shellTopbar(root, crumbs) {
  var t = card(root, 212, 0, 1228, 46, { fill: C.bg, border: false, r: 0 });
  hline(t, 0, 45, 1228, C.hair);
  var cx = 24;
  for (var i = 0; i < crumbs.length; i++) {
    var last = i === crumbs.length - 1;
    var ct = T(t, cx, 15, crumbs[i], { size: 11.5, fw: last ? 'm' : 'r', color: last ? C.ink : C.muted });
    cx += Math.round(ct.width) + 10;
    if (!last) { T(t, cx, 15, '/', { size: 11.5, color: C.strong }); cx += 10; }
  }
  var sb = card(t, 740, 9, 286, 28, { fill: C.sunken, border: C.hair, r: 7 });
  svgIcon(sb, 'search', 10, 7, 14, C.muted);
  T(sb, 30, 7, 'Search runs, queues, workers…', { size: 11, color: C.muted });
  var k = card(sb, 252, 5, 26, 18, { fill: '#111111', border: C.strong, r: 4 });
  T(k, 0, 3, '⌘K', { size: 9, color: C.ink2, w: 26, align: 'CENTER' });
  var env = card(t, 1038, 11, 90, 24, { fill: C.card, border: C.hair, r: 12 });
  circle(env, 10, 9, 6, C.success);
  T(env, 22, 5, 'production', { size: 10.5, color: C.ink2 });
  var bell = card(t, 1136, 9, 28, 28, { fill: C.card, border: C.hair, r: 6 });
  svgIcon(bell, 'bell', 6, 6, 15, C.ink2);
  circle(t, 1176, 9, 28, C.ink);
  T(t, 1176, 16, 'MO', { size: 10, fw: 'b', color: '#0A0A0A', w: 28, align: 'CENTER' });
  return t;
}

var SETTINGS_TABS_P = ['General', 'Members', 'Roles', 'API keys', 'Webhooks', 'AI connections', 'Approval policies', 'Storage providers', 'Sandbox providers', 'Audit log', 'SSO', 'Data & privacy'];
function settingsTabsP(root, active) {
  var x = 236;
  for (var i = 0; i < SETTINGS_TABS_P.length; i++) {
    var lab = SETTINGS_TABS_P[i];
    var on = lab === active;
    var t = T(root, x, 118, lab, { size: 12, fw: on ? 'm' : 'r', color: on ? C.ink : C.ink2 });
    if (on) rect(root, x, 140, Math.round(t.width), 2, C.ink);
    x += Math.round(t.width) + 24;
  }
  hline(root, 236, 146, 1176, C.hair);
  return x;
}

function pageTitleP(root, title, sub, buttons, subW) {
  T(root, 236, 62, title, { size: 19, fw: 'b', color: C.ink, ls: -0.2 });
  if (sub) T(root, 236, 88, sub, { size: 12, color: C.muted, w: subW || 860, lh: 17 });
  if (buttons && buttons.length) {
    var total = 0;
    for (var i = 0; i < buttons.length; i++) total += buttons[i].w + (i ? 8 : 0);
    var bx = 1412 - total;
    for (var j = 0; j < buttons.length; j++) {
      var b = buttons[j];
      btnC(root, bx, 64, b.w, 30, b.label, { v: b.v || 'secondary', icon: b.icon, size: 11.5 });
      bx += b.w + 8;
    }
  }
}

function pTile(parent, x, y, size, iconName, color) {
  var f = card(parent, x, y, size, size, { fill: '#141414', border: C.hair, r: 6 });
  var ic = Math.round(size * 0.58);
  svgIcon(f, iconName, Math.round((size - ic) / 2), Math.round((size - ic) / 2), ic, color || C.ink2);
  return f;
}

function radioP(parent, x, y, on, d) {
  d = d || 16;
  var c = circle(parent, x, y, d, on ? C.ink : C.sunken, on ? C.ink : C.strong, 1.5);
  if (on) circle(parent, x + d / 2 - 3, y + d / 2 - 3, 6, '#0A0A0A');
  return c;
}

function selectP(parent, x, y, w, label, value, o) {
  o = o || {};
  var h = o.h || 32;
  T(parent, x, y - 16, label, { size: 10, fw: 'm', color: C.muted });
  var f = card(parent, x, y, w, h, { fill: C.sunken, border: C.strong, r: 7 });
  T(f, 12, Math.round((h - 11.5 * 1.36) / 2) - 0.5, value, { size: 11.5, color: C.ink });
  svgIcon(f, 'chevron-down', w - 24, Math.round((h - 14) / 2), 14, C.muted);
  return f;
}

function kvRight(parent, x, y, w, label, value) {
  T(parent, x, y, label, { size: 10.5, color: C.muted });
  T(parent, x, y - 0.5, value, { size: 11.5, color: C.ink, w: w, align: 'RIGHT' });
}
