/* Cadelora — Flow 01 auth helpers (Obsidian). Requires prelude.js + fonts loaded. */
var A = {
  bg: "#000000", panel: "#050505", card: "#0A0A0A", raised: "#101010",
  ink: "#FAFAFA", ink2: "#A6A6A6", muted: "#7A7A7A",
  hair: "#1A1A1A", hair2: "#0C0C0C", strong: "#2C2C2C", inputBorder: "#3A3A3A",
  success: "#4CC38A", failed: "#F87171", retry: "#E8B84A", focus: "#8AB4F8"
};

Object.assign(ICONS, {
  dot: '<circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/>',
  check: '<path d="M4 12l5 5L20 7"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  runs: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l6 3.5-6 3.5z"/>',
  schedules: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  workers: '<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 7h.01M7 17h.01"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7.5l9 6 9-6"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10.9 10.9 0 0112 5c6.5 0 10 7 10 7a17.6 17.6 0 01-3.2 4.2M6.5 6.7A17.5 17.5 0 002 12s3.5 7 10 7c1.6 0 3.1-.4 4.4-1"/><path d="M9.9 9.9a3 3 0 004.2 4.2"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
  key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="M11 12l9.5-9.5M16 7l3 3M13 10l2 2"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>',
  building: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 8h.01M15 8h.01M9 12h.01M15 12h.01M9 16h6"/>',
  arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  chevronDown: '<path d="M6 9l6 6 6-6"/>',
  chevronRight: '<path d="M9 6l6 6-6 6"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  printer: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><rect x="7" y="14" width="10" height="7" rx="1"/>',
  alert: '<path d="M12 3l10 18H2L12 3z"/><path d="M12 9v5M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  fingerprint: '<path d="M4.5 9a8 8 0 0115 0"/><path d="M7 12a5 5 0 0110 0c0 2.5-.5 5-1.5 7"/><path d="M10 12a2 2 0 014 0c0 3-.5 5-1 6"/><path d="M3 13c0 2 .3 4 1 5"/>',
  faceId: '<path d="M4 8V6a2 2 0 012-2h2M16 4h2a2 2 0 012 2v2M20 16v2a2 2 0 01-2 2h-2M8 20H6a2 2 0 01-2-2v-2"/><path d="M9 9v2M15 9v2M12 9v4h-1M9 16c1.5 1 4.5 1 6 0"/>',
  device: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18"/>',
  server: '<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 7h.01M7 17h.01"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0112 0"/><path d="M16 5.5a3 3 0 010 5.8M17 14a5 5 0 014 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  link: '<path d="M10 13a5 5 0 007.5.5l2-2a5 5 0 00-7-7l-1.2 1.2"/><path d="M14 11a5 5 0 00-7.5-.5l-2 2a5 5 0 007 7l1.2-1.2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
});

var GLYPHS = {
  google: '<svg xmlns="http://www.w3.org/2000/svg" width="SIZE" height="SIZE" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.46c-.28 1.5-1.13 2.77-2.4 3.62v3.01h3.88c2.27-2.09 3.58-5.17 3.58-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3.01c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.11C3.25 21.31 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.29 14.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.61H1.28C.46 8.24 0 10.07 0 12s.46 3.76 1.28 5.39l4.01-3.11z"/><path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.69 1.28 6.61l4.01 3.11C6.23 6.88 8.88 4.77 12 4.77z"/></svg>',
  microsoft: '<svg xmlns="http://www.w3.org/2000/svg" width="SIZE" height="SIZE" viewBox="0 0 24 24"><rect x="2" y="2" width="9.2" height="9.2" fill="#F25022"/><rect x="12.8" y="2" width="9.2" height="9.2" fill="#7FBA00"/><rect x="2" y="12.8" width="9.2" height="9.2" fill="#00A4EF"/><rect x="12.8" y="12.8" width="9.2" height="9.2" fill="#FFB900"/></svg>',
  github: '<svg xmlns="http://www.w3.org/2000/svg" width="SIZE" height="SIZE" viewBox="0 0 24 24"><path fill="#FAFAFA" d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.05 11.05 0 015.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.7 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.51 11.51 0 0023.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>'
};

function brandGlyph(parent, name, x, y, size) {
  var svg = GLYPHS[name].split("SIZE").join(String(size || 18));
  var n = figma.createNodeFromSvg(svg);
  n.name = "glyph-" + name;
  parent.appendChild(n);
  n.x = x; n.y = y;
  return n;
}

