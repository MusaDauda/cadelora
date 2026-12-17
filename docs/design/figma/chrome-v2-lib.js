/* Page 20 — App Chrome v2: alignment-corrected helpers (extends figma-prelude.js) */

/* ---------- primitive centering helpers ---------- */

/* chip2: pill/badge with icon + label centered as a group, both axes.
   Defaults: h=24, 11px Semi Bold, icon 14, gap 6, padX 10 (icon) / 8 (text only). */
function chip2(parent, x, y, label, color, iconName, o) {
  o = o || {};
  var h = o.h || 24;
  var size = o.size || 11;
  var lh = o.lh || Math.round(size * 1.27);
  var fw = o.fw || 'sb';
  var iconSize = o.iconSize || 14;
  var gap = o.gap !== undefined ? o.gap : 6;
  var padX = o.padX !== undefined ? o.padX : (iconName ? 10 : 9);
  var f = card(parent, x, y, o.w || 10, h, {
    fill: o.fill || mix(color, C.card, 0.13),
    border: o.border || mix(color, C.card, 0.34),
    r: h / 2
  });
  var ic = iconName ? svgIcon(f, iconName, 0, 0, iconSize, color) : null;
  var t = T(f, 0, 0, label, { size: size, fw: fw, color: color, lh: lh });
  var tw = t.width;
  var contentW = (ic ? iconSize + gap : 0) + tw;
  var w = o.w ? Math.max(o.w, Math.ceil(contentW + 12)) : Math.ceil(contentW + padX * 2);
  f.resize(w, h);
  var startX = Math.round((w - contentW) / 2);
  if (ic) { ic.x = startX; ic.y = Math.round((h - iconSize) / 2); }
  t.x = startX + (ic ? iconSize + gap : 0);
  t.y = Math.round((h - lh) / 2);
  f.name = 'chip/' + label;
  return f;
}

/* btn2: button with icon (16px) + label centered as a group. Default h=32. */
function btn2(parent, x, y, label, o) {
  o = o || {};
  var variant = o.v || 'secondary';
  var h = o.h || 32;
  var size = o.size || 12;
  var lh = o.lh || Math.round(size * 1.25);
  var iconSize = o.iconSize || 16;
  var gap = o.gap !== undefined ? o.gap : 6;
  var padX = o.padX !== undefined ? o.padX : 14;
  var bg = variant === 'primary' ? C.ink : variant === 'dangerSolid' ? C.failed : variant === 'disabled' ? '#0D0D0D' : variant === 'ghost' ? null : variant === 'danger' ? '#0E0808' : C.card;
  var bd = variant === 'primary' ? C.ink : variant === 'dangerSolid' ? C.failed : variant === 'disabled' ? C.hair : variant === 'ghost' ? null : variant === 'danger' ? mix(C.failed, C.card, 0.45) : C.strong;
  var fg = variant === 'primary' ? '#0A0A0A' : variant === 'dangerSolid' ? '#1A0505' : variant === 'disabled' ? '#5E5E5E' : variant === 'danger' ? C.failed : C.ink;
  var f = card(parent, x, y, 10, h, { fill: bg, border: bd, r: o.r === undefined ? 7 : o.r });
  var ic = o.icon ? svgIcon(f, o.icon, 0, 0, iconSize, o.iconColor || fg) : null;
  var t = T(f, 0, 0, label, { size: size, fw: o.fw || 'sb', color: fg, lh: lh });
  var contentW = (ic ? iconSize + gap : 0) + t.width;
  var w = o.w ? Math.max(o.w, Math.ceil(contentW + 12)) : Math.ceil(contentW + padX * 2);
  f.resize(w, h);
  var startX = Math.round((w - contentW) / 2);
  if (ic) { ic.x = startX; ic.y = Math.round((h - iconSize) / 2); }
  t.x = startX + (ic ? iconSize + gap : 0);
  t.y = Math.round((h - lh) / 2);
  f.name = 'btn/' + label;
  return f;
}

function iconBtn2(parent, x, y, name, o) {
  o = o || {};
  var size = o.size || 32;
  var ic = o.iconSize || 16;
  var state = o.state || 'idle';
  var fill = state === 'active' ? '#1A1A1A' : state === 'hover' ? '#141414' : (o.fill || null);
  var border = state === 'active' ? '#2C2C2C' : state === 'hover' ? '#242424' : (o.border || false);
  var f = card(parent, x, y, size, size, { fill: fill, border: border, r: o.r === undefined ? 8 : o.r });
  svgIcon(f, name, Math.round((size - ic) / 2), Math.round((size - ic) / 2), ic, state === 'idle' ? (o.color || C.ink2) : C.ink);
  f.name = 'iconbtn/' + name;
  return f;
}

