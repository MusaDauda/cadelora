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

// ================= BATCH 3B: CD-136, CD-137 =================
var BATCH3B = [
  'CD-136 · Settings — Agent access',
  'CD-137 · Approval request'
];

function build136(page) {
  var f = screen(page, BATCH3B[0], 10);
  sidebar(f, 'settings');
  topbar(f, ['Acme Production', 'Settings', 'Agent access']);
  header(f, 'Agent access', 'Let AI agents read your workspace and suggest changes. A person approves every change.', [
    { label: 'Revoke all sessions', variant: 'danger', w: 168 },
    { label: 'Add agent identity', variant: 'primary', w: 158 }
  ]);
  settingsTabsB(f, 'Agent access', 124);

  // Banner
  var bn = cardBox(f, 'Guardrail banner', 236, 176, 1176, 56);
  icon(bn, 'shield', 18, 19, 18, C.ink, 2);
  T(bn, 'Agents can look. A person approves every change.', 48, 12, 12.5, 'Semi Bold', C.ink);
  T(bn, 'Agents suggest an action. When someone approves, it runs once, exactly as shown.', 48, 32, 11, 'Regular', C.muted);
  T(bn, 'How agent access works ↗', 0, 0, 11, 'Semi Bold', C.ink, { w: 1176 - 18, h: 56, align: 'RIGHT' });

  // Identities
  var id = cardBox(f, 'Agent identities', 236, 248, 740, 310);
  T(id, 'Agent identities', 18, 14, 13, 'Semi Bold', C.ink);
  T(id, 'Each agent has a name, an owner, and a clear set of permissions.', 18, 33, 10.5, 'Regular', C.muted);
  T(id, 'View audit log →', 0, 15, 10, 'Semi Bold', C.ink, { w: 740 - 18, h: 14, align: 'RIGHT' });
  tableHeaderRow(id, 0, 56, 740, [[18, 'AGENT'], [188, 'OWNER'], [262, 'ALLOWED'], [402, 'ACCESS'], [512, 'LIMITS'], [612, 'STATUS']]);
  var agents = [
    { n: 'claude-code', t: 'AI connection · ags_71c2', o: '@maya', a: 'read, propose replay', s: 'Customer acme', b: '25 runs / 1h', st: 'Active', k: 'success', ic: 'check-circle' },
    { n: 'ci-triage-bot', t: 'AI connection', o: '@diego', a: 'read, propose cancel', s: 'Queue reports', b: '10 runs / 30m', st: 'Active', k: 'success', ic: 'check-circle' },
    { n: 'incident-copilot', t: 'Slack app', o: '@lena', a: 'read only', s: 'Workspace', b: 'Read only', st: 'Read-only', k: 'cancelled', ic: 'eye' },
    { n: 'old-codex-agent', t: 'AI connection · revoked Nov 12', o: '@tom', a: 'read, propose replay', s: 'Workspace', b: '50 runs / 1h', st: 'Revoked', k: 'cancelled', ic: 'ban', dim: true }
  ];
  for (var i = 0; i < agents.length; i++) {
    var g = agents[i];
    var y = 88 + i * 48;
    T(id, g.n, 18, y + 7, 11.5, 'Mono', g.dim ? C.ink2 : C.ink, { h: 16 });
    T(id, g.t, 18, y + 24, 10, 'Regular', C.muted, { h: 14 });
    T(id, g.o, 188, y, 11, 'Regular', C.ink2, { h: 48 });
    T(id, g.a, 262, y, 10.5, 'Regular', C.ink2, { h: 48 });
    T(id, g.s, 402, y, 10.5, 'Regular', C.ink2, { h: 48 });
    T(id, g.b, 512, y, 10, 'Mono', C.ink2, { h: 48 });
    chip(id, 612, y + 13, g.st, g.k, g.ic, { h: 22, size: 10.5 });
    icon(id, 'more', 716, y + 17, 14, C.muted, 2);
    if (i < agents.length - 1) hline(id, 0, y + 48, 740);
  }
  hline(id, 0, 280, 740);
  T(id, '4 agents · 3 active · 1 revoked · sessions end after 12h idle', 18, 280, 10.5, 'Regular', C.muted, { h: 30 });

  // Blast radius policy
  var bp = cardBox(f, 'Approval limits', 992, 248, 420, 310);
  T(bp, 'Approval limits', 18, 14, 13, 'Semi Bold', C.ink);
  P(bp, 'How much one approval can affect, and when a person must approve.', 18, 34, 384, 10.5, 'Regular', C.muted, 145);
  var prs = [
    ['Max runs per approval', '25 runs'],
    ['Time window', '1 hour'],
    ['Needs approval', 'Any change'],
    ['Auto-approve read-only', 'On'],
    ['Approval valid for', '2 minutes']
  ];
  for (var p = 0; p < prs.length; p++) {
    T(bp, prs[p][0], 18, 74 + p * 32, 11, 'Regular', C.muted, { h: 22 });
    T(bp, prs[p][1], 0, 74 + p * 32, 11, 'Mono', C.ink, { w: 420 - 18, h: 22, align: 'RIGHT' });
    if (p < prs.length - 1) hline(bp, 18, 74 + p * 32 + 27, 384, '141414');
  }
  hline(bp, 0, 238, 420);
  T(bp, 'Approvals are single-use and tied to the exact action shown.', 18, 248, 10.5, 'Regular', C.muted);
  T(bp, 'Edit limits →', 18, 274, 11, 'Semi Bold', C.ink);

  // Recent sessions
  var ss = cardBox(f, 'Recent agent sessions', 236, 574, 740, 278);
  T(ss, 'Recent agent sessions', 18, 12, 13, 'Semi Bold', C.ink);
  T(ss, 'Last 24 hours · 18 sessions · 3 requests · 2 approved', 18, 31, 10.5, 'Regular', C.muted);
  T(ss, 'Revoke all sessions', 0, 14, 10.5, 'Semi Bold', C.retry, { w: 740 - 18, h: 14, align: 'RIGHT' });
  tableHeaderRow(ss, 0, 50, 740, [[18, 'TIME'], [86, 'AGENT'], [196, 'SESSION'], [296, 'ACTIVITY'], [560, 'OUTCOME']]);
  var sess = [
    ['10:38:12', 'claude-code', 'ags_71c2', 'Proposed replay 12 runs in queue invoices', 'Waiting for approval', 'retry', 'clock', true],
    ['10:31:44', 'claude-code', 'ags_71c2', 'Read runs and usage', 'Allowed', 'success', 'check-circle', false],
    ['10:21:44', 'claude-code', 'ags_5e09', 'Replay 3 runs in invoices · approved by @maya', 'Executed', 'success', 'check-circle', false],
    ['09:52:03', 'ci-triage-bot', 'ags_3a71', 'Proposed cancel 4 runs · rejected by @diego', 'Rejected', 'cancelled', 'ban', false],
    ['09:40:18', 'incident-copilot', 'ags_2d88', 'Read schedule history', 'Allowed', 'success', 'check-circle', false]
  ];
  for (var s = 0; s < sess.length; s++) {
    var y2 = 78 + s * 40;
    if (sess[s][7]) rect(ss, 0, y2, 740, 40, mix(C.card, C.retry, 0.05), 0);
    T(ss, sess[s][0], 18, y2, 10, 'Mono', C.muted, { h: 40 });
    T(ss, sess[s][1], 86, y2, 10.5, 'Mono', sess[s][7] ? C.ink : C.ink2, { h: 40 });
    T(ss, sess[s][2], 196, y2, 10, 'Mono', C.muted, { h: 40 });
    T(ss, sess[s][3], 296, y2, 10.5, 'Regular', sess[s][7] ? C.ink : C.ink2, { w: 256, h: 40 });
    chip(ss, 560, y2 + 9, sess[s][4], sess[s][5], sess[s][6], { h: 22, size: 10 });
    if (s < sess.length - 1) hline(ss, 0, y2 + 40, 740);
  }

  // MCP card
  var mc = cardBox(f, 'AI connections', 992, 574, 420, 278);
  T(mc, 'AI connections', 18, 14, 13, 'Semi Bold', C.ink);
  P(mc, 'Agents connect with an access key. Reading is always safe; changes are only suggested.', 18, 36, 384, 11, 'Regular', C.ink2, 145);
  fieldLbl(mc, 'CAN READ', 18, 86);
  var readTools = ['Runs', 'Attempts', 'Usage', 'Schedules', 'History', 'Files', 'Queues'];
  var tx = 18, ty = 104;
  for (var t = 0; t < readTools.length; t++) {
    var tg = tag(mc, tx, ty, readTools[t], { mono: true, size: 10, h: 22 });
    tx += tg.width + 6;
    if (tx > 360) { tx = 18; ty += 28; }
  }
  fieldLbl(mc, 'CAN SUGGEST', 18, 170);
  var propTools = ['Replay', 'Cancel', 'Retry failed'];
  var px = 18, py = 188;
  for (var q = 0; q < propTools.length; q++) {
    var pt = tag(mc, px, py, propTools[q], { mono: true, size: 10, h: 22, color: C.ink });
    px += pt.width + 6;
    if (px > 402) { px = 18; py += 28; }
  }
  T(mc, 'Agents can\'t delete or change anything directly.', 18, 222, 10.5, 'Regular', C.ink2);
  hline(mc, 0, 248, 420);
  T(mc, 'Read-only AI access is on Pro and above.', 18, 258, 10, 'Regular', C.muted);
  T(mc, 'Advanced setup →', 0, 258, 10, 'Semi Bold', C.ink, { w: 420 - 18, h: 14, align: 'RIGHT' });
}