function brandLockup(root, x, y) {
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 48 48" fill="none" stroke="#FAFAFA" stroke-linecap="round" stroke-linejoin="round"><path d="M37 15.5A16 16 0 1 0 37 32.5" stroke-width="4.8"/><circle cx="37" cy="24" r="3.4" fill="#FAFAFA" stroke="none"/></svg>';
  var n = figma.createNodeFromSvg(svg);
  n.name = "cadelora-mark";
  root.appendChild(n);
  n.x = x; n.y = y;
  var w = txt(root, "cadelora", x + 32, y + 1, { size: 19, style: "Bold", color: A.ink, ls: -0.5 });
  return w;
}

function richLine(parent, cx, y, parts, size) {
  var nodes = [], total = 0;
  for (var i = 0; i < parts.length; i++) {
    var p = parts[i];
    var t = txt(parent, p.t, 0, 0, { size: size || 12, style: p.style || "Regular", color: p.color || A.muted });
    if (p.underline) { t.textDecoration = "UNDERLINE"; }
    nodes.push(t); total += t.width + (p.t.charAt(p.t.length - 1) === " " ? 4 : 0);
  }
  var x = cx - total / 2;
  for (var j = 0; j < nodes.length; j++) { nodes[j].x = Math.round(x); nodes[j].y = y; x += nodes[j].width + (parts[j].t.charAt(parts[j].t.length - 1) === " " ? 4 : 0); }
}

function richLeft(parent, x, y, parts, size) {
  var cur = x;
  for (var i = 0; i < parts.length; i++) {
    var p = parts[i];
    var t = txt(parent, p.t, cur, y, { size: size || 12, style: p.style || "Regular", color: p.color || A.muted });
    if (p.underline) { t.textDecoration = "UNDERLINE"; }
    cur += t.width + (p.t.charAt(p.t.length - 1) === " " ? 4 : 0);
  }
}

function helperTop(root, lead, link) {
  var lt = txt(root, link, 0, 46, { size: 13, style: "Semi Bold", color: A.ink });
  lt.textDecoration = "UNDERLINE";
  lt.x = 1384 - lt.width;
  var ld = txt(root, lead, 0, 46, { size: 13, color: A.ink2 });
  ld.x = lt.x - 8 - ld.width;
  root.appendChild(lt);
  root.appendChild(ld);
}

function splitPanel(root) {
  var p = frame(root, "Panel · Product proof", 720, 0, 720, 900, { fill: A.panel, clip: true });
  frame(p, "Panel border", 0, 0, 1, 900, { fill: A.hair });
  for (var gx = 60; gx < 720; gx += 60) { frame(p, "grid-v", gx, 0, 1, 900, { fill: A.hair2 }); }
  for (var gy = 60; gy < 900; gy += 60) { frame(p, "grid-h", 0, gy, 720, 1, { fill: A.hair2 }); }
  return p;
}

function centeredBackdrop(root) {
  ellipse(root, "Backdrop ring 1", 720 - 300, 430 - 300, 600, 600, { stroke: "#0E0E0E", sw: 1 });
  ellipse(root, "Backdrop ring 2", 720 - 210, 430 - 210, 420, 420, { stroke: "#111111", sw: 1 });
  ellipse(root, "Backdrop dot", 720 - 3, 430 - 3, 6, 6, { fill: "#1F1F1F" });
}

function footerSplit(root) {
  richLeft(root, 160, 852, [
    { t: "© 2026 Cadelora, Inc.", color: A.muted },
    { t: "     Privacy", color: A.muted, underline: true },
    { t: "     Terms", color: A.muted, underline: true },
    { t: "     Status", color: A.muted, underline: true }
  ], 12);
}

function footerCentered(root) {
  richLine(root, 720, 852, [
    { t: "© 2026 Cadelora, Inc.", color: A.muted },
    { t: "     Privacy", color: A.muted, underline: true },
    { t: "     Terms", color: A.muted, underline: true },
    { t: "     Status", color: A.muted, underline: true }
  ], 12);
}

function eyebrow(parent, x, y, label) {
  return txt(parent, label, x, y, { size: 11, style: "Semi Bold", color: A.muted, ls: 1.3 });
}

function h1(parent, x, y, label, w) {
  return txt(parent, label, x, y, { size: 32, style: "Semi Bold", color: A.ink, ls: -0.6, lh: 40, w: w || 400, h: 80 });
}

