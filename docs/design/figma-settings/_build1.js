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
// ---- Base pages (reused behind dialogs) ----

function membersBase(f) {
  sidebar(f, 'settings');
  topbar(f, ['Acme Production', 'Settings', 'Members']);
  header(f, 'Members', 'People with access to Acme Production. Roles decide what they can view and change.', [
    { label: 'Roles & permissions', variant: 'secondary', w: 154 },
    { label: 'Invite member', variant: 'primary', w: 112 }
  ]);
  settingsTabs(f, 'members', 124);
  // toolbar
  input(f, 236, 176, 280, 32, 'Search by name or email…', { placeholder: true, icon: 'search', bg: C.card });
  select(f, 528, 176, 124, 32, 'All roles');
  select(f, 664, 176, 136, 32, 'All statuses');
  T(f, '15 of 25 seats used · 3 invitations pending', 236, 176, 11.5, 'Regular', C.muted, { w: 1176, h: 32, align: 'RIGHT' });
  // table
  var card = frame(f, 'Members table', 236, 224, 1176, 498, C.card, 10, C.hair, 1);
  tableHeaderRow(card, 0, 0, 1176, [[20, 'MEMBER'], [508, 'ROLE'], [644, 'STATUS'], [780, '2FA'], [904, 'LAST ACTIVE']]);
  var rows = [
    { name: 'Musa Adeyemi', email: 'musa@acme.dev', ini: 'MA', role: 'Owner', roleW: 66, status: 'Active', key: 'success', icon: 'check-circle', twofa: 'Passkey', last: '2 min ago' },
    { name: 'Lena Kowalski', email: 'lena@acme.dev', ini: 'LK', role: 'Admin', roleW: 66, status: 'Active', key: 'success', icon: 'check-circle', twofa: 'Authenticator', last: '18 min ago' },
    { name: 'Diego Ferreira', email: 'diego@acme.dev', ini: 'DF', role: 'Developer', roleW: 86, status: 'Active', key: 'success', icon: 'check-circle', twofa: 'Authenticator', last: '1h ago' },
    { name: 'Priya Raman', email: 'priya@acme.dev', ini: 'PR', role: 'Developer', roleW: 86, status: 'Active', key: 'success', icon: 'check-circle', twofa: 'Passkey', last: '3h ago' },
    { name: 'Tom Becker', email: 'tom@acme.dev', ini: 'TB', role: 'Operator', roleW: 80, status: 'Active', key: 'success', icon: 'check-circle', twofa: 'Authenticator', last: 'Yesterday' },
    { name: 'Sofia Marchetti', email: 'sofia@acme.dev', ini: 'SM', role: 'Billing', roleW: 70, status: 'Active', key: 'success', icon: 'check-circle', twofa: 'Authenticator', last: '2 days ago' },
    { name: 'Noah Williams', email: 'noah@acme.dev', ini: 'NW', role: 'Developer', roleW: 86, status: 'Invited', key: 'retry', icon: 'mail', twofa: 'Not set up', last: 'Invite sent 1d ago', invited: true },
    { name: 'Grace Liu', email: 'grace@acme.dev', ini: 'GL', role: 'Admin', roleW: 66, status: 'Invited', key: 'retry', icon: 'mail', twofa: 'Not set up', last: 'Invite sent 4h ago', invited: true }
  ];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var y = 38 + i * 52;
    avatar(card, 20, y + 12, r.ini, 28);
    T(card, r.name, 60, y + 8, 12.5, 'Semi Bold', C.ink);
    T(card, r.email, 60, y + 26, 11, 'Regular', C.muted);
    var rp = frame(card, 'Role/' + r.role, 508, y + 15, r.roleW, 22, C.sunken, 5, C.hair, 1);
    T(rp, r.role, 0, 0, 11, 'Medium', C.ink2, { w: r.roleW, h: 22, align: 'CENTER' });
    chip(card, 644, y + 14, r.status, r.key, r.icon);
    T(card, r.twofa, 780, y + 18, 12, 'Regular', r.invited ? C.muted : C.ink2);
    T(card, r.last, 904, y + 18, 12, 'Regular', r.invited ? C.muted : C.ink2);
    if (r.invited) linkText(card, 'Resend', 1060, y + 17, 11.5, C.ink);
    icon(card, 'more', 1140, y + 18, 16, C.muted);
    if (i < rows.length - 1) rect(card, 0, y + 52, 1176, 1, C.hair, 0);
  }
  rect(card, 0, 454, 1176, 44, C.sunken, 0);
  T(card, 'Invitations expire after 7 days. You can resend or revoke them at any time.', 20, 454, 11.5, 'Regular', C.muted, { h: 44 });
  T(card, 'Manage seats & billing →', 0, 454, 11.5, 'Semi Bold', C.ink, { w: 1156, h: 44, align: 'RIGHT' });
  // bottom cards
  var a = frame(f, '2FA summary', 236, 742, 576, 110, C.card, 10, C.hair, 1);
  T(a, 'Two-factor authentication', 18, 16, 12.5, 'Semi Bold', C.ink);
  P(a, '11 of 12 active members use a passkey or authenticator app. Require 2FA for everyone in Security settings.', 18, 40, 536, 12, 'Regular', C.ink2, 150);
  linkText(a, 'Security settings →', 18, 82, 11.5, C.ink);
  var b = frame(f, 'Roles help', 812, 742, 600, 110, C.card, 10, C.hair, 1);
  T(b, 'Changing roles', 18, 16, 12.5, 'Semi Bold', C.ink);
  P(b, 'Only Owners and Admins can change roles. Every change is recorded in the audit log with before and after values.', 18, 40, 560, 12, 'Regular', C.ink2, 150);
  linkText(b, 'View audit log →', 18, 82, 11.5, C.ink);
}

