/* Cadelora polish core — v3.1 tokens, 11px floor, App Chrome shell, logos */
C.bg = '#000000'; C.sunken = '#050505'; C.card = '#0A0A0A'; C.panel = '#0C0C0C'; C.inset = '#111111';
C.hover = '#141414'; C.raised = '#1A1A1A'; C.ink = '#FAFAFA'; C.ink2 = '#A6A6A6'; C.muted = '#8A8A8A'; C.disabled = '#5E5E5E';
C.hair = '#1A1A1A'; C.strong = '#2C2C2C'; C.focus = '#8AB4F8';
C.success = '#4CC38A'; C.failed = '#F87171'; C.retry = '#E8B84A'; C.running = '#8FB4E8'; C.unknown = '#A8A0B8'; C.cancelled = '#8A8A8A';
C.info = '#7CB7F5'; C.maintenance = '#C9A6F0'; C.degraded = '#F2A65A';

var ST = {
  success: { c: '#4CC38A', bg: '#122019', bd: '#1E4230', icon: 'check-circle' },
  failed: { c: '#F87171', bg: '#271616', bd: '#512929', icon: 'alert-triangle' },
  retry: { c: '#E8B84A', bg: '#251F12', bd: '#4D3E1D', icon: 'refresh' },
  running: { c: '#8FB4E8', bg: '#1A1E25', bd: '#323D4D', icon: 'loader' },
  unknown: { c: '#A8A0B8', bg: '#1D1C1F', bd: '#39373E', icon: 'help-circle' },
  cancelled: { c: '#8A8A8A', bg: '#191919', bd: '#303030', icon: 'clock' },
  info: { c: '#7CB7F5', bg: '#181F26', bd: '#2C3E51', icon: 'info' },
  maintenance: { c: '#C9A6F0', bg: '#211D26', bd: '#43394F', icon: 'wrench' },
  degraded: { c: '#F2A65A', bg: '#261D14', bd: '#503922', icon: 'alert-circle' }
};

/* extra icons (2px stroke, 24 grid) */
ICONS['chevron-up'] = '<path d="M6 15l6-6 6 6"/>';
ICONS['log-out'] = '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>';
ICONS['help-circle'] = '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4"/><path d="M12 17h.01"/>';
ICONS['monitor'] = '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>';
ICONS['camera'] = '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>';
ICONS['user-plus'] = '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>';
ICONS['check-check'] = '<path d="M18 6L7 17l-5-5"/><path d="M22 10l-7.5 7.5L13 16"/>';
ICONS['inbox'] = '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>';
ICONS['map-pin'] = '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>';
ICONS['cpu'] = '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>';
ICONS['git-branch'] = '<path d="M6 3v12"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>';
ICONS['chevrons-up-down'] = '<path d="M7 15l5 5 5-5M7 9l5-5 5 5"/>';
ICONS['ban'] = '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>';
ICONS['minus-circle'] = '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>';
ICONS['phone'] = '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>';
ICONS['send'] = '<path d="M21 3L10 14"/><path d="M21 3l-7 18-4-7-7-4 18-7z"/>';
ICONS['message'] = '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>';
ICONS['wifi-off'] = '<path d="M1 1l22 22M16.72 11.06A10.94 10.94 0 0 1 19 12.55M5 12.55a10.94 10.94 0 0 1 5.17-2.39M10.71 5.05A16 16 0 0 1 22.58 9M1.42 9a15.9 15.9 0 0 1 4.7-2.88M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01"/>';
ICONS['ban'] = '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>';

/* ---------- text ---------- */
function pTxt(parent, x, y, str, o) {
  o = o || {};
  var size = Math.max(11, o.size || 12);
  var lh = o.lh || Math.round ? 0 : 0;
  lh = o.lh || Math.round(size * 1.38);
  var t = figma.createText();
  parent.appendChild(t);
  var f = o.mono ? (o.fw === 'm' || o.fw === 'sb' ? FONT.jm : FONT.jr) : (FONT[o.fw || 'r'] || FONT.r);
  t.fontName = f;
  t.fontSize = size;
  t.characters = String(str);
  t.fills = [{ type: 'SOLID', color: hex(o.color || C.ink) }];
  t.lineHeight = { unit: 'PIXELS', value: lh };
  if (o.ls !== undefined) t.letterSpacing = { unit: 'PIXELS', value: o.ls };
  if (o.w !== undefined) {
    t.resize(o.w, o.h || 4);
    t.textAutoResize = o.h ? 'NONE' : 'HEIGHT';
    t.textAlignHorizontal = o.align || 'LEFT';
    if (o.h) t.textAlignVertical = o.valign || 'CENTER';
    t.x = x; t.y = y;
  } else {
    t.textAutoResize = 'WIDTH_AND_HEIGHT';
    t.x = x; t.y = y;
  }
  if (o.name) t.name = o.name;
  return t;
}
function pEyebrow(parent, x, y, str, o) {
  o = o || {};
  return pTxt(parent, x, y, str, { size: o.size || 11, lh: o.lh || 16, fw: 'sb', color: o.color || C.muted, ls: o.ls === undefined ? 0.8 : o.ls, w: o.w, align: o.align });
}