function sub(parent, x, y, label, w, h) {
  return txt(parent, label, x, y, { size: 14, color: A.ink2, lh: 22, w: w || 400, h: h || 66 });
}

function panelEyebrow(p, label, y) { return txt(p, label, 64, y, { size: 11, style: "Semi Bold", color: A.muted, ls: 1.3 }); }
function panelTitle(p, label, y, w) { return txt(p, label, 64, y, { size: 28, style: "Semi Bold", color: A.ink, ls: -0.5, lh: 34, w: w || 560, h: 72 }); }
function panelBody(p, label, y, w) { return txt(p, label, 64, y, { size: 14, color: A.ink2, lh: 22, w: w || 500, h: 66 }); }

function fieldLabel(parent, x, y, w, label, right, rightLink) {
  txt(parent, label, x, y, { size: 13, style: "Medium", color: A.ink });
  if (right) {
    var rt = txt(parent, right, 0, y, { size: 12, style: rightLink ? "Medium" : "Regular", color: rightLink ? A.ink2 : A.muted });
    rt.x = x + w - rt.width;
  }
}

function inputField(parent, x, y, w, value, opts) {
  opts = opts || {};
  var h = opts.h || 48;
  if (opts.focus) {
    frame(parent, "Focus ring", x - 3, y - 3, w + 6, h + 6, { stroke: A.focus, sw: 1.5, r: 13, opacity: 0.35 });
  }
  var f = frame(parent, opts.name || "Input", x, y, w, h, {
    fill: A.panel,
    stroke: opts.error ? A.failed : (opts.focus ? A.focus : A.inputBorder),
    sw: opts.focus ? 1.5 : 1,
    r: 10
  });
  var tx = 14;
  if (opts.leadingTile) {
    var tile = frame(f, "Monogram", 10, (h - 28) / 2, 28, 28, { fill: "#171717", stroke: A.strong, r: 8 });
    ctxt(tile, opts.leadingTile, 0, 0, 28, 28, { size: 12, style: "Semi Bold", color: A.ink });
    tx = 48;
  }
  if (opts.icon) { icon(f, opts.icon, 14, (h - 18) / 2, 18, A.muted); tx = 40; }
  if (opts.prefix) {
    var pt = txt(f, opts.prefix, tx, 0, { size: 14, color: A.muted });
    pt.y = Math.round((h - pt.height) / 2);
    tx = tx + pt.width + 4;
  }
  var t = txt(f, value, tx, 0, { size: opts.size || 14, style: opts.style || "Regular", color: opts.placeholder ? A.muted : A.ink, mono: opts.mono });
  t.y = Math.round((h - t.height) / 2);
  if (opts.suffix) {
    var s = opts.suffix;
    var sc = s.color || A.success;
    var st = txt(f, s.text, 0, 0, { size: 12, style: "Semi Bold", color: sc });
    var iw = s.icon ? 14 : 0;
    var total = iw + (iw ? 4 : 0) + st.width;
    var sx = w - 14 - total;
    if (s.icon) { icon(f, s.icon, sx, Math.round((h - 14) / 2), 14, sc); }
    st.x = sx + iw + (iw ? 4 : 0);
    st.y = Math.round((h - st.height) / 2);
  }
  if (opts.trailingIcon) { icon(f, opts.trailingIcon, w - 14 - 18, Math.round((h - 18) / 2), 18, A.muted); }
  if (opts.caret) { frame(f, "Caret", tx + t.width + 2, Math.round((h - 22) / 2), 1.5, 22, { fill: A.ink }); }
  return f;
}

function button(parent, x, y, w, h, label, variant, opts) {
  opts = opts || {};
  variant = variant || "secondary";
  var bg = A.ink, st = null, fg = "#0A0A0A";
  if (variant === "secondary") { bg = A.card; st = A.strong; fg = A.ink; }
  if (variant === "subtle") { bg = A.panel; st = A.strong; fg = A.ink; }
  if (variant === "ghost") { bg = null; st = null; fg = A.ink2; }
  if (variant === "disabled") { bg = "#161616"; st = "#262626"; fg = "#6E6E6E"; }
  var f = frame(parent, opts.name || ("Button · " + label), x, y, w, h, { fill: bg, stroke: st, r: 10 });
  var t = txt(f, label, 0, 0, { size: opts.size || 14, style: "Semi Bold", color: fg });
  var parts = [];
  if (opts.glyph) { parts.push({ w: 18, type: "glyph" }); }
  if (opts.leftIcon) { parts.push({ w: 16, type: "icon", name: opts.leftIcon }); }
  parts.push({ w: t.width, type: "text" });
  if (opts.rightIcon) { parts.push({ w: 16, type: "icon", name: opts.rightIcon }); }
  var total = 0;
  for (var i = 0; i < parts.length; i++) { total += parts[i].w; }
  total += 8 * (parts.length - 1);
  var cx = Math.round((w - total) / 2);
  for (var j = 0; j < parts.length; j++) {
    var p = parts[j];
    if (p.type === "glyph") { brandGlyph(f, opts.glyph, cx, Math.round((h - 18) / 2), 18); }
    if (p.type === "icon") { icon(f, p.name, cx, Math.round((h - 16) / 2), 16, fg); }
    if (p.type === "text") { t.x = cx; t.y = Math.round((h - t.height) / 2); }
    cx += p.w + 8;
  }
  return f;
}