function kb2(parent, x, y, label, o) {
  o = o || {};
  var h = o.h || 20;
  var size = o.size || 10;
  var lh = o.lh || Math.round(size * 1.3);
  var f = card(parent, x, y, 10, h, { fill: o.fill || '#141414', border: o.border || '#2C2C2C', r: o.r === undefined ? 5 : o.r });
  var t = T(f, 0, 0, label, { size: size, mono: true, color: o.color || C.ink2, lh: lh });
  var w = o.w || Math.max(20, Math.ceil(t.width) + 12);
  f.resize(w, h);
  t.resize(w, lh);
  t.textAutoResize = 'HEIGHT';
  t.textAlignHorizontal = 'CENTER';
  t.x = 0;
  t.y = Math.round((h - lh) / 2);
  f.name = 'kbd/' + label;
  return f;
}

function avatar2(parent, x, y, size, initials, c1, c2, o) {
  o = o || {};
  var e = figma.createEllipse();
  parent.appendChild(e);
  e.x = x; e.y = y; e.resize(size, size);
  gradFill(e, c1 || '#5B7CFA', c2 || '#A855F7');
  e.strokes = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1, a: 0.14 } }];
  e.strokeWeight = 1; e.strokeAlign = 'INSIDE';
  var fs = o.fs || Math.round(size * 0.34);
  var lh = Math.round(fs * 1.25);
  T(parent, x, Math.round(y + (size - lh) / 2), initials, { size: fs, fw: 'sb', color: '#FFFFFF', w: size, align: 'CENTER', lh: lh });
  if (o.presence) {
    var d = Math.round(size * 0.3);
    if (d < 9) d = 9;
    circle(parent, x + size - d - 1, y + size - d - 1, d + 2, '#000000');
    circle(parent, x + size - d, y + size - d, d, o.presence);
  }
  return e;
}

function wsTile2(parent, x, y, size, initials, c1, c2, o) {
  o = o || {};
  var f = figma.createFrame();
  parent.appendChild(f);
  f.x = x; f.y = y; f.resize(size, size);
  f.cornerRadius = o.r === undefined ? Math.round(size * 0.26) : o.r;
  gradFill(f, c1 || '#4F6BED', c2 || '#8B5CF6');
  f.strokes = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1, a: 0.16 } }];
  f.strokeWeight = 1; f.strokeAlign = 'INSIDE';
  f.clipsContent = false;
  var fs = o.fs || Math.round(size * 0.36);
  var lh = Math.round(fs * 1.25);
  T(f, 0, Math.round((size - lh) / 2), initials, { size: fs, fw: 'sb', color: '#FFFFFF', w: size, align: 'CENTER', lh: lh });
  return f;
}

function select2(parent, x, y, w, h, value, o) {
  o = o || {};
  var lh = o.lh || 15;
  var f = card(parent, x, y, w, h, { fill: o.fill || '#050505', border: o.border || '#2C2C2C', r: 7 });
  var tx = 12;
  if (o.icon) {
    svgIcon(f, o.icon, 11, Math.round((h - 15) / 2), 15, C.ink2);
    tx = 34;
  }
  T(f, tx, Math.round((h - lh) / 2), value, { size: o.size || 12, fw: o.fw || 'r', color: o.color || C.ink, lh: lh });
  svgIcon(f, 'chevron-down', w - 25, Math.round((h - 14) / 2), 14, C.muted);
  return f;
}

function input2(parent, x, y, w, val, o) {
  o = o || {};
  var h = o.h || 36;
  var size = o.size || 12;
  var lh = o.lh || Math.round(size * 1.25);
  var f = card(parent, x, y, w, h, { fill: o.fill || C.sunken, border: o.border || C.strong, r: 7 });
  var tx = 12;
  if (o.icon) {
    svgIcon(f, o.icon, 10, Math.round((h - 15) / 2), 15, o.iconColor || C.muted);
    tx = 32;
  }
  T(f, tx, Math.round((h - lh) / 2), val, { size: size, mono: o.mono, color: o.placeholder ? C.muted : (o.color || C.ink), lh: lh });
  if (o.right) T(f, 0, Math.round((h - 13) / 2), o.right, { size: 11, color: C.muted, w: w - 12, align: 'RIGHT', lh: 13 });
  if (o.chevron) svgIcon(f, 'chevron-down', w - 24, Math.round((h - 14) / 2), 14, C.muted);
  return f;
}