/* ---------- icons, logos, marks ---------- */
function pIcon(parent, name, x, y, size, color) {
  return svgIcon(parent, name, x, y, size, color);
}
function pLogo(parent, name, x, y, size, color) {
  var p = LOGO_PATHS[name];
  if (!p) throw new Error('missing logo ' + name);
  var c = color || LOGO_COLOR[name] || '#FAFAFA';
  var s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 24 24"><path fill="' + c + '" d="' + p + '"/></svg>';
  var n = figma.createNodeFromSvg(s);
  parent.appendChild(n);
  n.x = x; n.y = y; n.name = 'logo/' + name; n.fills = []; n.clipsContent = false;
  return n;
}
function pLogoBox(parent, name, x, y, size, o) {
  o = o || {};
  var f = card(parent, x, y, size, size, { fill: o.fill || '#141414', border: o.border || '#242424', r: o.r === undefined ? Math.round(size * 0.24) : o.r });
  var ls = o.logoSize || Math.round(size * 0.58);
  pLogo(f, name, Math.round((size - ls) / 2), Math.round((size - ls) / 2), ls, o.color);
  f.name = 'logo-tile/' + name;
  return f;
}
function pMonoBox(parent, initials, x, y, size, o) {
  o = o || {};
  var f = card(parent, x, y, size, size, { fill: o.fill || '#141414', border: o.border || '#242424', r: o.r === undefined ? Math.round(size * 0.24) : o.r });
  var fs = o.fs || Math.round(size * 0.38);
  var lh = Math.round(fs * 1.25);
  pTxt(f, 0, Math.round((size - lh) / 2), initials, { size: fs, lh: lh, fw: 'sb', color: o.color || C.ink, w: size, align: 'CENTER' });
  f.name = 'mono/' + initials;
  return f;
}

