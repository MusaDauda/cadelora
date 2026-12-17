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

// ================= BATCH 2B: CD-132, CD-133 =================
var BATCH2B = [
  'CD-132 · Replay a run',
  'CD-133 · Replay history'
];

function paintRunDetailFailed(f) {
  sidebar(f, 'runs');
  topbar(f, ['Acme Production', 'Runs', 'run_66e2…1b4d']);
  icon(f, 'arrow-left', 236, 67, 13, C.ink2, 2);
  T(f, 'Runs', 256, 64, 12, 'Medium', C.ink2);
  T(f, '/', 294, 64, 12, 'Regular', C.strong);
  T(f, 'run_66e2…1b4d', 306, 64, 12, 'Regular', C.muted);
  chip(f, 236, 88, 'Failed', 'failed', 'x-circle');
  T(f, 'run_66e2…1b4d', 322, 92, 14, 'Mono', C.ink);
  chip(f, 476, 88, 'Final', 'cancelled', 'minus-circle', { h: 24 });
  btnI(f, 1412 - 110, 86, 110, 32, 'Export logs', 'default', 'download');
  btn(f, 1412 - 110 - 10 - 76, 86, 76, 32, 'Replay', 'primary');
  T(f, 'Task generate_report  ·  Queue reports  ·  Attempt 5 of 5  ·  Failed 31m ago  ·  Worker w-05  ·  Trigger API', 236, 126, 11.5, 'Regular', C.muted);

  var stats = [
    ['CREATED', '10:09:02 UTC'], ['STARTED', '10:09:02 UTC'], ['FINISHED', '10:12:47 UTC'],
    ['DURATION', '3m 45s'], ['ATTEMPTS', '5 of 5'], ['TASK VERSION', 'v9']
  ];
  for (var i = 0; i < stats.length; i++) {
    var c = frame(f, 'Stat ' + stats[i][0], 236 + i * 138, 152, 130, 52, C.card, 8, C.hair, 1, true);
    T(c, stats[i][0], 12, 9, 9.5, 'Semi Bold', C.muted, { ls: 5 });
    T(c, stats[i][1], 12, 25, 12.5, 'Semi Bold', C.ink);
  }

  var ac = cardBox(f, 'Attempts', 236, 220, 820, 208);
  T(ac, 'Attempts', 16, 14, 12, 'Semi Bold', C.ink);
  T(ac, '5 attempts · 1.2k worker-min', 0, 15, 10.5, 'Regular', C.muted, { w: 820 - 16, h: 14, align: 'RIGHT' });
  var ats = [
    ['Attempt 5', 'Failed — renderer timed out', 'Timed out calling renderer after 38s · started 10:12:09 UTC'],
    ['Attempt 4', 'Failed — upstream 503', 'Renderer API returned 503 after 18.4s · retried with 30s backoff']
  ];
  for (var a = 0; a < ats.length; a++) {
    var row = frame(ac, 'Attempt row', 12, 44 + a * 70, 796, 64, C.sunken, 9, C.hair, 1, true);
    T(row, ats[a][0], 14, 14, 10.5, 'Semi Bold', C.muted, { ls: 3 });
    T(row, ats[a][1], 84, 10, 12, 'Semi Bold', C.ink);
    T(row, ats[a][2], 84, 30, 11, 'Regular', C.muted);
    chip(row, 0, 20, 'Failed', 'failed', 'x-circle', { h: 22 }).x = 796 - 12 - 84;
  }
  T(ac, '3 earlier attempts failed with the same timeout.', 16, 182, 10, 'Mono', C.muted);

  tabsRow(f, 236, 444, 820, ['Summary', 'Logs', 'Payload', 'Events', 'Files', 'History', 'Advanced'], 'Summary');
  var lc = cardBox(f, 'Output log', 236, 494, 820, 344);
  T(lc, 'Output log', 16, 12, 11.5, 'Semi Bold', C.ink);
  T(lc, 'final', 0, 13, 10, 'Mono', C.muted, { w: 820 - 16, h: 14, align: 'RIGHT' });
  var logs = [
    ['10:12:09', 'attempt 5 started on worker w-05', C.ink2],
    ['10:12:10', 'generate_report started · template invoice_summary', C.ink2],
    ['10:12:11', 'loading data for period 2026-11', C.ink2],
    ['10:12:12', 'calling renderer /v2/render …', C.ink2],
    ['10:12:20', 'retry 1/3 after 2.1s', C.muted],
    ['10:12:28', 'retry 2/3 after 4.0s', C.muted],
    ['10:12:39', 'retry 3/3 after 8.0s', C.muted],
    ['10:12:47', 'ERROR UpstreamTimeout — renderer did not respond in 38s', C.failed],
    ['10:12:47', 'attempts exhausted (5/5) · run failed', C.failed],
    ['10:12:47', 'live watch ended — final state recorded', C.muted]
  ];
  for (var l = 0; l < logs.length; l++) {
    T(lc, logs[l][0], 16, 42 + l * 21, 10.5, 'Mono', C.muted);
    T(lc, logs[l][1], 84, 42 + l * 21, 10.5, 'Mono', logs[l][2]);
  }

  // Right column
  var pr = cardBox(f, 'Provenance', 1076, 152, 336, 176);
  T(pr, 'DETAILS', 14, 14, 9.5, 'Semi Bold', C.muted, { ls: 8 });
  var prs = [['Request ID', 'idem_7f3c19a2', true], ['Trigger', 'API · POST /v1/runs'], ['Requested by', 'ada@acme.dev'], ['Task', 'generate_report · v9']];
  for (var p = 0; p < prs.length; p++) {
    T(pr, prs[p][0], 14, 40 + p * 32, 10, 'Regular', C.muted);
    T(pr, prs[p][1], 14, 54 + p * 32, 10.5, prs[p][2] ? 'Mono' : 'Regular', C.ink2);
  }
  var qg = cardBox(f, 'Usage', 1076, 340, 336, 140);
  T(qg, 'USAGE', 14, 14, 9.5, 'Semi Bold', C.muted, { ls: 8 });
  T(qg, 'Usage', 14, 38, 10, 'Regular', C.muted);
  T(qg, '1.2k worker-min used · 3 attempts billed', 14, 54, 10.5, 'Regular', C.ink2);
  T(qg, 'Spend limit', 14, 82, 10, 'Regular', C.muted);
  T(qg, '$239.98 of $500 used this month', 14, 98, 10.5, 'Regular', C.ink2);
  bar(qg, 14, 120, 308, 4, 48, C.ink2, '1A1A1A');
  var act = cardBox(f, 'Activity', 1076, 492, 336, 346);
  T(act, 'ACTIVITY', 14, 14, 9.5, 'Semi Bold', C.muted, { ls: 8 });
  var acts = [
    [C.running, 'Created via API', '10:09:02 · ada@acme.dev'],
    [C.failed, 'Attempt 1 failed', '10:09:05 · renderer timeout'],
    [C.failed, 'Attempt 4 failed', '10:11:52 · upstream 503'],
    [C.failed, 'Attempt 5 failed', '10:12:47 · attempts exhausted'],
    [C.cancelled, 'Live watch ended', '10:12:47 · final state recorded']
  ];
  for (var k = 0; k < acts.length; k++) {
    statusDotRow(act, 14, 44 + k * 56, acts[k][0], acts[k][1], acts[k][2], 308);
  }
}

