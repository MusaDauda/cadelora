// ---- Cadelora Flow 08 Settings: shared helpers ----
var C = {
  bg: '000000', card: '0A0A0A', sunken: '050505', ink: 'FAFAFA', ink2: 'A6A6A6', muted: '7A7A7A',
  hair: '1A1A1A', strong: '2C2C2C', success: '4CC38A', failed: 'F87171', retry: 'E8B84A',
  running: '8FB4E8', unknown: 'A8A0B8', cancelled: '8A8A8A', focus: '8AB4F8'
};
function hexToRgb(hex) {
  var h = hex.replace('#', '');
  return { r: parseInt(h.substring(0, 2), 16) / 255, g: parseInt(h.substring(2, 4), 16) / 255, b: parseInt(h.substring(4, 6), 16) / 255 };
}
function paint(hex, opacity) {
  return { type: 'SOLID', color: hexToRgb(hex), opacity: opacity === undefined ? 1 : opacity };
}
function mix(a, b, t) {
  var ra = hexToRgb(a), rb = hexToRgb(b);
  function f(v) { var n = Math.round(v * 255); return ('0' + Math.max(0, Math.min(255, n)).toString(16)).slice(-2); }
  return (f(ra.r * (1 - t) + rb.r * t) + f(ra.g * (1 - t) + rb.g * t) + f(ra.b * (1 - t) + rb.b * t)).toUpperCase();
}
function shadow(node) {
  node.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.55 }, offset: { x: 0, y: 18 }, radius: 48, spread: 0, visible: true, blendMode: 'NORMAL' }];
}

