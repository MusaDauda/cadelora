/* Page 20 — App Chrome: shared helpers (extends design/figma-prelude.js) */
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

var BRAND = {
  claude: '<g stroke="#D97757" stroke-width="2.1" stroke-linecap="round" fill="none"><path d="M12 3.2v17.6M3.2 12h17.6M5.8 5.8l12.4 12.4M18.2 5.8L5.8 18.2"/><path d="M12 3.2v4M12 16.8v4M3.2 12h4M16.8 12h4" stroke-width="2.6"/></g>',
  openai: '<g fill="none" stroke="#FAFAFA" stroke-width="1.7"><ellipse cx="12" cy="7.4" rx="3.1" ry="5.4"/><ellipse cx="12" cy="7.4" rx="3.1" ry="5.4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="7.4" rx="3.1" ry="5.4" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1.4" fill="#FAFAFA" stroke="none"/></g>',
  github: '<path fill="#FAFAFA" d="M12 .6C5.7.6.6 5.7.6 12c0 5.1 3.3 9.4 7.8 10.9.6.1.8-.2.8-.6v-2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.2-1.3-5.2-5.7 0-1.3.4-2.3 1.2-3.1-.1-.3-.5-1.5.1-3 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.5.2 2.7.1 3 .7.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.2 5.7.4.4.8 1.1.8 2.1v3.2c0 .3.2.7.8.6A11.4 11.4 0 0 0 23.4 12C23.4 5.7 18.3.6 12 .6z"/>',
  google: '<path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.4z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.4 13.9a6 6 0 0 1 0-3.8V7.5H3.1a10 10 0 0 0 0 9l3.3-2.6z"/><path fill="#EA4335" d="M12 6.1c1.5 0 2.8.5 3.8 1.5l2.9-2.9A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.9 5.5l3.3 2.6C7.2 7.8 9.4 6.1 12 6.1z"/>',
  microsoft: '<rect x="2" y="2" width="9" height="9" fill="#F25022"/><rect x="13" y="2" width="9" height="9" fill="#7FBA00"/><rect x="2" y="13" width="9" height="9" fill="#00A4EF"/><rect x="13" y="13" width="9" height="9" fill="#FFB900"/>',
  slack: '<rect x="10.4" y="2" width="3.2" height="8.4" rx="1.6" fill="#36C5F0"/><rect x="13.6" y="10.4" width="8.4" height="3.2" rx="1.6" fill="#2EB67D"/><rect x="10.4" y="13.6" width="3.2" height="8.4" rx="1.6" fill="#ECB22E"/><rect x="2" y="10.4" width="8.4" height="3.2" rx="1.6" fill="#E01E5A"/>',
  figma: '<path fill="#F24E1E" d="M8.5 2H12v6.7H8.5a3.35 3.35 0 1 1 0-6.7z"/><path fill="#FF7262" d="M12 2h3.5a3.35 3.35 0 1 1 0 6.7H12V2z"/><path fill="#A259FF" d="M12 8.7h3.5a3.35 3.35 0 1 1 0 6.7H12V8.7z"/><path fill="#1ABCFE" d="M8.5 8.7H12v6.7H8.5a3.35 3.35 0 1 1 0-6.7z"/><path fill="#0ACF83" d="M8.5 15.4H12v3.3a3.35 3.35 0 1 1-3.5-3.3z"/>',
  vercel: '<path fill="#FAFAFA" d="M12 3l10 17.5H2L12 3z"/>',
  linear: '<circle cx="12" cy="12" r="9.2" fill="none" stroke="#FAFAFA" stroke-width="1.7"/><path d="M4.6 14.6l4.8 4.8M4.1 11.2l8.7 8.7M5.1 7.8l11.1 11.1M7.6 5.1l11.3 11.3" stroke="#FAFAFA" stroke-width="1.5" stroke-linecap="round"/>',
  stripe: '<rect x="2" y="2" width="20" height="20" rx="5" fill="#635BFF"/><path fill="#fff" d="M12.3 10.2c-1.6-.5-2.2-.8-2.2-1.4 0-.5.4-.8 1.2-.8 1 0 2 .3 3 .8V6.3a8 8 0 0 0-3-.5c-2.5 0-4.2 1.3-4.2 3.3 0 2.2 1.7 3 4 3.7 1.6.5 2 .9 2 1.5s-.5 1-1.4 1c-1.1 0-2.4-.4-3.5-1v2.6c1.1.5 2.3.7 3.5.7 2.6 0 4.4-1.2 4.4-3.4 0-2.3-1.8-3.2-3.8-3.8z"/>',
  notion: '<rect x="2" y="2" width="20" height="20" rx="4" fill="#FAFAFA"/><path fill="#0A0A0A" d="M7 17V7l2.2-.3 5 7.6V7h2v10l-2 .3-5.2-7.9V17H7z"/>'
};