/* ---------- surfaces, buttons, chips ---------- */
function pGrad(node, c1, c2) {
  var a = hex(c1), b = hex(c2);
  node.fills = [{ type: 'GRADIENT_LINEAR', gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [
    { position: 0, color: { r: a.r, g: a.g, b: a.b, a: 1 } },
    { position: 1, color: { r: b.r, g: b.g, b: b.b, a: 1 } }
  ] }];
}
function pWsTile(parent, x, y, size, initials, c1, c2, o) {
  o = o || {};
  var f = card(parent, x, y, size, size, { fill: '#141414', border: false, r: o.r === undefined ? Math.round(size * 0.26) : o.r });
  pGrad(f, c1 || '#4F6BED', c2 || '#8B5CF6');
  f.strokes = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1, a: 0.16 } }];
  f.strokeWeight = 1; f.strokeAlign = 'INSIDE'; f.clipsContent = false;
  var fs = o.fs || Math.round(size * 0.36), lh = Math.round(fs * 1.25);
  pTxt(f, 0, Math.round((size - lh) / 2), initials, { size: fs, lh: lh, fw: 'sb', color: '#FFFFFF', w: size, align: 'CENTER' });
  return f;
}
function pAvatar(parent, x, y, size, initials, o) {
  o = o || {};
  var e = circle(parent, x, y, size, o.bg || '#1F1F1F', o.border || null);
  if (o.grad) pGrad(e, o.grad[0], o.grad[1]);
  if (o.grad) { e.strokes = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1, a: 0.16 } }]; e.strokeWeight = 1; e.strokeAlign = 'INSIDE'; }
  var fs = o.fs || Math.max(11, Math.round(size * 0.36));
  var lh = Math.round(fs * 1.25);
  pTxt(parent, x, Math.round(y + (size - lh) / 2), initials, { size: fs, lh: lh, fw: 'sb', color: o.fg || C.ink, w: size, align: 'CENTER' });
  if (o.presence) {
    var d = Math.max(9, Math.round(size * 0.3));
    circle(parent, x + size - d - 1, y + size - d - 1, d + 2, o.presenceBg || '#000000');
    circle(parent, x + size - d, y + size - d, d, o.presence);
  }
  return e;
}
function pChip(parent, x, y, label, tone, icon, o) {
  o = o || {};
  var h = o.h || 24;
  var size = Math.max(11, o.size || 11);
  var lh = o.lh || 16;
  var iconSize = o.iconSize || 14;
  var gap = o.gap === undefined ? 6 : o.gap;
  var st = ST[tone] || null;
  var color = st ? st.c : (tone || C.cancelled);
  var bg = st ? st.bg : mix(color, C.card, 0.12);
  var bd = st ? st.bd : mix(color, C.card, 0.3);
  var padL = icon ? 7 : 9, padR = icon ? 10 : 9;
  var f = card(parent, x, y, 10, h, { fill: o.fill || bg, border: o.border || bd, r: h / 2 });
  var ic = icon ? pIcon(f, icon, 0, 0, iconSize, o.iconColor || color) : null;
  var t = pTxt(f, 0, 0, label, { size: size, lh: lh, fw: o.fw || 'sb', color: color });
  var tw = Math.ceil(t.width);
  var contentW = (ic ? iconSize + gap : 0) + tw;
  var w = o.w ? Math.max(o.w, contentW + padL + padR) : contentW + padL + padR;
  f.resize(Math.ceil(w), h);
  var sx = Math.round((Math.ceil(w) - contentW) / 2);
  if (ic) ic.x = sx;
  t.x = sx + (ic ? iconSize + gap : 0);
  t.y = Math.round((h - lh) / 2);
  f.name = 'chip/' + label;
  return f;
}
function pTag(parent, x, y, label, o) {
  o = o || {};
  var h = o.h || 20;
  var size = Math.max(11, o.size || 11);
  var lh = 16;
  var f = card(parent, x, y, 10, h, { fill: o.fill || C.sunken, border: o.border || C.hair, r: o.r === undefined ? 6 : o.r });
  var t = pTxt(f, 0, Math.round((h - lh) / 2), label, { size: size, lh: lh, fw: o.fw || 'm', mono: o.mono, color: o.color || C.ink2 });
  var w = o.w ? Math.max(o.w, Math.ceil(t.width) + 12) : Math.ceil(t.width) + 12;
  f.resize(w, h);
  t.x = Math.round((w - t.width) / 2);
  f.name = 'tag/' + label;
  return f;
}
function pBtn(parent, x, y, label, o) {
  o = o || {};
  var variant = o.v || 'secondary';
  var h = o.h || 32;
  var size = o.size || (h >= 36 ? 13 : 12);
  var lh = o.lh || (h >= 36 ? 20 : 16);
  var iconSize = o.iconSize || 16;
  var gap = o.gap === undefined ? 6 : o.gap;
  var padX = o.padX !== undefined ? o.padX : (h >= 40 ? 16 : h >= 36 ? 14 : 12);
  var bg = variant === 'primary' ? C.ink : variant === 'dangerSolid' ? C.failed : variant === 'disabled' ? C.inset : variant === 'ghost' ? null : variant === 'danger' ? '#1A1011' : C.card;
  var bd = variant === 'primary' ? C.ink : variant === 'dangerSolid' ? C.failed : variant === 'disabled' ? '#1F1F1F' : variant === 'ghost' ? null : variant === 'danger' ? '#6E3535' : C.strong;
  var fg = variant === 'primary' ? '#0A0A0A' : variant === 'dangerSolid' ? '#1A0505' : variant === 'disabled' ? C.disabled : variant === 'danger' ? C.failed : variant === 'ghost' ? C.ink2 : C.ink;
  var f = card(parent, x, y, 10, h, { fill: bg, border: bd, r: o.r === undefined ? (h >= 36 ? 10 : 8) : o.r });
  var ic = o.icon ? pIcon(f, o.icon, 0, 0, iconSize, o.iconColor || fg) : null;
  var t = pTxt(f, 0, 0, label, { size: size, lh: lh, fw: o.fw || 'sb', color: fg });
  var tw = Math.ceil(t.width);
  var contentW = (ic ? iconSize + gap : 0) + tw;
  var minW = (o.w || 0);
  var w = Math.max(minW, contentW + padX * 2);
  f.resize(w, h);
  var sx = Math.round((w - contentW) / 2);
  if (ic) ic.x = sx;
  t.x = sx + (ic ? iconSize + gap : 0);
  t.y = Math.round((h - lh) / 2);
  f.name = 'btn/' + label;
  return f;
}
function pLogoBtn(parent, x, y, label, logo, o) {
  o = o || {};
  var variant = o.v || 'secondary';
  var h = o.h || 32, size = o.size || 12, lh = 16, gap = 6, padX = 12;
  var bg = variant === 'primary' ? C.ink : variant === 'ghost' ? null : C.card;
  var bd = variant === 'primary' ? C.ink : variant === 'ghost' ? null : C.strong;
  var fg = variant === 'primary' ? '#0A0A0A' : C.ink;
  var f = card(parent, x, y, 10, h, { fill: bg, border: bd, r: o.r === undefined ? 8 : o.r });
  var lc = variant === 'primary' ? '#0A0A0A' : (LOGO_COLOR[logo] || C.ink);
  var lg = pLogo(f, logo, 0, 0, 16, o.logoColor || lc);
  var t = pTxt(f, 0, 0, label, { size: size, lh: lh, fw: 'sb', color: fg });
  var contentW = 16 + gap + Math.ceil(t.width);
  var w = Math.max(o.w || 0, contentW + padX * 2);
  f.resize(w, h);
  var sx = Math.round((w - contentW) / 2);
  lg.x = sx; t.x = sx + 16 + gap; t.y = Math.round((h - lh) / 2);
  f.name = 'btn/' + label;
  return f;
}
function pIconBtn(parent, x, y, name, o) {
  o = o || {};
  var size = o.size || 32;
  var ic = o.iconSize || 16;
  var state = o.state || 'idle';
  var fill = o.fill !== undefined ? o.fill : (state === 'active' ? '#1A1A1A' : state === 'hover' ? '#141414' : null);
  var border = o.border !== undefined ? o.border : (state === 'active' ? C.strong : state === 'hover' ? '#242424' : false);
  var f = card(parent, x, y, size, size, { fill: fill, border: border, r: o.r === undefined ? 8 : o.r });
  pIcon(f, name, Math.round((size - ic) / 2), Math.round((size - ic) / 2), ic, state === 'idle' ? (o.color || C.ink2) : C.ink);
  f.name = 'iconbtn/' + name;
  return f;
}
function pKbd(parent, x, y, label, o) {
  o = o || {};
  var h = o.h || 20;
  var size = Math.max(11, o.size || 11);
  var lh = 14;
  var f = card(parent, x, y, 10, h, { fill: o.fill || C.inset, border: o.border || C.strong, r: 5 });
  var t = pTxt(f, 0, Math.round((h - lh) / 2), label, { size: size, lh: lh, mono: true, color: o.color || C.ink2 });
  var w = o.w || Math.max(22, Math.ceil(t.width) + 12);
  f.resize(w, h);
  t.x = Math.round((w - t.width) / 2);
  f.name = 'kbd/' + label;
  return f;
}
function pField(parent, x, y, w, val, o) {
  o = o || {};
  var h = o.h || 36;
  var size = o.size || 12;
  var lh = o.lh || 16;
  if (o.focus) {
    var ring = card(parent, x - 3, y - 3, w + 6, h + 6, { fill: null, border: C.focus, r: (o.r || (h >= 36 ? 10 : 8)) + 3 });
    ring.opacity = 0.5;
  }
  var f = card(parent, x, y, w, h, { fill: o.fill || C.sunken, border: o.focus ? C.focus : (o.border || C.strong), r: o.r === undefined ? (h >= 36 ? 10 : 8) : o.r });
  var tx = 12;
  if (o.icon) { pIcon(f, o.icon, 11, Math.round((h - 15) / 2), 15, o.iconColor || C.muted); tx = 33; }
  pTxt(f, tx, Math.round((h - lh) / 2), val, { size: size, lh: lh, mono: o.mono, color: o.placeholder ? C.muted : (o.color || C.ink) });
  if (o.right) pTxt(f, 0, Math.round((h - 14) / 2), o.right, { size: 11, lh: 14, color: C.muted, w: w - 12, align: 'RIGHT' });
  if (o.chevron) pIcon(f, 'chevron-down', w - 25, Math.round((h - 14) / 2), 14, C.muted);
  if (o.check) pIcon(f, 'check-circle', w - 28, Math.round((h - 15) / 2), 15, C.success);
  f.name = o.name || ('field/' + val);
  return f;
}
function pToggle(parent, x, y, on) {
  var w = 36, h = 20;
  var f = card(parent, x, y, w, h, { fill: on ? C.ink : C.sunken, border: on ? C.ink : C.strong, r: 10 });
  circle(f, on ? w - 17 : 3, 3, 14, on ? '#0A0A0A' : C.muted);
  f.name = 'toggle/' + (on ? 'on' : 'off');
  return f;
}
function pCheck(parent, x, y, checked) {
  var d = 16;
  var f = card(parent, x, y, d, d, { fill: checked ? C.ink : C.sunken, border: checked ? C.ink : C.strong, r: 4 });
  if (checked) pIcon(f, 'check', 2, 2, 12, '#0A0A0A');
  return f;
}
function pLink(parent, x, y, label, o) {
  o = o || {};
  var size = o.size || 12;
  var t = pTxt(parent, x, y, label, { size: size, lh: o.lh || 16, fw: o.fw || 'sb', color: o.color || C.ink2 });
  return t;
}
function pLinkIcon(parent, x, y, label, icon, o) {
  o = o || {};
  var size = o.size || 12;
  var lh = 16;
  var ic = pIcon(parent, icon, x, y + Math.round((lh - 13) / 2), 13, o.iconColor || o.color || C.muted);
  var t = pTxt2(parent, x + 19, y, label, o);
  return t;
}
function pTxt2(parent, x, y, label, o) { return pTxt(parent, x, y, label, { size: o.size || 12, lh: o.lh || 16, fw: o.fw || 'm', color: o.color || C.ink2 }); }