function apiKeysBase(f) {
  sidebar(f, 'settings');
  topbar(f, ['Acme Production', 'Settings', 'API keys']);
  header(f, 'API keys', 'Keys authenticate workers, SDKs and CI pipelines against Acme Production. Treat them like passwords.', [
    { label: 'Docs ↗', variant: 'secondary', w: 82 },
    { label: 'Create API key', variant: 'primary', w: 124 }
  ]);
  settingsTabs(f, 'api-keys', 124);
  // notice
  var n = frame(f, 'Expiry notice', 236, 176, 1176, 36, mix(C.card, C.retry, 0.06), 8, mix(C.card, C.retry, 0.25), 1);
  icon(n, 'clock', 12, 11, 14, C.retry);
  T(n, '2 keys expire within 30 days — rotate them before they stop authenticating.', 34, 0, 11.5, 'Regular', C.ink2, { h: 36 });
  T(n, 'Review expiry dates →', 0, 0, 11.5, 'Semi Bold', C.ink, { w: 1146, h: 36, align: 'RIGHT' });
  // table
  var card = frame(f, 'API keys table', 236, 228, 1176, 402, C.card, 10, C.hair, 1);
  tableHeaderRow(card, 0, 0, 1176, [[20, 'KEY'], [384, 'SCOPES'], [632, 'STATUS'], [754, 'LAST USED'], [884, 'EXPIRES']]);
  var rows = [
    { name: 'Production workers', prefix: 'cdlr_live_7f3k••••••••c21a', s1: 'Runs: read & write', s2: 'Workers: register', status: 'Active', key: 'success', icon: 'check-circle', last: '12s ago', exp: '14 Feb 2027', sub: 'in 60 days', subColor: C.muted },
    { name: 'CI deploy pipeline', prefix: 'cdlr_live_a91d••••••••77be', s1: 'Runs: trigger', s2: 'Schedules: read', status: 'Expiring', key: 'retry', icon: 'clock', last: '2h ago', exp: '02 Jan 2027', sub: 'in 17 days', subColor: C.retry },
    { name: 'Local development', prefix: 'cdlr_test_4c8e••••••••e903', s1: 'All scopes (test mode)', s2: 'No worker registration', status: 'Active', key: 'success', icon: 'check-circle', last: '3 days ago', exp: 'Never', sub: 'no expiry', subColor: C.muted },
    { name: 'Billing exporter', prefix: 'cdlr_live_2b6f••••••••1b4d', s1: 'Usage: read', s2: 'Invoices: read', status: 'Active', key: 'success', icon: 'check-circle', last: '6h ago', exp: '19 Mar 2027', sub: 'in 124 days', subColor: C.muted },
    { name: 'Deprecated staging', prefix: 'cdlr_test_9d1a••••••••40aa', s1: 'Runs: read', s2: '—', status: 'Expired', key: 'failed', icon: 'clock', last: '41 days ago', exp: '03 Dec 2026', sub: 'expired 3d ago', subColor: C.failed },
    { name: 'Old webhook worker', prefix: 'cdlr_live_5e2c••••••••8f10', s1: 'Runs: read & write', s2: '—', status: 'Revoked', key: 'cancelled', icon: 'ban', last: '3 days ago', exp: '—', sub: 'revoked by Musa', subColor: C.muted }
  ];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var y = 38 + i * 54;
    T(card, r.name, 20, y + 9, 12.5, 'Semi Bold', C.ink);
    T(card, r.prefix, 20, y + 27, 11, 'Mono', C.muted);
    T(card, r.s1, 384, y + 12, 11.5, 'Regular', C.ink2);
    T(card, r.s2, 384, y + 28, 11, 'Regular', C.muted);
    chip(card, 632, y + 15, r.status, r.key, r.icon);
    T(card, r.last, 754, y + 19, 12, 'Regular', C.ink2);
    T(card, r.exp, 884, y + 11, 12, 'Regular', C.ink2);
    T(card, r.sub, 884, y + 28, 10.5, 'Regular', r.subColor);
    icon(card, 'more', 1140, y + 19, 16, C.muted);
    if (i < rows.length - 1) rect(card, 0, y + 54, 1176, 1, C.hair, 0);
  }
  rect(card, 0, 362, 1176, 40, C.sunken, 0);
  T(card, 'Keys are scoped to Acme Production. Last rotated 14 Nov 2026 by Musa Adeyemi.', 20, 362, 11.5, 'Regular', C.muted, { h: 40 });
  T(card, 'View key usage in audit log →', 0, 362, 11.5, 'Semi Bold', C.ink, { w: 1156, h: 40, align: 'RIGHT' });
  // bottom cards
  var a = frame(f, 'Rotation card', 236, 654, 576, 170, C.card, 10, C.hair, 1);
  T(a, 'Recommended rotation', 18, 18, 12.5, 'Semi Bold', C.ink);
  tag(a, 466, 15, '90-day policy', { mono: false, color: C.muted });
  P(a, 'Rotate production keys every 90 days. Create the new key, deploy it, then revoke the old one — no downtime for connected workers.', 18, 44, 536, 12, 'Regular', C.ink2, 150);
  linkText(a, 'Create replacement key →', 18, 130, 11.5, C.ink);
  var b = frame(f, 'Scopes card', 812, 654, 600, 170, C.card, 10, C.hair, 1);
  T(b, 'Scopes & least privilege', 18, 18, 12.5, 'Semi Bold', C.ink);
  P(b, 'Scope keys to only what each service needs. A worker only needs Runs: read & write and Workers: register — nothing else.', 18, 44, 560, 12, 'Regular', C.ink2, 150);
  var tx = 18;
  var scopes = ['runs:read', 'runs:write', 'workers:register'];
  for (var j = 0; j < scopes.length; j++) {
    var tg = tag(b, tx, 98, scopes[j], { mono: true });
    tx += tg.width + 6;
  }
  linkText(b, 'Read the scope reference ↗', 18, 130, 11.5, C.ink);
}