function build132(page) {
  var f = screen(page, BATCH2B[0], 6);
  paintRunDetailFailed(f);
  fullScrim(f, 0.78);

  var m = modalShell(f, 280, 52, 880, 796, 'Modal — Replay wizard');
  T(m, 'REPLAY · run_66e2…1b4d', 28, 22, 10, 'Mono', C.muted, { ls: 2 });
  iconButton(m, 880 - 24 - 28, 18, 28, 'x', C.ink2);
  T(m, 'Replay run', 28, 40, 18, 'Bold', C.ink);
  P(m, 'Creates a new run from the original input. The original run and logs stay the same.', 28, 70, 620, 11.5, 'Regular', C.muted, 150);
  hline(m, 0, 100, 880);
  stepper(m, 28, 114, 824, ['Mode', 'Options', 'Preview', 'Confirm'], 2);

  // MODE cards
  fieldLbl(m, 'MODE', 28, 150);
  var modes = [
    { t: 'Dry run', d: 'Check what would happen. Nothing runs.', ic: 'shield', on: false },
    { t: 'Shadow', d: 'Run with outside actions blocked, then compare.', ic: 'layers', on: true },
    { t: 'Live', d: 'Create a new live run with real effects.', ic: 'zap', on: false }
  ];
  for (var i = 0; i < modes.length; i++) {
    var md = modes[i];
    var mc = frame(m, 'Mode/' + md.t, 28 + i * 177, 168, 166, 84, md.on ? mix(C.card, C.ink, 0.045) : C.sunken, 9, md.on ? C.focus : C.hair, md.on ? 1.5 : 1, true);
    icon(mc, md.ic, 12, 12, 16, md.on ? C.focus : C.ink2, 2);
    if (md.on) icon(mc, 'check-circle', 166 - 26, 12, 14, C.focus, 2);
    T(mc, md.t, 12, 34, 11.5, 'Semi Bold', C.ink);
    P(mc, md.d, 12, 52, 142, 9.5, 'Regular', C.muted, 140);
  }

  // OPTIONS
  fieldLbl(m, 'OPTIONS', 28, 268);
  var oc = frame(m, 'Options', 28, 286, 520, 172, C.sunken, 9, C.hair, 1, true);
  T(oc, 'Task version', 14, 14, 11, 'Regular', C.muted, { h: 28 });
  seg(oc, 300, 12, 206, 28, ['Original · v9', 'Latest · v12'], 1);
  T(oc, 'Target queue', 14, 54, 11, 'Regular', C.muted, { h: 28 });
  select(oc, 300, 52, 206, 28, 'reports (same queue)', { bg: C.card });
  T(oc, 'Reuse completed actions', 14, 94, 11, 'Semi Bold', C.ink);
  T(oc, 'Skips 2 actions already completed for this run.', 14, 110, 10, 'Regular', C.muted);
  toggle(oc, 470, 94, true);
  T(oc, 'Max attempts', 14, 138, 11, 'Regular', C.muted, { h: 28 });
  select(oc, 300, 136, 206, 28, '3 attempts', { bg: C.card });

  // PREVIEW
  fieldLbl(m, 'PREVIEW', 28, 472);
  var pv = frame(m, 'Preview', 28, 490, 520, 170, C.sunken, 9, C.hair, 1, true);
  var prs = [
    ['check-circle', C.success, 'Completed actions reused', '2 · nothing new is sent'],
    ['plus', C.ink2, 'New actions that will run', '1'],
    ['clock', C.ink2, 'Estimated time & worker minutes', '45s · 12 worker-min'],
    ['pulse', C.ink2, 'Usage after replay', '68% · 17,000 / 25,000 min']
  ];
  for (var p = 0; p < prs.length; p++) {
    icon(pv, prs[p][0], 14, 14 + p * 28 + 1, 14, prs[p][1], 2);
    T(pv, prs[p][2], 36, 14 + p * 28, 11, 'Regular', C.ink);
    T(pv, prs[p][3], 0, 14 + p * 28, 10.5, 'Mono', C.ink2, { w: 520 - 14, h: 16, align: 'RIGHT' });
  }
  bar(pv, 14, 126, 492, 6, 68, C.running, '1A1A1A');
  icon(pv, 'check-circle', 14, 142, 12, C.success, 2);
  T(pv, 'Task v12 accepts the original input', 32, 140, 10, 'Regular', C.muted);

  icon(m, 'info', 28, 672, 14, C.muted, 2);
  T(m, 'Original run stays untouched. Shadow results appear in Replay history.', 48, 670, 10.5, 'Regular', C.muted);

  // Right rail
  var rail = frame(m, 'Shadow rail', 572, 150, 280, 520, C.sunken, 10, C.hair, 1, true);
  T(rail, 'Shadow replay', 16, 16, 12.5, 'Semi Bold', C.ink);
  P(rail, 'Runs with outside actions blocked, then compares the result and logs with the original.', 16, 40, 248, 11, 'Regular', C.ink2, 145);
  hline(rail, 16, 138, 248);
  fieldLbl(rail, "WHAT'S BLOCKED", 16, 150);
  var blk = ['Outbound web requests', 'Outbound email & payments', 'Webhooks'];
  for (var b = 0; b < blk.length; b++) {
    icon(rail, 'ban', 16, 171 + b * 22, 13, C.muted, 2);
    T(rail, blk[b], 34, 169 + b * 22, 10.5, 'Regular', C.ink2);
  }
  P(rail, 'Outside actions are skipped and logged.', 16, 238, 248, 10, 'Regular', C.muted, 140);
  hline(rail, 16, 292, 248);
  fieldLbl(rail, 'GUARDRAILS', 16, 304);
  var grd = ['Uses worker minutes like a normal run', 'Nothing is sent to customers', 'Original run and logs stay unchanged'];
  for (var g = 0; g < grd.length; g++) {
    icon(rail, 'check', 16, 325 + g * 22, 12, C.ink2, 2.2);
    T(rail, grd[g], 32, 323 + g * 22, 10.5, 'Regular', C.ink2);
  }
  hline(rail, 16, 394, 248);
  tag(rail, 16, 406, 'Team', { mono: false, color: C.muted });
  P(rail, 'Shadow and bulk replay are on Team and above. Dry run is on every plan.', 70, 404, 194, 10, 'Regular', C.muted, 140);
  chip(rail, 16, 466, 'Preview updated 10:42:18', 'cancelled', 'clock', { h: 22, size: 10.5 });

  hline(m, 0, 712, 880);
  T(m, 'Step 3 of 4 · Preview', 28, 730, 11, 'Regular', C.muted, { h: 36 });
  btn(m, 880 - 28 - 176 - 10 - 72, 730, 72, 36, 'Back', 'default');
  btn(m, 880 - 28 - 176, 730, 176, 36, 'Continue to confirm', 'primary');
}