function searchRow2(parent, x, y, w, placeholder, o) {
  o = o || {};
  var h = o.h || 36;
  var f = card(parent, x, y, w, h, { fill: o.fill || '#111111', border: o.border || '#222222', r: 8 });
  svgIcon(f, 'search', 11, Math.round((h - 15) / 2), 15, C.muted);
  T(f, 34, Math.round((h - 14) / 2), placeholder, { size: 11.5, color: C.muted, lh: 14 });
  if (o.kbd) kb2(f, w - 12 - (o.kbdW || 28), Math.round((h - 20) / 2), o.kbd, { w: o.kbdW || 28 });
  return f;
}

function rtext2(parent, rightX, y, str, o) {
  o = o || {};
  var t = T(parent, 0, y, str, o);
  t.x = rightX - Math.round(t.width);
  return t;
}

function ctext2(parent, cx, y, str, o) {
  o = o || {};
  var t = T(parent, 0, y, str, o);
  t.x = cx - Math.round(t.width / 2);
  return t;
}

function sectionLabel2(parent, x, y, label, o) {
  o = o || {};
  return T(parent, x, y, label, { size: o.size || 9.5, fw: 'sb', color: o.color || C.muted, ls: o.ls === undefined ? 0.85 : o.ls, lh: o.lh || 12 });
}

/* ---------- shared chrome components ---------- */

function navRow20v2(s, label, iconName, count, y, active) {
  var f = card(s, 8, y, 196, 30, { fill: active ? '#121212' : null, border: active ? '#242424' : false, r: 7 });
  if (active) rect(f, 0, 8, 2, 14, '#FAFAFA');
  svgIcon(f, iconName, 11, 7.5, 15, active ? C.ink : '#8A8A8A');
  T(f, 36, 7.5, label, { size: 12, fw: active ? 'm' : 'r', color: active ? C.ink : C.ink2, lh: 15 });
  if (count) T(f, 0, 8.5, count, { size: 10, color: active ? C.ink2 : C.muted, w: 180, align: 'RIGHT', mono: true, lh: 13 });
  return f;
}

function sidebar20v2(root, active) {
  var s = card(root, 0, 0, 212, 900, { fill: C.sunken, border: false, r: 0 });
  vline(s, 211, 0, 900, C.hair);
  brandMark(s, 16, 17, 22, C.ink);
  T(s, 45, 18.5, 'cadelora', { size: 15.5, fw: 'b', color: C.ink, ls: -0.35, lh: 19 });
  svgIcon(s, 'chevrons-up-down', 182, 21.5, 13, '#5A5A5A');
  hline(s, 0, 55, 212, C.hair);
  T(s, 20, 74, 'Workspace', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9, lh: 12 });
  var items = [
    ['Runs', 'play-circle', '1,284'],
    ['Actions', 'alert-circle', '7'],
    ['Schedules', 'calendar', '9'],
    ['Batches', 'layers', '2'],
    ['Queues', 'list', '6'],
    ['Workers', 'server', '14'],
    ['Sandboxes', 'box', '3']
  ];
  var y = 94;
  for (var i = 0; i < items.length; i++) {
    navRow20v2(s, items[i][0], items[i][1], items[i][2], y, active === items[i][0]);
    y += 34;
  }
  T(s, 20, y + 18, 'Manage', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9, lh: 12 });
  y += 38;
  var items2 = [
    ['Notifications', 'bell', '3'],
    ['Usage & billing', 'credit-card', ''],
    ['Settings', 'sliders', '']
  ];
  for (var j = 0; j < items2.length; j++) {
    navRow20v2(s, items2[j][0], items2[j][1], items2[j][2], y, active === items2[j][0]);
    y += 34;
  }
  hline(s, 0, 792, 212, C.hair);
  var foot = [['Status', 'pulse', true], ['Docs', 'book', true]];
  var fy = 808;
  for (var k = 0; k < foot.length; k++) {
    svgIcon(s, foot[k][1], 18, fy + 7, 16, C.ink2);
    var ft = T(s, 44, fy + 7.5, foot[k][0], { size: 12, color: C.ink2, lh: 15 });
    svgIcon(s, 'arrow-up-right', 44 + Math.round(ft.width) + 8, fy + 9.5, 11, C.muted);
    fy += 30;
  }
  svgIcon(s, 'moon', 18, fy + 7, 16, C.ink2);
  T(s, 44, fy + 7.5, 'Dark', { size: 12, color: C.ink2, lh: 15 });
  kb2(s, 156, fy + 6, '⌘L', { h: 18, size: 9 });
  return s;
}

