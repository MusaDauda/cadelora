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

// ================= BATCH 4B: CD-140, CD-141 =================
var BATCH4B = [
  'CD-140 · Compliance — Evidence packs',
  'CD-141 · Data freshness states'
];

function ctrlCard(parent, x, y, ic, title, sub, chipLabel, key, chipIcon, linkLabel) {
  var c = cardBox(parent, 'Control/' + title, x, y, 384, 92);
  var ib = frame(c, 'Icon', 12, 14, 30, 30, C.sunken, 7, C.hair, 1, true);
  icon(ib, ic, 8, 8, 15, C.ink2, 2);
  T(c, title, 52, 11, 12.5, 'Semi Bold', C.ink);
  var ch = chip(c, 0, 10, chipLabel, key, chipIcon, { h: 22, size: 10.5 });
  ch.x = 384 - 12 - ch.width;
  T(c, sub, 52, 30, 10, 'Regular', C.muted, { w: 320, h: 14 });
  T(c, linkLabel, 52, 54, 10.5, 'Semi Bold', key === 'retry' ? C.retry : C.ink);
  return c;
}

function build140(page) {
  var f = screen(page, BATCH4B[0], 14);
  sidebar(f, 'settings');
  topbar(f, ['Acme Production', 'Settings', 'Compliance']);
  header(f, 'Compliance', "Evidence for your controls, generated from real activity. See what's ready and what needs attention.", [
    { label: 'Subprocessors & DPA', variant: 'secondary', w: 152 },
    { label: 'Generate evidence pack', variant: 'primary', w: 176 }
  ]);
  settingsTabsB(f, 'Compliance', 124);

  // Control cards
  ctrlCard(f, 236, 176, 'key', 'Access', 'SSO, MFA, roles, access review', 'Evidence available', 'success', 'check-circle', 'Last reviewed Nov 26 · view access review →');
  ctrlCard(f, 632, 176, 'refresh', 'Change', 'Version history, approvals, audit log', 'Evidence available', 'success', 'check-circle', '42 changes this month · view change log →');
  ctrlCard(f, 1028, 176, 'shield', 'Execution integrity', 'Runs, workers, action receipts, replay history', 'Evidence available', 'success', 'check-circle', 'Includes reset 4 receipt →');
  ctrlCard(f, 236, 280, 'lock', 'Data protection', 'Retention, erasure log, DPA acceptances', 'Action needed', 'retry', 'alert-triangle', '2 erasure requests pending review →');
  ctrlCard(f, 632, 280, 'pulse', 'Availability', 'Status history, incident reports, restore drills', 'Evidence available', 'success', 'check-circle', 'Last drill Nov 3 · passed →');
  ctrlCard(f, 1028, 280, 'credit-card', 'Billing', 'Invoices, usage ledger, spend limits', 'Evidence available', 'success', 'check-circle', 'Free-run ledger included →');

  // Evidence packs
  var pk = cardBox(f, 'Evidence packs', 236, 388, 740, 326);
  T(pk, 'Evidence packs', 18, 12, 13, 'Semi Bold', C.ink);
  T(pk, 'PDF summary and JSON, covering the controls you choose.', 18, 31, 10.5, 'Regular', C.muted);
  tableHeaderRow(pk, 0, 54, 740, [[18, 'PACK'], [290, 'RANGE'], [416, 'CONTROLS'], [516, 'STATUS'], [648, 'DOWNLOAD']]);
  var packs = [
    { n: 'SOC 2 control evidence — Q4 2026', sub: 'Generated Nov 28 · 10:12 UTC · ID 4c9e…a1', r: 'Oct 1 – Dec 31, 2026', c: '6 of 6', st: 'Ready', k: 'success', ic: 'check-circle', act: 'Download ZIP' },
    { n: 'Access review — November 2026', sub: 'Generated Nov 27 · 16:40 UTC · ID 7b2d…f4', r: 'Nov 1 – Nov 30', c: 'Access', st: 'Ready', k: 'success', ic: 'check-circle', act: 'Download ZIP' },
    { n: 'Change evidence — November 2026', sub: 'Generated Nov 27 · 16:41 UTC · ID 91c0…e8', r: 'Nov 1 – Nov 30', c: 'Change, Execution', st: 'Ready', k: 'success', ic: 'check-circle', act: 'Download ZIP' },
    { n: 'DPA & subprocessors pack', sub: 'Started 10:41 UTC · 3 of 5 documents ready', r: 'Jan 1 – Nov 28', c: 'Data protection', st: 'Generating…', k: 'running', ic: 'refresh', act: '42%' },
    { n: 'FY 2026 auditor pack', sub: 'Generated Sep 30 · superseded by the Q4 pack', r: 'Jan 1 – Dec 31, 2026', c: 'All', st: 'Superseded', k: 'cancelled', ic: 'minus-circle', act: 'Download ZIP' }
  ];
  for (var p = 0; p < packs.length; p++) {
    var d = packs[p];
    var y = 84 + p * 42;
    T(pk, d.n, 18, y + 6, 11.5, 'Semi Bold', p === 4 ? C.ink2 : C.ink, { h: 16 });
    T(pk, d.sub, 18, y + 23, 9.5, p === 3 ? 'Regular' : 'Mono', C.muted, { h: 14 });
    T(pk, d.r, 290, y + 11, 10.5, 'Regular', C.ink2, { h: 16 });
    T(pk, d.c, 416, y + 11, 10.5, 'Regular', C.ink2, { h: 16 });
    chip(pk, 516, y + 10, d.st, d.k, d.ic, { h: 22, size: 10 });
    if (p === 3) T(pk, d.act, 648, y + 11, 10.5, 'Mono', C.running, { h: 16 });
    else T(pk, d.act, 648, y + 11, 10.5, 'Semi Bold', C.ink, { h: 16 });
    if (p < packs.length - 1) hline(pk, 0, y + 42, 740);
  }
  hline(pk, 0, 294, 740);
  T(pk, 'Every pack includes a PDF summary and raw JSON.', 18, 294, 10.5, 'Regular', C.muted, { h: 32 });
  T(pk, 'View generation history →', 0, 294, 10.5, 'Semi Bold', C.ink, { w: 740 - 18, h: 32, align: 'RIGHT' });

  // Auditor sessions
  var au = cardBox(f, 'Auditor sessions', 992, 388, 420, 196);
  T(au, 'Auditor sessions', 16, 14, 13, 'Semi Bold', C.ink);
  btnI(au, 420 - 16 - 114, 10, 114, 28, 'Create session', 'default', 'plus', { size: 11 });
  T(au, 'Time-boxed read-only access for external auditors.', 16, 34, 10.5, 'Regular', C.muted);
  hline(au, 0, 58, 420);
  var ses = [
    { e: 'sarah@audit.io', sub: 'Read-only · Access, Change, Execution · expires in 5d', st: 'Active', k: 'success', ic: 'check-circle' },
    { e: 'j.lee@auditco.com', sub: 'Read-only · expired Nov 20 · downloads kept', st: 'Expired', k: 'cancelled', ic: 'clock' }
  ];
  for (var s = 0; s < ses.length; s++) {
    var sy = 66 + s * 48;
    T(au, ses[s].e, 16, sy, 11.5, 'Semi Bold', s === 1 ? C.ink2 : C.ink, { h: 16 });
    T(au, ses[s].sub, 16, sy + 16, 9.5, 'Regular', C.muted, { w: 300, h: 14 });
    chip(au, 0, sy + 2, ses[s].st, ses[s].k, ses[s].ic, { h: 22, size: 10 }).x = 420 - 16 - (s === 0 ? 78 : 86);
    if (s === 0) hline(au, 16, sy + 44, 388, '141414');
  }
  T(au, 'Sessions are read-only, watermarked, and can be revoked.', 16, 160, 10, 'Regular', C.muted);
  T(au, 'View session audit →', 16, 176, 10.5, 'Semi Bold', C.ink);

  // Access review
  var ar = cardBox(f, 'Access review', 992, 598, 420, 116);
  T(ar, 'Access review', 16, 12, 13, 'Semi Bold', C.ink);
  T(ar, '14 members · 3 admins · 2 API keys · 3 agent identities', 16, 34, 11, 'Medium', C.ink2);
  P(ar, '3 findings: inactive member (92 days), unused key (45 days), agent without an owner.', 16, 52, 388, 10, 'Regular', C.muted, 140);
  T(ar, 'Open access review →', 16, 90, 10.5, 'Semi Bold', C.ink);

  // Retention & erasure
  var re = cardBox(f, 'Retention & erasure log', 236, 730, 740, 126);
  T(re, 'Retention & erasure log', 16, 12, 13, 'Semi Bold', C.ink);
  var ers = [
    { t: 'Erasure request er_2291 · customer northwind · check passed Nov 26', sub: 'Awaiting second approver · no data deleted yet', st: 'Pending', k: 'retry', ic: 'clock' },
    { t: 'Erasure completed er_2284 · Nov 18 · receipt 9c2e…71', sub: 'Retention: 90 days · audit log 365 days', st: 'Completed', k: 'success', ic: 'check-circle' }
  ];
  for (var e = 0; e < ers.length; e++) {
    var ey = 36 + e * 42;
    T(re, ers[e].t, 16, ey, 10.5, 'Medium', C.ink2, { h: 16 });
    T(re, ers[e].sub, 16, ey + 16, 9.5, 'Regular', C.muted, { h: 14 });
    chip(re, 0, ey + 2, ers[e].st, ers[e].k, ers[e].ic, { h: 22, size: 10 }).x = 740 - 16 - (e === 0 ? 84 : 104);
    if (e === 0) hline(re, 16, ey + 38, 708, '141414');
  }

  // Subprocessors
  var sp = cardBox(f, 'Subprocessors & DPA', 992, 730, 420, 126);
  T(sp, 'Subprocessors & DPA', 16, 12, 13, 'Semi Bold', C.ink);
  T(sp, '5 subprocessors · all DPAs accepted', 16, 36, 11, 'Medium', C.ink2);
  T(sp, 'Last DPA acceptance Oct 14, 2026', 16, 54, 10.5, 'Regular', C.muted);
  T(sp, 'View subprocessors →', 16, 90, 10.5, 'Semi Bold', C.ink);
  chip(sp, 0, 12, '5 active', 'success', 'check-circle', { h: 22, size: 10 }).x = 420 - 16 - 86;

  T(f, 'Evidence packs and auditor sessions are Enterprise features. Access review and audit export are included on Team and above.', 236, 868, 10.5, 'Regular', C.muted);
}