var ICONS = {
  'logo': '<path d="M19.2 8.4A8.5 8.5 0 1 0 19.8 15" stroke-width="2.6"/><circle cx="19.6" cy="12.6" r="2.4" fill="CURRENT" stroke="none"/>',
  'play-circle': '<circle cx="12" cy="12" r="9"/><path d="M10 8.4l6 3.6-6 3.6V8.4z"/>',
  'calendar': '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  'layers': '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 12l9 5 9-5"/><path d="M3 16.5l9 5 9-5"/>',
  'list': '<path d="M8 6h13M8 12h13M8 18h13M3.2 6h.01M3.2 12h.01M3.2 18h.01"/>',
  'server': '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
  'credit-card': '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19"/>',
  'sliders': '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  'pulse': '<path d="M3 12h4l2.5-6 4 12 2.5-6h5"/>',
  'book': '<path d="M4 5a2 2 0 012-2h12v16H6a2 2 0 00-2 2V5z"/><path d="M6 19h12"/>',
  'search': '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/>',
  'bell': '<path d="M18 8a6 6 0 10-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9z"/><path d="M10 21h4"/>',
  'chevron-down': '<path d="M6 9l6 6 6-6"/>',
  'check': '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  'x': '<path d="M6 6l12 12M18 6L6 18"/>',
  'alert-triangle': '<path d="M12 3.5L2.5 20h19L12 3.5z"/><path d="M12 9.5v4.5"/><path d="M12 17.2h.01"/>',
  'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  'plus': '<path d="M12 5v14M5 12h14"/>',
  'copy': '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/>',
  'trash': '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
  'key': '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l2 2"/>',
  'webhook': '<circle cx="12" cy="12" r="2"/><path d="M6.5 6.5a7.8 7.8 0 000 11M17.5 6.5a7.8 7.8 0 010 11M3.5 3.5a12 12 0 000 17M20.5 3.5a12 12 0 010 17"/>',
  'users': '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><path d="M16 5a3.5 3.5 0 010 7"/><path d="M18 14.5a6 6 0 013.5 5.5"/>',
  'shield': '<path d="M12 3l8 3v6c0 4.5-3.2 8.2-8 9.5C7.2 20.2 4 16.5 4 12V6l8-3z"/>',
  'external': '<path d="M8 16L16 8M9 8h7v7"/>',
  'refresh': '<path d="M20 11a8 8 0 10-2.3 6.3"/><path d="M20 5v6h-6"/>',
  'more': '<circle cx="5" cy="12" r="1.5" fill="CURRENT" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="CURRENT" stroke="none"/><circle cx="19" cy="12" r="1.5" fill="CURRENT" stroke="none"/>',
  'arrow-left': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  'mail': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
  'lock': '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  'info': '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  'download': '<path d="M12 4v11M7.5 11l4.5 4.5L16.5 11M4 20h16"/>',
  'code': '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
  'globe': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/>',
  'zap': '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
  'check-circle': '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16 9.5"/>',
  'x-circle': '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
  'minus-circle': '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>',
  'ban': '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
  'help-circle': '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 115 0c0 1.5-2.5 2-2.5 4"/><path d="M12 17h.01"/>',
  'send': '<path d="M21 3L10 14"/><path d="M21 3l-7 18-4-7-7-4 18-7z"/>',
  'terminal': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>',
  'eye': '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  'user-plus': '<circle cx="10" cy="8" r="3.5"/><path d="M3 20a7 7 0 0114 0M19 8v6M16 11h6"/>',
  'building': '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h.01M15 7h.01M9 11h.01M15 11h.01M9 15h.01M15 15h.01M10 21v-3h4v3"/>'
};
function icon(parent, name, x, y, size, color, sw) {
  var body = (ICONS[name] || ICONS['info']).replace(/CURRENT/g, '#' + color);
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 24 24"><g fill="none" stroke="#' + color + '" stroke-width="' + (sw || 2) + '" stroke-linecap="round" stroke-linejoin="round">' + body + '</g></svg>';
  var n = figma.createNodeFromSvg(svg);
  n.name = 'Icon/' + name;
  n.fills = [];
  n.clipsContent = false;
  parent.appendChild(n);
  n.x = x; n.y = y;
  return n;
}
function rect(parent, x, y, w, h, fillHex, r, strokeHex, sw) {
  var n = figma.createRectangle();
  n.resize(w, h);
  n.fills = fillHex ? [paint(fillHex)] : [];
  if (r) n.cornerRadius = r;
  if (strokeHex) { n.strokes = [paint(strokeHex)]; n.strokeWeight = sw || 1; n.strokeAlign = 'INSIDE'; }
  parent.appendChild(n);
  n.x = x; n.y = y;
  return n;
}
function frame(parent, name, x, y, w, h, fillHex, r, strokeHex, sw, clip) {
  var n = figma.createFrame();
  n.name = name;
  n.resize(w, h);
  n.fills = fillHex ? [paint(fillHex)] : [];
  if (r) n.cornerRadius = r;
  if (strokeHex) { n.strokes = [paint(strokeHex)]; n.strokeWeight = sw || 1; n.strokeAlign = 'INSIDE'; }
  n.clipsContent = clip === undefined ? true : clip;
  parent.appendChild(n);
  n.x = x; n.y = y;
  return n;
}
function ellipse(parent, x, y, w, h, fillHex, strokeHex, sw) {
  var n = figma.createEllipse();
  n.resize(w, h);
  n.fills = fillHex ? [paint(fillHex)] : [];
  if (strokeHex) { n.strokes = [paint(strokeHex)]; n.strokeWeight = sw || 1; n.strokeAlign = 'INSIDE'; }
  parent.appendChild(n);
  n.x = x; n.y = y;
  return n;
}
function T(parent, str, x, y, size, style, color, opts) {
  opts = opts || {};
  var t = figma.createText();
  var isMono = style === 'Mono' || style === 'Mono Medium' || style === 'Mono Bold';
  var st = style;
  if (isMono) st = style === 'Mono Medium' ? 'Medium' : (style === 'Mono Bold' ? 'Bold' : 'Regular');
  t.fontName = { family: isMono ? 'JetBrains Mono' : 'Inter', style: st };
  t.fontSize = size;
  t.characters = str;
  t.fills = [paint(color)];
  if (opts.ls) t.letterSpacing = { unit: 'PERCENT', value: opts.ls };
  if (opts.lh) t.lineHeight = { unit: 'PERCENT', value: opts.lh };
  if (opts.opacity !== undefined) t.opacity = opts.opacity;
  if (opts.w !== undefined) {
    t.textAutoResize = 'NONE';
    t.resize(opts.w, opts.h !== undefined ? opts.h : size * 1.35);
    t.textAlignHorizontal = opts.align || 'LEFT';
    t.textAlignVertical = 'CENTER';
  } else {
    t.textAutoResize = 'WIDTH_AND_HEIGHT';
  }
  parent.appendChild(t);
  t.x = x; t.y = y;
  return t;
}
function P(parent, str, x, y, w, size, style, color, lh) {
  var t = T(parent, str, x, y, size, style, color, { lh: lh || 150 });
  t.resize(w, 10);
  t.textAutoResize = 'HEIGHT';
  return t;
}
function statusDef(key) {
  var map = {
    success: { c: C.success, icon: 'check-circle' },
    failed: { c: C.failed, icon: 'x-circle' },
    retry: { c: C.retry, icon: 'clock' },
    running: { c: C.running, icon: 'play-circle' },
    unknown: { c: C.unknown, icon: 'help-circle' },
    cancelled: { c: C.cancelled, icon: 'minus-circle' }
  };
  return map[key] || map.cancelled;
}
function chip(parent, x, y, label, statusKey, iconName, opts) {
  opts = opts || {};
  var st = statusDef(statusKey);
  var h = opts.h || 24;
  var c = frame(parent, 'Chip/' + label, x, y, 10, h, mix(C.card, st.c, 0.12), 99, mix(C.card, st.c, 0.32), 1);
  icon(c, iconName || st.icon, 9, (h - 12) / 2, 12, st.c);
  var t = T(c, label, 25, 0, opts.size || 11.5, 'Semi Bold', st.c);
  t.y = (h - t.height) / 2;
  c.resize(25 + t.width + 11, h);
  return c;
}
function tag(parent, x, y, label, opts) {
  opts = opts || {};
  var h = opts.h || 20;
  var c = frame(parent, 'Tag/' + label, x, y, 10, h, C.sunken, 5, C.hair, 1);
  var t = T(c, label, 8, 0, opts.size || 10.5, opts.mono === false ? 'Medium' : 'Mono', opts.color || C.ink2);
  t.y = (h - t.height) / 2;
  c.resize(8 + t.width + 8, h);
  return c;
}
function btn(parent, x, y, w, h, label, variant, opts) {
  opts = opts || {};
  var bg = C.card, stroke = C.strong, fg = C.ink, style = 'Semi Bold';
  if (variant === 'primary') { bg = C.ink; stroke = null; fg = C.card; }
  else if (variant === 'ghost') { bg = null; stroke = null; fg = C.ink2; style = 'Medium'; }
  else if (variant === 'danger') { bg = mix(C.card, C.failed, 0.14); stroke = mix(C.card, C.failed, 0.42); fg = C.failed; }
  else if (variant === 'disabled') { bg = mix(C.card, C.ink, 0.04); stroke = C.hair; fg = C.muted; }
  var b = frame(parent, 'Button/' + label, x, y, w, h, bg, opts.r || 7, stroke, 1);
  T(b, label, 0, 0, opts.size || 12, style, fg, { w: w, h: h, align: 'CENTER' });
  return b;
}
function input(parent, x, y, w, h, value, opts) {
  opts = opts || {};
  var focus = !!opts.focus;
  var b = frame(parent, 'Input', x, y, w, h, opts.bg || C.sunken, 7, focus ? C.focus : C.strong, 1);
  if (focus) {
    var ring = rect(parent, x - 2, y - 2, w + 4, h + 4, null, 9, C.focus, 1);
    ring.opacity = 0.35;
    ring.name = 'Focus ring';
  }
  var padL = 12;
  if (opts.icon) { icon(b, opts.icon, 10, (h - 13) / 2, 13, opts.iconColor || C.muted); padL = 30; }
  T(b, value, padL, 0, opts.mono ? 11.5 : 12, opts.mono ? 'Mono' : 'Regular', opts.placeholder ? C.muted : C.ink, { w: w - padL - (opts.chevron ? 30 : 12), h: h, align: 'LEFT' });
  if (opts.chevron) icon(b, 'chevron-down', w - 24, (h - 13) / 2, 13, C.muted);
  return b;
}
function select(parent, x, y, w, h, label, opts) {
  opts = opts || {};
  var b = input(parent, x, y, w, h, label, { chevron: true, bg: opts.bg || C.card, icon: opts.icon });
  return b;
}
function toggle(parent, x, y, on) {
  var f = frame(parent, 'Toggle', x, y, 36, 20, on ? C.ink : C.hair, 99, on ? null : C.strong, 1);
  ellipse(f, on ? 19 : 3, 3, 14, 14, on ? C.card : C.muted);
  return f;
}
function checkbox(parent, x, y, checked) {
  var b = frame(parent, 'Checkbox', x, y, 16, 16, checked ? C.ink : C.sunken, 4, checked ? C.ink : C.strong, 1);
  if (checked) icon(b, 'check', 2, 2, 12, C.card, 3.2);
  return b;
}
function avatar(parent, x, y, initials, size) {
  var s = size || 28;
  var f = frame(parent, 'Avatar/' + initials, x, y, s, s, '141414', 99, C.strong, 1);
  T(f, initials, 0, 0, s * 0.37, 'Semi Bold', C.ink, { w: s, h: s, align: 'CENTER' });
  return f;
}
function emailChip(parent, x, y, label) {
  var h = 26;
  var f = frame(parent, 'Email/' + label, x, y, 10, h, '111111', 6, C.strong, 1);
  var t = T(f, label, 9, 0, 11.5, 'Medium', C.ink2);
  t.y = (h - t.height) / 2;
  icon(f, 'x', 9 + t.width + 6, (h - 10) / 2, 10, C.muted, 2.2);
  f.resize(9 + t.width + 6 + 10 + 8, h);
  return f;
}
function label(parent, str, x, y) {
  return T(parent, str, x, y, 11.5, 'Semi Bold', C.ink2);
}
function eyebrow(parent, str, x, y, color) {
  return T(parent, str, x, y, 10, 'Semi Bold', color || C.muted, { ls: 6 });
}
function divider(parent, x, y, w, color) {
  return rect(parent, x, y, w, 1, color || C.hair, 0);
}