function topbar20v2(root, o) {
  o = o || {};
  var t = card(root, 212, 0, 1228, 56, { fill: C.bg, border: false, r: 0 });
  var hl = rect(t, 0, 0, 1228, 1, '#FFFFFF'); hl.opacity = 0.04;
  hline(t, 0, 55, 1228, C.hair);

  /* Workspace switcher trigger */
  var ws = o.ws || {};
  var wsbg = card(t, 24, 10, 174, 36, { fill: ws.active ? '#161616' : (ws.hover ? '#111111' : null), border: ws.active ? '#2C2C2C' : (ws.hover ? '#222222' : false), r: 8 });
  wsTile2(wsbg, 5, 5, 26, 'AP', '#4F6BED', '#8B5CF6', { fs: 9.5 });
  T(wsbg, 39, 10.5, 'Acme Production', { size: 12, fw: 'sb', color: C.ink, lh: 15 });
  svgIcon(wsbg, ws.active ? 'chevron-up' : 'chevron-down', 154, 11, 14, ws.active ? C.ink : C.muted);
  vline(t, 208, 16, 24, '#1F1F1F');

  /* Breadcrumbs */
  var crumbs = o.crumbs || [{ label: 'Runs', icon: 'play-circle' }];
  var cx = 222;
  for (var i = 0; i < crumbs.length; i++) {
    var c = crumbs[i];
    var last = i === crumbs.length - 1;
    if (c.icon) {
      svgIcon(t, c.icon, cx, 20.5, 15, last ? C.ink2 : '#6E6E6E');
      cx += 21;
    }
    var ct = T(t, cx, 20.5, c.label, { size: c.mono ? 11.5 : 12, fw: last ? 'sb' : 'r', color: last ? C.ink : C.ink2, mono: c.mono, lh: 15 });
    cx += Math.round(ct.width) + 9;
    if (!last) {
      svgIcon(t, 'chevron-right', cx, 22, 12, '#4A4A4A');
      cx += 18;
    }
  }

  /* Command search */
  var sr = o.search || {};
  var sb = card(t, 612, 12, 284, 32, { fill: sr.active ? '#111111' : '#0A0A0A', border: sr.active ? '#3A3A3A' : '#1E1E1E', r: 8 });
  if (sr.focus) {
    var ring = card(t, 609, 9, 290, 38, { fill: null, border: C.focus, r: 10 });
    ring.opacity = 0.4;
  }
  svgIcon(sb, 'search', 10, 8.5, 15, sr.active ? C.ink : C.muted);
  if (sr.text) {
    var st = T(sb, 32, 9, sr.text, { size: 11.5, fw: 'm', color: C.ink, lh: 14 });
    if (sr.caret) rect(sb, 32 + Math.round(st.width) + 2, 9, 1.5, 14, C.ink);
    kb2(sb, 240, 6, 'esc', { w: 34 });
  } else {
    T(sb, 32, 9, sr.placeholder || 'Search or jump to…', { size: 11.5, color: C.muted, lh: 14 });
    kb2(sb, 240, 6, '⌘K', { w: 34 });
  }

  /* Environment selector */
  var env = o.env || {};
  var ep = card(t, 904, 12, 156, 32, { fill: env.hover ? '#121212' : '#0A0A0A', border: env.hover ? '#242424' : '#1E1E1E', r: 8 });
  circle(ep, 8, 10, 12, C.success).opacity = 0.16;
  circle(ep, 11, 13, 6, C.success);
  T(ep, 24, 9, 'production', { size: 11.5, fw: 'sb', color: C.ink, lh: 14 });
  T(ep, 97, 9.5, 'US East', { size: 10.5, color: C.muted, lh: 13 });
  svgIcon(ep, 'chevron-down', 133, 9.5, 13, C.muted);

  /* Help */
  iconBtn2(t, 1070, 12, 'help-circle', { state: o.helpState || 'idle' });

  /* Notifications bell */
  var bell = o.bell || {};
  var bb = iconBtn2(t, 1110, 12, 'bell', { state: bell.active ? 'active' : 'idle' });
  if (bell.count) {
    var str = String(bell.count);
    var bw = str.length > 1 ? 21 : 17;
    var bdg = card(bb, 32 - bw, 1, bw, 17, { fill: C.ink, border: '#000000', r: 8.5, bw: 1.5 });
    T(bdg, 0, 2, str, { size: 9.5, fw: 'b', color: '#0A0A0A', w: bw, align: 'CENTER', lh: 12 });
  }

  /* Divider + avatar */
  vline(t, 1154, 16, 24, '#1F1F1F');
  var av = o.avatar || {};
  var ab = card(t, 1168, 12, 32, 32, { fill: av.active ? '#161616' : null, border: av.active ? '#2C2C2C' : false, r: 9 });
  avatar2(ab, 2, 2, 28, 'MO', '#5B7CFA', '#A855F7', { presence: C.success, fs: 10.5 });
  if (av.hover) card(t, 1168, 12, 32, 32, { fill: null, border: '#242424', r: 9 });

  return t;
}