function dividerLabel(parent, cx, y, w, label) {
  var t = txt(parent, label, 0, 0, { size: 12, color: A.muted });
  var tw = t.width;
  t.x = Math.round(cx - tw / 2); t.y = y;
  var ly = y + Math.round(t.height / 2);
  var ls = cx - w / 2, le = t.x - 12;
  frame(parent, "hairline", ls, ly, Math.max(0, le - ls), 1, { fill: A.hair });
  frame(parent, "hairline", t.x + tw + 12, ly, Math.max(0, cx + w / 2 - (t.x + tw + 12)), 1, { fill: A.hair });
}

function otpRow(parent, cx, y, digits, focusIdx, opts) {
  opts = opts || {};
  var w = opts.w || 56, h = opts.h || 64, gap = 8;
  var n = digits.length;
  var total = n * w + (n - 1) * gap;
  var x0 = Math.round(cx - total / 2);
  for (var i = 0; i < n; i++) {
    var x = x0 + i * (w + gap);
    var foc = i === focusIdx;
    if (foc) { frame(parent, "Focus ring", x - 3, y - 3, w + 6, h + 6, { stroke: A.focus, sw: 1.5, r: 15, opacity: 0.35 }); }
    var b = frame(parent, "OTP digit " + (i + 1), x, y, w, h, { fill: A.panel, stroke: foc ? A.focus : A.inputBorder, sw: foc ? 1.5 : 1, r: 12 });
    if (digits[i]) { ctxt(b, digits[i], 0, 0, w, h, { size: 24, style: "Semi Bold", color: A.ink }); }
    if (foc) { frame(b, "Caret", Math.round(w / 2) + (digits[i] ? 15 : 1), 18, 1.5, 28, { fill: A.ink }); }
  }
}

function checkbox(parent, x, y, checked, label) {
  var b = frame(parent, "Checkbox", x, y, 18, 18, { fill: checked ? A.ink : A.panel, stroke: checked ? null : A.inputBorder, r: 5 });
  if (checked) { icon(b, "check", 2, 2, 14, "#0A0A0A"); }
  txt(parent, label, x + 28, y + 1, { size: 13, color: A.ink2 });
}

function tileIcon(parent, x, y, size, iconName, opts) {
  opts = opts || {};
  var f = frame(parent, "Icon tile", x, y, size, size, { fill: opts.fill || A.card, stroke: opts.stroke || A.hair, r: opts.r || Math.round(size * 0.28) });
  var is = opts.iconSize || Math.round(size * 0.46);
  icon(f, iconName, Math.round((size - is) / 2), Math.round((size - is) / 2), is, opts.color || A.ink2);
  return f;
}

function callout(parent, x, y, w, h, opts) {
  opts = opts || {};
  var f = frame(parent, opts.name || "Callout", x, y, w, h, { fill: opts.fill || A.panel, stroke: opts.stroke || A.hair, r: 12 });
  if (opts.icon) { icon(f, opts.icon, 14, 16, 18, opts.iconColor || A.muted); }
  var tx = opts.icon ? 42 : 16;
  var tw = w - tx - 16;
  var cy = 14;
  if (opts.title) {
    txt(f, opts.title, tx, cy, { size: 13, style: "Semi Bold", color: A.ink });
    cy += 22;
  }
  if (opts.text) {
    txt(f, opts.text, tx, cy, { size: 12, color: A.ink2, lh: 18, w: tw, h: opts.textH || 54 });
  }
  return f;
}