function webhooksBase(f) {
  sidebar(f, 'settings');
  topbar(f, ['Acme Production', 'Settings', 'Webhooks']);
  header(f, 'Webhooks', 'Send run events to your own services. Failed deliveries retry automatically with backoff for up to 24 hours.', [
    { label: 'Docs ↗', variant: 'secondary', w: 82 },
    { label: 'Create webhook', variant: 'primary', w: 132 }
  ]);
  settingsTabs(f, 'webhooks', 124);
  kpi(f, 236, 176, 285, 62, '98.7%', 'Delivered · last 7 days');
  kpi(f, 533, 176, 285, 62, '41', 'Deliveries · last hour');
  kpi(f, 830, 176, 285, 62, '2', 'Endpoints needing attention', C.failed);
  kpi(f, 1127, 176, 285, 62, '1.8s', 'p95 response time');
  input(f, 236, 254, 280, 32, 'Search endpoints…', { placeholder: true, icon: 'search', bg: C.card });
  select(f, 528, 254, 136, 32, 'All statuses');
  T(f, '5 endpoints · 4 enabled · 1 auto-disabled', 236, 254, 11.5, 'Regular', C.muted, { w: 1176, h: 32, align: 'RIGHT' });
  var card = frame(f, 'Endpoints table', 236, 300, 1176, 358, C.card, 10, C.hair, 1);
  tableHeaderRow(card, 0, 0, 1176, [[20, 'ENDPOINT'], [484, 'EVENTS'], [764, 'STATUS'], [884, 'LAST DELIVERY']]);
  var rows = [
    { name: 'Billing events', url: 'https://api.acme.dev/hooks/cadelora/billing', events: ['run.succeeded', 'run.failed', '+1'], status: 'Enabled', key: 'success', icon: 'check-circle', last: '14s ago', sub: '200 OK · 184ms' },
    { name: 'Slack alerts', url: 'https://hooks.acme.dev/cadelora/ops', events: ['run.failed', 'worker.lost'], status: 'Enabled', key: 'success', icon: 'check-circle', last: '2m ago', sub: '200 OK · 96ms' },
    { name: 'Data warehouse sync', url: 'https://ingest.acme.dev/v1/cadelora', events: ['run.succeeded', 'run.cancelled'], status: 'Enabled', key: 'success', icon: 'check-circle', last: '5m ago', sub: '200 OK · 212ms' },
    { name: 'PagerDuty bridge', url: 'https://events.acme.dev/pagerduty/cadelora', events: ['run.failed', 'worker.lost', '+1'], status: 'Failing', key: 'failed', icon: 'alert-triangle', last: '11m ago', sub: '502 · retry 5/8', subColor: C.retry, warn: true },
    { name: 'Legacy CRM', url: 'https://crm.acme.dev/webhooks/old', events: ['run.succeeded'], status: 'Disabled', key: 'cancelled', icon: 'minus-circle', last: '41 days ago', sub: 'auto-disabled after 12 failures', dim: true }
  ];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var y = 38 + i * 56;
    if (r.warn) rect(card, 0, y, 1176, 56, mix(C.card, C.failed, 0.05), 0);
    T(card, r.name, 20, y + 10, 12.5, 'Semi Bold', r.dim ? C.ink2 : C.ink);
    T(card, r.url, 20, y + 29, 11, 'Mono', C.muted);
    var ex = 484;
    for (var j = 0; j < r.events.length; j++) {
      var tg = tag(card, ex, y + 18, r.events[j], { mono: true, color: r.events[j] === '+1' ? C.muted : C.ink2 });
      ex += tg.width + 6;
    }
    chip(card, 764, y + 16, r.status, r.key, r.icon);
    T(card, r.last, 884, y + 11, 12, 'Regular', r.dim ? C.muted : C.ink2);
    T(card, r.sub, 884, y + 28, 10.5, 'Regular', r.subColor || C.muted);
    icon(card, 'more', 1140, y + 20, 16, C.muted);
    if (i < rows.length - 1) rect(card, 0, y + 56, 1176, 1, C.hair, 0);
  }
  rect(card, 0, 318, 1176, 40, C.sunken, 0);
  T(card, 'Showing 5 of 5 endpoints · Delivery history is kept for 30 days.', 20, 318, 11.5, 'Regular', C.muted, { h: 40 });
  T(card, 'View all deliveries →', 0, 318, 11.5, 'Semi Bold', C.ink, { w: 1156, h: 40, align: 'RIGHT' });
  // bottom cards
  var a = frame(f, 'Delivery health', 236, 682, 576, 178, C.card, 10, C.hair, 1);
  T(a, 'Delivery health · last 24 hours', 18, 16, 12.5, 'Semi Bold', C.ink);
  T(a, '38 succeeded · 3 failed', 0, 16, 11, 'Regular', C.muted, { w: 558, align: 'RIGHT' });
  var heights = [22, 30, 26, 38, 42, 34, 28, 44, 36, 30, 24, 40, 46, 38, 32, 28, 42, 36, 30, 26, 22, 40, 36, 30, 28, 44, 34, 26, 30, 38];
  var barW = 11, step = (540 - barW) / 29, baseY = 116;
  for (var b = 0; b < heights.length; b++) {
    var failedBar = b === 21 || b === 26 || b === 28;
    var col = failedBar ? C.failed : mix(C.card, C.success, 0.5);
    rect(a, 18 + b * step, baseY - heights[b], barW, heights[b], col, 2);
  }
  rect(a, 18, baseY, 540, 1, C.hair, 0);
  T(a, '24h ago', 18, 128, 10, 'Regular', C.muted);
  T(a, 'now', 0, 128, 10, 'Regular', C.muted, { w: 558, align: 'RIGHT' });
  var d = frame(f, 'Signing secrets', 812, 682, 600, 178, C.card, 10, C.hair, 1);
  T(d, 'Signing secrets', 18, 16, 12.5, 'Semi Bold', C.ink);
  P(d, 'Every delivery is signed with HMAC-SHA256 in the Cadelora-Signature header. Verify the signature against the raw request body before trusting a payload.', 18, 42, 564, 12, 'Regular', C.ink2, 150);
  linkText(d, 'Rotate a signing secret →', 18, 100, 11.5, C.ink);
  var sbox = frame(d, 'Header sample', 18, 130, 564, 28, C.sunken, 6, C.hair, 1);
  T(sbox, 'cadelora-signature: t=1734429180,v1=8f2a91c4…', 12, 0, 10.5, 'Mono', C.muted, { h: 28 });
}
// ---- Batch 1: CD-081 .. CD-085 ----
var page = figma.root.children.find(function (p) { return p.name === '10 - Flow 08: Settings'; });
await figma.setCurrentPageAsync(page);
await Promise.all([
  figma.loadFontAsync({ family: 'Inter', style: 'Regular' }),
  figma.loadFontAsync({ family: 'Inter', style: 'Medium' }),
  figma.loadFontAsync({ family: 'Inter', style: 'Semi Bold' }),
  figma.loadFontAsync({ family: 'Inter', style: 'Bold' }),
  figma.loadFontAsync({ family: 'JetBrains Mono', style: 'Regular' }),
  figma.loadFontAsync({ family: 'JetBrains Mono', style: 'Medium' })
]);
var names = [
  'CD-081 · Members',
  'CD-082 · Invite member',
  'CD-083 · Roles & permissions matrix',
  'CD-084 · API keys',
  'CD-085 · API key one-time reveal'
];
page.children.slice().forEach(function (c) {
  if (names.indexOf(c.name) !== -1) c.remove();
});