// ---- Shared chrome ----
function screen(page, name, index) {
  var f = frame(page, name, index * 1500, 0, 1440, 900, C.bg, 0, null, 0, true);
  return f;
}
function sidebar(f, activeKey) {
  var s = frame(f, 'Sidebar', 0, 0, 212, 900, C.sunken, 0, null, 0, true);
  rect(s, 211, 0, 1, 900, C.hair, 0);
  icon(s, 'logo', 16, 16, 18, C.ink);
  T(s, 'cadelora', 40, 14, 14, 'Bold', C.ink);
  // workspace switcher
  var ws = frame(s, 'Workspace switcher', 12, 46, 188, 40, C.card, 7, C.hair, 1);
  T(ws, 'Acme Production', 10, 6, 12, 'Semi Bold', C.ink);
  T(ws, 'us-east-1 · production', 10, 22, 9.5, 'Mono', C.muted);
  icon(ws, 'chevron-down', 168, 14, 12, C.muted);
  var nav = [
    { key: 'runs', label: 'Runs', icon: 'play-circle', count: '1,284' },
    { key: 'schedules', label: 'Schedules', icon: 'calendar', count: '9' },
    { key: 'batches', label: 'Batches', icon: 'layers', count: '2' },
    { key: 'queues', label: 'Queues', icon: 'list', count: '6' },
    { key: 'workers', label: 'Workers', icon: 'server', count: '14' }
  ];
  var i;
  for (i = 0; i < nav.length; i++) {
    var it = nav[i];
    var by = 90 + i * 32;
    var on = activeKey === it.key;
    if (on) frame(s, 'Nav active', 12, by, 188, 30, C.card, 6, C.hair, 1);
    icon(s, it.icon, 22, by + 7, 15, on ? C.ink : C.ink2);
    T(s, it.label, 44, by + 7, 12.5, on ? 'Semi Bold' : 'Medium', on ? C.ink : C.ink2);
    T(s, it.count, 160, by + 8, 10.5, 'Regular', C.muted);
  }
  T(s, 'WORKSPACE', 22, 266, 10, 'Semi Bold', C.muted, { ls: 6 });
  var wsItems = [
    { key: 'usage', label: 'Usage & billing', icon: 'credit-card', by: 288 },
    { key: 'settings', label: 'Settings', icon: 'sliders', by: 320 }
  ];
  for (i = 0; i < wsItems.length; i++) {
    var w = wsItems[i];
    var won = activeKey === w.key;
    if (won) frame(s, 'Nav active', 12, w.by, 188, 30, C.card, 6, C.hair, 1);
    icon(s, w.icon, 22, w.by + 7, 15, won ? C.ink : C.ink2);
    T(s, w.label, 44, w.by + 7, 12.5, won ? 'Semi Bold' : 'Medium', won ? C.ink : C.ink2);
  }
  rect(s, 12, 784, 188, 1, C.hair, 0);
  icon(s, 'pulse', 22, 802, 15, C.ink2);
  T(s, 'Status ↗', 44, 802, 12, 'Medium', C.ink2);
  icon(s, 'book', 22, 832, 15, C.ink2);
  T(s, 'Docs ↗', 44, 832, 12, 'Medium', C.ink2);
  T(s, '◐ Light', 44, 862, 12, 'Medium', C.muted);
}
function topbar(f, crumbs) {
  frame(f, 'Topbar', 212, 0, 1228, 46, C.bg, 0, null, 0, true);
  rect(f, 212, 46, 1228, 1, C.hair, 0);
  var x = 236;
  for (var i = 0; i < crumbs.length; i++) {
    var last = i === crumbs.length - 1;
    var style = last ? 'Semi Bold' : 'Regular';
    var col = last ? C.ink : (i === 0 ? C.muted : C.ink2);
    var t = T(f, crumbs[i], x, 15, 12, style, col);
    x += t.width + 9;
    if (!last) {
      T(f, '/', x, 15, 12, 'Regular', C.strong);
      x += 5 + 9;
    }
  }
  var sb = frame(f, 'QuickFind', 900, 9, 280, 28, C.card, 7, C.hair, 1);
  icon(sb, 'search', 9, 8, 12, C.muted);
  T(sb, 'Search runs, queues, workers…', 27, 0, 11.5, 'Regular', C.muted, { w: 200, h: 28 });
  T(sb, '⌘K', 0, 0, 10, 'Mono', C.muted, { w: 270, h: 28, align: 'RIGHT' });
  var env = frame(f, 'Environment', 1192, 9, 96, 28, C.card, 6, C.hair, 1);
  ellipse(env, 10, 11, 6, 6, C.success);
  T(env, 'production ▾', 22, 0, 11, 'Medium', C.ink2, { w: 68, h: 28 });
  var bell = frame(f, 'Notifications', 1296, 9, 28, 28, C.card, 6, C.hair, 1);
  icon(bell, 'bell', 6.5, 6.5, 15, C.ink2);
  var av = frame(f, 'Avatar', 1336, 9, 28, 28, C.ink, 99);
  T(av, 'MO', 0, 0, 10, 'Bold', C.card, { w: 28, h: 28, align: 'CENTER' });
}
function header(f, title, subtitle, actions, opts) {
  opts = opts || {};
  var titleY = 66, subY = 92, tabsY = 124, actionY = 66;
  if (opts.back) {
    icon(f, 'arrow-left', 236, 67, 13, C.ink2);
    T(f, opts.back, 255, 65, 12, 'Medium', C.ink2);
    titleY = 88; subY = 114; tabsY = 142; actionY = 88;
  }
  T(f, title, 236, titleY, 19, 'Bold', C.ink);
  if (subtitle) T(f, subtitle, 236, subY, 12, 'Regular', C.muted);
  if (actions && actions.length) {
    var total = 0;
    var i;
    for (i = 0; i < actions.length; i++) total += actions[i].w;
    total += (actions.length - 1) * 10;
    var ax = 1412 - total;
    for (i = 0; i < actions.length; i++) {
      btn(f, ax, actionY, actions[i].w, 32, actions[i].label, actions[i].variant);
      ax += actions[i].w + 10;
    }
  }
  return tabsY;
}
function settingsTabs(f, active, y) {
  var list = [
    ['Members', 'members'], ['Roles & permissions', 'roles'], ['API keys', 'api-keys'],
    ['Webhooks', 'webhooks'], ['Audit log', 'audit'], ['SSO', 'sso'], ['Data & privacy', 'privacy']
  ];
  var x = 236;
  for (var i = 0; i < list.length; i++) {
    var on = list[i][1] === active;
    var t = T(f, list[i][0], x, y + 7, 12.5, on ? 'Semi Bold' : 'Medium', on ? C.ink : C.ink2);
    if (on) rect(f, x, y + 30, t.width, 2, C.ink, 1);
    x += t.width + 28;
  }
  rect(f, 236, y + 32, 1176, 1, C.hair, 0);
  return y + 52;
}
function scrim(f) {
  var r = rect(f, 212, 46, 1228, 854, '000000', 0);
  r.name = 'Scrim';
  r.opacity = 0.74;
  return r;
}
function kpi(f, x, y, w, h, value, labelText, valueColor) {
  var c = frame(f, 'KPI', x, y, w, h, C.card, 8, C.hair, 1);
  T(c, value, 14, 10, 18, 'Bold', valueColor || C.ink);
  T(c, labelText, 14, 36, 10.5, 'Regular', C.muted);
  return c;
}
function tableHeaderRow(f, x, y, w, cols) {
  rect(f, x, y, w, 38, C.sunken, 0);
  for (var i = 0; i < cols.length; i++) {
    T(f, cols[i][1], x + cols[i][0], y + 13, 10, 'Semi Bold', C.muted, { ls: 6 });
  }
}
function linkText(parent, str, x, y, size, color) {
  return T(parent, str, x, y, size || 12, 'Semi Bold', color || C.ink);
}