function gradFill(node, c1, c2) {
  node.fills = [{
    type: 'GRADIENT_LINEAR',
    gradientTransform: [[1, 0, 0], [0, 1, 0]],
    gradientStops: [
      { position: 0, color: { r: hex(c1).r, g: hex(c1).g, b: hex(c1).b, a: 1 } },
      { position: 1, color: { r: hex(c2).r, g: hex(c2).g, b: hex(c2).b, a: 1 } }
    ]
  }];
}

function brandGlyph(parent, name, x, y, size) {
  var body = BRAND[name] || BRAND.claude;
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 24 24">' + body + '</svg>';
  var n = figma.createNodeFromSvg(svg);
  parent.appendChild(n);
  n.x = x; n.y = y; n.name = 'brand/' + name;
  n.fills = []; n.clipsContent = false;
  return n;
}

function logoTile(parent, name, x, y, size, o) {
  o = o || {};
  var pal = {
    claude: ['#1B1411', '#3D2A20'],
    openai: ['#0F0F0F', '#2A2A2A'],
    github: ['#101010', '#262626'],
    google: ['#101010', '#262626'],
    slack: ['#101010', '#262626'],
    figma: ['#101010', '#262626'],
    linear: ['#101010', '#262626'],
    vercel: ['#0F0F0F', '#242424'],
    stripe: ['#12101F', '#2A2550'],
    notion: ['#101010', '#262626']
  };
  var p = pal[name] || ['#111111', '#262626'];
  var f = card(parent, x, y, size, size, { fill: o.fill || p[0], border: o.border || p[1], r: o.r === undefined ? Math.round(size * 0.27) : o.r });
  var gs = Math.round(size * 0.56);
  brandGlyph(f, name, Math.round((size - gs) / 2), Math.round((size - gs) / 2), gs);
  return f;
}

function avatarGrad(parent, x, y, size, initials, c1, c2, o) {
  o = o || {};
  var e = figma.createEllipse();
  parent.appendChild(e);
  e.x = x; e.y = y; e.resize(size, size);
  gradFill(e, c1 || '#5B7CFA', c2 || '#A855F7');
  e.strokes = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1, a: 0.14 } }];
  e.strokeWeight = 1; e.strokeAlign = 'INSIDE';
  var fs = o.fs || Math.round(size * 0.34);
  T(parent, x, y + Math.round((size - fs * 1.36) / 2) - 0.5, initials, { size: fs, fw: 'sb', color: '#FFFFFF', w: size, align: 'CENTER' });
  if (o.presence) {
    var d = Math.round(size * 0.3);
    if (d < 9) d = 9;
    circle(parent, x + size - d - 1, y + size - d - 1, d + 2, '#000000');
    circle(parent, x + size - d, y + size - d, d, o.presence);
  }
  return e;
}

function wsTile(parent, x, y, size, initials, c1, c2, o) {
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
  T(f, 0, Math.round((size - fs * 1.36) / 2) - 0.5, initials, { size: fs, fw: 'sb', color: '#FFFFFF', w: size, align: 'CENTER' });
  return f;
}