function build137(page) {
  var f = screen(page, BATCH3B[1], 11);
  sidebar(f, 'runs');
  topbar(f, ['Acme Production', 'Approvals']);
  header(f, 'Approvals', 'High-risk actions wait here for a person. Each approval is tied to the exact action shown.', [
    { label: 'Audit log', variant: 'secondary', w: 88 },
    { label: 'Approval limits', variant: 'secondary', w: 140 }
  ]);
  tabsRow(f, 236, 124, 1176, ['Waiting on me (2)', 'All open (3)', 'Resolved'], 'Waiting on me (2)');

  // Selected proposal card
  var c1 = frame(f, 'Agent proposal card', 236, 176, 704, 400, C.card, 10, C.focus, 1.5, true);
  var ib = frame(c1, 'Agent icon', 18, 18, 36, 36, C.sunken, 8, C.hair, 1, true);
  icon(ib, 'terminal', 9, 9, 18, C.ink, 2);
  T(c1, 'Agent claude-code wants to replay 12 runs', 66, 14, 15, 'Semi Bold', C.ink);
  T(c1, 'claude-code · AI connection · owned by @maya · session ags_71c2', 66, 37, 10.5, 'Regular', C.muted);
  chip(c1, 0, 18, 'Waiting for approval', 'retry', 'clock', { h: 24 }).x = 704 - 18 - 158;
  hline(c1, 0, 68, 704);

  T(c1, 'Replay 12 failed runs in queue invoices from batch batch_4f2a…9c10. Succeeded runs are not affected.', 18, 82, 12, 'Regular', C.ink2);
  var hb = frame(c1, 'Canonical command', 18, 114, 668, 56, C.sunken, 8, C.hair, 1, true);
  fieldLbl(hb, 'ACTION DETAILS', 12, 8);
  T(hb, 'Action ID 3a7b91c4d0e2f6a8…e8f2', 12, 25, 11.5, 'Mono', C.ink);
  iconButton(hb, 668 - 40, 14, 28, 'copy', C.muted);
  T(c1, 'Tied to this exact action. If the request changes, this expires.', 18, 180, 10.5, 'Regular', C.muted);

  var stx = 18;
  var scope = ['Customer acme', 'Queue invoices', '12 runs', 'Est. 60 worker-min'];
  for (var sc = 0; sc < scope.length; sc++) {
    var st = tag(c1, stx, 206, scope[sc], { mono: false, color: C.ink2, h: 24, size: 10.5 });
    stx += st.width + 8;
  }
  hline(c1, 0, 248, 704);
  fieldLbl(c1, 'AFFECTED RUNS · 12', 18, 260);
  var rtx = 18;
  var rids = ['run_5a2c…e01', 'run_6b3d…f12', 'run_7c4e…a23', '+9 more'];
  for (var r = 0; r < rids.length; r++) {
    var rt = tag(c1, rtx, 280, rids[r], { mono: r < 3, color: r < 3 ? C.ink2 : C.muted, h: 24, size: 10.5 });
    rtx += rt.width + 8;
  }
  T(c1, 'All 12 failed with a rate limit in the last hour · 2 actions already completed', 18, 316, 10.5, 'Regular', C.muted);
  hline(c1, 0, 352, 704);
  btn(c1, 18, 360, 84, 32, 'Reject', 'danger');
  btnI(c1, 112, 360, 130, 32, 'Approve & run', 'primary', 'check');
  T(c1, 'Approving asks for your passkey. The approval lasts 2 minutes.', 254, 360, 10.5, 'Regular', C.muted, { w: 432, h: 32 });

  // Second approval (human)
  var c2 = cardBox(f, 'Refund approval', 236, 592, 704, 136);
  var ib2 = frame(c2, 'Icon', 16, 16, 32, 32, C.sunken, 8, C.hair, 1, true);
  icon(ib2, 'credit-card', 8, 8, 16, C.ink2, 2);
  T(c2, 'Refund $420.00 to Acme', 60, 13, 13, 'Semi Bold', C.ink);
  T(c2, 'Requested by worker w-07 · invoice.render · expires in 3h 12m', 60, 33, 10.5, 'Regular', C.muted);
  chip(c2, 0, 14, 'Waiting on me', 'retry', 'clock', { h: 22 }).x = 704 - 16 - 124;
  T(c2, 'Refund to acct_4421 for invoice inv_8821 · rule: over $200 needs a person', 60, 56, 10.5, 'Regular', C.ink2);
  T(c2, '2 prior attempts failed · refund was never sent', 60, 76, 10.5, 'Regular', C.muted);
  btn(c2, 60, 94, 90, 30, 'Review', 'default', { size: 11.5 });
  btn(c2, 160, 94, 84, 30, 'Reject', 'ghost', { size: 11.5 });

  // Expired proposal
  var c3 = frame(f, 'Expired proposal', 236, 740, 704, 106, mix(C.card, C.ink, 0.02), 10, C.hair, 1, true);
  icon(c3, 'clock', 18, 16, 16, C.muted, 2);
  T(c3, 'Agent ci-triage-bot proposed cancelling 4 runs in queue reports', 44, 12, 12, 'Semi Bold', C.ink2);
  T(c3, 'Expired 10:02 UTC · nothing ran · the agent needs to ask again', 44, 32, 10.5, 'Regular', C.muted);
  chip(c3, 0, 13, 'Expired', 'cancelled', 'clock', { h: 22 }).x = 704 - 16 - 96;
  T(c3, 'Queue reports · 4 runs · Action ID 9d1e…4b02', 44, 58, 10, 'Mono', C.muted);
  T(c3, 'View session →', 44, 78, 10.5, 'Semi Bold', C.ink2);

  // Right: What will happen
  var wa = cardBox(f, 'What will happen', 960, 176, 452, 236);
  T(wa, 'What will happen', 16, 14, 13, 'Semi Bold', C.ink);
  var steps = [
    ['key', 'You approve once', 'Single-use, valid for 2 minutes, tied to this exact action.'],
    ['refresh', '12 failed runs are replayed', 'Queue invoices; succeeded members are skipped.'],
    ['layers', 'Completed actions are reused', "2 actions won't run twice."],
    ['list', 'Everything is recorded', 'Audit log: agent, approver @musa, outcome.']
  ];
  for (var s = 0; s < steps.length; s++) {
    var sy = 44 + s * 46;
    icon(wa, steps[s][0], 16, sy + 2, 15, C.ink2, 2);
    T(wa, steps[s][1], 40, sy, 11.5, 'Semi Bold', C.ink);
    T(wa, steps[s][2], 40, sy + 16, 10.5, 'Regular', C.muted, { w: 392, h: 14 });
  }

  // Right: Blast radius
  var br = cardBox(f, 'Impact', 960, 424, 452, 168);
  T(br, 'Impact', 16, 14, 13, 'Semi Bold', C.ink);
  bar(br, 16, 42, 420, 8, 48, C.ink2, '1A1A1A');
  T(br, '12 of 25 runs allowed', 16, 56, 11, 'Medium', C.ink2);
  T(br, '48% of per-approval limit', 0, 56, 10, 'Mono', C.muted, { w: 452 - 16, h: 16, align: 'RIGHT' });
  hline(br, 16, 80, 420);
  T(br, 'Applies to', 16, 90, 10.5, 'Regular', C.muted);
  T(br, '1 queue · 1 customer', 0, 90, 10.5, 'Regular', C.ink2, { w: 452 - 16, h: 16, align: 'RIGHT' });
  T(br, 'Window', 16, 108, 10.5, 'Regular', C.muted);
  T(br, 'expires in 3h 56m', 0, 108, 10.5, 'Mono', C.ink2, { w: 452 - 16, h: 16, align: 'RIGHT' });
  chip(br, 16, 132, 'Within limits', 'success', 'check-circle', { h: 22, size: 10.5 });

  // Right: Agent session
  var ag = cardBox(f, 'Agent session', 960, 606, 452, 150);
  T(ag, 'Agent session', 16, 14, 13, 'Semi Bold', C.ink);
  var ars = [
    ['Session', 'ags_71c2 · claude-code'],
    ['Started', '10:31:44 UTC · 14 reads · 1 request'],
    ['Owner', '@maya · maya@acme.dev']
  ];
  for (var a = 0; a < ars.length; a++) {
    T(ag, ars[a][0], 16, 38 + a * 20, 10.5, 'Regular', C.muted);
    T(ag, ars[a][1], 0, 38 + a * 20, 10.5, 'Regular', C.ink2, { w: 452 - 16, h: 14, align: 'RIGHT' });
  }
  btnI(ag, 16, 106, 122, 30, 'Revoke session', 'danger', 'ban', { size: 11 });
  btnI(ag, 148, 106, 132, 30, 'View session log', 'default', 'external', { size: 11 });

  // Bottom note
  var nt = cardBox(f, 'Approval note', 960, 770, 452, 76);
  icon(nt, 'info', 14, 14, 15, C.muted, 2);
  P(nt, 'Approvals don\'t expire silently. If anything changes, the card says why and nothing runs.', 38, 12, 400, 10.5, 'Regular', C.ink2, 145);
}

await loadFonts(); var page=figma.root.children.filter(function(p){return p.name==='14 - Differentiators B';})[0]; build136(page); build137(page); return 'ok '+page.children.length;
