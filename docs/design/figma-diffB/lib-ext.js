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