/* ---------- segmented ---------- */
function pSeg(parent, x, y, opts, active, ow, o) {
  o = o || {};
  ow = ow || 46;
  var h = o.h || 32;
  var w = opts.length * ow + 4;
  var f = card(parent, x, y, w, h, { fill: C.sunken, border: C.hair, r: 8 });
  for (var i = 0; i < opts.length; i++) {
    var lab = typeof opts[i] === 'string' ? opts[i] : opts[i].label;
    var on = (typeof active === 'string' ? lab === active : i === active);
    var seg = card(f, 2 + i * ow, 2, ow, h - 4, { fill: on ? C.raised : null, border: on ? C.strong : false, r: 6 });
    pTxt(seg, 0, Math.round((h - 4 - 16) / 2), lab, { size: 11, lh: 16, fw: on ? 'sb' : 'm', color: on ? C.ink : C.muted, w: ow, align: 'CENTER' });
  }
  f.name = 'segmented';
  return f;
}

/* ---------- App Chrome shell (v2, 11px floor) ---------- */
function pNavRow(s, label, iconName, count, y, active) {
  var f = card(s, 8, y, 196, 30, { fill: active ? '#121212' : null, border: active ? '#242424' : false, r: 7 });
  if (active) rect(f, 0, 8, 2, 14, C.ink, { r: 1 });
  pIcon(f, iconName, 11, 7.5, 15, active ? C.ink : C.muted);
  pTxt(f, 36, 7, label, { size: 12, lh: 16, fw: active ? 'm' : 'r', color: active ? C.ink : C.ink2 });
  if (count) pTxt(f, 0, 7, String(count), { size: 11, lh: 16, color: active ? C.ink2 : C.muted, w: 180, align: 'RIGHT', mono: true });
  return f;
}
function pSidebar(root, active) {
  var s = card(root, 0, 0, 212, 900, { fill: C.sunken, border: false, r: 0 });
  vline(s, 211, 0, 900, C.hair);
  brandMark(s, 16, 17, 22, C.ink);
  pTxt(s, 45, 17, 'cadelora', { size: 15.5, lh: 20, fw: 'b', color: C.ink, ls: -0.35 });
  pIcon(s, 'chevrons-up-down', 182, 21, 13, C.disabled);
  hline(s, 0, 55, 212, C.hair);
  pEyebrow(s, 20, 72, 'Workspace', { size: 11, lh: 16, ls: 0.8 });
  var items = [
    ['Runs', 'play-circle', '1,284'], ['Actions', 'alert-circle', '7'], ['Schedules', 'calendar', '9'],
    ['Batches', 'layers', '2'], ['Queues', 'list', '6'], ['Workers', 'server', '14'], ['Sandboxes', 'box', '3']
  ];
  var y = 94;
  for (var i = 0; i < items.length; i++) { pNavRow(s, items[i][0], items[i][1], items[i][2], y, active === items[i][0]); y += 34; }
  pEyebrow(s, 20, y + 12, 'Manage', { size: 11, lh: 16, ls: 0.8 });
  y += 34;
  var items2 = [['Notifications', 'bell', '3'], ['Usage & billing', 'credit-card', ''], ['Settings', 'sliders', '']];
  for (var j = 0; j < items2.length; j++) { pNavRow(s, items2[j][0], items2[j][1], items2[j][2], y, active === items2[j][0]); y += 34; }
  hline(s, 0, 792, 212, C.hair);
  var foot = [['Status', 'pulse', true], ['Docs', 'book', true]];
  var fy = 808;
  for (var k = 0; k < foot.length; k++) {
    pIcon(s, foot[k][1], 18, fy + 7, 16, C.ink2);
    var ft = pTxt(s, 44, fy + 6, foot[k][0], { size: 12, lh: 16, color: C.ink2 });
    if (foot[k][2]) pIcon(s, 'arrow-up-right', 44 + Math.round(ft.width) + 8, fy + 9, 11, C.muted);
    fy += 30;
  }
  pIcon(s, 'moon', 18, fy + 7, 16, C.ink2);
  pTxt(s, 44, fy + 6, 'Dark', { size: 12, lh: 16, color: C.ink2 });
  pKbd(s, 158, fy + 5, '⌘L', { h: 20, size: 11 });
  s.name = 'Sidebar';
  return s;
}
function pTopbar(root, o) {
  o = o || {};
  var t = card(root, 212, 0, 1228, 56, { fill: C.bg, border: false, r: 0 });
  var hl = rect(t, 0, 0, 1228, 1, '#FFFFFF'); hl.opacity = 0.04;
  hline(t, 0, 55, 1228, C.hair);
  var ws = o.ws || {};
  var wsbg = card(t, 24, 10, 174, 36, { fill: ws.active ? '#161616' : null, border: ws.active ? C.strong : false, r: 8 });
  pWsTile(wsbg, 5, 5, 26, 'AP', '#4F6BED', '#8B5CF6', { fs: 11 });
  pTxt(wsbg, 39, 10, 'Acme Production', { size: 12, lh: 16, fw: 'sb', color: C.ink });
  pIcon(wsbg, ws.active ? 'chevron-up' : 'chevron-down', 154, 11, 14, ws.active ? C.ink : C.muted);
  vline(t, 208, 16, 24, '#1F1F1F');
  var crumbs = o.crumbs || [{ label: 'Runs', icon: 'play-circle' }];
  var cx = 222;
  for (var i = 0; i < crumbs.length; i++) {
    var c = crumbs[i]; var last = i === crumbs.length - 1;
    if (c.icon) { pIcon(t, c.icon, cx, 20, 15, last ? C.ink2 : C.disabled); cx += 21; }
    var ct = pTxt(t, cx, 19, c.label, { size: c.mono ? 11 : 12, lh: 18, fw: last ? 'sb' : 'r', color: last ? C.ink : C.ink2, mono: c.mono });
    cx += Math.round(ct.width) + 9;
    if (!last) { pIcon(t, 'chevron-right', cx, 22, 12, '#4A4A4A'); cx += 18; }
  }
  var sr = o.search || {};
  var sb = card(t, 612, 12, 284, 32, { fill: sr.active ? C.inset : C.card, border: sr.active ? '#3A3A3A' : '#1E1E1E', r: 8 });
  if (sr.focus) { var ring = card(t, 609, 9, 290, 38, { fill: null, border: C.focus, r: 10 }); ring.opacity = 0.4; }
  pIcon(sb, 'search', 10, 8, 15, sr.active ? C.ink : C.muted);
  if (sr.text) {
    var st = pTxt(sb, 32, 8, sr.text, { size: 12, lh: 16, fw: 'm', color: C.ink });
    if (sr.caret) rect(sb, 32 + Math.round(st.width) + 2, 9, 1.5, 14, C.ink);
    pKbd(sb, 240, 6, 'esc', { w: 34, h: 20 });
  } else {
    pTxt(sb, 32, 8, sr.placeholder || 'Search or jump to...', { size: 12, lh: 16, color: C.muted });
    pKbd(sb, 240, 6, '⌘K', { w: 34, h: 20 });
  }
  var env = o.env || {};
  var ep = card(t, 904, 12, 156, 32, { fill: env.hover ? '#121212' : C.card, border: env.hover ? '#242424' : '#1E1E1E', r: 8 });
  circle(ep, 8, 10, 12, C.success).opacity = 0.16;
  circle(ep, 11, 13, 6, C.success);
  pTxt(ep, 24, 8, 'production', { size: 12, lh: 16, fw: 'sb', color: C.ink });
  pTxt(ep, 97, 9, 'US East', { size: 11, lh: 14, color: C.muted });
  pIcon(ep, 'chevron-down', 133, 9, 13, C.muted);
  pIconBtn(t, 1070, 12, 'help-circle', { state: o.helpState || 'idle' });
  var bell = o.bell || {};
  var bb = pIconBtn(t, 1110, 12, 'bell', { state: bell.active ? 'active' : 'idle' });
  if (bell.count) {
    var str = String(bell.count), bw = str.length > 1 ? 21 : 17;
    var bdg = card(bb, 32 - bw, 1, bw, 17, { fill: C.ink, border: '#000000', r: 8.5, bw: 1.5 });
    pTxt(bdg, 0, 1, str, { size: 11, lh: 14, fw: 'b', color: '#0A0A0A', w: bw, align: 'CENTER' });
  }
  vline(t, 1154, 16, 24, '#1F1F1F');
  var av = o.avatar || {};
  var ab = card(t, 1168, 12, 32, 32, { fill: av.active ? '#161616' : null, border: av.active ? C.strong : false, r: 9 });
  pAvatar(ab, 2, 2, 28, 'MO', { grad: ['#5B7CFA', '#A855F7'], presence: C.success, fs: 11 });
  t.name = 'Topbar';
  return t;
}
function pShell(root, active, crumbs, o) {
  o = o || {};
  pSidebar(root, active);
  pTopbar(root, { crumbs: crumbs, bell: o.bell || { count: 3 }, ws: o.ws, search: o.search, env: o.env });
}

