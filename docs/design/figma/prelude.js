// Shared Cadelora Figma console helpers (Obsidian theme)
var C = {
  bg: "#000000", card: "#0A0A0A", sunken: "#050505",
  ink: "#FAFAFA", ink2: "#A6A6A6", muted: "#7A7A7A",
  hair: "#1A1A1A", strong: "#2C2C2C",
  success: "#4CC38A", failed: "#F87171", retry: "#E8B84A",
  running: "#8FB4E8", unknown: "#A8A0B8", cancelled: "#8A8A8A", focus: "#8AB4F8"
};

var CHIP = {
  running: ["#111823", "#2C4466", "#8FB4E8"],
  success: ["#0E1B15", "#1F4D38", "#4CC38A"],
  failed: ["#1D1213", "#5A2A2A", "#F87171"],
  retry: ["#1C1810", "#5A4618", "#E8B84A"],
  unknown: ["#17161C", "#3B3747", "#A8A0B8"],
  neutral: ["#101010", "#2C2C2C", "#8A8A8A"],
  paused: ["#101010", "#2C2C2C", "#8A8A8A"],
  accent: ["#0A0A0A", "#8AB4F8", "#FAFAFA"]
};

var ICONS = {
  logo: '<path d="M37 15.5A16 16 0 1 0 37 32.5" stroke-width="4.8"/><circle cx="37" cy="24" r="3.4" fill="currentColor" stroke="none"/>',
  runs: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l6 3.5-6 3.5z"/>',
  schedules: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  batches: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
  queues: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  workers: '<rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/><path d="M7 7h.01M7 17h.01"/>',
  usage: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  settings: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  status: '<path d="M3 12h4l2-6 4 12 2-6h6"/>',
  docs: '<path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  bell: '<path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 01-3.4 0"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  upload: '<path d="M12 21V9M7 14l5-5 5 5M4 3h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M4 12l5 5L20 7"/>',
  alert: '<path d="M12 3l10 18H2L12 3z"/><path d="M12 9v5M12 17h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  replay: '<path d="M3 12a9 9 0 019-9 9 9 0 016.7 3L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 01-9 9 9 9 0 01-6.7-3L3 16"/><path d="M3 21v-5h5"/>',
  chevronRight: '<path d="M9 6l6 6-6 6"/>',
  chevronDown: '<path d="M6 9l6 6 6-6"/>',
  arrowLeft: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>',
  filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
  inbox: '<path d="M3 13l3-8h12l3 8v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
  refresh: '<path d="M21 12a9 9 0 11-3-6.7"/><path d="M21 4v5h-5"/>',
  scale: '<path d="M12 3v18M5 7h14"/><path d="M7 7l-3 6a3 3 0 006 0L7 7zM17 7l-3 6a3 3 0 006 0l-3-6z"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  file: '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z"/><path d="M14 2v6h6"/>',
  users: '<path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/>',
  zap: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  dot: '<circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'
};

function rgb(hex) {
  var h = hex.replace("#", "");
  return {
    r: parseInt(h.substring(0, 2), 16) / 255,
    g: parseInt(h.substring(2, 4), 16) / 255,
    b: parseInt(h.substring(4, 6), 16) / 255
  };
}

function applyFill(node, hex, opacity) {
  if (!hex) { node.fills = []; return; }
  node.fills = [{ type: "SOLID", color: rgb(hex), opacity: opacity === undefined ? 1 : opacity }];
}

function applyStroke(node, hex, weight, opacity) {
  if (!hex) { node.strokes = []; return; }
  node.strokes = [{ type: "SOLID", color: rgb(hex), opacity: opacity === undefined ? 1 : opacity }];
  node.strokeWeight = weight || 1;
  node.strokeAlign = "INSIDE";
}

function frame(parent, name, x, y, w, h, opts) {
  opts = opts || {};
  var n = figma.createFrame();
  n.name = name;
  n.resize(w, h);
  n.clipsContent = opts.clip === true;
  if (opts.fill) { applyFill(n, opts.fill, opts.opacity); } else { n.fills = []; if (opts.opacity !== undefined) n.opacity = opts.opacity; }
  if (opts.stroke) { applyStroke(n, opts.stroke, opts.sw || 1); } else { n.strokes = []; }
  if (opts.r) { n.cornerRadius = opts.r; }
  parent.appendChild(n);
  n.x = x; n.y = y;
  return n;
}