function kb(parent, x, y, label, o) {
  o = o || {};
  var h = o.h || 20;
  var w = o.w || Math.max(20, Math.round(label.length * 6.4 + 10));
  var f = card(parent, x, y, w, h, { fill: o.fill || '#141414', border: o.border || '#2C2C2C', r: o.r === undefined ? 5 : o.r });
  T(f, 0, Math.round((h - 10 * 1.36) / 2) - 0.5, label, { size: o.size || 10, mono: true, color: o.color || C.ink2, w: w, align: 'CENTER' });
  return f;
}

function iconBtn(parent, x, y, name, o) {
  o = o || {};
  var state = o.state || 'idle';
  var fill = state === 'active' ? '#1A1A1A' : state === 'hover' ? '#141414' : (o.fill || null);
  var border = state === 'active' ? '#2C2C2C' : state === 'hover' ? '#242424' : (o.border || false);
  var f = card(parent, x, y, o.size || 32, o.size || 32, { fill: fill, border: border, r: 8 });
  var ic = o.iconSize || 16;
  svgIcon(f, name, Math.round(((o.size || 32) - ic) / 2), Math.round(((o.size || 32) - ic) / 2), ic, state === 'idle' ? (o.color || C.ink2) : C.ink);
  return f;
}

function fadeBelowTopbar(root) {
  for (var i = 0; i < 14; i++) {
    var r = rect(root, 212, 56 + i, 1228, 1, '#000000');
    r.opacity = 0.55 * Math.pow(1 - i / 14, 2);
  }
}