// ===== CD-081 · Members =====
var f81 = screen(page, names[0], 0);
membersBase(f81);

// ===== CD-082 · Invite member =====
var f82 = screen(page, names[1], 1);
membersBase(f82);
scrim(f82);
var m82 = frame(f82, 'Invite member dialog', 548, 150, 560, 600, C.card, 12, C.strong, 1);
shadow(m82);
T(m82, 'Invite members', 24, 20, 16, 'Bold', C.ink);
T(m82, 'They’ll receive an email link to join Acme Production.', 24, 46, 12, 'Regular', C.muted);
icon(m82, 'x', 520, 22, 16, C.muted);
label(m82, 'Email addresses', 24, 84);
var box = frame(m82, 'Email input', 24, 104, 512, 92, C.sunken, 8, C.strong, 1);
var ec1 = emailChip(box, 12, 10, 'jordan@acme.dev');
emailChip(box, 12 + ec1.width + 8, 10, 'sam@acme.dev');
T(box, 'Add another email…', 12, 52, 12, 'Regular', C.muted);
T(m82, 'Separate multiple emails with commas. Up to 10 at a time.', 24, 204, 11, 'Regular', C.muted);
label(m82, 'Role', 24, 234);
select(m82, 24, 254, 244, 36, 'Developer', { bg: C.sunken });
P(m82, 'Can view runs, trigger tasks and manage schedules.', 24, 298, 236, 11, 'Regular', C.muted, 150);
label(m82, 'Queue access', 292, 234);
select(m82, 292, 254, 244, 36, 'All queues (6)', { bg: C.sunken });
P(m82, 'Applies to future queues too.', 292, 298, 236, 11, 'Regular', C.muted, 150);
var tr82 = frame(m82, '2FA requirement', 24, 342, 512, 56, C.sunken, 8, C.hair, 1);
T(tr82, 'Require two-factor authentication', 14, 10, 12.5, 'Semi Bold', C.ink);
T(tr82, 'Before they can open the workspace.', 14, 30, 11, 'Regular', C.muted);
toggle(tr82, 462, 18, true);
label(m82, 'Personal message (optional)', 24, 416);
var ta = frame(m82, 'Personal message', 24, 436, 512, 68, C.sunken, 8, C.strong, 1);
T(ta, 'Welcome to Acme Production — your workspace is ready.', 12, 12, 12, 'Regular', C.ink2, { w: 480 });
T(ta, '52 / 280', 0, 46, 10.5, 'Regular', C.muted, { w: 488, align: 'RIGHT' });
divider(m82, 24, 524, 512);
T(m82, '2 invitations · 10 seats remaining', 24, 545, 11.5, 'Regular', C.muted);
btn(m82, 386, 536, 150, 32, 'Send 2 invitations', 'primary');
btn(m82, 298, 536, 78, 32, 'Cancel', 'secondary');

