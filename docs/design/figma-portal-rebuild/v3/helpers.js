// Portal v3 helpers — Obsidian tokens, senior product scale (body 13-14, titles 24-32, min 11.5)
function pvCard(parent, x, y, w, h, o) {
  o = o || {};
  return card(parent, x, y, w, h, {
    fill: o.fill || C.card,
    border: o.border === undefined ? C.hair : o.border,
    r: o.r === undefined ? 12 : o.r,
    shadow: o.shadow,
    clip: o.clip
  });
}

function pvChip(parent, x, y, label, color, iconName, o) {
  o = o || {};
  var h = o.h || 26;
  var size = o.size || 12;
  var pad = o.pad || 10;
  var bg = o.bg || C.card;
  var hasIcon = !!iconName;
  var f = card(parent, x, y, 10, h, {
    fill: mix(color, bg, 0.13),
    border: mix(color, bg, 0.34),
    r: o.r === undefined ? h / 2 : o.r
  });
  var ix = pad;
  if (hasIcon) {
    svgIcon(f, iconName, ix, Math.round((h - 14) / 2), 14, color);
    ix += 14 + 7;
  }
  var t = T(f, ix, 0, label, { size: size, fw: 'm', color: color });
  t.y = Math.round((h - t.height) / 2);
  f.resize(Math.round(ix + t.width + pad), h);
  return f;
}

function pvBtn(parent, x, y, label, o) {
  o = o || {};
  var h = o.h || 38;
  var size = o.size || 13;
  var pad = o.pad || 16;
  var hasIcon = !!o.icon;
  var variant = o.v || 'secondary';
  var bg = variant === 'primary' ? C.ink : variant === 'danger' ? mix(C.failed, C.card, 0.10) : variant === 'ghost' ? null : (o.bg || '#0D0D0D');
  var bd = variant === 'primary' ? C.ink : variant === 'danger' ? mix(C.failed, C.card, 0.42) : variant === 'ghost' ? null : (o.border || C.strong);
  var fg = variant === 'primary' ? '#0A0A0A' : variant === 'danger' ? C.failed : (o.fg || C.ink);
  var f = card(parent, x, y, o.w || 10, h, {
    fill: bg,
    border: bd,
    r: o.r === undefined ? 8 : o.r
  });
  var ic = o.ic || 16;
  var gap = 8;
  var t = T(f, 0, 0, label, { size: size, fw: 'm', color: fg });
  var contentW = (hasIcon ? ic + gap : 0) + t.width;
  var startX = o.w ? Math.round((o.w - contentW) / 2) : pad;
  if (hasIcon) {
    svgIcon(f, o.icon, startX, Math.round((h - ic) / 2), ic, fg);
    t.x = startX + ic + gap;
  } else {
    t.x = startX;
  }
  t.y = Math.round((h - t.height) / 2);
  if (!o.w) f.resize(Math.round(contentW + pad * 2), h);
  return f;
}

function pvIconBtn(parent, x, y, d, iconName, o) {
  o = o || {};
  var f = card(parent, x, y, d, d, {
    fill: o.fill || C.sunken,
    border: o.border || C.strong,
    r: o.r === undefined ? 8 : o.r
  });
  var s = o.iconSize || 16;
  svgIcon(f, iconName, Math.round((d - s) / 2), Math.round((d - s) / 2), s, o.color || C.ink2);
  return f;
}

function pvInput(parent, x, y, w, val, o) {
  o = o || {};
  var h = o.h || 40;
  var size = o.size || 13.5;
  var f = card(parent, x, y, w, h, {
    fill: o.fill || C.sunken,
    border: o.border || C.strong,
    r: o.r || 8
  });
  var tx = 14;
  if (o.icon) {
    svgIcon(f, o.icon, 13, Math.round((h - 16) / 2), 16, o.iconColor || C.muted);
    tx = 38;
  }
  var t = T(f, tx, 0, val, {
    size: size,
    mono: o.mono,
    color: o.placeholder ? C.muted : (o.color || C.ink)
  });
  t.y = Math.round((h - t.height) / 2);
  if (o.chevron) {
    svgIcon(f, 'chevron-down', w - 28, Math.round((h - 16) / 2), 16, C.muted);
  }
  return f;
}

function pvRadio(parent, x, y, checked) {
  var f = card(parent, x, y, 18, 18, {
    fill: C.sunken,
    border: checked ? C.ink : C.strong,
    r: 9
  });
  if (checked) circle(f, 5, 5, 8, C.ink);
  return f;
}

function pvCheckbox(parent, x, y, checked) {
  var f = card(parent, x, y, 18, 18, {
    fill: checked ? C.ink : C.sunken,
    border: checked ? C.ink : C.strong,
    r: 5
  });
  if (checked) svgIcon(f, 'check', 3, 3, 12, '#0A0A0A');
  return f;
}

function pvToggle(parent, x, y, on) {
  var f = card(parent, x, y, 38, 22, {
    fill: on ? C.ink : C.sunken,
    border: on ? C.ink : C.strong,
    r: 11
  });
  circle(f, on ? 19 : 3, 3, 16, on ? '#0A0A0A' : '#7A7A7A');
  return f;
}