function build141(page) {
  var f = screen(page, BATCH4B[1], 15);
  sidebar(f, 'runs');
  topbar(f, ['Acme Production', 'Runs', 'Freshness']);
  header(f, 'Data freshness', "Every view shows how fresh its data is, and what's missing or unknown.", [
    { label: 'How freshness works ↗', variant: 'secondary', w: 156 }
  ]);

  fieldLbl(f, 'FRESHNESS BADGES', 236, 128);
  var bc = cardBox(f, 'Freshness badges', 236, 144, 1176, 104);
  var badges = [
    ['Live · as of 10:42:03', 'success', 'pulse', 'Live updates arrive within 2 seconds.'],
    ['Stale 45s', 'retry', 'clock', 'No update for 45s. Last known values stay visible.'],
    ['Partial — 2 of 3 sources', 'unknown', 'layers', 'One source is delayed. We say which one.'],
    ['Unknown — last known 10:40', 'unknown', 'help-circle', "Source unreachable. We don't guess a state."],
    ['Degraded — 1 component', 'retry', 'alert-triangle', 'Some live updates are delayed; status still works.']
  ];
  for (var i = 0; i < badges.length; i++) {
    var bx = 18 + i * 224;
    chip(bc, bx, 16, badges[i][0], badges[i][1], badges[i][2], { h: 26, size: 11 });
    P(bc, badges[i][3], bx, 52, 200, 10, 'Regular', C.muted, 140);
  }

  fieldLbl(f, 'STATE PANELS', 236, 264);

  // 1 STALE
  var c1 = cardBox(f, 'Stale panel', 236, 280, 582, 178);
  fieldLbl(c1, 'STALE', 16, 12);
  var p1 = frame(c1, 'Panel', 16, 34, 550, 128, C.sunken, 8, C.hair, 1, true);
  T(p1, 'Runs · queue payments', 14, 10, 11.5, 'Semi Bold', C.ink);
  chip(p1, 0, 9, 'Stale 45s', 'retry', 'clock', { h: 22, size: 10.5 }).x = 550 - 12 - 100;
  T(p1, 'Showing last known data from 10:41:18. Reconnecting…', 14, 42, 11, 'Regular', C.ink2, { w: 440, h: 16 });
  hline(p1, 14, 76, 522);
  T(p1, 'Updated 10:41:18 UTC · retry in 3s', 14, 88, 10, 'Mono', C.muted, { h: 28 });
  btnI(p1, 550 - 12 - 100, 86, 100, 28, 'Refresh now', 'default', 'refresh', { size: 10.5 });

  // 2 PARTIAL
  var c2 = cardBox(f, 'Partial panel', 830, 280, 582, 178);
  fieldLbl(c2, 'PARTIAL', 16, 12);
  var p2 = frame(c2, 'Panel', 16, 34, 550, 128, C.sunken, 8, C.hair, 1, true);
  T(p2, 'Usage by queue', 14, 10, 11.5, 'Semi Bold', C.ink);
  chip(p2, 0, 9, 'Partial — 2 of 3 sources', 'unknown', 'layers', { h: 22, size: 10.5 }).x = 550 - 12 - 194;
  var pr = [['payments', '9,840 min', C.success, 'check-circle'], ['reports', '5,210 min', C.success, 'check-circle'], ['emails', 'source delayed — retrying', C.retry, 'clock']];
  for (var r = 0; r < pr.length; r++) {
    icon(p2, pr[r][3], 14, 43 + r * 20, 12, pr[r][2], 2);
    T(p2, pr[r][0], 32, 41 + r * 20, 10.5, 'Regular', C.ink2, { h: 16 });
    T(p2, pr[r][1], 0, 41 + r * 20, 10, 'Mono', pr[r][2], { w: 550 - 12, h: 16, align: 'RIGHT' });
  }
  T(p2, 'Retry missing source →', 14, 104, 10.5, 'Semi Bold', C.ink);

  // 3 UNKNOWN
  var c3 = cardBox(f, 'Unknown panel', 236, 468, 582, 178);
  fieldLbl(c3, 'UNKNOWN', 16, 12);
  var p3 = frame(c3, 'Panel', 16, 34, 550, 128, C.sunken, 8, C.hair, 1, true);
  T(p3, 'run_7a1d…9f02 · Action status', 14, 10, 11.5, 'Mono', C.ink);
  chip(p3, 0, 9, 'Unknown — checking', 'unknown', 'help-circle', { h: 22, size: 10.5 }).x = 550 - 12 - 150;
  P(p3, "No word from worker w-05 since 10:40:12 UTC. We won't retry this action until someone confirms what happened.", 14, 42, 522, 11, 'Regular', C.ink2, 145);
  T(p3, 'Open Actions →', 14, 100, 10.5, 'Semi Bold', C.ink);
  T(p3, 'Action ID act_2b7c…91', 0, 100, 10, 'Mono', C.muted, { w: 550 - 12, h: 16, align: 'RIGHT' });

  // 4 CONFLICT
  var c4 = cardBox(f, 'Conflict panel', 830, 468, 582, 178);
  fieldLbl(c4, 'CONFLICT', 16, 12);
  var p4 = frame(c4, 'Panel', 16, 34, 550, 128, C.sunken, 8, C.hair, 1, true);
  T(p4, 'This run changed since you opened it', 14, 10, 11.5, 'Semi Bold', C.ink);
  var cchip = chip(p4, 0, 9, 'Conflict', 'failed', 'alert-triangle', { h: 22, size: 10.5 }); cchip.x = 550 - 12 - cchip.width;
  T(p4, 'Version 7 → 8 · edited by @diego at 10:41:52.', 14, 42, 11, 'Regular', C.ink2, { w: 500, h: 16 });
  hline(p4, 14, 76, 522);
  btn(p4, 14, 86, 104, 28, 'Reload latest', 'primary', { size: 10.5 });
  btn(p4, 126, 86, 124, 28, 'Compare changes', 'default', { size: 10.5 });
  T(p4, 'nothing was overwritten', 0, 86, 10, 'Mono', C.muted, { w: 550 - 12, h: 28, align: 'RIGHT' });

  // 5 FORBIDDEN
  var c5 = cardBox(f, 'Forbidden panel', 236, 656, 582, 178);
  fieldLbl(c5, 'FORBIDDEN', 16, 12);
  var p5 = frame(c5, 'Panel', 16, 34, 550, 128, C.sunken, 8, C.hair, 1, true);
  icon(p5, 'lock', 14, 13, 16, C.ink2, 2);
  T(p5, "You don't have permission to view payloads", 38, 11, 11.5, 'Semi Bold', C.ink);
  P(p5, 'IDs, states and timestamps are still visible. Ask a workspace owner for the Developer role to see payloads and logs.', 14, 42, 522, 11, 'Regular', C.ink2, 145);
  T(p5, 'Request access →', 14, 100, 10.5, 'Semi Bold', C.ink);
  T(p5, 'Access needed: view payloads', 0, 100, 10, 'Regular', C.muted, { w: 550 - 12, h: 16, align: 'RIGHT' });

  // 6 DEGRADED
  var c6 = cardBox(f, 'Degraded panel', 830, 656, 582, 178);
  fieldLbl(c6, 'DEGRADED', 16, 12);
  var p6 = frame(c6, 'Panel', 16, 34, 550, 128, C.sunken, 8, C.hair, 1, true);
  var db = frame(p6, 'Banner', 12, 10, 526, 40, mix(C.card, C.retry, 0.08), 8, mix(C.card, C.retry, 0.3), 1, true);
  icon(db, 'alert-triangle', 12, 12, 15, C.retry, 2);
  T(db, 'Some live updates are delayed — last known data is still available.', 34, 0, 10.5, 'Regular', C.ink2, { w: 380, h: 40 });
  T(db, 'Status page ↗', 0, 0, 10.5, 'Semi Bold', C.ink, { w: 526 - 12, h: 40, align: 'RIGHT' });
  fieldLbl(p6, 'RUN DETAIL — FINAL STATE', 14, 60);
  chip(p6, 14, 78, 'Succeeded · final', 'success', 'check-circle', { h: 24, size: 10.5 });
  T(p6, "Live updates ended at 10:42:09 UTC. This won't change.", 14, 108, 10.5, 'Regular', C.muted);

  T(f, 'The same labels appear on the status page, exports, and API.', 236, 852, 11, 'Regular', C.muted);
}

await loadFonts(); var page=figma.root.children.filter(function(p){return p.name==='14 - Differentiators B';})[0]; build140(page); build141(page); return 'ok '+page.children.length;