// ---- Differentiators B: extended helpers (built on figma-settings/lib.js) ----
async function loadFonts() {
  var list = [
    { family: 'Inter', style: 'Regular' }, { family: 'Inter', style: 'Medium' },
    { family: 'Inter', style: 'Semi Bold' }, { family: 'Inter', style: 'Bold' },
    { family: 'JetBrains Mono', style: 'Regular' }, { family: 'JetBrains Mono', style: 'Medium' },
    { family: 'JetBrains Mono', style: 'Bold' }
  ];
  for (var i = 0; i < list.length; i++) { try { await figma.loadFontAsync(list[i]); } catch (e) {} }
}
function cardBox(parent, name, x, y, w, h, opts) {
  opts = opts || {};
  var c = frame(parent, name, x, y, w, h, opts.fill || C.card, opts.r === undefined ? 10 : opts.r, opts.stroke || C.hair, 1, true);
  return c;
}
function fullScrim(f, opacity) {
  var r = rect(f, 0, 0, 1440, 900, '000000', 0);
  r.name = 'Scrim';
  r.opacity = opacity === undefined ? 0.72 : opacity;
  return r;
}
function shadowUp(node) {
  node.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.72 }, offset: { x: 0, y: 24 }, radius: 60, spread: 0, visible: true, blendMode: 'NORMAL' }];
}
function shadowLeft(node) {
  node.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.78 }, offset: { x: -28, y: 0 }, radius: 64, spread: 0, visible: true, blendMode: 'NORMAL' }];
}
function focusRing(parent, x, y, w, h, r) {
  var ring = rect(parent, x - 3, y - 3, w + 6, h + 6, null, (r || 7) + 3, C.focus, 2);
  ring.name = 'Focus ring';
  ring.opacity = 0.9;
  return ring;
}
function btnI(parent, x, y, w, h, labelText, variant, iconName, opts) {
  opts = opts || {};
  var bg = C.card, stroke = C.strong, fg = C.ink;
  if (variant === 'primary') { bg = C.ink; stroke = null; fg = C.card; }
  else if (variant === 'danger') { bg = mix(C.card, C.failed, 0.14); stroke = mix(C.card, C.failed, 0.42); fg = C.failed; }
  else if (variant === 'ghost') { bg = null; stroke = null; fg = C.ink2; }
  else if (variant === 'disabled') { bg = mix(C.card, C.ink, 0.04); stroke = C.hair; fg = C.muted; }
  else if (variant === 'active') { bg = '151515'; stroke = C.strong; fg = C.ink; }
  var b = frame(parent, 'Button/' + labelText, x, y, w, h, bg, opts.r || 7, stroke, 1, true);
  var t = T(b, labelText, 0, 0, opts.size || 12, 'Semi Bold', fg);
  var contentW = (iconName ? 14 + 7 : 0) + t.width;
  var sx = Math.round((w - contentW) / 2);
  if (iconName) {
    icon(b, iconName, sx, Math.round((h - 14) / 2), 14, opts.iconColor || fg, 2);
    t.x = sx + 21;
  } else {
    t.x = Math.round((w - t.width) / 2);
  }
  t.y = Math.round((h - t.height) / 2);
  return b;
}
function iconButton(parent, x, y, size, iconName, color) {
  var b = frame(parent, 'IconButton/' + iconName, x, y, size, size, C.card, 7, C.hair, 1, true);
  icon(b, iconName, Math.round((size - 15) / 2), Math.round((size - 15) / 2), 15, color || C.ink2, 2);
  return b;
}
function tabsRow(f, x, y, w, items, active) {
  var tx = x;
  for (var i = 0; i < items.length; i++) {
    var it = typeof items[i] === 'string' ? { label: items[i] } : items[i];
    var on = it.label === active;
    var t = T(f, it.label, tx, y + 7, 12.5, on ? 'Semi Bold' : 'Medium', on ? C.ink : C.ink2);
    if (on) rect(f, tx, y + 30, t.width, 2, C.ink, 1);
    tx += t.width + 28;
  }
  rect(f, x, y + 32, w, 1, C.hair, 0);
  return y + 50;
}
function settingsTabsB(f, active, y) {
  var list = ['Members', 'Roles & permissions', 'API keys', 'Webhooks', 'Audit log', 'SSO', 'Data & privacy', 'Agent access', 'Compliance', 'Incident tools'];
  var tx = 236;
  for (var i = 0; i < list.length; i++) {
    var on = list[i] === active;
    var t = T(f, list[i], tx, y + 7, 12, on ? 'Semi Bold' : 'Medium', on ? C.ink : C.ink2);
    if (on) rect(f, tx, y + 30, t.width, 2, C.ink, 1);
    tx += t.width + 22;
  }
  rect(f, 236, y + 32, 1176, 1, C.hair, 0);
  return y + 52;
}
function fieldLbl(parent, str, x, y) {
  return T(parent, str, x, y, 10, 'Semi Bold', C.muted, { ls: 6 });
}
function sectionTitle(parent, str, x, y, color) {
  return T(parent, str, x, y, 10.5, 'Semi Bold', color || C.muted, { ls: 6 });
}
function bar(parent, x, y, w, h, pct, color, bgHex, r) {
  rect(parent, x, y, w, h, bgHex || '1A1A1A', r === undefined ? h / 2 : r);
  var fw = Math.max(0, Math.min(w, Math.round(w * pct / 100)));
  if (fw > 0) rect(parent, x, y, fw, h, color || C.ink, r === undefined ? h / 2 : r);
  return fw;
}
function radioDot(parent, x, y, selected, size) {
  var s = size || 16;
  var outer = ellipse(parent, x, y, s, s, selected ? C.ink : null, selected ? C.ink : C.strong, selected ? 2 : 1.5);
  if (selected) ellipse(parent, x + s * 0.28, y + s * 0.28, s * 0.44, s * 0.44, C.card);
  return outer;
}
function seg(parent, x, y, w, h, items, activeIdx) {
  var g = frame(parent, 'Segmented', x, y, w, h, C.sunken, 7, C.hair, 1, true);
  var sw = Math.floor((w - 4) / items.length);
  for (var i = 0; i < items.length; i++) {
    var on = i === activeIdx;
    if (on) frame(g, 'Seg active', 2 + i * sw, 2, sw, h - 4, '1C1C1C', 5, C.strong, 1, true);
    T(g, items[i], 2 + i * sw, 0, 11, on ? 'Semi Bold' : 'Medium', on ? C.ink : C.muted, { w: sw, h: h, align: 'CENTER' });
  }
  return g;
}
function donut(parent, x, y, size, segs, thick) {
  var sw = thick || 12;
  var r = 40, circ = 2 * Math.PI * r;
  var circles = '<circle cx="50" cy="50" r="' + r + '" fill="none" stroke="#1A1A1A" stroke-width="' + sw + '"/>';
  var off = 0;
  for (var i = 0; i < segs.length; i++) {
    var f = Math.max(0, Math.min(1, segs[i].v));
    if (f <= 0) continue;
    var len = f * circ;
    circles += '<circle cx="50" cy="50" r="' + r + '" fill="none" stroke="#' + segs[i].c + '" stroke-width="' + sw + '" stroke-dasharray="' + len.toFixed(2) + ' ' + circ.toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 50 50)"/>';
    off += len;
  }
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 100 100">' + circles + '</svg>';
  var n = figma.createNodeFromSvg(svg);
  n.name = 'Donut';
  n.fills = [];
  parent.appendChild(n);
  n.x = x; n.y = y;
  return n;
}
function kvRows(parent, x, y, w, rows, opts) {
  opts = opts || {};
  var lh = opts.rowH || 30;
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    T(parent, r.k, x, y + i * lh, opts.labelSize || 11, 'Regular', C.muted, { w: r.kw || 120, h: lh });
    if (r.badge) {
      chip(parent, x + (r.kw || 120), y + i * lh + (lh - 22) / 2, r.v, r.key, r.icon, { h: 22 });
    } else {
      T(parent, r.v, x + (r.kw || 120), y + i * lh, opts.valSize || 11.5, r.strong ? 'Semi Bold' : (r.mono ? 'Mono' : 'Regular'), r.strong ? C.ink : C.ink2, { w: w - (r.kw || 120), h: lh, align: r.align || 'LEFT' });
    }
  }
}
function miniStat(parent, x, y, w, labelText, value, valueColor) {
  T(parent, labelText, x, y, 9.5, 'Semi Bold', C.muted, { ls: 5 });
  T(parent, value, x, y + 16, 13, 'Semi Bold', valueColor || C.ink);
}
function drawerShell(f, x, w, opts) {
  opts = opts || {};
  var d = frame(f, opts.name || 'Drawer', x, 0, w, 900, C.card, 0, null, 0, true);
  rect(d, 0, 0, 1, 900, C.strong, 0);
  shadowLeft(d);
  return d;
}
function modalShell(f, x, y, w, h, name) {
  var m = frame(f, name || 'Modal', x, y, w, h, C.card, 12, C.strong, 1, true);
  shadowUp(m);
  return m;
}
function stepper(parent, x, y, w, steps, activeIdx) {
  var stepW = Math.floor(w / steps.length);
  for (var i = 0; i < steps.length; i++) {
    var s = steps[i];
    var cx = x + i * stepW;
    var done = i < activeIdx, active = i === activeIdx;
    var c = ellipse(parent, cx, y, 22, 22, done ? C.ink : (active ? mix(C.card, C.focus, 0.18) : C.sunken), active ? C.focus : (done ? C.ink : C.strong), active ? 2 : 1);
    if (done) icon(parent, 'check', cx + 5, y + 5, 12, C.card, 2.6);
    else T(parent, String(i + 1), cx, y, 10.5, 'Semi Bold', active ? C.focus : C.muted, { w: 22, h: 22, align: 'CENTER' });
    var lbl = T(parent, s, cx + 30, y + 3, 11.5, active ? 'Semi Bold' : 'Medium', active ? C.ink : (done ? C.ink2 : C.muted));
    if (i < steps.length - 1) rect(parent, cx + 30 + lbl.width + 12, y + 11, Math.max(8, stepW - 42 - lbl.width - 12), 1, done ? mix(C.card, C.ink, 0.35) : C.hair, 0);
  }
}
function dot(parent, x, y, size, color) {
  return ellipse(parent, x, y, size, size, color);
}
function hline(parent, x, y, w, color) {
  return rect(parent, x, y, w, 1, color || C.hair, 0);
}
function lineItem(parent, x, y, w, labelText, value, opts) {
  opts = opts || {};
  T(parent, labelText, x, y, opts.size || 11.5, 'Regular', C.muted, { w: w - 90, h: 22 });
  T(parent, value, x + w - 120, y, opts.size || 11.5, opts.mono ? 'Mono' : 'Semi Bold', opts.color || C.ink, { w: 120, h: 22, align: 'RIGHT' });
}
function statusDotRow(parent, x, y, color, title, sub, w) {
  dot(parent, x, y + 4, 6, color);
  T(parent, title, x + 16, y, 11.5, 'Semi Bold', C.ink, { w: (w || 280) - 16, h: 18 });
  T(parent, sub, x + 16, y + 17, 10.5, 'Regular', C.muted, { w: (w || 280) - 16, h: 16 });
}
function inp(parent, x, y, w, h, value, opts) {
  opts = opts || {};
  var b = frame(parent, 'Input', x, y, w, h, opts.bg || C.sunken, 7, opts.focus ? C.focus : (opts.stroke || C.strong), opts.focus ? 1.5 : 1, true);
  var padL = 12;
  if (opts.icon) { icon(b, opts.icon, 10, Math.round((h - 13) / 2), 13, C.muted, 2); padL = 30; }
  if (opts.mono) {
    T(b, value, padL, 0, opts.size || 12, 'Mono', opts.placeholder ? C.muted : C.ink, { w: w - padL - (opts.suffix ? 70 : 12), h: h });
  } else {
    T(b, value, padL, 0, opts.size || 12, opts.placeholder ? 'Regular' : 'Medium', opts.placeholder ? C.muted : C.ink, { w: w - padL - (opts.suffix ? 70 : 12), h: h });
  }
  if (opts.suffix) T(b, opts.suffix, w - 70, 0, 11, 'Regular', C.muted, { w: 60, h: h, align: 'RIGHT' });
  if (opts.chevron) icon(b, 'chevron-down', w - 24, Math.round((h - 13) / 2), 13, C.muted, 2);
  if (opts.focus) focusRing(parent, x, y, w, h, 7);
  return b;
}