function rect(parent, name, x, y, w, h, opts) {
  opts = opts || {};
  var n = figma.createRectangle();
  n.name = name;
  n.resize(w, h);
  if (opts.fill) { applyFill(n, opts.fill, opts.opacity); } else { n.fills = []; }
  if (opts.stroke) { applyStroke(n, opts.stroke, opts.sw || 1); } else { n.strokes = []; }
  if (opts.r) { n.cornerRadius = opts.r; }
  parent.appendChild(n);
  n.x = x; n.y = y;
  return n;
}

function ellipse(parent, name, x, y, w, h, opts) {
  opts = opts || {};
  var n = figma.createEllipse();
  n.name = name;
  n.resize(w, h);
  if (opts.fill) { applyFill(n, opts.fill, opts.opacity); } else { n.fills = []; }
  if (opts.stroke) { applyStroke(n, opts.stroke, opts.sw || 1); } else { n.strokes = []; }
  parent.appendChild(n);
  n.x = x; n.y = y;
  return n;
}

function txt(parent, str, x, y, opts) {
  opts = opts || {};
  var n = figma.createText();
  var fam = opts.mono ? "JetBrains Mono" : "Inter";
  n.fontName = { family: fam, style: opts.style || "Regular" };
  n.fontSize = opts.size || 12;
  n.characters = str;
  applyFill(n, opts.color || C.ink, opts.opacity);
  if (opts.ls !== undefined) { n.letterSpacing = { unit: "PIXELS", value: opts.ls }; }
  if (opts.w !== undefined) {
    n.textAutoResize = "NONE";
    n.resize(opts.w, opts.h || Math.ceil((opts.size || 12) * 1.45));
    n.textAlignHorizontal = opts.align || "LEFT";
  } else {
    n.textAutoResize = "WIDTH_AND_HEIGHT";
  }
  if (opts.lh) { n.lineHeight = { unit: "PIXELS", value: opts.lh }; }
  parent.appendChild(n);
  n.x = x; n.y = y;
  return n;
}

function ctxt(parent, str, bx, by, bw, bh, opts) {
  opts = opts || {};
  var t = txt(parent, str, 0, 0, opts);
  t.x = bx + Math.round((bw - t.width) / 2);
  t.y = by + Math.round((bh - t.height) / 2);
  return t;
}

function rtxt(parent, str, rx, y, opts) {
  opts = opts || {};
  var t = txt(parent, str, 0, 0, opts);
  t.x = rx - t.width;
  t.y = y;
  return t;
}

function icon(parent, name, x, y, size, color) {
  var body = ICONS[name] || ICONS.dot;
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="' + (color || C.ink) + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + body + "</svg>";
  var n = figma.createNodeFromSvg(svg);
  n.name = "icon-" + name;
  parent.appendChild(n);
  n.x = x; n.y = y;
  return n;
}

function chip(parent, x, y, label, tone, opts) {
  opts = opts || {};
  var c = CHIP[tone] || CHIP.neutral;
  var fs = opts.size || 10.5;
  var t = figma.createText();
  t.fontName = { family: "Inter", style: "Semi Bold" };
  t.fontSize = fs;
  t.characters = label;
  applyFill(t, c[2]);
  t.textAutoResize = "WIDTH_AND_HEIGHT";
  parent.appendChild(t);
  var tw = Math.ceil(t.width);
  var h = opts.h || 22;
  var f = frame(parent, "chip", x, y, tw + 16, h, { fill: c[0], stroke: c[1], r: 99 });
  f.appendChild(t);
  t.x = 8;
  t.y = Math.round((h - t.height) / 2);
  return f;
}