function statCol(parent, x, y, value, label) {
  txt(parent, value, x, y, { size: 22, style: "Bold", color: A.ink, ls: -0.4 });
  txt(parent, label, x, y + 32, { size: 12, color: A.muted });
}

/* Mini product console for right panels (coordinates relative to panel) */
function miniRunsConsole(p, x, y, w, h) {
  var win = frame(p, "Console preview · Runs", x, y, w, h, { fill: A.card, stroke: "#1F1F1F", r: 14 });
  // top bar
  ellipse(win, "dot", 18, 18, 8, 8, { fill: "#2A2A2A" });
  ellipse(win, "dot", 32, 18, 8, 8, { fill: "#2A2A2A" });
  ellipse(win, "dot", 46, 18, 8, 8, { fill: "#2A2A2A" });
  txt(win, "Runs", 68, 13, { size: 13, style: "Semi Bold", color: A.ink });
  var ws = txt(win, "Northwind Labs", 0, 14, { size: 12, color: A.muted });
  ws.x = w - 16 - ws.width;
  frame(win, "hairline", 0, 44, w, 1, { fill: A.hair });
  var rows = [
    ["checkCircle", "run_8f2c…a91d", "Send invoice receipt", "1.2s", "Succeeded", "success"],
    ["play", "run_4b71…e0c3", "Sync Stripe payouts", "running", "Running", "running"],
    ["checkCircle", "run_9d03…77fa", "Generate weekly report", "3.8s", "Succeeded", "success"],
    ["clock", "run_2a6e…c45b", "Charge failed payment", "retry 2/5", "Retry", "retry"],
    ["checkCircle", "run_71bc…9d20", "Provision workspace", "640ms", "Succeeded", "success"]
  ];
  var toneColor = { success: A.success, running: "#8FB4E8", retry: A.retry, failed: A.failed };
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var ry = 44 + i * 48;
    var rc = toneColor[r[5]];
    icon(win, r[0], 18, ry + 15, 18, rc);
    txt(win, r[1], 46, ry + 17, { size: 11.5, color: A.ink2, mono: true });
    txt(win, r[2], 170, ry + 15, { size: 13, style: "Medium", color: A.ink });
    var du = txt(win, r[3], 0, ry + 16, { size: 12, color: A.muted });
    du.x = w - 116 - du.width;
    chip(win, w - 104, ry + 13, r[4], r[5], { h: 22, size: 10.5 });
    if (i < rows.length - 1) { frame(win, "row divider", 0, ry + 48, w, 1, { fill: "#131313" }); }
  }
  frame(win, "hairline", 0, h - 44, w, 1, { fill: A.hair });
  txt(win, "Showing 5 of 1,284 runs", 16, h - 28, { size: 12, color: A.muted });
  var va = txt(win, "View all runs", 0, h - 28, { size: 12, style: "Medium", color: A.ink2 });
  va.x = w - 16 - va.width;
  icon(win, "arrowRight", w - 16 - va.width - 20, h - 27, 14, A.ink2);
  return win;
}

function pill(parent, x, y, label, opts) {
  opts = opts || {};
  var t = txt(parent, label, 0, 0, { size: opts.size || 12, style: "Medium", color: opts.color || A.ink2 });
  var iw = opts.icon ? 14 : 0;
  var pad = 12;
  var w = pad + (iw ? iw + 6 : 0) + t.width + pad;
  var h = opts.h || 30;
  var f = frame(parent, opts.name || ("Pill · " + label), x, y, w, h, { fill: opts.fill || A.card, stroke: opts.stroke || A.strong, r: 99 });
  f.appendChild(t);
  if (opts.icon) { icon(f, opts.icon, pad, Math.round((h - 14) / 2), 14, opts.iconColor || A.muted); }
  t.x = pad + (iw ? iw + 6 : 0);
  t.y = Math.round((h - t.height) / 2);
  return f;
}

function trustLine(parent, cx, y, iconName, label) {
  var t = txt(parent, label, 0, 0, { size: 12, color: A.muted });
  var total = 14 + 6 + t.width;
  var x0 = Math.round(cx - total / 2);
  icon(parent, iconName, x0, y + 1, 14, A.muted);
  t.x = x0 + 20; t.y = y;
}

function avatar(parent, x, y, size, initials) {
  var f = frame(parent, "Avatar · " + initials, x, y, size, size, { fill: "#161616", stroke: A.strong, r: 99 });
  ctxt(f, initials, 0, 0, size, size, { size: Math.round(size * 0.34), style: "Semi Bold", color: A.ink2 });
  return f;
}