var BATCH1 = [
  'CD-126 · Billing — Spend controls',
  'CD-127 · Create spend limit',
  'CD-128 · Usage ledger — Why charged?',
  'CD-129 · Schedule — Time changes'
];

function spendTabs(f, active) {
  return tabsRow(f, 236, 124, 1176, ['Usage', 'Invoices', 'Spend controls', 'Payment'], active);
}
function paintUsageLedger(f) {
  sidebar(f, 'usage');
  topbar(f, ['Acme Production', 'Usage & billing', 'Usage ledger']);
  header(f, 'Usage ledger', "Every line item behind your bill, including runs that were free.", [
    { label: 'Export CSV', variant: 'secondary', w: 110 },
    { label: 'Invoice simulator', variant: 'primary', w: 140 }
  ]);
  spendTabs(f, 'Usage');

  kpi(f, 236, 176, 285, 64, '19,530', 'worker-min billed this cycle');
  kpi(f, 533, 176, 285, 64, '$0.00', 'free · 214 runs', C.success);
  kpi(f, 830, 176, 285, 64, '4', 'free reasons applied');
  kpi(f, 1127, 176, 285, 64, '10:42:03', 'last updated UTC · live');

  input(f, 236, 254, 260, 32, 'Search run ID, task, customer…', { placeholder: true, icon: 'search', bg: C.card });
  select(f, 508, 254, 140, 32, 'All line items');
  select(f, 660, 254, 146, 32, 'Nov 1 – Nov 30');
  T(f, '1,284 line items · refreshed 10:42:03 UTC', 0, 254, 11.5, 'Regular', C.muted, { w: 1412, h: 32, align: 'RIGHT' });

  var card = cardBox(f, 'Usage ledger table', 236, 302, 1176, 548);
  tableHeaderRow(card, 0, 0, 1176, [[20, 'RUN'], [205, 'TASK / QUEUE'], [420, 'CUSTOMER'], [520, 'BILLED MIN'], [612, 'AMOUNT'], [700, 'BILLING'], [1000, 'DATE']]);
  var rows = [
    { run: 'run_8c2e…41b0', h: 'invoice.render', q: 'invoices · acme', t: 'acme', min: '0.0', amt: '$0.00', zero: true, code: 'Cancelled before start', date: 'Nov 28 · 10:42 UTC', sel: true },
    { run: 'run_7a1d…9f02', h: 'report.export', q: 'reports · northwind', t: 'northwind', min: '24.0', amt: '$0.12', zero: false, code: '$0.004 / min', date: 'Nov 28 · 10:38 UTC' },
    { run: 'run_6f4b…2c77', h: 'email.send', q: 'emails · acme', t: 'acme', min: '0.0', amt: '$0.00', zero: true, code: 'Platform error', date: 'Nov 28 · 10:31 UTC' },
    { run: 'run_5d9a…8e14', h: 'invoice.render', q: 'invoices · acme', t: 'acme', min: '18.5', amt: '$0.09', zero: false, code: '$0.004 / min', date: 'Nov 28 · 10:24 UTC' },
    { run: 'run_4e2c…77a9', h: 'sync.crm', q: 'webhooks · globex', t: 'globex', min: '0.0', amt: '$0.00', zero: true, code: 'Duplicate skipped', date: 'Nov 28 · 10:12 UTC' },
    { run: 'run_3b7f…1d40', h: 'render.pdf', q: 'reports · acme', t: 'acme', min: '32.0', amt: '$0.16', zero: false, code: '$0.004 / min', date: 'Nov 28 · 10:05 UTC' },
    { run: 'run_2a8e…6c31', h: 'export.csv', q: 'exports · northwind', t: 'northwind', min: '0.0', amt: '$0.00', zero: true, code: 'Served from cache', date: 'Nov 28 · 09:58 UTC' },
    { run: 'run_1f9d…5b82', h: 'invoice.render', q: 'invoices · acme', t: 'acme', min: '9.8', amt: '$0.05', zero: false, code: '$0.004 / min', date: 'Nov 28 · 09:44 UTC' },
    { run: 'run_0c4a…3e61', h: 'digest.send', q: 'emails · acme', t: 'acme', min: '14.2', amt: '$0.07', zero: false, code: '$0.004 / min', date: 'Nov 28 · 09:31 UTC' }
  ];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var y = 36 + i * 52;
    if (r.sel) rect(card, 0, y, 1176, 52, '121212', 0);
    T(card, r.run, 20, y, 11.5, 'Mono', C.ink, { h: 52 });
    T(card, r.h, 205, y + 10, 11.5, 'Regular', C.ink2, { h: 16 });
    T(card, r.q, 205, y + 27, 10.5, 'Regular', C.muted, { h: 14 });
    T(card, r.t, 420, y, 11.5, 'Regular', C.ink2, { h: 52 });
    T(card, r.min, 520, y, 11.5, 'Mono', r.zero ? C.muted : C.ink, { h: 52 });
    T(card, r.amt, 612, y, 11.5, 'Mono', r.zero ? C.muted : C.ink, { h: 52 });
    if (r.zero) chip(card, 700, y + 6, 'Free', 'cancelled', 'minus-circle', { h: 22 });
    else chip(card, 700, y + 6, 'Billed', 'success', 'check-circle', { h: 22 });
    T(card, r.code, 700, y + 29, 10, 'Regular', C.muted, { h: 14 });
    T(card, r.date, 1000, y, 11, 'Regular', C.muted, { h: 52 });
    icon(card, 'more', 1142, y + 18, 15, C.muted, 2);
    if (i < rows.length - 1) hline(card, 0, y + 52, 1176);
  }
  hline(card, 0, 504, 1176);
  T(card, 'Last updated 10:42:03 UTC · refreshes every 60s · free-run reasons stay in your ledger.', 20, 504, 11, 'Regular', C.muted, { h: 44 });
  T(card, 'How free runs work →', 0, 504, 11, 'Semi Bold', C.ink, { w: 1176 - 20, h: 44, align: 'RIGHT' });
}