function popover2(parent, x, y, w, h, o) {
  o = o || {};
  var f = card(parent, x, y, w, h, { fill: o.fill || '#0B0B0B', border: o.border || '#2C2C2C', r: o.r === undefined ? 14 : o.r });
  f.effects = [
    { type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.6 }, offset: { x: 0, y: 24 }, radius: 56, spread: 0, visible: true, blendMode: 'NORMAL' },
    { type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.4 }, offset: { x: 0, y: 4 }, radius: 12, spread: 0, visible: true, blendMode: 'NORMAL' }
  ];
  var hl = rect(f, 1, 0, w - 2, 1, '#FFFFFF'); hl.opacity = 0.06;
  return f;
}

function dimContent(root, opacity) {
  var d = rect(root, 0, 56, 1440, 844, '#000000');
  d.opacity = opacity === undefined ? 0.6 : opacity;
  return d;
}

function fadeBelowTopbar(root) {
  for (var i = 0; i < 14; i++) {
    var r = rect(root, 212, 56 + i, 1228, 1, '#000000');
    r.opacity = 0.55 * Math.pow(1 - i / 14, 2);
  }
}

function pageTitle20v2(root, title, sub, actions) {
  T(root, 236, 78, title, { size: 20, fw: 'b', color: C.ink, ls: -0.3, lh: 24 });
  if (sub) T(root, 236, 107, sub, { size: 12, color: C.muted, lh: 15 });
  if (actions && actions.length) {
    var x = 1412;
    for (var i = actions.length - 1; i >= 0; i--) {
      var a = actions[i];
      btn2(root, x - a.w, 80, a.label, { w: a.w, h: 32, v: a.v || 'secondary', icon: a.icon, size: 12 });
      x -= a.w + 8;
    }
  }
}

function tabRow20v2(root, items, active, y, o) {
  o = o || {};
  var x = 236;
  var total = o.width || 1176;
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    var lab = typeof it === 'string' ? it : it.label;
    var on = lab === active;
    var t = T(root, x, y, lab, { size: 12, fw: on ? 'sb' : 'm', color: on ? C.ink : C.muted, lh: 15 });
    var tw = Math.round(t.width);
    if (it.count !== undefined) {
      var cntStr = typeof it.count === 'number' ? String(it.count).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : String(it.count);
      var badge = chip2(root, x + tw + 7, y - 1.5, cntStr, on ? C.ink2 : C.muted, null, {
        h: 18, size: 10, lh: 13, padX: 6,
        fill: on ? '#1A1A1A' : '#0F0F0F', border: on ? '#2C2C2C' : '#1E1E1E'
      });
      tw += 7 + badge.width;
    }
    if (on) rect(root, x, y + 22, tw, 2, C.ink);
    x += tw + 26;
  }
  hline(root, 236, y + 24, total, C.hair);
}

function statusTile2(parent, x, y, tone, iconName, size, iconSize) {
  size = size || 26; iconSize = iconSize || 14;
  var t = ROW_TONE[tone] || ROW_TONE.queued;
  var f = card(parent, x, y, size, size, { fill: t[0], border: t[1], r: Math.round(size * 0.27) });
  svgIcon(f, iconName || 'play-circle', Math.round((size - iconSize) / 2), Math.round((size - iconSize) / 2), iconSize, t[2]);
  return f;
}