/* ---------- page header + tabs ---------- */
function pHeader(root, o) {
  o = o || {};
  var y = o.y || 72;
  if (o.back) {
    pIcon(root, 'arrow-left', 236, 68, 14, C.ink2);
    pTxt(root, 256, 66, o.back, { size: 12, lh: 16, fw: 'm', color: C.ink2 });
    y = o.y || 88;
  }
  pTxt(root, 236, y, o.title, { size: o.size || 24, lh: o.lh || 32, fw: 'sb', color: C.ink, ls: -0.4 });
  if (o.sub) pTxt(root, 236, y + 34, o.sub, { size: 13, lh: 20, color: C.ink2, w: o.subW || 900 });
  if (o.actions && o.actions.length) {
    var made = [];
    for (var i = 0; i < o.actions.length; i++) {
      var b = o.actions[i];
      made.push(pBtn(root, 0, y + 2, b.label, { v: b.v, icon: b.icon, h: 32, w: b.w, size: 12, danger: b.danger }));
    }
    var total = 0;
    for (var j = 0; j < made.length; j++) total += made[j].width + (j ? 8 : 0);
    var ax = 1412 - total;
    for (var k = 0; k < made.length; k++) { made[k].x = ax; ax += made[k].width + 8; }
  }
  return y + 68;
}
function pTabs(root, items, active, y) {
  y = y === undefined ? 136 : y;
  var x = 236;
  for (var i = 0; i < items.length; i++) {
    var it = typeof items[i] === 'string' ? { label: items[i] } : items[i];
    var on = it.label === active;
    var t = pTxt(root, x, y, it.label, { size: 12, lh: 16, fw: on ? 'sb' : 'm', color: on ? C.ink : C.ink2 });
    var tw = Math.round(t.width);
    if (it.count !== undefined) {
      var badge = pChip(root, x + tw + 7, y - 1, String(it.count), on ? 'unknown' : 'cancelled', null, {
        h: 18, size: 11, lh: 14, padX: 0, w: 22,
        fill: on ? C.raised : '#0F0F0F', border: on ? C.strong : '#1E1E1E'
      });
      badge.resize(Math.max(22, badge.width), 18);
      tw += 7 + badge.width;
    }
    if (on) rect(root, x, y + 22, tw, 2, C.ink, { r: 1 });
    x += tw + 26;
  }
  hline(root, 236, y + 24, 1176, C.hair);
  return y + 42;
}
var SETTINGS_TABS = ['General', 'Members', 'Roles & permissions', 'API keys', 'Webhooks', 'SSO', 'Data & privacy', 'Audit log'];
var BILLING_TABS = ['Usage', 'Invoices', 'Spend limit', 'Payment'];