function build128(page) {
  var f = screen(page, BATCH1[2], 2);
  paintUsageLedger(f);
  fullScrim(f, 0.76);

  var d = drawerShell(f, 912, 528, { name: 'Drawer — Why was I charged?' });
  T(d, 'LINE ITEM · run_8c2e…41b0', 24, 22, 10, 'Mono', C.muted, { ls: 2 });
  iconButton(d, 528 - 24 - 28, 18, 28, 'x', C.ink2);
  T(d, 'Why was I charged?', 24, 42, 18, 'Bold', C.ink);
  P(d, 'You pay for worker time actually used. Here is how this line was calculated.', 24, 72, 456, 11.5, 'Regular', C.muted, 150);
  hline(d, 0, 112, 528);

  // Verdict
  var v = frame(d, 'Verdict', 24, 126, 480, 122, C.sunken, 9, C.hair, 1, true);
  chip(v, 16, 14, 'Free', 'cancelled', 'minus-circle', { h: 24 });
  T(v, '$0.00', 16, 42, 26, 'Bold', C.ink);
  T(v, '0.0 worker-minutes billed', 0, 56, 12.5, 'Semi Bold', C.ink2, { w: 480 - 16, h: 20, align: 'RIGHT' });
  P(v, 'Run was cancelled before it started. No worker picked it up, so there is nothing to bill.', 16, 86, 448, 11, 'Regular', C.ink2, 145);

  // Breakdown
  var bd = frame(d, 'Breakdown', 24, 260, 480, 198, C.sunken, 9, C.hair, 1, true);
  T(bd, 'How this line was calculated', 16, 13, 11.5, 'Semi Bold', C.ink);
  var br = [
    ['Queue wait', '00:00:14 · not billed'],
    ['Worker time', '00:00:00 · not billed'],
    ['Retries', '0 · not billed']
  ];
  for (var i = 0; i < br.length; i++) {
    T(bd, br[i][0], 16, 40 + i * 24, 11, 'Regular', C.muted);
    T(bd, br[i][1], 0, 40 + i * 24, 11, 'Mono', C.ink2, { w: 480 - 16, h: 16, align: 'RIGHT' });
  }
  hline(bd, 16, 118, 448);
  T(bd, 'Billable worker-minutes', 16, 128, 11, 'Regular', C.ink2);
  T(bd, '0.0', 0, 128, 11, 'Mono', C.ink, { w: 480 - 16, h: 16, align: 'RIGHT' });
  T(bd, 'Rate', 16, 150, 11, 'Regular', C.muted);
  T(bd, '$0.004 / min', 0, 150, 11, 'Mono', C.muted, { w: 480 - 16, h: 16, align: 'RIGHT' });
  hline(bd, 16, 172, 448);
  T(bd, 'Total', 16, 180, 12, 'Semi Bold', C.ink);
  T(bd, '$0.00', 0, 178, 13, 'Bold', C.ink, { w: 480 - 16, h: 18, align: 'RIGHT' });

  // Reason code
  fieldLbl(d, 'WHY IT WAS FREE', 24, 474);
  tag(d, 24, 492, 'Cancelled before start', { mono: false, h: 24, color: C.ink });
  T(d, 'Recorded automatically. Free-run reasons stay in your ledger.', 184, 494, 10.5, 'Regular', C.muted, { w: 320, h: 24 });

  // Linked runs
  fieldLbl(d, 'LINKED RUN', 24, 536);
  var lr = frame(d, 'Linked run', 24, 554, 480, 44, C.sunken, 8, C.hair, 1, true);
  T(lr, 'run_8c2e…41b0', 12, 0, 11.5, 'Mono', C.ink, { h: 44 });
  chip(lr, 170, 11, 'Cancelled', 'cancelled', 'minus-circle', { h: 22 });
  T(lr, 'Open run →', 0, 0, 11, 'Semi Bold', C.ink, { w: 480 - 12, h: 44, align: 'RIGHT' });
  T(d, 'No spend limit applied — the run was cancelled before it started.', 24, 606, 10.5, 'Regular', C.muted);

  // Zero-charge reasons
  fieldLbl(d, 'WHEN RUNS ARE FREE', 24, 640);
  var zc = [
    ['Cancelled before start', 'no worker picked it up'],
    ['Platform error', 'our error, not your task'],
    ['Duplicate skipped', 'already handled by an earlier run'],
    ['Served from cache', 'no worker ran']
  ];
  for (var z = 0; z < zc.length; z++) {
    var col = z % 2, row = Math.floor(z / 2);
    var zx = 24 + col * 244, zy = 660 + row * 40;
    T(d, zc[z][0], zx, zy, 10.5, 'Semi Bold', C.ink, { w: 230, h: 14 });
    T(d, zc[z][1], zx, zy + 15, 10, 'Regular', C.muted, { w: 230, h: 14 });
  }

  // Callout + footer
  var co = frame(d, 'Callout', 24, 756, 480, 44, mix(C.card, C.running, 0.06), 8, mix(C.card, C.running, 0.22), 1, true);
  icon(co, 'info', 12, 14, 15, C.running, 2);
  T(co, 'Free runs still take a turn in the queue, but never count toward your bill.', 36, 0, 10.5, 'Regular', C.ink2, { w: 432, h: 44 });
  T(d, 'Exports are always included. Live · finalized 10:42:03 UTC.', 24, 812, 10.5, 'Regular', C.muted);
  hline(d, 0, 838, 528);
  btnI(d, 24, 852, 180, 34, 'Download receipt (JSON)', 'default', 'download');
  btn(d, 528 - 24 - 110, 852, 110, 34, 'Open run', 'primary');
}

