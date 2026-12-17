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
  T(f, '5 endpoints · 3 healthy · 1 failing · 1 disabled', 236, 254, 11.5, 'Regular', C.muted, { w: 1176, h: 32, align: 'RIGHT' });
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
// ---- Batch 2: CD-086 .. CD-090 ----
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
  'CD-086 · API key revoke confirm',
  'CD-087 · Webhooks',
  'CD-088 · Create webhook',
  'CD-089 · Webhook deliveries',
  'CD-090 · Webhook test ping'
];
page.children.slice().forEach(function (c) {
  if (names.indexOf(c.name) !== -1) c.remove();
});

// ===== CD-086 · API key revoke confirm =====
var f86 = screen(page, names[0], 5);
apiKeysBase(f86);
scrim(f86);
var m86 = frame(f86, 'Revoke key dialog', 566, 210, 520, 490, C.card, 12, C.strong, 1);
shadow(m86);
var ic86 = frame(m86, 'Warning icon', 24, 24, 40, 40, mix(C.card, C.failed, 0.14), 99, mix(C.card, C.failed, 0.35), 1);
icon(ic86, 'alert-triangle', 10, 10, 20, C.failed);
T(m86, 'Revoke API key?', 78, 28, 17, 'Bold', C.ink);
T(m86, 'This takes effect immediately and can’t be undone.', 78, 54, 12, 'Regular', C.muted);
P(m86, 'Any worker, SDK or CI pipeline using this key will stop authenticating right away. You’ll need to create a new key and redeploy.', 24, 92, 472, 12.5, 'Regular', C.ink2, 150);
var kb86 = frame(m86, 'Key summary', 24, 146, 472, 64, C.sunken, 8, C.hair, 1);
T(kb86, 'Production workers', 14, 11, 12.5, 'Semi Bold', C.ink);
T(kb86, 'cdlr_live_7f3k••••••••c21a', 14, 30, 11, 'Mono', C.muted);
var ch86 = chip(kb86, 0, 20, 'Active', 'success', 'check-circle');
ch86.x = 472 - 14 - ch86.width;
var ib86 = frame(m86, 'Impact', 24, 222, 472, 76, C.card, 8, C.hair, 1);
eyebrow(ib86, 'WHAT WILL STOP WORKING', 14, 12);
ellipse(ib86, 15, 36, 4, 4, C.muted);
T(ib86, '14 connected workers lose access within about 30 seconds', 26, 30, 12, 'Regular', C.ink2);
ellipse(ib86, 15, 54, 4, 4, C.muted);
T(ib86, 'Last used 12 seconds ago by worker w-03', 26, 48, 12, 'Regular', C.ink2);
label(m86, 'Type production-workers to confirm', 24, 318);
input(m86, 24, 338, 472, 38, 'production-workers', { mono: true, focus: true });
T(m86, 'This is the key’s name, not the secret.', 24, 384, 11, 'Regular', C.muted);
divider(m86, 24, 414, 472);
btn(m86, 392, 432, 104, 34, 'Revoke key', 'danger');
btn(m86, 300, 432, 82, 34, 'Cancel', 'secondary');

// ===== CD-087 · Webhooks =====
var f87 = screen(page, names[1], 6);
webhooksBase(f87);