function lineageNode(card, x, y, w, d) {
  var n = frame(card, 'Replay/' + d.run, x, y, w, 80, C.sunken, 8, C.hair, 1, true);
  rect(n, 0, 10, 3, 60, d.accent, 2);
  chip(n, 16, 10, d.chip, d.key, d.icon, { h: 22, size: 10.5 });
  T(n, d.run, 118, 12, 11.5, 'Mono', C.ink, { h: 22 });
  var rc = chip(n, 0, 10, d.right, d.rkey, d.ric, { h: 22, size: 10.5 });
  rc.x = w - 14 - rc.width;
  T(n, d.line2, 16, 42, 10.5, 'Regular', C.muted, { w: w - 140, h: 14 });
  T(n, d.line3, 16, 58, 10.5, 'Regular', C.ink2, { w: w - 140, h: 14 });
  T(n, d.link, 0, 44, 10.5, 'Semi Bold', C.ink, { w: w - 14, h: 16, align: 'RIGHT' });
  return n;
}

function build133(page) {
  var f = screen(page, BATCH2B[1], 7);
  sidebar(f, 'runs');
  topbar(f, ['Acme Production', 'Runs', 'run_66e2…1b4d']);
  icon(f, 'arrow-left', 236, 67, 13, C.ink2, 2);
  T(f, 'Runs', 256, 64, 12, 'Medium', C.ink2);
  T(f, '/', 294, 64, 12, 'Regular', C.strong);
  T(f, 'run_66e2…1b4d', 306, 64, 12, 'Regular', C.muted);
  chip(f, 236, 88, 'Failed', 'failed', 'x-circle');
  T(f, 'run_66e2…1b4d', 322, 92, 14, 'Mono', C.ink);
  chip(f, 476, 88, 'Final', 'cancelled', 'minus-circle', { h: 24 });
  btnI(f, 1412 - 116, 86, 116, 32, 'Export history', 'default', 'download');
  btn(f, 1412 - 116 - 10 - 76, 86, 76, 32, 'Replay', 'primary');
  T(f, 'Task generate_report  ·  Queue reports  ·  Attempt 5 of 5  ·  Failed 31m ago  ·  Worker w-05  ·  Trigger API', 236, 126, 11.5, 'Regular', C.muted);
  tabsRow(f, 236, 148, 1176, ['Summary', 'Logs', 'Payload', 'Events', 'Files', 'History', 'Advanced'], 'History');

  var card = cardBox(f, 'Replay history', 236, 196, 744, 556);
  T(card, 'Replay history', 18, 14, 13, 'Semi Bold', C.ink);
  T(card, 'See every replay, who started it, and what it produced.', 18, 33, 10.5, 'Regular', C.muted);
  dot(card, 486, 38, 6, C.unknown); T(card, 'Dry run', 497, 30, 9.5, 'Regular', C.muted);
  dot(card, 552, 38, 6, C.running); T(card, 'Shadow', 563, 30, 9.5, 'Regular', C.muted);
  dot(card, 618, 38, 6, C.success); T(card, 'Live', 629, 30, 9.5, 'Regular', C.muted);

  // connectors
  rect(card, 37, 144, 1, 340, C.strong, 0);
  rect(card, 37, 208, 18, 1, C.strong, 0);
  rect(card, 37, 300, 18, 1, C.strong, 0);
  rect(card, 37, 484, 18, 1, C.strong, 0);
  rect(card, 87, 340, 1, 52, C.strong, 0);
  rect(card, 87, 392, 20, 1, C.strong, 0);

  lineageNode(card, 18, 64, 708, {
    accent: C.ink, chip: 'Original', key: 'cancelled', icon: 'play-circle', run: 'run_66e2…1b4d',
    right: 'Failed', rkey: 'failed', ric: 'x-circle',
    line2: 'API · v9 · Attempt 5 of 5 · Nov 28 10:09:02 UTC · 1.2k worker-min',
    line3: 'Task generate_report · Queue reports · Timed out', link: 'Open run →'
  });
  lineageNode(card, 56, 168, 670, {
    accent: C.unknown, chip: 'Dry run', key: 'unknown', icon: 'shield', run: 'run_a41c…9e02',
    right: 'Valid', rkey: 'success', ric: 'check-circle',
    line2: 'by @maya · 10:14:22 UTC · checked v12 · 2 actions reused, 1 new',
    line3: 'Valid · nothing ran · est. 45s / 12 worker-min', link: 'View report →'
  });
  lineageNode(card, 56, 260, 670, {
    accent: C.running, chip: 'Shadow', key: 'running', icon: 'layers', run: 'run_b72f…3d18',
    right: 'Completed', rkey: 'success', ric: 'check-circle',
    line2: 'by @maya · 10:16:05 UTC · v12 · 1 outside action blocked · 12 worker-min',
    line3: 'Completed in 44.8s · 1 output field differs', link: 'Compare →'
  });
  lineageNode(card, 108, 352, 618, {
    accent: C.success, chip: 'Live', key: 'success', icon: 'zap', run: 'run_c93a…7f41',
    right: 'Succeeded', rkey: 'success', ric: 'check-circle',
    line2: 'by agent claude-code · approved by @musa · 10:21:44 UTC',
    line3: 'Succeeded in 42.1s · 12 worker-min · 2 actions reused', link: 'Open run →'
  });
  lineageNode(card, 56, 444, 670, {
    accent: C.failed, chip: 'Shadow', key: 'running', icon: 'layers', run: 'run_d14e…2b66',
    right: 'Failed', rkey: 'failed', ric: 'x-circle',
    line2: 'by @diego · 10:31:10 UTC · v12 · max attempts 1',
    line3: 'Failed — missing field `period`. Nothing ran.', link: 'View logs →'
  });
  hline(card, 0, 524, 744);
  T(card, '4 replays · 1 live · 2 shadow · 1 dry run · history kept for the life of the workspace', 18, 524, 10.5, 'Regular', C.muted, { h: 32 });
  T(card, 'Export history →', 0, 524, 10.5, 'Semi Bold', C.ink, { w: 744 - 18, h: 32, align: 'RIGHT' });

  // Right column
  var a = cardBox(f, 'Why replay history matters', 996, 196, 416, 164);
  T(a, 'Why replay history matters', 16, 14, 12.5, 'Semi Bold', C.ink);
  P(a, 'See who replayed what, with which version, and whether earlier actions were reused.', 16, 38, 384, 11, 'Regular', C.ink2, 145);
  chip(a, 16, 112, 'Dry run', 'unknown', 'shield', { h: 22, size: 10.5 });
  chip(a, 106, 112, 'Shadow', 'running', 'layers', { h: 22, size: 10.5 });
  chip(a, 186, 112, 'Live', 'success', 'zap', { h: 22, size: 10.5 });
  T(a, 'Dry run is on every plan; shadow and bulk replay are Team and above.', 16, 142, 10, 'Regular', C.muted);

  var b = cardBox(f, 'Shadow compare', 996, 372, 416, 206);
  T(b, 'Original vs shadow output', 16, 14, 12.5, 'Semi Bold', C.ink);
  T(b, 'run_b72f…3d18 compared with run_66e2…1b4d', 16, 33, 10, 'Mono', C.muted);
  var dp = frame(b, 'Diff', 16, 54, 384, 110, C.sunken, 8, C.hair, 1, true);
  var dl = [
    ['- "status": "open"', C.failed, mix(C.card, C.failed, 0.08)],
    ['+ "status": "paid"', C.success, mix(C.card, C.success, 0.08)],
    ['  "total": 1240.00', C.ink2, null],
    ['  "lines": 14', C.ink2, null]
  ];
  for (var d = 0; d < dl.length; d++) {
    if (dl[d][2]) rect(dp, 0, 8 + d * 24, 384, 22, dl[d][2], 0);
    T(dp, dl[d][0], 12, 10 + d * 24, 10.5, 'Mono', dl[d][1], { h: 20 });
  }
  T(b, '1 field differs · 18 identical', 16, 174, 10.5, 'Regular', C.muted);
  T(b, 'Open full compare →', 0, 174, 10.5, 'Semi Bold', C.ink, { w: 416 - 16, h: 14, align: 'RIGHT' });

  var c = cardBox(f, 'Compare summary', 996, 590, 416, 162);
  T(c, 'Compare summary', 16, 14, 12.5, 'Semi Bold', C.ink);
  var cs = [
    ['Output fields', '1 of 19 differs', C.retry],
    ['Logs', '98% identical', C.ink2],
    ['Outside actions', '1 blocked · 0 sent', C.success],
    ['Worker-min used', '12 of 12 estimated', C.ink2]
  ];
  for (var s = 0; s < cs.length; s++) {
    T(c, cs[s][0], 16, 40 + s * 20, 10.5, 'Regular', C.muted);
    T(c, cs[s][1], 0, 40 + s * 20, 10.5, 'Mono', cs[s][2], { w: 416 - 16, h: 14, align: 'RIGHT' });
  }
  btn(c, 16, 124, 200, 30, 'Replay from shadow (live)', 'primary', { size: 11.5 });
  btnI(c, 224, 124, 112, 30, 'Export', 'default', 'download', { size: 11.5 });

  var note = cardBox(f, 'Retention note', 236, 770, 1176, 82);
  icon(note, 'info', 18, 16, 16, C.muted, 2);
  T(note, 'Retention note', 44, 14, 11.5, 'Semi Bold', C.ink);
  chip(note, 152, 11, 'Partial — 1 older log outside retention', 'unknown', 'help-circle', { h: 22, size: 10.5 });
  P(note, 'Runs older than 30 days may show history without payloads or logs. Links, modes, people, and outcomes are kept for the life of the workspace.', 44, 38, 940, 11, 'Regular', C.ink2, 145);
  T(note, 'View audit log →', 0, 0, 11, 'Semi Bold', C.ink, { w: 1176 - 20, h: 82, align: 'RIGHT' });
}

await loadFonts(); var page=figma.root.children.filter(function(p){return p.name==='14 - Differentiators B';})[0]; build132(page); build133(page); return 'ok '+page.children.length;