function btn(parent, x, y, w, h, label, variant, opts) {
  opts = opts || {};
  variant = variant || "secondary";
  var bg = C.card, st = C.strong, fg = C.ink;
  if (variant === "primary") { bg = C.ink; st = null; fg = "#0A0A0A"; }
  if (variant === "secondary") { bg = C.card; st = C.strong; fg = C.ink; }
  if (variant === "subtle") { bg = C.card; st = C.hair; fg = C.ink; }
  if (variant === "ghost") { bg = C.card; st = C.hair; fg = C.ink2; }
  if (variant === "danger") { bg = C.card; st = "#5A2A2A"; fg = C.failed; }
  if (variant === "dangerSolid") { bg = C.failed; st = null; fg = "#0A0A0A"; }
  if (variant === "warnSolid") { bg = C.retry; st = null; fg = "#0A0A0A"; }
  if (opts.disabled) { fg = C.muted; }
  var f = frame(parent, "button", x, y, w, h, { fill: bg, stroke: st, r: opts.r || 7 });
  if (opts.icon) {
    var t0 = txt(parent, label, 0, 0, { size: opts.size || 12, style: "Semi Bold", color: fg });
    var tw0 = t0.width;
    t0.remove();
    var iw = 14;
    var total = iw + 6 + tw0;
    var sx = Math.round((w - total) / 2);
    icon(f, opts.icon, sx, Math.round((h - iw) / 2), iw, fg);
    var t1 = txt(f, label, 0, 0, { size: opts.size || 12, style: "Semi Bold", color: fg });
    t1.x = sx + iw + 6;
    t1.y = Math.round((h - t1.height) / 2);
  } else {
    ctxt(f, label, 0, 0, w, h, { size: opts.size || 12, style: "Semi Bold", color: fg });
  }
  return f;
}

function bar(parent, x, y, w, h, pct, color, bg, r) {
  var rr = r === undefined ? 99 : r;
  frame(parent, "bar-track", x, y, w, h, { fill: bg || C.hair, r: rr });
  if (pct > 0) {
    var fw = Math.round(w * pct / 100);
    if (fw < h) fw = h;
    if (fw > w) fw = w;
    frame(parent, "bar-fill", x, y, fw, h, { fill: color || C.ink, r: rr });
  }
}

function hairline(parent, x, y, w, color) {
  return frame(parent, "hairline", x, y, w, 1, { fill: color || C.hair });
}

function sidebar(root, active) {
  var s = frame(root, "Sidebar", 0, 0, 212, 900, { fill: C.sunken });
  frame(s, "Sidebar border", 211, 0, 1, 900, { fill: C.hair });
  // brand mark
  var logo = figma.createNodeFromSvg('<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 48 48" fill="none" stroke="#FAFAFA" stroke-linecap="round" stroke-linejoin="round"><path d="M37 15.5A16 16 0 1 0 37 32.5" stroke-width="4.8"/><circle cx="37" cy="24" r="3.4" fill="#FAFAFA" stroke="none"/></svg>');
  logo.name = "cadelora-mark";
  s.appendChild(logo);
  logo.x = 16; logo.y = 15;
  txt(s, "cadelora", 40, 14, { size: 14, style: "Bold" });
  // workspace switcher
  var ws = frame(s, "Workspace switcher", 12, 48, 188, 32, { fill: C.card, stroke: C.hair, r: 7 });
  txt(ws, "Acme Production", 10, 8, { size: 12, style: "Semi Bold" });
  txt(ws, "▾", 166, 8, { size: 11, color: C.muted });
  // nav
  var items = [
    ["Runs", "1,284", "runs"],
    ["Schedules", "9", "schedules"],
    ["Batches", "2", "batches"],
    ["Queues", "6", "queues"],
    ["Workers", "14", "workers"]
  ];
  for (var i = 0; i < items.length; i++) {
    var rowY = 90 + i * 32;
    var isActive = active === items[i][0];
    if (isActive) { frame(s, "nav-active", 12, rowY, 188, 30, { fill: C.card, stroke: C.hair, r: 6 }); }
    icon(s, items[i][2], 22, rowY + 7, 15, isActive ? C.ink : C.ink2);
    txt(s, items[i][0], 44, rowY + 7, { size: 12.5, style: isActive ? "Semi Bold" : "Medium", color: isActive ? C.ink : C.ink2 });
    rtxt(s, items[i][1], 190, rowY + 8, { size: 10.5, color: C.muted });
  }
  txt(s, "WORKSPACE", 22, 266, { size: 10, style: "Semi Bold", color: C.muted, ls: 1.2 });
  var wsItems = [["Usage & billing", "usage"], ["Settings", "settings"]];
  for (var k = 0; k < wsItems.length; k++) {
    var wy = 288 + k * 32;
    icon(s, wsItems[k][1], 22, wy + 7, 15, C.ink2);
    txt(s, wsItems[k][0], 44, wy + 7, { size: 12.5, style: "Medium", color: C.ink2 });
  }
  hairline(s, 12, 784, 188);
  icon(s, "status", 22, 802, 15, C.ink2);
  txt(s, "Status ↗", 44, 802, { size: 12, style: "Medium", color: C.ink2 });
  icon(s, "docs", 22, 832, 15, C.ink2);
  txt(s, "Docs ↗", 44, 832, { size: 12, style: "Medium", color: C.ink2 });
  txt(s, "◐  Light", 44, 862, { size: 12, style: "Medium", color: C.muted });
}