// ===== CD-088 · Create webhook =====
var f88 = screen(page, names[2], 7);
sidebar(f88, 'settings');
topbar(f88, ['Acme Production', 'Settings', 'Webhooks', 'Create webhook']);
header(f88, 'Create webhook', 'Send run and workspace events to an HTTPS endpoint you control.', [
  { label: 'Cancel', variant: 'secondary', w: 84 },
  { label: 'Create webhook', variant: 'primary', w: 136 }
], { back: 'Webhooks' });
settingsTabs(f88, 'webhooks', 142);
var form = frame(f88, 'Create webhook form', 236, 194, 752, 664, C.card, 10, C.hair, 1);
T(form, '01', 24, 21, 10.5, 'Mono', C.muted);
T(form, 'Endpoint', 48, 20, 12.5, 'Semi Bold', C.ink);
label(form, 'Name', 24, 50);
input(form, 24, 68, 704, 36, 'Billing events', {});
T(form, 'Shown in deliveries and audit entries.', 24, 110, 11, 'Regular', C.muted);
label(form, 'Endpoint URL', 24, 138);
input(form, 24, 156, 704, 36, 'https://api.acme.dev/hooks/cadelora', { mono: true });
T(form, 'Must be HTTPS. We’ll send a test event right after you save.', 24, 198, 11, 'Regular', C.muted);
divider(form, 24, 224, 704);
T(form, '02', 24, 243, 10.5, 'Mono', C.muted);
T(form, 'Events to send', 48, 242, 12.5, 'Semi Bold', C.ink);
T(form, 'Select all', 0, 242, 11.5, 'Semi Bold', C.ink, { w: 704, align: 'RIGHT' });
T(form, 'Choose which events trigger a delivery.', 24, 266, 11, 'Regular', C.muted);
var evsL = [['run.succeeded', 1], ['run.failed', 1], ['run.cancelled', 0], ['run.retried', 1]];
var evsR = [['worker.lost', 0], ['schedule.misfired', 0], ['batch.completed', 0], ['invoice.paid', 1]];
for (var ei = 0; ei < 4; ei++) {
  var ey = 292 + ei * 30;
  checkbox(form, 24, ey + 1, evsL[ei][1]);
  T(form, evsL[ei][0], 50, ey, 11.5, 'Mono', evsL[ei][1] ? C.ink2 : C.muted);
  checkbox(form, 364, ey + 1, evsR[ei][1]);
  T(form, evsR[ei][0], 390, ey, 11.5, 'Mono', evsR[ei][1] ? C.ink2 : C.muted);
}
T(form, '5 of 14 event types selected · 9 more under Advanced events', 24, 420, 11, 'Regular', C.muted);
divider(form, 24, 446, 704);
T(form, '03', 24, 465, 10.5, 'Mono', C.muted);
T(form, 'Delivery', 48, 464, 12.5, 'Semi Bold', C.ink);
label(form, 'Retry policy', 24, 494);
select(form, 24, 512, 340, 36, 'Exponential backoff · up to 24 hours', { bg: C.sunken });
T(form, 'Retries at 30s, 1m, 2m, 5m, 15m, 1h, 4h, 8h.', 24, 554, 11, 'Regular', C.muted);
label(form, 'Request timeout', 388, 494);
select(form, 388, 512, 316, 36, '10 seconds', { bg: C.sunken });
T(form, 'Max time we wait for a 2xx response.', 388, 554, 11, 'Regular', C.muted);
var tr88 = frame(form, 'Payload toggle', 24, 588, 704, 52, C.sunken, 8, C.hair, 1);
T(tr88, 'Include full run payload', 14, 10, 12.5, 'Semi Bold', C.ink);
T(tr88, 'Otherwise deliveries include IDs, status and timestamps only.', 14, 29, 11, 'Regular', C.muted);
toggle(tr88, 654, 16, true);
// right panel
var ex88 = frame(f88, 'Example payload', 1012, 194, 400, 356, C.card, 10, C.hair, 1);
T(ex88, 'Example payload', 18, 16, 12.5, 'Semi Bold', C.ink);
T(ex88, 'Sent for every run.succeeded event.', 18, 38, 11, 'Regular', C.muted);
var jb = frame(ex88, 'Payload JSON', 18, 60, 364, 260, C.sunken, 8, C.hair, 1);
icon(jb, 'copy', 336, 11, 13, C.muted);
var json1 = [
  '{',
  '  "id": "evt_9f2a4c71",',
  '  "type": "run.succeeded",',
  '  "created_at": "2026-12-16T10:42:18Z",',
  '  "workspace": "ws_acme_prod",',
  '  "data": {',
  '    "run_id": "run_8d21…77be",',
  '    "task": "send_receipt",',
  '    "queue": "emails",',
  '    "status": "succeeded",',
  '    "attempt": 1,',
  '    "duration_ms": 3200',
  '  }',
  '}'
].join('\n');
P(jb, json1, 14, 11, 336, 10.5, 'Mono', C.ink2, 155);
linkText(ex88, 'View event reference ↗', 18, 332, 11.5, C.ink);
var sig88 = frame(f88, 'Verify signatures', 1012, 566, 400, 300, C.card, 10, C.hair, 1);
T(sig88, 'Verify signatures', 18, 16, 12.5, 'Semi Bold', C.ink);
P(sig88, 'Each request includes a Cadelora-Signature header. Compute the HMAC-SHA256 of the raw body with your signing secret and compare.', 18, 40, 364, 11.5, 'Regular', C.ink2, 150);
var cb88 = frame(sig88, 'Verify code', 18, 104, 364, 92, C.sunken, 8, C.hair, 1);
var code88 = [
  'const sig = req.headers[\'cadelora-signature\'];',
  'const mac = hmac(\'sha256\', secret, body);',
  'if (!timingSafeEqual(mac, sig)) return 401;'
].join('\n');
P(cb88, code88, 14, 11, 336, 10.5, 'Mono', C.ink2, 155);
linkText(sig88, 'Read verification guide ↗', 18, 210, 11.5, C.ink);
P(sig88, 'The signing secret is shown once when the endpoint is created. Rotate it anytime.', 18, 238, 364, 11, 'Regular', C.muted, 150);