function runStatusChip2(parent, x, y, label, tone, h) {
  var icon = tone === 'failed' ? 'alert-triangle' : tone === 'retry' ? 'clock' : tone === 'running' ? 'loader' : tone === 'queued' ? 'clock' : 'check-circle';
  return chip2(parent, x, y, label, ROW_TONE[tone][2], icon, { h: h || 24, size: 11, fw: 'sb', iconSize: 14, padX: 10 });
}

/* ---------- full Runs page body (CD-178..180) ---------- */
function runsContent20(root) {
  pageTitle20v2(root, 'Runs', 'Every run in Acme Production, newest first.', [
    { label: 'Export', w: 94, icon: 'download' },
    { label: 'Run task', w: 112, v: 'primary', icon: 'play' }
  ]);
  var kpis = [
    { label: 'Running now', value: '18', chip: 'Live', tone: 'running' },
    { label: 'Succeeded · last 24h', value: '1,284', chip: '+8.2%', tone: 'success' },
    { label: 'Needs attention', value: '7', chip: '2 new', tone: 'failed' },
    { label: 'Success rate', value: '96.4%', chip: 'of 1,331 finished', tone: 'neutral' }
  ];
  for (var k = 0; k < kpis.length; k++) {
    var kx = 236 + k * 298;
    var kc = card(root, kx, 136, 282, 72, { fill: C.card, border: C.hair, r: 10 });
    T(kc, 16, 12, kpis[k].label, { size: 10.5, fw: 'm', color: C.muted, lh: 13 });
    T(kc, 16, 31, kpis[k].value, { size: 21, fw: 'b', color: C.ink, ls: -0.4, lh: 25 });
    if (kpis[k].tone === 'neutral') {
      rtext2(kc, 266, 28.5, kpis[k].chip, { size: 10.5, color: C.muted, lh: 13 });
    } else {
      var ch = chip2(kc, 0, 24, kpis[k].chip, ROW_TONE[kpis[k].tone][2], null, { h: 22, size: 11, lh: 14, padX: 9 });
      ch.x = 282 - 16 - ch.width;
    }
  }
  tabRow20v2(root, [{ label: 'All', count: 1284 }, { label: 'Running', count: 18 }, { label: 'Needs attention', count: 7 }, { label: 'Succeeded', count: 1246 }], 'All', 224);
  searchRow2(root, 930, 220, 180, 'Filter runs…', { h: 30 });
  var sel1 = card(root, 1118, 220, 118, 30, { fill: C.card, border: '#242424', r: 7 });
  T(sel1, 11, 8, 'All statuses', { size: 11, color: C.ink2, lh: 14 });
  svgIcon(sel1, 'chevron-down', 96, 8.5, 13, C.muted);
  var sel2 = card(root, 1244, 220, 134, 30, { fill: C.card, border: '#242424', r: 7 });
  svgIcon(sel2, 'clock', 10, 8, 14, C.muted);
  T(sel2, 30, 8, 'Last 24 hours', { size: 11, color: C.ink2, lh: 14 });
  svgIcon(sel2, 'chevron-down', 111, 8.5, 13, C.muted);
  iconBtn2(root, 1382, 220, 'more', { size: 30, iconSize: 15 });

  var tc = card(root, 236, 268, 1176, 568, { fill: C.card, border: C.hair, r: 10, clip: true });
  rect(tc, 0, 0, 1176, 36, C.sunken);
  hline(tc, 0, 36, 1176, C.hair);
  var heads = [['RUN', 20], ['TASK', 260], ['QUEUE', 470], ['STATUS', 590], ['ATTEMPT', 720], ['DURATION', 820], ['STARTED', 930]];
  for (var h = 0; h < heads.length; h++) sectionLabel2(tc, heads[h][1], 12, heads[h][0], { size: 9.5 });
  var rows = [
    { id: 'run_9f3k2a', task: 'Generate invoice PDF', ver: 'v2.4.1', queue: 'billing', status: 'Running', tone: 'running', attempt: '1 of 3', dur: '1.2s', started: '14:32:08' },
    { id: 'run_8c1d04', task: 'Sync Stripe payouts', ver: 'v1.9.0', queue: 'payments', status: 'Failed', tone: 'failed', attempt: '3 of 3', dur: '4.8s', started: '14:30:41' },
    { id: 'run_7b22e1', task: 'Export usage report', ver: 'v3.1.2', queue: 'reports', status: 'Succeeded', tone: 'success', attempt: '1 of 1', dur: '12.4s', started: '14:28:19' },
    { id: 'run_6a90cc', task: 'Send dunning email', ver: 'v2.0.7', queue: 'billing', status: 'Retry in 2m', tone: 'retry', attempt: '2 of 5', dur: '0.9s', started: '14:26:02' },
    { id: 'run_5f18b7', task: 'Reconcile ledger', ver: 'v1.9.0', queue: 'payments', status: 'Succeeded', tone: 'success', attempt: '1 of 1', dur: '8.1s', started: '14:24:55' },
    { id: 'run_4e77a0', task: 'Index customer files', ver: 'v0.8.3', queue: 'storage', status: 'Running', tone: 'running', attempt: '1 of 2', dur: '3.6s', started: '14:23:30' },
    { id: 'run_3d02f9', task: 'Refresh FX rates', ver: 'v1.9.0', queue: 'payments', status: 'Queued', tone: 'queued', attempt: '1 of 1', dur: '—', started: '14:22:14' },
    { id: 'run_2c91be', task: 'Render monthly statement', ver: 'v2.4.1', queue: 'reports', status: 'Succeeded', tone: 'success', attempt: '1 of 1', dur: '22.7s', started: '14:20:08' }
  ];
  for (var r = 0; r < rows.length; r++) {
    var d = rows[r];
    var ry = 36 + r * 62;
    if (r === 0) rect(tc, 0, ry, 1176, 62, '#0E0E0E');
    if (r > 0) hline(tc, 0, ry, 1176, '#141414');
    var iconName = d.tone === 'failed' ? 'alert-triangle' : d.tone === 'success' ? 'check' : d.tone === 'retry' ? 'refresh' : d.tone === 'queued' ? 'clock' : 'play';
    statusTile2(tc, 20, ry + 18, d.tone, iconName, 26, 14);
    T(tc, 56, ry + 16, d.id, { size: 11.5, mono: true, fw: 'm', color: C.ink, lh: 15 });
    T(tc, 56, ry + 34, d.tone === 'running' ? 'Started 2m ago' : d.tone === 'failed' ? 'Failed 3m ago' : 'Finished', { size: 10, color: C.muted, lh: 12 });
    T(tc, 260, ry + 16, d.task, { size: 12, fw: 'm', color: C.ink, lh: 15 });
    T(tc, 260, ry + 34, d.ver, { size: 10, mono: true, color: C.muted, lh: 12 });
    T(tc, 470, ry + 23.5, d.queue, { size: 11.5, color: C.ink2, lh: 15 });
    runStatusChip2(tc, 590, ry + 19, d.status, d.tone, 24);
    T(tc, 720, ry + 23.5, d.attempt, { size: 11.5, color: C.ink2, lh: 15 });
    T(tc, 820, ry + 23.5, d.dur, { size: 11, mono: true, color: d.dur === '—' ? C.muted : C.ink2, lh: 15 });
    T(tc, 930, ry + 23.5, d.started, { size: 11, mono: true, color: C.ink2, lh: 15 });
    svgIcon(tc, 'more', 1136, ry + 23, 16, C.muted);
  }
  hline(tc, 0, 532, 1176, C.hair);
  T(tc, 20, 543, 'Showing 1–8 of 1,284 runs', { size: 11, color: C.muted, lh: 14 });
  var pb = [['Previous', 82], ['1', 28], ['2', 28], ['3', 28], ['Next', 58]];
  var px = 1176 - 20 - (82 + 28 + 28 + 28 + 58 + 4 * 6);
  for (var p = 0; p < pb.length; p++) {
    var pw = pb[p][1];
    var pbg = card(tc, px, 538, pw, 24, { fill: p === 1 ? '#1A1A1A' : null, border: p === 1 ? '#2C2C2C' : (p === 0 || p === 4 ? '#1E1E1E' : null), r: 6 });
    T(pbg, 0, 5.5, pb[p][0], { size: 10.5, fw: p === 1 ? 'm' : 'r', color: p === 1 ? C.ink : C.muted, w: pw, align: 'CENTER', mono: p > 0 && p < 4, lh: 13 });
    px += pw + 6;
  }
}