function paintScheduleChrome(f, activeTab) {
  sidebar(f, 'schedules');
  topbar(f, ['Acme Production', 'Schedules', 'nightly-settlement']);
  icon(f, 'arrow-left', 236, 67, 13, C.ink2, 2);
  T(f, 'Schedules', 256, 64, 12, 'Medium', C.ink2);
  T(f, '/', 318, 64, 12, 'Regular', C.strong);
  T(f, 'nightly-settlement', 330, 64, 12, 'Regular', C.muted);

  var tt = T(f, 'nightly-settlement', 236, 86, 19, 'Bold', C.ink);
  chip(f, 236 + Math.round(tt.width) + 14, 88, 'Active', 'success', 'check-circle');
  T(f, 'Daily at 02:30  ·  New York  ·  settlement.run v4  ·  Next run in 9h 12m  ·  2 runs finishing on v3', 236, 118, 11.5, 'Regular', C.muted);
  btnI(f, 1412 - 112, 86, 112, 32, 'Edit schedule', 'primary', 'sliders');
  btnI(f, 1412 - 112 - 10 - 110, 86, 110, 32, 'Export proof', 'default', 'download');
  btn(f, 1412 - 112 - 10 - 110 - 10 - 84, 86, 84, 32, 'Run now', 'default');
  return tabsRow(f, 236, 140, 1176, ['Overview', 'Time changes', 'Run history', 'Versions', 'Alerts'], activeTab);
}