// ===== CD-089 · Webhook deliveries =====
var f89 = screen(page, names[3], 8);
sidebar(f89, 'settings');
topbar(f89, ['Acme Production', 'Settings', 'Webhooks', 'Deliveries']);
header(f89, 'Webhook deliveries', 'Every event sent to Billing events · https://api.acme.dev/hooks/cadelora/billing', [
  { label: 'Edit endpoint', variant: 'secondary', w: 110 },
  { label: 'Send test event', variant: 'primary', w: 132 }
], { back: 'Webhooks' });
settingsTabs(f89, 'webhooks', 142);
input(f89, 236, 194, 250, 32, 'Search event ID…', { placeholder: true, icon: 'search', bg: C.card });
select(f89, 498, 194, 126, 32, 'All statuses');
select(f89, 636, 194, 146, 32, 'All events');
select(f89, 794, 194, 146, 32, 'Last 24 hours');
var sc1 = chip(f89, 0, 198, 'Succeeded 38', 'success', 'check-circle');
var sc2 = chip(f89, 0, 198, 'Retrying 1', 'retry', 'refresh');
var sc3 = chip(f89, 0, 198, 'Failed 2', 'failed', 'x-circle');
var stw = sc1.width + sc2.width + sc3.width + 12;
sc1.x = 1412 - stw;
sc2.x = sc1.x + sc1.width + 6;
sc3.x = sc2.x + sc2.width + 6;
var list89 = frame(f89, 'Deliveries list', 236, 240, 716, 632, C.card, 10, C.hair, 1);
rect(list89, 0, 0, 716, 34, C.sunken, 0);
T(list89, 'EVENT', 16, 11, 10, 'Semi Bold', C.muted, { ls: 6 });
T(list89, 'STATUS', 324, 11, 10, 'Semi Bold', C.muted, { ls: 6 });
T(list89, 'ATT.', 444, 11, 10, 'Semi Bold', C.muted, { ls: 6 });
T(list89, 'DELIVERED', 544, 11, 10, 'Semi Bold', C.muted, { ls: 6 });
var delivs = [
  ['run.succeeded', 'evt_9f2a4c71', 'Succeeded', 'success', 'check-circle', '1 / 8', '14s ago', '184ms'],
  ['invoice.paid', 'evt_8e1b3d20', 'Succeeded', 'success', 'check-circle', '1 / 8', '2m ago', '212ms'],
  ['run.failed', 'evt_7d4c2a95', 'Retrying', 'retry', 'refresh', '3 / 8', '5m ago', '1.2s'],
  ['run.succeeded', 'evt_6c3b1f84', 'Succeeded', 'success', 'check-circle', '1 / 8', '8m ago', '167ms'],
  ['run.succeeded', 'evt_5b2a9e73', 'Succeeded', 'success', 'check-circle', '1 / 8', '14m ago', '191ms'],
  ['run.cancelled', 'evt_4a1c8d62', 'Succeeded', 'success', 'check-circle', '1 / 8', '22m ago', '148ms'],
  ['invoice.paid', 'evt_3f9e7c51', 'Succeeded', 'success', 'check-circle', '1 / 8', '31m ago', '203ms'],
  ['run.failed', 'evt_2e8d6b40', 'Failed', 'failed', 'x-circle', '8 / 8', '1h ago', '10.0s timeout'],
  ['run.succeeded', 'evt_1d7c5a2f', 'Succeeded', 'success', 'check-circle', '1 / 8', '2h ago', '176ms'],
  ['invoice.paid', 'evt_0c6b4e1e', 'Succeeded', 'success', 'check-circle', '1 / 8', '3h ago', '198ms']
];
for (var di = 0; di < delivs.length; di++) {
  var d = delivs[di];
  var dy = 34 + di * 56;
  if (di === 2) {
    rect(list89, 0, dy, 716, 56, mix(C.card, C.ink, 0.06), 0);
    rect(list89, 0, dy, 2, 56, C.ink, 0);
  }
  T(list89, d[0], 16, dy + 11, 12.5, 'Semi Bold', C.ink);
  T(list89, d[1], 16, dy + 29, 10.5, 'Mono', C.muted);
  chip(list89, 324, dy + 16, d[2], d[3], d[4]);
  T(list89, d[5], 444, dy + 20, 11.5, 'Mono', C.ink2);
  T(list89, d[6], 544, dy + 11, 12, 'Regular', C.ink2);
  T(list89, d[7], 544, dy + 29, 10.5, 'Mono', d[7].indexOf('timeout') !== -1 ? C.failed : C.muted);
  if (di < delivs.length - 1) rect(list89, 0, dy + 56, 716, 1, C.hair, 0);
}
rect(list89, 0, 594, 716, 38, C.sunken, 0);
T(list89, 'Showing 10 of 41 deliveries · last 24 hours', 16, 594, 11.5, 'Regular', C.muted, { h: 38 });
T(list89, 'Export CSV', 0, 594, 11.5, 'Semi Bold', C.ink, { w: 700, h: 38, align: 'RIGHT' });
// detail panel
var det = frame(f89, 'Delivery detail', 968, 240, 444, 632, C.card, 10, C.hair, 1);
T(det, 'evt_7d4c2a95', 18, 17, 12.5, 'Mono', C.ink);
var dch = chip(det, 0, 15, 'Retrying', 'retry', 'refresh');
dch.x = 444 - 18 - dch.width;
T(det, 'run.failed · Billing events', 18, 39, 11.5, 'Regular', C.ink2);
divider(det, 18, 64, 408);
eyebrow(det, 'CREATED', 18, 78);
T(det, '10:42:18 UTC', 18, 93, 11.5, 'Regular', C.ink);
eyebrow(det, 'NEXT RETRY', 226, 78);
T(det, '10:44:02 UTC · in 38s', 226, 93, 11.5, 'Medium', C.retry);
divider(det, 18, 118, 408);
eyebrow(det, 'ATTEMPTS', 18, 130);
var atts = [
  ['Attempt 1', '502 Bad Gateway', '1.2s', C.muted],
  ['Attempt 2', '502 Bad Gateway', '1.1s', C.muted],
  ['Attempt 3', '502 Bad Gateway', '1.2s', C.muted],
  ['Next · Attempt 4', 'scheduled', 'in 38s', C.retry]
];
for (var ai = 0; ai < atts.length; ai++) {
  var ay = 146 + ai * 26;
  ellipse(det, 20, ay + 5, 6, 6, atts[ai][3]);
  T(det, atts[ai][0], 36, ay + 1, 11.5, 'Medium', ai === 3 ? C.retry : C.ink2);
  T(det, atts[ai][1], 150, ay + 1, 11, 'Regular', ai === 3 ? C.muted : C.ink2);
  T(det, atts[ai][2], 0, ay + 2, 10.5, 'Mono', atts[ai][3], { w: 426, align: 'RIGHT' });
}
divider(det, 18, 246, 408);
eyebrow(det, 'PAYLOAD', 18, 260);
var pb = frame(det, 'Payload', 18, 278, 408, 152, C.sunken, 8, C.hair, 1);
icon(pb, 'copy', 380, 11, 13, C.muted);
var json2 = [
  '{',
  '  "id": "evt_7d4c2a95",',
  '  "type": "run.failed",',
  '  "run_id": "run_66e2…1b4d",',
  '  "task": "generate_report",',
  '  "queue": "reports",',
  '  "error": "Upstream timeout after 30s"',
  '}'
].join('\n');
P(pb, json2, 14, 11, 380, 10.5, 'Mono', C.ink2, 155);
eyebrow(det, 'RESPONSE', 18, 444);
var rb = frame(det, 'Response', 18, 462, 408, 94, C.sunken, 8, C.hair, 1);
T(rb, '502 Bad Gateway', 14, 11, 12, 'Semi Bold', C.failed);
T(rb, 'x-request-id: req_4f9a2c71', 14, 33, 10.5, 'Mono', C.muted);
T(rb, 'upstream closed connection before headers', 14, 52, 11, 'Regular', C.ink2);
T(rb, 'body: { "error": "bad_gateway" }', 14, 70, 10.5, 'Mono', C.muted);
divider(det, 18, 570, 408);
btn(det, 18, 584, 100, 32, 'Retry now', 'secondary');
btn(det, 126, 584, 124, 32, 'Copy event ID', 'secondary');
T(det, 'View endpoint ↗', 0, 584, 11.5, 'Semi Bold', C.ink, { w: 426, h: 32, align: 'RIGHT' });