function topbar(root, crumbs, searchPlaceholder) {
  frame(root, "Topbar", 213, 0, 1227, 46, { fill: C.bg });
  frame(root, "Topbar border", 212, 46, 1228, 1, { fill: C.hair });
  var x = 236;
  for (var i = 0; i < crumbs.length; i++) {
    var last = i === crumbs.length - 1;
    var t = txt(root, crumbs[i], x, 15, { size: 12, style: last ? "Semi Bold" : "Regular", color: last ? C.ink : C.muted });
    x += Math.round(t.width) + 10;
    if (!last) {
      txt(root, "/", x, 15, { size: 12, color: C.strong });
      x += 10;
    }
  }
  var sb = frame(root, "Search", 900, 9, 280, 28, { fill: C.card, stroke: C.hair, r: 7 });
  icon(sb, "search", 9, 7, 14, C.muted);
  txt(sb, searchPlaceholder || "Search runs, queues, workers…", 29, 7, { size: 11.5, color: C.muted });
  rtxt(sb, "⌘K", 270, 7, { size: 10, color: C.muted, mono: true });
  var env = frame(root, "Environment", 1192, 9, 96, 28, { fill: C.card, stroke: C.hair, r: 6 });
  ellipse(env, "env-dot", 10, 11, 6, 6, { fill: C.success });
  txt(env, "production ▾", 22, 7, { size: 11, style: "Medium", color: C.ink2 });
  var bell = frame(root, "Notifications", 1296, 9, 28, 28, { fill: C.card, stroke: C.hair, r: 6 });
  icon(bell, "bell", 6, 6, 15, C.ink2);
  ellipse(root, "Avatar", 1336, 9, 28, 28, { fill: C.ink });
  ctxt(root, "MO", 1336, 9, 28, 28, { size: 10, style: "Bold", color: "#000000" });
}

function pageHeader(root, title, subtitle, actions) {
  var t = txt(root, title, 236, 66, { size: 19, style: "Bold" });
  if (subtitle) { txt(root, subtitle, 236, 92, { size: 12, color: C.muted }); }
  if (actions && actions.length) {
    var x = 1412;
    for (var i = actions.length - 1; i >= 0; i--) {
      var a = actions[i];
      x -= a.w;
      btn(root, x, 68, a.w, 30, a.label, a.variant || "secondary", { icon: a.icon });
      x -= 8;
    }
  }
  return t;
}

function detailHeader(root, backLabel, crumb, title, chipSpec, subtitle, actions) {
  // back link row
  var b = txt(root, "← " + backLabel, 236, 64, { size: 11.5, style: "Semi Bold", color: C.ink2 });
  txt(root, "/", 236 + Math.round(b.width) + 10, 64, { size: 11.5, color: C.muted });
  txt(root, crumb, 236 + Math.round(b.width) + 24, 64, { size: 11.5, color: C.muted, mono: true });
  var t = txt(root, title, 236, 88, { size: 19, style: "Bold" });
  if (chipSpec) {
    var specs = Array.isArray(chipSpec) ? chipSpec : [chipSpec];
    var cx = 236 + Math.round(t.width) + 12;
    for (var i = 0; i < specs.length; i++) {
      var ch = chip(root, cx, 90, specs[i].label, specs[i].tone, { h: 22 });
      cx += ch.width + 8;
    }
  }
  if (subtitle) { txt(root, subtitle, 236, 118, { size: 12, color: C.muted }); }
  if (actions && actions.length) {
    var x = 1412;
    for (var j = actions.length - 1; j >= 0; j--) {
      var a = actions[j];
      x -= a.w;
      btn(root, x, 86, a.w, 30, a.label, a.variant || "secondary", { icon: a.icon });
      x -= 8;
    }
  }
}