// ===== CD-083 · Roles & permissions matrix =====
var f83 = screen(page, names[2], 2);
sidebar(f83, 'settings');
topbar(f83, ['Acme Production', 'Settings', 'Roles & permissions']);
header(f83, 'Roles & permissions', 'What each role can see and do in Acme Production. Built-in roles can’t be edited, but you can add a custom role.', [
  { label: 'Export CSV', variant: 'secondary', w: 100 },
  { label: 'New custom role', variant: 'primary', w: 138 }
]);
settingsTabs(f83, 'roles', 124);
var mx = frame(f83, 'Permission matrix', 236, 176, 1176, 554, C.card, 10, C.hair, 1);
rect(mx, 0, 0, 1176, 44, C.sunken, 0);
eyebrow(mx, 'PERMISSION', 24, 17);
var centers = [486, 612, 737, 862, 988, 1113];
var roleNames = ['Owner', 'Admin', 'Developer', 'Operator', 'Billing', 'Release mgr'];
var roleSubs = ['Built-in', 'Built-in', 'Built-in', 'Built-in', 'Built-in', 'Custom'];
for (var ci = 0; ci < centers.length; ci++) {
  T(mx, roleNames[ci], centers[ci] - 60, 7, 12, 'Semi Bold', C.ink, { w: 120, align: 'CENTER' });
  T(mx, roleSubs[ci], centers[ci] - 60, 25, 9.5, 'Regular', ci === 5 ? C.ink2 : C.muted, { w: 120, align: 'CENTER' });
}
var groups = [
  { name: 'RUNS & QUEUES', rows: [
    ['View runs, logs & payloads', [1, 1, 1, 1, 1, 1]],
    ['Trigger a run', [1, 1, 1, 1, 0, 1]],
    ['Replay or cancel runs', [1, 1, 1, 1, 0, 1]],
    ['Pause queues & edit fair share', [1, 1, 0, 1, 0, 1]]
  ] },
  { name: 'SCHEDULES & BATCHES', rows: [
    ['Create & edit schedules', [1, 1, 1, 0, 0, 1]],
    ['Run a batch', [1, 1, 1, 0, 0, 1]],
    ['Delete schedules & batches', [1, 1, 0, 0, 0, 0]]
  ] },
  { name: 'WORKSPACE & BILLING', rows: [
    ['View members', [1, 1, 1, 1, 1, 1]],
    ['Invite & remove members', [1, 1, 0, 0, 0, 0]],
    ['Change roles', [1, 1, 0, 0, 0, 0]],
    ['Manage API keys', [1, 1, 1, 0, 0, 0]],
    ['Manage webhooks', [1, 1, 1, 0, 0, 0]],
    ['View usage & invoices', [1, 1, 1, 1, 1, 1]],
    ['Change spend limit', [1, 1, 0, 0, 1, 0]],
    ['Manage SSO & data privacy', [1, 0, 0, 0, 0, 0]]
  ] }
];
var my = 44;
for (var gi = 0; gi < groups.length; gi++) {
  var g = groups[gi];
  rect(mx, 0, my, 1176, 30, C.sunken, 0);
  eyebrow(mx, g.name, 24, my + 10);
  my += 30;
  for (var ri = 0; ri < g.rows.length; ri++) {
    var row = g.rows[ri];
    T(mx, row[0], 24, my + 7, 12, 'Regular', C.ink2);
    for (var k = 0; k < 6; k++) {
      if (row[1][k]) icon(mx, 'check', centers[k] - 7, my + 7, 14, C.success, 2.2);
      else T(mx, '—', centers[k] - 20, my + 7, 12, 'Regular', C.muted, { w: 40, align: 'CENTER' });
    }
    rect(mx, 0, my + 28, 1176, 1, '141414', 0);
    my += 28;
  }
}
var rc1 = frame(f83, 'Custom roles', 236, 748, 576, 128, C.card, 10, C.hair, 1);
T(rc1, 'Custom roles', 18, 16, 12.5, 'Semi Bold', C.ink);
P(rc1, 'Build a role from the same permission list, then assign it to people or map it from your SSO groups.', 18, 40, 536, 12, 'Regular', C.ink2, 150);
linkText(rc1, 'Create a custom role →', 18, 96, 11.5, C.ink);
var rc2 = frame(f83, 'Audit note', 812, 748, 600, 128, C.card, 10, C.hair, 1);
T(rc2, 'Every change is audited', 18, 16, 12.5, 'Semi Bold', C.ink);
P(rc2, 'Role and permission changes record who changed what, with before and after values. Entries can’t be edited or deleted.', 18, 40, 560, 12, 'Regular', C.ink2, 150);
linkText(rc2, 'Open audit log →', 18, 96, 11.5, C.ink);