// ===== CD-090 · Webhook test ping =====
var f90 = screen(page, names[4], 9);
webhooksBase(f90);
scrim(f90);
var m90 = frame(f90, 'Test webhook dialog', 506, 140, 640, 690, C.card, 12, C.strong, 1);
shadow(m90);
var ic90 = frame(m90, 'Test icon', 24, 24, 40, 40, mix(C.card, C.running, 0.12), 99, mix(C.card, C.running, 0.32), 1);
icon(ic90, 'send', 10, 10, 20, C.running);
T(m90, 'Test webhook', 78, 26, 17, 'Bold', C.ink);
T(m90, 'Send a sample event to Billing events and inspect the response.', 78, 52, 12, 'Regular', C.muted);
icon(m90, 'x', 600, 26, 16, C.muted);
var eb90 = frame(m90, 'Endpoint summary', 24, 92, 592, 64, C.sunken, 8, C.hair, 1);
eyebrow(eb90, 'ENDPOINT', 14, 10);
T(eb90, 'Billing events', 14, 25, 12.5, 'Semi Bold', C.ink);
T(eb90, 'https://api.acme.dev/hooks/cadelora', 14, 43, 11, 'Mono', C.muted);
var ech90 = chip(eb90, 0, 20, 'Enabled', 'success', 'check-circle');
ech90.x = 592 - 14 - ech90.width;
label(m90, 'Event to send', 24, 172);
select(m90, 24, 190, 380, 36, 'run.succeeded — Run finished successfully', { bg: C.sunken });
btn(m90, 416, 190, 200, 36, 'Send test event', 'primary');
var ok90 = frame(m90, 'Test result', 24, 248, 592, 52, mix(C.card, C.success, 0.09), 8, mix(C.card, C.success, 0.28), 1);
icon(ok90, 'check-circle', 14, 17, 18, C.success);
T(ok90, 'Delivered · 200 OK in 184 ms', 42, 10, 12.5, 'Semi Bold', C.success);
T(ok90, 'Response received at 10:46:02 UTC · attempt 1 of 8', 42, 28, 11, 'Regular', C.ink2);
var rh90 = frame(m90, 'Response headers', 24, 316, 592, 112, C.card, 8, C.hair, 1);
eyebrow(rh90, 'RESPONSE HEADERS', 14, 12);
var hdr = [
  'content-type: application/json',
  'x-request-id: req_7c2e9a41',
  'x-cadelora-signature: t=1734429962,v1=8f2a91c4…',
  'content-length: 42'
].join('\n');
P(rh90, hdr, 14, 30, 564, 10.5, 'Mono', C.ink2, 155);
eyebrow(m90, 'REQUEST BODY', 24, 444);
var b90 = frame(m90, 'Request body', 24, 462, 592, 136, C.sunken, 8, C.hair, 1);
icon(b90, 'copy', 566, 11, 13, C.muted);
var json3 = [
  '{',
  '  "id": "evt_test_4b2e9c71",',
  '  "type": "run.succeeded",',
  '  "test": true,',
  '  "created_at": "2026-12-16T10:46:02Z",',
  '  "data": { "run_id": "run_test_0001", "task": "send_receipt", "queue": "emails" }',
  '}'
].join('\n');
P(b90, json3, 14, 11, 550, 10.5, 'Mono', C.ink2, 155);
T(m90, 'Test events are logged in Deliveries and kept for 30 days.', 24, 630, 11, 'Regular', C.muted);
btn(m90, 372, 632, 146, 34, 'View in deliveries', 'secondary');
btn(m90, 528, 632, 88, 34, 'Done', 'primary');

return 'Built CD-086..CD-090. Page children: ' + page.children.map(function (c) { return c.name + '@' + Math.round(c.x); }).join(' | ');