function sidebar20(root, active) {
  var s = card(root, 0, 0, 212, 900, { fill: C.sunken, border: false, r: 0 });
  vline(s, 211, 0, 900, C.hair);
  brandMark(s, 16, 17, 22, C.ink);
  T(s, 45, 16, 'cadelora', { size: 15.5, fw: 'b', color: C.ink, ls: -0.35 });
  svgIcon(s, 'chevrons-up-down', 182, 21, 13, '#5A5A5A');
  hline(s, 0, 55, 212, C.hair);
  T(s, 20, 74, 'Workspace', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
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
    navRow20(s, items[i][0], items[i][1], items[i][2], y, active === items[i][0]);
    y += 34;
  }
  T(s, 20, y + 18, 'Manage', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
  y += 38;
  var items2 = [
    ['Notifications', 'bell', '3'],
    ['Usage & billing', 'credit-card', ''],
    ['Settings', 'sliders', '']
  ];
  for (var j = 0; j < items2.length; j++) {
    navRow20(s, items2[j][0], items2[j][1], items2[j][2], y, active === items2[j][0]);
    y += 34;
  }
  hline(s, 0, 792, 212, C.hair);
  var foot = [['Status', 'pulse', true], ['Docs', 'book', true]];
  var fy = 808;
  for (var k = 0; k < foot.length; k++) {
    svgIcon(s, foot[k][1], 18, fy + 1, 16, C.ink2);
    T(s, 44, fy - 1, foot[k][0], { size: 12, color: C.ink2 });
    svgIcon(s, 'arrow-up-right', 44 + Math.round(foot[k][0].length * 6.4) + 8, fy + 3, 11, C.muted);
    fy += 30;
  }
  svgIcon(s, 'moon', 18, fy + 1, 16, C.ink2);
  T(s, 44, fy - 1, 'Dark', { size: 12, color: C.ink2 });
  kb(s, 156, fy, '⌘L', { h: 18, size: 9 });
  return s;
}

function navRow20(s, label, iconName, count, y, active) {
  var f = card(s, 8, y, 196, 30, { fill: active ? '#121212' : null, border: active ? '#242424' : false, r: 7 });
  if (active) rect(f, 0, 8, 2, 14, '#FAFAFA');
  svgIcon(f, iconName, 11, 8, 15, active ? C.ink : '#8A8A8A');
  T(f, 36, 6, label, { size: 12, fw: active ? 'm' : 'r', color: active ? C.ink : C.ink2 });
  if (count) T(f, 0, 8, count, { size: 10, color: active ? C.ink2 : C.muted, w: 180, align: 'RIGHT', mono: true });
  return f;
}

function topbar20(root, o) {
  o = o || {};
  var t = card(root, 212, 0, 1228, 56, { fill: C.bg, border: false, r: 0 });
  var hl = rect(t, 0, 0, 1228, 1, '#FFFFFF'); hl.opacity = 0.04;
  hline(t, 0, 55, 1228, C.hair);

  /* Workspace switcher trigger */
  var ws = o.ws || {};
  var wsbg = card(t, 24, 10, 174, 36, { fill: ws.active ? '#161616' : (ws.hover ? '#111111' : null), border: ws.active ? '#2C2C2C' : (ws.hover ? '#222222' : false), r: 8 });
  wsTile(wsbg, 5, 5, 26, 'AP', '#4F6BED', '#8B5CF6', { fs: 9.5 });
  T(wsbg, 39, 10, 'Acme Production', { size: 12, fw: 'sb', color: C.ink });
  svgIcon(wsbg, ws.active ? 'chevron-up' : 'chevron-down', 154, 12, 14, ws.active ? C.ink : C.muted);
  vline(t, 208, 16, 24, '#1F1F1F');

  /* Breadcrumbs */
  var crumbs = o.crumbs || [{ label: 'Runs', icon: 'play-circle' }];
  var cx = 222;
  for (var i = 0; i < crumbs.length; i++) {
    var c = crumbs[i];
    var last = i === crumbs.length - 1;
    if (c.icon) {
      svgIcon(t, c.icon, cx, 20, 15, last ? C.ink2 : '#6E6E6E');
      cx += 21;
    }
    var ct = T(t, cx, 19, c.label, { size: c.mono ? 11.5 : 12, fw: last ? 'sb' : 'r', color: last ? C.ink : C.ink2, mono: c.mono });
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
  svgIcon(sb, 'search', 10, 8, 15, sr.active ? C.ink : C.muted);
  if (sr.text) {
    var st = T(sb, 32, 8, sr.text, { size: 11.5, fw: 'm', color: C.ink });
    if (sr.caret) rect(sb, 32 + Math.round(st.width) + 2, 9, 1.5, 14, C.ink);
    kb(sb, 240, 6, 'esc', { w: 34 });
  } else {
    T(sb, 32, 8, sr.placeholder || 'Search or jump to…', { size: 11.5, color: C.muted });
    kb(sb, 240, 6, '⌘K', { w: 34 });
  }

  /* Environment selector */
  var env = o.env || {};
  var ep = card(t, 904, 12, 156, 32, { fill: env.hover ? '#121212' : '#0A0A0A', border: env.hover ? '#242424' : '#1E1E1E', r: 8 });
  circle(ep, 8, 10, 12, C.success).opacity = 0.16;
  circle(ep, 11, 13, 6, C.success);
  T(ep, 24, 8, 'production', { size: 11.5, fw: 'sb', color: C.ink });
  T(ep, 97, 9, 'US East', { size: 10.5, color: C.muted });
  svgIcon(ep, 'chevron-down', 133, 10, 13, C.muted);

  /* Help */
  iconBtn(t, 1070, 12, 'help-circle', { state: o.helpState || 'idle' });

  /* Notifications bell */
  var bell = o.bell || {};
  var bb = iconBtn(t, 1110, 12, 'bell', { state: bell.active ? 'active' : 'idle' });
  if (bell.count) {
    var bw = bell.count > 9 ? 20 : 17;
    var bdg = card(bb, 19, 3, bw, 16, { fill: C.ink, border: '#000000', r: 8, bw: 1.5 });
    T(bdg, 0, 2, String(bell.count), { size: 9, fw: 'b', color: '#0A0A0A', w: bw, align: 'CENTER' });
  }

  /* Divider + avatar */
  vline(t, 1154, 16, 24, '#1F1F1F');
  var av = o.avatar || {};
  var ab = card(t, 1168, 12, 32, 32, { fill: av.active ? '#161616' : null, border: av.active ? '#2C2C2C' : false, r: 9 });
  avatarGrad(ab, 2, 2, 28, 'MO', '#5B7CFA', '#A855F7', { presence: C.success, fs: 10.5 });
  if (av.hover) { var abh = card(t, 1168, 12, 32, 32, { fill: null, border: '#242424', r: 9 }); }

  return t;
}

function popover(parent, x, y, w, h, o) {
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

function sectionLabel(parent, x, y, label, o) {
  o = o || {};
  return T(parent, x, y, label, { size: o.size || 9.5, fw: 'sb', color: o.color || C.muted, ls: o.ls === undefined ? 0.85 : o.ls });
}

function pageTitle20(root, title, sub, actions, opts) {
  opts = opts || {};
  T(root, 236, 78, title, { size: 20, fw: 'b', color: C.ink, ls: -0.3 });
  if (sub) T(root, 236, 107, sub, { size: 12, color: C.muted });
  if (actions && actions.length) {
    var x = 1412;
    for (var i = actions.length - 1; i >= 0; i--) {
      var a = actions[i];
      var b = btn(root, x - a.w, 80, a.label, { w: a.w, h: 32, v: a.v || 'secondary', icon: a.icon, size: 11.5 });
      x -= a.w + 8;
    }
  }
}

function tabRow20(root, items, active, y, o) {
  o = o || {};
  var x = 236;
  var total = o.width || 1176;
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    var lab = typeof it === 'string' ? it : it.label;
    var on = lab === active;
    var t = T(root, x, y, lab, { size: 12, fw: on ? 'sb' : 'm', color: on ? C.ink : C.muted });
    var tw = Math.round(t.width);
    if (it.count !== undefined) {
      var cntStr = typeof it.count === 'number' ? String(it.count).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : String(it.count);
      var cw = Math.max(19, Math.round(cntStr.length * 5.8 + 11));
      var cnt = card(root, x + tw + 7, y - 2, cw, 18, { fill: on ? '#1A1A1A' : '#0F0F0F', border: on ? '#2C2C2C' : '#1E1E1E', r: 9 });
      T(cnt, 0, 2, cntStr, { size: 9.5, fw: 'm', color: on ? C.ink : C.muted, w: cw, align: 'CENTER' });
      tw += 7 + cw;
    }
    if (on) rect(root, x, y + 22, tw, 2, C.ink);
    x += tw + 26;
  }
  hline(root, 236, y + 24, total, C.hair);
}

function statusDot(parent, x, y, color, d) {
  d = d || 6;
  circle(parent, x, y, d, color);
}

function searchRow(parent, x, y, w, placeholder, o) {
  o = o || {};
  var h = o.h || 36;
  var f = card(parent, x, y, w, h, { fill: o.fill || '#111111', border: o.border || '#222222', r: 8 });
  svgIcon(f, 'search', 11, Math.round((h - 15) / 2), 15, C.muted);
  T(f, 34, Math.round((h - 11.5 * 1.36) / 2) - 0.5, placeholder, { size: 11.5, color: C.muted });
  if (o.kbd) kb(f, w - 12 - (o.kbdW || 28), Math.round((h - 20) / 2), o.kbd, { w: o.kbdW || 28 });
  return f;
}

function rtext(parent, rightX, y, str, o) {
  o = o || {};
  var t = T(parent, 0, y, str, o);
  t.x = rightX - Math.round(t.width);
  return t;
}

function ctext(parent, cx, y, str, o) {
  o = o || {};
  var t = T(parent, 0, y, str, o);
  t.x = cx - Math.round(t.width / 2);
  return t;
}

ICONS['smartphone'] = '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>';

var ROW_TONE = {
  running: ['#111823', '#2C4466', '#8FB4E8'],
  success: ['#0E1B15', '#1F4D38', '#4CC38A'],
  failed: ['#1D1213', '#5A2A2A', '#F87171'],
  retry: ['#1C1810', '#5A4618', '#E8B84A'],
  queued: ['#101010', '#2C2C2C', '#8A8A8A']
};

function frameBar(parent, x, y, w, h, pct, color, bg) {
  var t = card(parent, x, y, w, h, { fill: bg || '#1E1E1E', border: false, r: h / 2 });
  var fw = Math.round(w * pct / 100);
  if (fw > 0) card(t, 0, 0, fw, h, { fill: color || C.ink, border: false, r: h / 2 });
  return t;
}