function tabs(root, x, y, items, activeIndex, opts) {
  opts = opts || {};
  var cx = x;
  var positions = [];
  for (var i = 0; i < items.length; i++) {
    var active = i === activeIndex;
    var t = txt(root, items[i], cx, y, { size: 11.5, style: active ? "Semi Bold" : "Medium", color: active ? C.ink : C.muted });
    positions.push({ x: cx, w: Math.round(t.width) });
    cx += Math.round(t.width) + 28;
  }
  var totalW = opts.width || 1176;
  hairline(root, x, y + 22, totalW);
  var pos = positions[activeIndex];
  frame(root, "tab-underline", pos.x, y + 20, pos.w, 3, { fill: C.ink });
  return positions;
}

function checkbox(parent, x, y, checked, size) {
  var s = size || 14;
  var f = frame(parent, "checkbox", x, y, s, s, { fill: checked ? C.ink : C.card, stroke: checked ? C.ink : C.strong, r: 4 });
  if (checked) { icon(f, "check", 1, 1, s - 2, "#0A0A0A"); }
  return f;
}

function toggle(parent, x, y, on) {
  var f = frame(parent, "toggle", x, y, 34, 20, { fill: on ? C.ink : C.card, stroke: on ? C.ink : C.strong, r: 99 });
  ellipse(f, "knob", on ? 16 : 2, 2, 16, 16, { fill: on ? "#0A0A0A" : C.muted });
  return f;
}

function stepper(root, y, step) {
  var card = frame(root, "Stepper", 236, y, 1176, 64, { fill: C.card, stroke: C.hair, r: 10 });
  var steps = [
    ["Task & inputs", "Choose a task and add inputs"],
    ["Queue & concurrency", "Pick a queue and set limits"],
    ["Estimate & start", "Review cost and start"]
  ];
  var colW = 392;
  for (var i = 0; i < 3; i++) {
    var sx = i * colW;
    var done = i < step;
    var active = i === step;
    var circFill = done ? "#1F4D38" : (active ? C.ink : C.card);
    var circStroke = done ? "#1F4D38" : (active ? null : C.strong);
    var circ = frame(card, "step-circle", sx + 24, 20, 24, 24, { fill: circFill, stroke: circStroke, r: 99 });
    if (done) {
      icon(circ, "check", 5, 5, 14, C.success);
    } else {
      ctxt(circ, String(i + 1), 0, 0, 24, 24, { size: 11.5, style: "Semi Bold", color: active ? "#0A0A0A" : C.muted });
    }
    txt(card, steps[i][0], sx + 60, 14, { size: 12, style: active ? "Semi Bold" : "Medium", color: active ? C.ink : (done ? C.ink2 : C.muted) });
    txt(card, steps[i][1], sx + 60, 32, { size: 10.5, color: C.muted });
    if (i > 0) { frame(card, "step-divider", sx, 16, 1, 32, { fill: C.hair }); }
  }
  return card;
}

function footerBar(root, y, leftText, buttons) {
  var h = 900 - y;
  frame(root, "Footer bar", 212, y, 1228, h, { fill: C.bg });
  hairline(root, 236, y, 1176);
  if (leftText) { txt(root, leftText, 236, y + 20, { size: 11.5, color: C.muted }); }
  if (buttons && buttons.length) {
    var x = 1412;
    for (var i = buttons.length - 1; i >= 0; i--) {
      var a = buttons[i];
      x -= a.w;
      btn(root, x, y + 14, a.w, 32, a.label, a.variant || "secondary", { icon: a.icon });
      x -= 8;
    }
  }
}

function modalScrim(root) {
  return rect(root, "Scrim", 0, 0, 1440, 900, { fill: "#000000", opacity: 0.72 });
}

function modal(root, x, y, w, h, title, subtitle) {
  var m = frame(root, "Modal", x, y, w, h, { fill: C.card, stroke: C.strong, r: 12 });
  icon(m, "close", w - 36, 22, 16, C.muted);
  txt(m, title, 28, 24, { size: 17, style: "Bold" });
  if (subtitle) { txt(m, subtitle, 28, 50, { size: 12, color: C.muted }); }
  return m;
}