/* ---------- cards, tables, misc ---------- */
function pMetric(root, x, y, w, label, value, sub, o) {
  o = o || {};
  var h = o.h || 92;
  var f = card(root, x, y, w, h, { fill: C.card, border: C.hair, r: 10 });
  pTxt(f, 16, 12, label, { size: 11, lh: 16, fw: 'm', color: C.muted });
  pTxt(f, 16, 31, value, { size: o.vs || 24, lh: 30, fw: 'sb', color: o.color || C.ink, ls: -0.2 });
  if (sub) pTxt(f, 16, h - 24, sub, { size: 11, lh: 16, color: C.muted, w: w - 32 });
  if (o.chip) { var cp = pChip(f, 0, 14, o.chip[0], o.chip[1], o.chip[2], { h: 24 }); cp.x = w - 16 - cp.width; }
  return f;
}
function pTableHead(parent, cols, h, y) {
  h = h || 36; y = y || 0;
  var f = card(parent, 0, y, parent.width, h, { fill: C.sunken, border: false, r: 0 });
  hline(parent, 0, y + h, parent.width, C.hair);
  for (var i = 0; i < cols.length; i++) {
    var c = cols[i];
    if (!c.label) continue;
    pTxt(parent, c.x, y + Math.round((h - 16) / 2), c.label, {
      size: 11, lh: 16, fw: 'sb', color: C.muted,
      w: c.align === 'RIGHT' ? c.w || 100 : undefined, align: c.align
    });
  }
  return f;
}
function pCallout(parent, x, y, w, h, tone, icon, title, body, o) {
  o = o || {};
  var st = ST[tone] || ST.info;
  var f = card(parent, x, y, w, h, { fill: o.fill || st.bg, border: o.border || st.bd, r: o.r === undefined ? 10 : o.r });
  pIcon(f, icon || st.icon, 16, 16, 18, o.color || st.c);
  if (title) pTxt(f, 44, 12, title, { size: 13, lh: 18, fw: 'sb', color: C.ink });
  if (body) pTxt(f, 44, title ? 32 : 12, body, { size: 12, lh: 18, color: C.ink2, w: w - 64 });
  return f;
}
function pModal(root, x, y, w, h, o) {
  o = o || {};
  var f = card(root, x, y, w, h, { fill: o.fill || C.card, border: o.border || C.strong, r: 14 });
  f.effects = [
    { type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.55 }, offset: { x: 0, y: 24 }, radius: 60, spread: 0, visible: true, blendMode: 'NORMAL' },
    { type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.35 }, offset: { x: 0, y: 4 }, radius: 12, spread: 0, visible: true, blendMode: 'NORMAL' }
  ];
  var hl = rect(f, 1, 0, w - 2, 1, '#FFFFFF'); hl.opacity = 0.06;
  f.name = o.name || 'Dialog';
  return f;
}
function pDrawer(root, w, o) {
  o = o || {};
  var f = card(root, 1440 - w, 0, w, 900, { fill: C.card, border: C.strong, r: 0 });
  f.strokes = [{ type: 'SOLID', color: hex(C.strong) }];
  f.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.55 }, offset: { x: -12, y: 0 }, radius: 48, spread: 0, visible: true, blendMode: 'NORMAL' }];
  f.name = o.name || 'Drawer';
  return f;
}
function pScrim(root, op, x, y, w, h) {
  var f = rect(root, x === undefined ? 0 : x, y === undefined ? 0 : y, w === undefined ? 1440 : w, h === undefined ? 900 : h, '#000000');
  f.opacity = op === undefined ? 0.72 : op;
  f.name = 'Scrim';
  return f;
}
function pToast(root, msg, tone, icon, o) {
  o = o || {};
  var w = o.w || 620;
  var st = ST[tone] || ST.info;
  var f = card(root, (1440 - w) / 2, 832, w, 48, { fill: '#121212', border: C.strong, r: 10 });
  f.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.5 }, offset: { x: 0, y: 12 }, radius: 32, spread: 0, visible: true, blendMode: 'NORMAL' }];
  pIcon(f, icon || st.icon, 16, 15, 18, st.c);
  pTxt(f, 44, 15, msg, { size: 12, lh: 18, color: C.ink, w: w - 140 });
  if (o.action) pTxt(f, w - 84, 15, o.action, { size: 12, lh: 18, fw: 'sb', color: C.ink2 });
  f.name = 'Toast';
  return f;
}
function pStepper(root, steps, activeIdx, y) {
  var x = 236;
  for (var i = 0; i < steps.length; i++) {
    var done = i < activeIdx, on = i === activeIdx;
    var c = card(root, x, y, 26, 26, { fill: on ? C.ink : C.sunken, border: on ? C.ink : (done ? C.success : C.strong), r: 13 });
    if (done) pIcon(c, 'check', 6, 6, 14, C.success);
    else pTxt(c, 0, 5, String(i + 1), { size: 11, lh: 16, fw: 'sb', color: on ? '#0A0A0A' : C.muted, w: 26, align: 'CENTER' });
    pTxt(root, x + 36, y + 5, steps[i], { size: 12, lh: 16, fw: on ? 'sb' : 'r', color: on ? C.ink : (done ? C.ink2 : C.muted) });
    x += 36 + steps[i].length * 6.6 + 34;
    if (i < steps.length - 1) hline(root, x - 28, y + 13, 18, C.strong);
  }
  return x;
}
function pDivider(parent, x, y, w, color) { return hline(parent, x, y, w, color || C.hair); }
function pCopyField(parent, x, y, w, h, label, value, o) {
  o = o || {};
  var f = card(parent, x, y, w, h, { fill: o.fill || C.sunken, border: o.border || C.hair, r: 8 });
  pTxt(f, 14, 10, label, { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
  pTxt(f, 14, 30, value, { size: 12, lh: 18, mono: true, color: C.ink, w: w - 60 });
  pIconBtn(f, w - 40, Math.round((h - 28) / 2), 'copy', { size: 28, iconSize: 15 });
  return f;
}
function pToastTone(tone) { return ST[tone] || ST.info; }
