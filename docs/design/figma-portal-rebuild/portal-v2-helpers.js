// Portal rebuild helpers — Obsidian tokens, readable scale (13-14px body, 12px min labels)
// Shares C, T, card, svgIcon, brandMark, mix, hline, vline, circle, sidebar, topbar from lib.js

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
  var h = o.h || 28;
  var size = o.size || 12;
  var pad = o.pad || 11;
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
  var bg = variant === 'primary' ? C.ink : variant === 'danger' ? mix(C.failed, C.card, 0.12) : variant === 'ghost' ? null : C.card;
  var bd = variant === 'primary' ? C.ink : variant === 'danger' ? mix(C.failed, C.card, 0.42) : variant === 'ghost' ? null : (o.border || C.strong);
  var fg = variant === 'primary' ? '#0A0A0A' : variant === 'danger' ? C.failed : (o.fg || C.ink);
  var f = card(parent, x, y, o.w || 10, h, {
    fill: bg,
    border: bd,
    r: o.r === undefined ? 8 : o.r
  });
  var ic = 16;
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

function pvInput(parent, x, y, w, val, o) {
  o = o || {};
  var h = o.h || 40;
  var size = o.size || 13;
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
    fill: checked ? C.ink : C.sunken,
    border: checked ? C.ink : C.strong,
    r: 9
  });
  if (checked) circle(f, 6, 6, 6, '#0A0A0A');
  return f;
}

function pvCheckbox(parent, x, y, checked) {
  var f = card(parent, x, y, 18, 18, {
    fill: checked ? C.ink : C.sunken,
    border: checked ? C.ink : C.strong,
    r: 5
  });
  if (checked) svgIcon(f, 'check', 2, 2, 14, '#0A0A0A');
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
  card(parent, x, y, w, h, { fill: track || '#151515', border: false, r: h / 2 });
  if (pct > 0) card(parent, x, y, Math.max(h, Math.round(w * pct)), h, { fill: color, border: false, r: h / 2 });
}

function portalHeader(root, active) {
  card(root, 0, 0, 1440, 72, { fill: C.sunken, border: false, r: 0 });
  hline(root, 0, 71, 1440, C.hair);
  brandMark(root, 120, 24, 24, C.ink);
  T(root, 152, 23, 'cadelora', { size: 18, fw: 'b', color: C.ink, ls: -0.4 });
  vline(root, 270, 22, 28, C.hair);
  card(root, 290, 20, 32, 32, { fill: '#141414', border: C.strong, r: 8 });
  T(root, 290, 28, 'A', { size: 13, fw: 'b', color: C.ink, w: 32, align: 'CENTER' });
  T(root, 334, 17, 'Acme', { size: 14, fw: 'sb', color: C.ink });
  T(root, 334, 36, 'Customer portal', { size: 12, color: C.muted });

  var nav = ['Overview', 'Runs', 'Schedules', 'Usage', 'Support'];
  var gap = 34;
  var items = [];
  var total = 0;
  for (var i = 0; i < nav.length; i++) {
    var on = nav[i] === active;
    var t = T(root, 0, 26, nav[i], { size: 14, fw: on ? 'm' : 'r', color: on ? C.ink : C.ink2 });
    items.push(t);
    total += t.width;
  }
  total += gap * (nav.length - 1);
  var nx = Math.round((1440 - total) / 2);
  for (var j = 0; j < items.length; j++) {
    items[j].x = nx;
    if (nav[j] === active) {
      rect(root, nx, 70, Math.round(items[j].width), 2, C.ink, { r: 0 });
    }
    nx += items[j].width + gap;
  }

  var support = pvBtn(root, 0, 18, 'Contact support', { icon: 'message', h: 36, size: 13, pad: 14 });
  support.x = 1268 - support.width;
  circle(root, 1284, 18, 36, C.ink);
  T(root, 1284, 27, 'AC', { size: 12, fw: 'b', color: '#0A0A0A', w: 36, align: 'CENTER' });
}

function pvMetric(parent, x, y, w, h, label, value, sub, iconName, iconColor, valueSize) {
  var f = pvCard(parent, x, y, w, h);
  T(f, 20, 18, label, { size: 12.5, fw: 'm', color: C.muted });
  T(f, 20, 40, value, { size: valueSize || 34, fw: 'b', color: C.ink, ls: -0.6 });
  if (sub) T(f, 20, h - 34, sub, { size: 12.5, color: C.muted });
  if (iconName) {
    circle(f, w - 20 - 40, 18, 40, C.sunken, C.hair, 1);
    svgIcon(f, iconName, w - 20 - 40 + 11, 29, 18, iconColor || C.ink2);
  }
  return f;
}

function pvRowDivider(parent, x, y, w) {
  return hline(parent, x, y, w, C.hair);
}