function pvProgress(parent, x, y, w, h, pct, color, track) {
  card(parent, x, y, w, h, { fill: track || '#171717', border: false, r: h / 2 });
  if (pct > 0) card(parent, x, y, Math.max(h, Math.round(w * pct)), h, { fill: color, border: false, r: h / 2 });
}

// 64px portal top bar: brand lockup + divider + customer identity + centered tabs + live pill + support + avatar
function portalHeaderV3(root, active) {
  card(root, 0, 0, 1440, 64, { fill: '#080808', border: false, r: 0 });
  hline(root, 0, 63, 1440, '#1A1A1A');

  brandMark(root, 130, 20, 24, C.ink);
  T(root, 160, 18, 'cadelora', { size: 18, fw: 'b', color: C.ink, ls: -0.5 });
  vline(root, 264, 20, 24, C.hair);
  card(root, 282, 16, 32, 32, { fill: '#151515', border: C.strong, r: 8 });
  T(root, 282, 24, 'A', { size: 14, fw: 'b', color: C.ink, w: 32, align: 'CENTER' });
  T(root, 324, 14, 'Acme', { size: 15, fw: 'sb', color: C.ink });
  T(root, 324, 34, 'Customer portal', { size: 12, color: C.muted });

  var nav = ['Overview', 'Runs', 'Schedules', 'Usage', 'Support'];
  var gap = 32;
  var items = [];
  var total = 0;
  for (var i = 0; i < nav.length; i++) {
    var on = nav[i] === active;
    var t = T(root, 0, 22, nav[i], { size: 14, fw: on ? 'sb' : 'r', color: on ? C.ink : C.ink2 });
    items.push(t);
    total += t.width;
  }
  total += gap * (nav.length - 1);
  var nx = Math.round(704 - total / 2);
  for (var j = 0; j < items.length; j++) {
    items[j].x = nx;
    if (nav[j] === active) {
      rect(root, nx, 60, Math.round(items[j].width), 2, C.ink, { r: 1 });
    }
    nx += items[j].width + gap;
  }

  // right cluster anchored to content right edge 1310
  var av = circle(root, 1278, 16, 32, C.ink);
  T(root, 1278, 24, 'AC', { size: 12, fw: 'b', color: '#0A0A0A', w: 32, align: 'CENTER' });

  var support = pvBtn(root, 0, 14, 'Contact support', { icon: 'message', h: 36, size: 13, pad: 14 });
  support.x = 1266 - support.width;

  var live = card(root, 0, 17, 10, 30, { fill: mix(C.success, C.card, 0.10), border: mix(C.success, C.card, 0.28), r: 15 });
  circle(live, 12, 12, 6, C.success);
  var lt = T(live, 24, 0, 'Updated 12s ago', { size: 12.5, fw: 'm', color: C.success });
  lt.y = Math.round((30 - lt.height) / 2);
  live.resize(Math.round(24 + lt.width + 13), 30);
  live.x = support.x - 12 - live.width;
}

function pvMetricV3(parent, x, y, w, h, label, value, sub, iconName, color, valueSize) {
  var f = pvCard(parent, x, y, w, h);
  T(f, 20, 16, label, { size: 13, fw: 'm', color: C.ink2 });
  circle(f, w - 20 - 36, 14, 36, mix(color, C.card, 0.14), mix(color, C.card, 0.30), 1);
  svgIcon(f, iconName, w - 20 - 36 + 9, 23, 18, color);
  var t = T(f, 20, valueSize > 30 ? 48 : 58, value, { size: valueSize, fw: 'b', color: C.ink, ls: valueSize > 30 ? -1.0 : -0.5 });
  circle(f, 20, h - 30, 6, color);
  T(f, 33, h - 37, sub, { size: 12.5, color: C.muted });
  return f;
}