function build129(page) {
  var f = screen(page, BATCH1[3], 3);
  paintScheduleChrome(f, 'Time changes');

  // DST proof card
  var dc = cardBox(f, 'Time changes', 236, 190, 1176, 152);
  T(dc, 'Time changes — New York', 18, 13, 13, 'Semi Bold', C.ink);
  T(dc, 'Clocks change twice in the next 12 months. Nothing shifts without notice.', 18, 33, 10.5, 'Regular', C.muted);
  // legend
  dot(dc, 600, 39, 6, C.ink2); T(dc, 'Normal', 611, 32, 9.5, 'Regular', C.muted);
  dot(dc, 664, 39, 6, C.retry); T(dc, 'Skipped time', 675, 32, 9.5, 'Regular', C.muted);
  dot(dc, 766, 39, 6, C.running); T(dc, 'Repeated time', 777, 32, 9.5, 'Regular', C.muted);
  btnI(dc, 1176 - 18 - 100, 14, 100, 28, 'Export iCal', 'default', 'calendar', { size: 11 });
  select(dc, 1176 - 18 - 100 - 10 - 138, 14, 138, 28, 'Compare: UTC', { bg: C.sunken });

  var months = ['DEC 2026', 'JAN 2027', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV'];
  for (var m = 0; m < 12; m++) {
    var cx = 20 + m * 95;
    var isGap = m === 3, isRep = m === 11;
    var cell = frame(dc, 'Month/' + months[m], cx, 60, 91, 46, isGap ? mix(C.card, C.retry, 0.12) : (isRep ? mix(C.card, C.running, 0.12) : C.sunken), 6, isGap ? mix(C.card, C.retry, 0.42) : (isRep ? mix(C.card, C.running, 0.42) : C.hair), 1, true);
    T(cell, months[m], 8, 6, 8.5, 'Semi Bold', isGap ? C.retry : (isRep ? C.running : C.muted), { ls: 4 });
    if (isGap) T(cell, '14 · skipped', 8, 21, 10, 'Semi Bold', C.retry);
    else if (isRep) T(cell, '07 · repeated', 8, 21, 10, 'Semi Bold', C.running);
    else T(cell, '02:30', 8, 21, 10, 'Mono', C.ink2);
  }
  T(dc, "Mar 14, 2027: 02:30 doesn't exist in New York, so it's skipped. Nov 7, 2027: 01:30 happens twice, so only the first run is kept.", 20, 118, 10.5, 'Regular', C.ink2);

  // Upcoming table
  var tc = cardBox(f, 'Upcoming runs', 236, 358, 740, 466);
  T(tc, 'Next 12 runs', 18, 12, 13, 'Semi Bold', C.ink);
  T(tc, 'Local time and UTC. Runs that won\'t happen are marked.', 18, 31, 10.5, 'Regular', C.muted);
  select(tc, 740 - 18 - 160, 12, 160, 28, 'America/New_York', { bg: C.sunken });
  tableHeaderRow(tc, 0, 56, 740, [[18, 'DATE'], [120, 'LOCAL'], [278, 'UTC'], [378, 'STATUS'], [534, 'NOTE']]);
  var rows = [
    ['Fri, Mar 12', '02:30 EST', '07:30 UTC', 'Scheduled', '—', 0],
    ['Sat, Mar 13', '02:30 EST', '07:30 UTC', 'Scheduled', '—', 0],
    ['Sun, Mar 14', '02:30 — no such time', '07:30 UTC', 'Skipped', 'Clocks skip 02:30', 1],
    ['Mon, Mar 15', '02:30 EDT', '06:30 UTC', 'Scheduled', '—', 0],
    ['Tue, Mar 16', '02:30 EDT', '06:30 UTC', 'Scheduled', '—', 0],
    ['Wed, Mar 17', '02:30 EDT', '06:30 UTC', 'Scheduled', '—', 0],
    ['Thu, Mar 18', '02:30 EDT', '06:30 UTC', 'Scheduled', '—', 0],
    ['Fri, Mar 19', '02:30 EDT', '06:30 UTC', 'Scheduled', '—', 0],
    ['Sat, Mar 20', '02:30 EDT', '06:30 UTC', 'Scheduled', '—', 0],
    ['Sun, Mar 21', '02:30 EDT', '06:30 UTC', 'Scheduled', '—', 0],
    ['Mon, Mar 22', '02:30 EDT', '06:30 UTC', 'Scheduled', '—', 0],
    ['Tue, Mar 23', '02:30 EDT', '06:30 UTC', 'Scheduled', '—', 0]
  ];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var y = 86 + i * 29;
    if (r[5]) rect(tc, 0, y, 740, 29, mix(C.card, C.retry, 0.07), 0);
    T(tc, r[0], 18, y, 11, 'Medium', r[5] ? C.retry : C.ink, { h: 29 });
    T(tc, r[1], 120, y, 11, r[5] ? 'Semi Bold' : 'Mono', r[5] ? C.retry : C.ink2, { h: 29 });
    T(tc, r[2], 278, y, 11, 'Mono', r[5] ? C.retry : C.ink2, { h: 29 });
    if (r[5]) chip(tc, 378, y + 4, r[3], 'retry', 'alert-triangle', { h: 21, size: 10.5 });
    else chip(tc, 378, y + 4, r[3], 'cancelled', 'calendar', { h: 21, size: 10.5 });
    T(tc, r[4], 534, y, 10.5, 'Mono', r[5] ? C.retry : C.muted, { h: 29 });
  }
  hline(tc, 0, 434, 740);
  T(tc, 'Showing 12 of 12 · schedule proof is included on every plan', 18, 434, 10.5, 'Regular', C.muted, { h: 32 });
  T(tc, 'Add to calendar →', 0, 434, 10.5, 'Semi Bold', C.ink, { w: 740 - 18, h: 32, align: 'RIGHT' });

  // Right: why
  var wa = cardBox(f, 'Why explainer', 996, 358, 416, 188);
  T(wa, "Why didn't 02:30 run on Mar 14?", 16, 14, 12.5, 'Semi Bold', C.ink);
  P(wa, "Clocks jump from 01:59 to 03:00, so 02:30 doesn't exist. Cadelora marks the run skipped instead of guessing.", 16, 38, 384, 11, 'Regular', C.ink2, 145);
  var segs = [
    { x: 16, w: 106, t: '01:00–01:59 EST', on: false },
    { x: 126, w: 164, t: '02:00–02:59 does not exist', on: true },
    { x: 294, w: 106, t: '03:00–03:59 EDT', on: false }
  ];
  for (var s = 0; s < segs.length; s++) {
    var sg = segs[s];
    var sf = frame(wa, 'Gap segment', sg.x, 108, sg.w, 26, sg.on ? mix(C.card, C.retry, 0.12) : C.sunken, 5, sg.on ? mix(C.card, C.retry, 0.42) : C.hair, 1, true);
    T(sf, sg.t, 0, 0, 9.5, sg.on ? 'Semi Bold' : 'Mono', sg.on ? C.retry : C.muted, { w: sg.w, h: 26, align: 'CENTER' });
  }
  var skipChip = chip(wa, 16, 146, 'Skipped by default', 'cancelled', 'minus-circle', { h: 22 });
  T(wa, 'Nothing fires twice or silently shifts.', 16 + skipChip.width + 10, 149, 10.5, 'Regular', C.muted);
  T(wa, 'Shift skipped runs to 03:00 →', 16, 172, 11, 'Semi Bold', C.ink);

  // Right: compare timezones
  var cb = cardBox(f, 'Compare time zones', 996, 558, 416, 142);
  T(cb, 'Compare time zones', 16, 14, 12.5, 'Semi Bold', C.ink);
  tag(cb, 416 - 16 - 46, 12, 'Team', { mono: false, color: C.muted });
  var tzs = [
    ['New York (schedule)', '02:30 → skipped Mar 14'],
    ['UTC', '07:30 · 06:30 UTC'],
    ['London', '07:30 · 06:30 GMT']
  ];
  for (var t = 0; t < tzs.length; t++) {
    T(cb, tzs[t][0], 16, 44 + t * 26, 11, 'Regular', C.muted);
    T(cb, tzs[t][1], 0, 44 + t * 26, 11, 'Mono', C.ink2, { w: 416 - 16, h: 16, align: 'RIGHT' });
  }
  T(cb, 'Multi-timezone comparison is included on Team and above.', 16, 120, 10, 'Regular', C.muted);

  // Right: alerts
  var al = cardBox(f, 'Alerts', 996, 714, 416, 136);
  T(al, 'Alerts for this schedule', 16, 14, 12.5, 'Semi Bold', C.ink);
  T(al, 'Edit alerts →', 0, 15, 10.5, 'Semi Bold', C.ink, { w: 416 - 16, h: 14, align: 'RIGHT' });
  var als = ['Skipped time change', 'Blocked by spend limit', 'Catch-up skipped'];
  for (var a = 0; a < als.length; a++) {
    icon(al, 'check-circle', 16, 42 + a * 22, 13, C.success, 2);
    T(al, als[a], 36, 40 + a * 22, 11, 'Regular', C.ink2);
  }
  T(al, 'Alerts are included on every plan.', 16, 110, 10, 'Regular', C.muted);
}

await loadFonts(); var page=figma.root.children.filter(function(p){return p.name==='14 - Differentiators B';})[0]; build128(page); build129(page); return 'ok '+page.children.length;