// ===== CD-084 · API keys =====
var f84 = screen(page, names[3], 3);
apiKeysBase(f84);

// ===== CD-085 · API key one-time reveal =====
var f85 = screen(page, names[4], 4);
apiKeysBase(f85);
scrim(f85);
var m85 = frame(f85, 'Key created dialog', 506, 150, 640, 600, C.card, 12, C.strong, 1);
shadow(m85);
var ic85 = frame(m85, 'Success icon', 24, 24, 40, 40, mix(C.card, C.success, 0.14), 99, mix(C.card, C.success, 0.35), 1);
icon(ic85, 'key', 10, 10, 20, C.success);
T(m85, 'API key created', 78, 24, 17, 'Bold', C.ink);
T(m85, 'Copy it now — for security, it won’t be shown again.', 78, 50, 12, 'Regular', C.muted);
icon(m85, 'x', 600, 26, 16, C.muted);
label(m85, 'Key name', 24, 92);
T(m85, 'Production workers', 24, 110, 13, 'Semi Bold', C.ink);
var sb85 = frame(m85, 'Secret', 24, 140, 592, 64, C.sunken, 8, C.strong, 1);
T(sb85, 'cdlr_live_7f3k9m2p8q4r6t0v8w1x3y5z7c21a', 16, 10, 12.5, 'Mono', C.ink, { w: 470 });
T(sb85, 'Full key · shown once', 16, 36, 10.5, 'Regular', C.muted);
btn(sb85, 494, 16, 86, 32, 'Copy key', 'secondary');
var ws85 = frame(m85, 'Warning', 24, 216, 592, 40, mix(C.card, C.retry, 0.07), 8, mix(C.card, C.retry, 0.25), 1);
icon(ws85, 'alert-triangle', 12, 13, 14, C.retry);
T(ws85, 'Store it in your secret manager as CADELORA_API_KEY. You can’t recover it later.', 34, 0, 11.5, 'Regular', C.ink2, { h: 40 });
var dc85 = frame(m85, 'Key details', 24, 272, 592, 112, C.card, 8, C.hair, 1);
eyebrow(dc85, 'PREFIX', 16, 14);
T(dc85, 'cdlr_live_7f3k', 16, 30, 11.5, 'Mono', C.ink);
eyebrow(dc85, 'SCOPES', 296, 14);
T(dc85, 'Runs: read & write · Workers: register', 296, 30, 11.5, 'Regular', C.ink);
eyebrow(dc85, 'EXPIRES', 16, 62);
T(dc85, '14 Feb 2027 · 90 days', 16, 78, 11.5, 'Regular', C.ink);
eyebrow(dc85, 'CREATED BY', 296, 62);
T(dc85, 'Musa Adeyemi', 296, 78, 11.5, 'Regular', C.ink);
var sc85 = frame(m85, 'Quick start', 24, 400, 592, 108, C.sunken, 8, C.hair, 1);
eyebrow(sc85, 'QUICK START', 16, 12);
icon(sc85, 'copy', 562, 12, 14, C.muted);
T(sc85, 'export CADELORA_API_KEY="cdlr_live_7f3k…c21a"', 16, 34, 11.5, 'Mono', C.ink2);
T(sc85, 'npx cadelora worker start --key $CADELORA_API_KEY', 16, 54, 11.5, 'Mono', C.ink2);
T(sc85, '# workers authenticate and begin polling', 16, 74, 11, 'Mono', C.muted);
divider(m85, 24, 528, 592);
checkbox(m85, 24, 548, true);
T(m85, 'I’ve copied and stored this key', 48, 546, 12, 'Regular', C.ink2);
btn(m85, 378, 540, 140, 32, 'Create another key', 'secondary');
btn(m85, 528, 540, 88, 32, 'Done', 'primary');

return 'Built CD-081..CD-085. Page children: ' + page.children.map(function (c) { return c.name + '@' + Math.round(c.x); }).join(' | ');