function pvSectionHead(parent, x, y, title, rightLabel, rightW) {
  T(parent, x, y, title, { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  if (rightLabel) T(parent, parent.width - x - (rightW || 120), y + 2, rightLabel, { size: 12.5, fw: 'm', color: C.ink2, w: rightW || 120, align: 'RIGHT' });
}

function pvFileTile(parent, x, y, d, iconName) {
  var f = card(parent, x, y, d, d, { fill: C.sunken, border: C.hair, r: 8 });
  var s = Math.round(d * 0.47);
  svgIcon(f, iconName, Math.round((d - s) / 2), Math.round((d - s) / 2), s, C.ink2);
  return f;
}

// Admin shell for portal settings / share modal — same 212 rail + 46 topbar geometry as the console, min 11.5px type
var NAV_PRIMARY_V3 = [['Runs', 'play-circle', '1,284'], ['Actions', 'shield-check', '7'], ['Schedules', 'calendar', '9'], ['Batches', 'layers', '2'], ['Queues', 'list', '6'], ['Workers', 'server', '14']];
var NAV_WORKSPACE_V3 = [['Customers', 'building', ''], ['Approvals', 'inbox', '3'], ['Usage & billing', 'credit-card', ''], ['Settings', 'sliders', '']];
function navItemV3(s, label, icon, count, y, active) {
  var f = card(s, 10, y, 192, 30, { fill: active ? '#141414' : null, border: active ? C.strong : false, r: 6 });
  svgIcon(f, icon, 10, 8, 15, active ? C.ink : '#8A8A8A');
  T(f, 34, 6, label, { size: 13, fw: active ? 'm' : 'r', color: active ? C.ink : C.ink2 });
  if (count) T(f, 0, 7, count, { size: 11.5, color: active ? C.ink2 : C.muted, w: 170, align: 'RIGHT' });
}
function sidebarV3(root, active) {
  var s = card(root, 0, 0, 212, 900, { fill: C.sunken, border: false, r: 0 });
  vline(s, 211, 0, 900, C.hair);
  brandMark(s, 16, 15, 20, C.ink);
  T(s, 42, 14, 'cadelora', { size: 17, fw: 'b', color: C.ink, ls: -0.4 });
  var ws = card(s, 10, 46, 192, 44, { fill: '#0C0C0C', border: '#1E1E1E', r: 8 });
  circle(ws, 12, 10, 22, '#1B1B1B');
  T(ws, 12, 13, 'A', { size: 11.5, fw: 'b', color: C.ink, w: 22, align: 'CENTER' });
  T(ws, 42, 7, 'Acme Production', { size: 13, fw: 'sb', color: C.ink });
  T(ws, 42, 24, 'us-east-1 · Pro plan', { size: 11, color: C.muted });
  svgIcon(ws, 'chevron-down', 170, 15, 14, C.muted);
  var y = 104;
  for (var i = 0; i < NAV_PRIMARY_V3.length; i++) { navItemV3(s, NAV_PRIMARY_V3[i][0], NAV_PRIMARY_V3[i][1], NAV_PRIMARY_V3[i][2], y, active === NAV_PRIMARY_V3[i][0]); y += 34; }
  T(s, 24, 336, 'WORKSPACE', { size: 11, fw: 'sb', color: C.muted, ls: 1.0 });
  y = 356;
  for (var j = 0; j < NAV_WORKSPACE_V3.length; j++) { navItemV3(s, NAV_WORKSPACE_V3[j][0], NAV_WORKSPACE_V3[j][1], NAV_WORKSPACE_V3[j][2], y, active === NAV_WORKSPACE_V3[j][0]); y += 34; }
  hline(s, 0, 792, 212, C.hair);
  var foot = [['Status', 'pulse'], ['Docs', 'book']];
  var fy = 806;
  for (var k = 0; k < foot.length; k++) {
    svgIcon(s, foot[k][1], 18, fy + 1, 16, C.ink2);
    T(s, 44, fy - 2, foot[k][0], { size: 13, color: C.ink2 });
    svgIcon(s, 'arrow-up-right', 44 + foot[k][0].length * 6.9 + 6, fy + 3, 11, C.muted);
    fy += 30;
  }
  svgIcon(s, 'sun', 18, fy + 1, 16, C.ink2);
  T(s, 44, fy - 2, 'Light', { size: 13, color: C.ink2 });
  return s;
}
function topbarV3(root, crumb) {
  var t = card(root, 212, 0, 1228, 46, { fill: C.bg, border: false, r: 0 });
  hline(t, 0, 45, 1228, C.hair);
  var cx = 28;
  for (var i = 0; i < crumb.length; i++) {
    var last = i === crumb.length - 1;
    var ct = T(t, cx, 14, crumb[i], { size: 12.5, fw: last ? 'm' : 'r', color: last ? C.ink : C.muted });
    cx += ct.width + 10;
    if (!last) { T(t, cx, 14, '/', { size: 12.5, color: C.hair }); cx += 10; }
  }
  var sb = card(t, 671, 9, 316, 28, { fill: C.sunken, border: C.hair, r: 7 });
  svgIcon(sb, 'search', 10, 7, 14, C.muted);
  T(sb, 30, 6, 'Search runs, queues, workers...', { size: 12, color: C.muted });
  var k = card(sb, 280, 5, 28, 18, { fill: '#111111', border: C.strong, r: 4 });
  T(k, 0, 2, '⌘K', { size: 11, color: C.ink2, w: 28, align: 'CENTER' });
  var env = card(t, 996, 11, 104, 24, { fill: C.card, border: C.hair, r: 12 });
  circle(env, 10, 9, 6, C.success);
  T(env, 22, 5, 'production', { size: 11.5, color: C.ink2 });
  svgIcon(env, 'chevron-down', 84, 6, 12, C.muted);
  var bell = card(t, 1112, 9, 28, 28, { fill: C.card, border: C.hair, r: 7 });
  svgIcon(bell, 'bell', 6, 6, 16, C.ink2);
  circle(bell, 18, 4, 5, C.retry, C.card, 1.5);
  circle(t, 1152, 10, 26, C.ink);
  T(t, 1152, 15, 'MO', { size: 11.5, fw: 'b', color: '#0A0A0A', w: 26, align: 'CENTER' });
  return t;
}
