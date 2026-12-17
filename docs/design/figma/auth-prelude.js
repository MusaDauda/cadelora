/* Slim Cadelora Figma prelude for Flow 01 auth screens (Obsidian) */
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
var ICONS = {};

function rgb(hex) {
  var h = hex.replace("#", "");
  return { r: parseInt(h.substring(0, 2), 16) / 255, g: parseInt(h.substring(2, 4), 16) / 255, b: parseInt(h.substring(4, 6), 16) / 255 };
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
function ellipse(parent, name, x, y, w, h, opts) {
  opts = opts || {};
  var n = figma.createEllipse();
  n.name = name;
  n.resize(w, h);
  if (opts.fill) { applyFill(n, opts.fill, opts.opacity); } else { n.fills = []; if (opts.opacity !== undefined) n.opacity = opts.opacity; }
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
function makeScreen(page, name, index) {
  var root = frame(page, name, index * 1500, 0, 1440, 900, { fill: C.bg });
  root.clipsContent = true;
  return root;
}