function makeScreen(page, name, index) {
  var root = frame(page, name, index * 1500, 0, 1440, 900, { fill: C.bg });
  root.clipsContent = true;
  return root;
}

function cleanPage(page, prefixes) {
  for (var i = page.children.length - 1; i >= 0; i--) {
    var c = page.children[i];
    for (var j = 0; j < prefixes.length; j++) {
      if (c.name.indexOf(prefixes[j]) === 0) { c.remove(); break; }
    }
  }
}

function kpiCard(root, x, y, w, h, value, label, opts) {
  opts = opts || {};
  var c = frame(root, "KPI", x, y, w, h || 62, { fill: C.card, stroke: opts.stroke || C.hair, r: 8 });
  var v = txt(c, value, 14, 10, { size: opts.vsize || 18, style: "Bold", color: opts.vcolor || C.ink, mono: opts.mono });
  if (opts.suffix) { txt(c, opts.suffix, 14 + Math.round(v.width) + 6, 10 + (opts.vsize || 18) - 11, { size: 11, color: C.muted }); }
  txt(c, label, 14, h ? h - 26 : 36, { size: 10.5, color: C.muted });
  return c;
}

function cardTitle(root, x, y, title, rightText) {
  txt(root, title, x, y, { size: 12, style: "Semi Bold" });
  if (rightText) { rtxt(root, rightText, x + 0, y, { size: 10.5, color: C.muted }); }
}

function tableHead(parent, x, y, w, cols) {
  frame(parent, "table-head-bg", 0, y, w, 32, { fill: C.sunken });
  for (var i = 0; i < cols.length; i++) {
    var c = cols[i];
    txt(parent, c.label, c.x, y + 11, { size: 9.5, style: "Semi Bold", color: C.muted, ls: 0.6, w: c.w, align: c.align || "LEFT" });
  }
  hairline(parent, 0, y + 32, w);
}

function radio(parent, x, y, selected) {
  var f = frame(parent, "radio", x, y, 16, 16, { fill: C.card, stroke: selected ? C.ink : C.strong, r: 99 });
  if (selected) { ellipse(f, "radio-dot", 4, 4, 8, 8, { fill: C.ink }); }
  return f;
}

function inputBox(parent, x, y, w, h, value, opts) {
  opts = opts || {};
  var f = frame(parent, "input", x, y, w, h, { fill: C.sunken, stroke: opts.focus ? C.ink : C.strong, r: 7 });
  var t = txt(f, value, 12, Math.round((h - 15) / 2), { size: opts.size || 12, style: opts.style || "Regular", color: opts.placeholder ? C.muted : C.ink, mono: opts.mono });
  if (opts.caret) { rtxt(f, opts.caret, w - 12, Math.round((h - 15) / 2), { size: 11, color: C.muted }); }
  if (opts.icon) { icon(f, opts.icon, 10, Math.round((h - 15) / 2), 15, C.muted); }
  return f;
}

function selectBox(parent, x, y, w, h, value, opts) {
  opts = opts || {};
  var f = frame(parent, "select", x, y, w, h, { fill: C.sunken, stroke: C.strong, r: 7 });
  var t = txt(f, value, opts.icon ? 36 : 12, Math.round((h - 15) / 2), { size: 12, style: "Medium", color: C.ink });
  rtxt(f, "▾", w - 12, Math.round((h - 15) / 2), { size: 11, color: C.muted });
  if (opts.icon) { icon(f, opts.icon, 11, Math.round((h - 15) / 2), 15, C.ink2); }
  return f;
}

function kvRow(parent, x, y, w, label, value, opts) {
  opts = opts || {};
  txt(parent, label, x, y, { size: opts.lsize || 11, color: C.muted });
  if (opts.valueRight) {
    rtxt(parent, value, x + w, y, { size: opts.vsize || 11.5, style: "Medium", color: C.ink, mono: opts.mono });
  } else {
    txt(parent, value, x + (opts.vx || 150), y, { size: opts.vsize || 11.5, style: "Medium", color: C.ink, mono: opts.mono });
  }
}
