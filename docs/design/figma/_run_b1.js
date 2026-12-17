/* Cadelora — Pages 03/04/05 polish library (v3.1 tokens, 11px floor, centered controls) */
var C = {
  bg: '#000000', sunken: '#050505', card: '#0A0A0A', panel: '#0C0C0C', inset: '#111111',
  hover: '#141414', raised: '#1A1A1A', ink: '#FAFAFA', ink2: '#A6A6A6', muted: '#8A8A8A',
  disabled: '#5E5E5E', hair: '#1C1C1C', subtle: '#141414', strong: '#2C2C2C',
  inputBorder: '#3A3A3A', focus: '#8AB4F8', success: '#4CC38A', failed: '#F87171',
  retry: '#E8B84A', running: '#8FB4E8', unknown: '#A8A0B8', cancelled: '#8A8A8A',
  info: '#7CB7F5', maintenance: '#C9A6F0', degraded: '#F2A65A'
};
var STATUS = {
  success: C.success, failed: C.failed, retry: C.retry, running: C.running,
  unknown: C.unknown, cancelled: C.cancelled, info: C.info, maintenance: C.maintenance,
  degraded: C.degraded, neutral: C.cancelled
};
var FONT = {
  r: { family: 'Inter', style: 'Regular' }, m: { family: 'Inter', style: 'Medium' },
  sb: { family: 'Inter', style: 'Semi Bold' }, b: { family: 'Inter', style: 'Bold' },
  jr: { family: 'JetBrains Mono', style: 'Regular' }, jm: { family: 'JetBrains Mono', style: 'Medium' }
};
var ICONS = {
  'play': '<path d="M6 4l14 8-14 8V4z"/>',
  'play-circle': '<circle cx="12" cy="12" r="10"/><path d="M10 8l6 4-6 4V8z"/>',
  'pause': '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  'calendar': '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  'calendar-clock': '<path d="M21 10V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6"/><path d="M16 2v4M8 2v4M3 10h18"/><circle cx="17.5" cy="17.5" r="4.5"/><path d="M17.5 15.5v2l1.5 1"/>',
  'layers': '<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>',
  'list': '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  'server': '<rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/><path d="M6 6.5h.01M6 17.5h.01"/>',
  'credit-card': '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  'sliders': '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  'pulse': '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  'activity': '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  'book': '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  'book-open': '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  'search': '<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>',
  'bell': '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  'chevron-down': '<path d="M6 9l6 6 6-6"/>',
  'chevron-up': '<path d="M18 15l-6-6-6 6"/>',
  'chevron-right': '<path d="M9 18l6-6-6-6"/>',
  'chevron-left': '<path d="M15 18l-6-6 6-6"/>',
  'chevrons-up-down': '<path d="M7 15l5 5 5-5M7 9l5-5 5 5"/>',
  'check': '<path d="M20 6L9 17l-5-5"/>',
  'check-circle': '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/>',
  'x': '<path d="M18 6L6 18M6 6l12 12"/>',
  'x-circle': '<circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/>',
  'alert-triangle': '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
  'alert-circle': '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
  'info': '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  'help-circle': '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4"/><path d="M12 17h.01"/>',
  'clock': '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  'copy': '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  'external-link': '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14L21 3"/>',
  'arrow-up-right': '<path d="M7 17L17 7M7 7h10v10"/>',
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'arrow-left': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  'arrow-down': '<path d="M12 5v14M6 13l6 6 6-6"/>',
  'refresh': '<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
  'rotate-ccw': '<path d="M1 4v6h6"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
  'download': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  'upload': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  'plus': '<path d="M12 5v14M5 12h14"/>',
  'minus': '<path d="M5 12h14"/>',
  'more': '<circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
  'more-vertical': '<circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="5" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="1.6" fill="currentColor" stroke="none"/>',
  'trash': '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',
  'shield': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  'shield-check': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
  'globe': '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  'mail': '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 6L2 7"/>',
  'users': '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  'user': '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  'user-plus': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
  'webhook': '<path d="M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2"/><path d="M6 17l3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06"/><path d="M12 6l3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 0 8"/>',
  'file-text': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  'file': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
  'folder': '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
  'sun': '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>',
  'moon': '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  'monitor': '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
  'lock': '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  'unlock': '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.8"/>',
  'eye': '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  'eye-off': '<path d="M3 3l18 18"/><path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2M6.5 6.7A17.5 17.5 0 0 0 2 12s3.5 7 10 7c1.6 0 3.1-.4 4.4-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  'key': '<circle cx="7.5" cy="15.5" r="4.5"/><path d="M11 12l9.5-9.5M16 7l3 3M13 10l2 2"/>',
  'building': '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
  'fingerprint': '<path d="M4.5 9a8 8 0 0 1 15 0"/><path d="M7 12a5 5 0 0 1 10 0c0 2.5-.5 5-1.5 7"/><path d="M10 12a2 2 0 0 1 4 0c0 3-.5 5-1 6"/><path d="M3 13c0 2 .3 4 1 5"/>',
  'device': '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  'printer': '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><rect x="7" y="14" width="10" height="7" rx="1"/>',
  'loader': '<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>',
  'box': '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"/>',
  'archive': '<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4"/>',
  'filter': '<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/>',
  'columns': '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3v18"/>',
  'sort': '<path d="M8 9l4-4 4 4M16 15l-4 4-4-4"/>',
  'terminal': '<path d="M4 17l6-6-6-6M12 19h8"/>',
  'code': '<path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/>',
  'zap': '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
  'inbox': '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  'map-pin': '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  'cpu': '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  'git-branch': '<path d="M6 3v12"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
  'link': '<path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.2"/><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.2-1.2"/>',
  'message': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  'life-buoy': '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="M4.93 4.93l4.24 4.24M14.83 14.83l4.24 4.24M14.83 9.17l4.24-4.24M14.83 9.17l3.54-3.54M4.93 19.07l4.24-4.24"/>',
  'tag': '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><path d="M7 7h.01"/>',
  'receipt': '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  'bar-chart': '<path d="M18 20V10M12 20V4M6 20v-6"/>',
  'corner-down-right': '<path d="M15 10l5 5-5 5"/><path d="M4 4v7a4 4 0 0 0 4 4h12"/>',
  'hash': '<path d="M4 9h16M4 15h16M10 3L8 21M16 3l-2 18"/>',
  'flag': '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
  'clipboard': '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>',
  'clipboard-check': '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M9 14l2 2 4-4"/>',
  'sliders-h': '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  'dot': '<circle cx="12" cy="12" r="5" fill="currentColor" stroke="none"/>',
  'circle': '<circle cx="12" cy="12" r="10"/>',
  'sparkle': '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/>'
};

function hex(h) {
  h = h.replace('#', '');
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  return { r: parseInt(h.substring(0, 2), 16) / 255, g: parseInt(h.substring(2, 4), 16) / 255, b: parseInt(h.substring(4, 6), 16) / 255 };
}
function mix(a, b, t) {
  var ca = hex(a), cb = hex(b);
  return '#' + [ca.r * t + cb.r * (1 - t), ca.g * t + cb.g * (1 - t), ca.b * t + cb.b * (1 - t)].map(function (v) {
    var s = Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16);
    return s.length < 2 ? '0' + s : s;
  }).join('');
}
function solidFill(hexColor, opacity) {
  var f = { type: 'SOLID', color: hex(hexColor) };
  if (opacity !== undefined) f.opacity = opacity;
  return f;
}
async function loadFonts() {
  var all = [FONT.r, FONT.m, FONT.sb, FONT.b, FONT.jr, FONT.jm];
  for (var i = 0; i < all.length; i++) { try { await figma.loadFontAsync(all[i]); } catch (e) { } }
}

function T(parent, x, y, str, o) {
  o = o || {};
  var size = Math.max(11, o.size || 12);
  var lh = o.lh || Math.round(size * 1.45);
  var t = figma.createText();
  parent.appendChild(t);
  t.fontName = o.mono ? (o.fw === 'm' ? FONT.jm : FONT.jr) : (FONT[o.fw || 'r']);
  t.fontSize = size;
  t.characters = String(str);
  t.fills = [solidFill(o.color || C.ink)];
  t.lineHeight = { unit: 'PIXELS', value: lh };
  if (o.ls !== undefined) t.letterSpacing = { unit: 'PIXELS', value: o.ls };
  if (o.opacity !== undefined) t.opacity = o.opacity;
  if (o.w !== undefined) {
    t.textAutoResize = 'HEIGHT';
    t.resize(o.w, lh);
    t.x = x; t.y = y;
    if (o.align) t.textAlignHorizontal = o.align;
  } else {
    t.textAutoResize = 'WIDTH_AND_HEIGHT';
    t.x = x; t.y = y;
  }
  if (o.name) t.name = o.name;
  return t;
}

function rect(parent, x, y, w, h, fill, o) {
  o = o || {};
  var f = figma.createFrame();
  parent.appendChild(f);
  f.x = x; f.y = y; f.resize(w, h);
  f.fills = fill ? [solidFill(fill, o.opacity)] : [];
  if (o.border) {
    f.strokes = [solidFill(o.border, o.borderOpacity)];
    f.strokeWeight = o.bw || 1; f.strokeAlign = 'INSIDE';
  } else f.strokes = [];
  if (o.r !== undefined) f.cornerRadius = o.r;
  f.clipsContent = false;
  if (o.name) f.name = o.name;
  return f;
}

function card(parent, x, y, w, h, o) {
  o = o || {};
  var f = figma.createFrame();
  parent.appendChild(f);
  f.x = x; f.y = y; f.resize(w, h);
  f.fills = o.fill === null ? [] : [solidFill(o.fill || C.card, o.opacity)];
  f.cornerRadius = o.r === undefined ? 10 : o.r;
  if (o.border !== false) {
    f.strokes = [solidFill(o.border || C.hair, o.borderOpacity)];
    f.strokeWeight = o.bw || 1; f.strokeAlign = 'INSIDE';
  } else f.strokes = [];
  f.clipsContent = o.clip === true;
  if (o.name) f.name = o.name;
  return f;
}

function hline(parent, x, y, w, color, opacity) { return rect(parent, x, y, w, 1, color || C.hair, { opacity: opacity }); }
function vline(parent, x, y, h, color, opacity) { return rect(parent, x, y, 1, h, color || C.hair, { opacity: opacity }); }

function circle(parent, x, y, d, fill, o) {
  o = o || {};
  var e = figma.createEllipse();
  parent.appendChild(e);
  e.x = x; e.y = y; e.resize(d, d);
  e.fills = fill ? [solidFill(fill, o.opacity)] : [];
  if (o.stroke) {
    e.strokes = [solidFill(o.stroke, o.strokeOpacity)];
    e.strokeWeight = o.sw || 1; e.strokeAlign = 'INSIDE';
  } else e.strokes = [];
  if (o.name) e.name = o.name;
  return e;
}

function svgIcon(parent, name, x, y, size, color) {
  var body = ICONS[name] || ICONS.dot;
  var c = color || C.ink;
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + body.replace(/currentColor/g, c) + '</svg>';
  var n = figma.createNodeFromSvg(svg);
  parent.appendChild(n);
  n.x = x; n.y = y; n.name = 'icon/' + name;
  n.fills = []; n.clipsContent = false;
  return n;
}

function brandMark(parent, x, y, size, color) {
  var c = color || C.ink;
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 48 48" fill="none"><path d="M37 15.5A16 16 0 1 0 37 32.5" stroke="' + c + '" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="37" cy="24" r="3.4" fill="' + c + '"/></svg>';
  var n = figma.createNodeFromSvg(svg);
  parent.appendChild(n);
  n.x = x; n.y = y; n.name = 'brand/mark';
  n.fills = []; n.clipsContent = false;
  return n;
}

var MULTI_LOGOS = {
  google: '<path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.46c-.28 1.5-1.13 2.77-2.4 3.62v3.01h3.88c2.27-2.09 3.58-5.17 3.58-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3.01c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.11C3.25 21.31 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.29 14.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.61H1.28C.46 8.24 0 10.07 0 12s.46 3.76 1.28 5.39l4.01-3.11z"/><path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.69 1.28 6.61l4.01 3.11C6.23 6.88 8.88 4.77 12 4.77z"/>',
  microsoft: '<rect x="2" y="2" width="9.2" height="9.2" fill="#F25022"/><rect x="12.8" y="2" width="9.2" height="9.2" fill="#7FBA00"/><rect x="2" y="12.8" width="9.2" height="9.2" fill="#00A4EF"/><rect x="12.8" y="12.8" width="9.2" height="9.2" fill="#FFB900"/>',
  github: '<path fill="#FAFAFA" d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.05 11.05 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.7 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/>',
  slack: '<rect x="10.4" y="2" width="3.2" height="8.4" rx="1.6" fill="#36C5F0"/><rect x="13.6" y="10.4" width="8.4" height="3.2" rx="1.6" fill="#2EB67D"/><rect x="10.4" y="13.6" width="3.2" height="8.4" rx="1.6" fill="#ECB22E"/><rect x="2" y="10.4" width="8.4" height="3.2" rx="1.6" fill="#E01E5A"/>'
};
var BRAND_COLORS = {
  claude: '#D97757', googlegemini: '#9B8CFF', stripe: '#7A73FF', cloudflare: '#F38020',
  amazons3: '#FF9900', googlecloud: '#6BA4FF', minio: '#E0566E', modal: '#8CF06A',
  flydotio: '#9B7BFF', archil: '#FAFAFA', e2b: '#FAFAFA', cursor: '#FAFAFA',
  openai: '#FAFAFA', google: '#FFFFFF', microsoft: '#FFFFFF', github: '#FAFAFA', slack: '#FFFFFF'
};

function logoGlyph(parent, name, x, y, size, color) {
  var body;
  if (MULTI_LOGOS[name]) {
    body = MULTI_LOGOS[name];
  } else {
    var d = (typeof LOGO_PATHS !== 'undefined' && LOGO_PATHS[name]) || '';
    var fill = color || BRAND_COLORS[name] || C.ink;
    body = '<path fill="' + fill + '" d="' + d + '"/>';
  }
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 24 24">' + body + '</svg>';
  var n = figma.createNodeFromSvg(svg);
  parent.appendChild(n);
  n.x = x; n.y = y; n.name = 'logo/' + name;
  n.fills = []; n.clipsContent = false;
  return n;
}

function logoTile(parent, name, x, y, size, o) {
  o = o || {};
  size = size || 28;
  var f = card(parent, x, y, size, size, { fill: o.fill || '#141414', border: o.border || '#242424', r: o.r === undefined ? 8 : o.r });
  var gs = o.glyphSize || Math.round(size * 0.56);
  logoGlyph(f, name, Math.round((size - gs) / 2), Math.round((size - gs) / 2), gs, o.color);
  return f;
}

/* ---------- centered controls ---------- */
function btn(parent, x, y, label, o) {
  o = o || {};
  var variant = o.v || 'secondary';
  var h = o.h || 32;
  var size = o.size || (h <= 32 ? 12 : h <= 40 ? 13 : 14);
  var lh = o.lh || (size === 12 ? 16 : 20);
  var iconSize = o.iconSize || (h <= 32 ? 14 : h <= 40 ? 16 : 18);
  var gap = o.gap !== undefined ? o.gap : (h <= 32 ? 6 : 8);
  var padX = o.padX !== undefined ? o.padX : (h <= 32 ? 12 : h <= 36 ? 14 : 16);
  var bg, bd, fg;
  if (variant === 'primary') { bg = C.ink; bd = C.ink; fg = '#0A0A0A'; }
  else if (variant === 'dangerSolid') { bg = C.failed; bd = C.failed; fg = '#1A0505'; }
  else if (variant === 'disabled') { bg = '#111111'; bd = '#1F1F1F'; fg = C.disabled; }
  else if (variant === 'ghost') { bg = null; bd = false; fg = o.fg || C.ink2; }
  else if (variant === 'danger') { bg = '#1A1011'; bd = '#6E3535'; fg = C.failed; }
  else if (variant === 'subtle') { bg = '#141414'; bd = '#242424'; fg = C.ink; }
  else { bg = C.card; bd = C.strong; fg = C.ink; }
  if (o.disabled) { bg = '#111111'; bd = '#1F1F1F'; fg = C.disabled; }
  var r = o.r === undefined ? (h <= 32 ? 8 : 10) : o.r;
  var f = card(parent, x, y, 10, h, { fill: bg, border: bd, r: r });
  var ic = o.icon ? svgIcon(f, o.icon, 0, 0, iconSize, o.iconColor || fg) : null;
  var t = T(f, 0, 0, label, { size: size, fw: o.fw || 'sb', color: fg, lh: lh });
  var tw = Math.ceil(t.width);
  var contentW = (ic ? iconSize + gap : 0) + tw;
  var w = o.w ? Math.max(o.w, contentW + 12) : Math.ceil(contentW + padX * 2);
  f.resize(w, h);
  var startX = Math.round((w - contentW) / 2);
  if (ic) { ic.x = startX; ic.y = Math.round((h - iconSize) / 2); }
  t.x = startX + (ic ? iconSize + gap : 0);
  t.y = Math.round((h - lh) / 2);
  f.name = o.name || ('btn/' + label);
  return f;
}

function iconBtn(parent, x, y, name, o) {
  o = o || {};
  var size = o.size || 32;
  var ic = o.iconSize || 16;
  var state = o.state || 'idle';
  var fill = state === 'active' ? '#1A1A1A' : state === 'hover' ? '#141414' : (o.fill || null);
  var border = state === 'active' ? '#2C2C2C' : state === 'hover' ? '#242424' : (o.border || false);
  var f = card(parent, x, y, size, size, { fill: fill, border: border, r: o.r === undefined ? 8 : o.r });
  svgIcon(f, name, Math.round((size - ic) / 2), Math.round((size - ic) / 2), ic, state === 'idle' ? (o.color || C.ink2) : C.ink);
  f.name = 'iconbtn/' + name;
  return f;
}

function chip(parent, x, y, label, tone, o) {
  o = o || {};
  var color = (o.color || STATUS[tone] || C.cancelled);
  var h = o.h || 24;
  var size = 11;
  var lh = o.lh || 16;
  var iconSize = o.iconSize || 14;
  var gap = o.gap !== undefined ? o.gap : 6;
  var padX = o.padX !== undefined ? o.padX : 10;
  var f = card(parent, x, y, 10, h, {
    fill: o.fill || mix(color, C.card, 0.12),
    border: o.border || mix(color, C.card, 0.30),
    r: o.r === undefined ? h / 2 : o.r
  });
  var ic = o.icon ? svgIcon(f, o.icon, 0, 0, iconSize, color) : null;
  var t = T(f, 0, 0, label, { size: size, fw: o.fw || 'sb', color: color, lh: lh });
  var tw = Math.ceil(t.width);
  var contentW = (ic ? iconSize + gap : 0) + tw;
  var w = o.w ? Math.max(o.w, contentW + 12) : Math.ceil(contentW + padX * 2);
  if (o.minW) w = Math.max(w, o.minW);
  f.resize(w, h);
  var startX = Math.round((w - contentW) / 2);
  if (ic) { ic.x = startX; ic.y = Math.round((h - iconSize) / 2); }
  t.x = startX + (ic ? iconSize + gap : 0);
  t.y = Math.round((h - lh) / 2);
  f.name = 'chip/' + label;
  return f;
}

var CHIP_ICONS = {
  success: 'check-circle', failed: 'alert-triangle', retry: 'refresh', running: 'loader',
  unknown: 'help-circle', cancelled: 'clock', queued: 'clock', info: 'info',
  maintenance: 'sliders', degraded: 'alert-circle', neutral: 'circle', active: 'check-circle', paused: 'pause'
};
function runChip(parent, x, y, tone, label, o) {
  o = o || {};
  return chip(parent, x, y, label, tone, Object.assign({ icon: o.icon || CHIP_ICONS[tone] || 'circle' }, o));
}

function countBadge(parent, x, y, label, o) {
  o = o || {};
  return chip(parent, x, y, String(label), o.tone || 'neutral', {
    h: 18, size: 11, lh: 16, padX: o.padX !== undefined ? o.padX : 6, gap: 0,
    fill: o.fill || '#1A1A1A', border: o.border || '#2C2C2C', color: o.color || C.ink2,
    w: o.w, minW: o.minW
  });
}

function tag(parent, x, y, label, o) {
  o = o || {};
  var h = o.h || 20;
  var f = card(parent, x, y, 10, h, { fill: o.fill || C.sunken, border: o.border || C.hair, r: 6 });
  var ic = o.icon ? svgIcon(f, o.icon, 0, 0, 12, o.color || C.ink2) : null;
  var t = T(f, 0, 0, label, { size: 11, fw: 'm', color: o.color || C.ink2, lh: 16 });
  var tw = Math.ceil(t.width);
  var contentW = (ic ? 12 + 4 : 0) + tw;
  var w = Math.ceil(contentW + 12);
  f.resize(w, h);
  var sx = Math.round((w - contentW) / 2);
  if (ic) { ic.x = sx; ic.y = Math.round((h - 12) / 2); }
  t.x = sx + (ic ? 16 : 0);
  t.y = Math.round((h - 16) / 2);
  f.name = 'tag/' + label;
  return f;
}

function kbd(parent, x, y, label, o) {
  o = o || {};
  var h = o.h || 20;
  var f = card(parent, x, y, 10, h, { fill: o.fill || '#141414', border: o.border || C.strong, r: 5 });
  var t = T(f, 0, 0, label, { size: 11, mono: true, color: o.color || C.ink2, lh: 16 });
  var tw = Math.ceil(t.width);
  var w = o.w || Math.max(20, tw + 12);
  f.resize(w, h);
  t.x = Math.round((w - tw) / 2);
  t.y = Math.round((h - 16) / 2);
  f.name = 'kbd/' + label;
  return f;
}

function segmented(parent, x, y, items, active, o) {
  o = o || {};
  var h = o.h || 32;
  var pad = 2;
  var segs = [];
  var totalW = 0;
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    var label = typeof it === 'string' ? it : it.label;
    var icon = typeof it === 'object' ? it.icon : null;
    var on = label === active;
    var t = T(parent, 0, 0, label, { size: 12, fw: on ? 'sb' : 'm', color: on ? C.ink : C.muted, lh: 16 });
    var tw = Math.ceil(t.width);
    var contentW = (icon ? 14 + 6 : 0) + tw;
    var sw = o.equal ? o.equal : Math.max(o.minSeg || 0, contentW + 24);
    totalW += sw;
    segs.push({ label: label, icon: icon, on: on, t: t, tw: tw, contentW: contentW, sw: sw });
  }
  var w = totalW + pad * 2;
  var f = card(parent, x, y, w, h, { fill: C.sunken, border: C.strong, r: 8 });
  var cx = pad;
  for (var j = 0; j < segs.length; j++) {
    var s = segs[j];
    if (s.on) card(f, cx, pad, s.sw, h - pad * 2, { fill: C.raised, border: C.strong, r: 6 });
    var sx = cx + Math.round((s.sw - s.contentW) / 2);
    if (s.icon) svgIcon(f, s.icon, sx, Math.round((h - 14) / 2), 14, s.on ? C.ink : C.muted);
    s.t.x = sx + (s.icon ? 20 : 0);
    s.t.y = Math.round((h - 16) / 2);
    s.t.fills = [solidFill(s.on ? C.ink : C.muted)];
    f.appendChild(s.t);
    cx += s.sw;
  }
  f.name = 'segmented/' + active;
  return f;
}

function tabs(parent, x, y, items, active, o) {
  o = o || {};
  var total = o.width || 1176;
  var cx = x;
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    var label = typeof it === 'string' ? it : it.label;
    var on = label === active;
    var t = T(parent, cx, y, label, { size: 12, fw: on ? 'sb' : 'm', color: on ? C.ink : C.muted, lh: 16 });
    var tw = Math.ceil(t.width);
    var tabW = tw;
    if (it.count !== undefined) {
      var cnt = typeof it.count === 'number' ? String(it.count).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : String(it.count);
      var b = countBadge(parent, cx + tw + 7, y, cnt, { fill: on ? '#1A1A1A' : '#0F0F0F', border: on ? '#2C2C2C' : '#1E1E1E', color: on ? C.ink2 : C.muted, minW: 20 });
      b.y = y;
      tabW = tw + 7 + b.width;
    }
    if (on) rect(parent, cx, y + 34, tabW, 2, C.ink);
    cx += tabW + 24;
  }
  hline(parent, x, y + 36, total, C.hair);
  return y + 37;
}

function fieldLabel(parent, x, y, label, o) {
  o = o || {};
  return T(parent, x, y, label, { size: 12, fw: 'sb', color: o.color || C.ink, lh: 16 });
}

function inputField(parent, x, y, w, value, o) {
  o = o || {};
  var h = o.h || 36;
  var size = o.size || 12;
  var lh = o.lh || 16;
  var focus = !!o.focus;
  var f = card(parent, x, y, w, h, { fill: o.fill || C.inset, border: focus ? C.focus : (o.border || C.inputBorder), r: o.r === undefined ? 8 : o.r, bw: focus ? 2 : 1 });
  var tx = 12;
  if (o.icon) { svgIcon(f, o.icon, 11, Math.round((h - 14) / 2), 14, o.iconColor || C.muted); tx = 32; }
  T(f, tx, Math.round((h - lh) / 2), value, { size: size, mono: o.mono, color: o.placeholder ? C.muted : (o.color || C.ink), lh: lh });
  if (o.trailing) svgIcon(f, o.trailing, w - 28, Math.round((h - 16) / 2), 16, o.trailingColor || C.muted);
  if (o.right) T(f, 0, Math.round((h - lh) / 2), o.right, { size: 11, color: C.muted, w: w - 12, align: 'RIGHT', lh: lh });
  f.name = o.name || 'input';
  return f;
}

function selectField(parent, x, y, w, value, o) {
  o = o || {};
  var h = o.h || 36;
  var lh = 16;
  var f = card(parent, x, y, w, h, { fill: o.fill || C.inset, border: o.border || C.inputBorder, r: 8 });
  var tx = 12;
  if (o.icon) { svgIcon(f, o.icon, 11, Math.round((h - 14) / 2), 14, C.muted); tx = 32; }
  T(f, tx, Math.round((h - lh) / 2), value, { size: 12, mono: o.mono, color: o.color || C.ink, lh: lh });
  if (o.hint) T(f, 0, Math.round((h - lh) / 2), o.hint, { size: 11, color: C.muted, w: w - 36, align: 'RIGHT', lh: lh });
  svgIcon(f, 'chevron-down', w - 26, Math.round((h - 14) / 2), 14, C.muted);
  f.name = o.name || 'select';
  return f;
}

function checkbox(parent, x, y, checked, label, o) {
  o = o || {};
  var d = 16;
  var f = card(parent, x, y, d, d, { fill: checked ? C.ink : C.sunken, border: checked ? C.ink : '#4A4A4A', r: 4 });
  if (checked) {
    if (o.indeterminate) rect(f, 4, 7, 8, 2, '#0A0A0A', { r: 1 });
    else svgIcon(f, 'check', 2, 2, 12, '#0A0A0A');
  }
  if (label) T(parent, x + d + 8, y + Math.round((d - 16) / 2), label, { size: 12, color: o.color || C.ink2, lh: 16 });
  return f;
}

function toggle(parent, x, y, on) {
  var w = 36, h = 20;
  var f = card(parent, x, y, w, h, { fill: on ? C.ink : C.sunken, border: on ? C.ink : C.inputBorder, r: 10 });
  circle(f, on ? w - 17 : 3, 3, 14, on ? '#0A0A0A' : '#8A8A8A');
  return f;
}

function avatar(parent, x, y, size, initials, o) {
  o = o || {};
  var e = circle(parent, x, y, size, o.fill || '#1E1E1E', { stroke: o.stroke || '#333333', sw: 1 });
  if (o.grad) {
    e.fills = [{
      type: 'GRADIENT_LINEAR', gradientTransform: [[1, 0, 0], [0, 1, 0]],
      gradientStops: [{ position: 0, color: { r: hex(o.grad[0]).r, g: hex(o.grad[0]).g, b: hex(o.grad[0]).b, a: 1 } }, { position: 1, color: { r: hex(o.grad[1]).r, g: hex(o.grad[1]).g, b: hex(o.grad[1]).b, a: 1 } }]
    }];
  }
  var fs = size <= 24 ? 11 : 12;
  var lh = 16;
  T(parent, x, y + Math.round((size - lh) / 2), initials, { size: fs, fw: 'sb', color: o.color || C.ink, w: size, align: 'CENTER', lh: lh });
  if (o.presence) {
    var d = 9;
    circle(parent, x + size - d - 1, y + size - d - 1, d + 2, '#000000');
    circle(parent, x + size - d, y + size - d, d, o.presence);
  }
  return e;
}

function wsTile(parent, x, y, size, initials, o) {
  o = o || {};
  var f = figma.createFrame();
  parent.appendChild(f);
  f.x = x; f.y = y; f.resize(size, size);
  f.cornerRadius = o.r === undefined ? Math.round(size * 0.26) : o.r;
  f.fills = [{
    type: 'GRADIENT_LINEAR', gradientTransform: [[1, 0, 0], [0, 1, 0]],
    gradientStops: [{ position: 0, color: { r: hex(o.c1 || '#4F6BED').r, g: hex(o.c1 || '#4F6BED').g, b: hex(o.c1 || '#4F6BED').b, a: 1 } }, { position: 1, color: { r: hex(o.c2 || '#8B5CF6').r, g: hex(o.c2 || '#8B5CF6').g, b: hex(o.c2 || '#8B5CF6').b, a: 1 } }]
  }];
  f.strokes = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1, a: 0.16 } }];
  f.strokeWeight = 1; f.strokeAlign = 'INSIDE'; f.clipsContent = false;
  var fs = o.fs || (size <= 26 ? 11 : 12);
  T(f, 0, Math.round((size - 16) / 2), initials, { size: fs, fw: 'sb', color: '#FFFFFF', w: size, align: 'CENTER', lh: 16 });
  return f;
}

/* ---------- App Chrome shell ---------- */
function navRow(s, label, iconName, count, y, active) {
  var f = card(s, 8, y, 196, 32, { fill: active ? '#121212' : null, border: active ? '#242424' : false, r: 8 });
  if (active) rect(f, 0, 9, 2, 14, C.ink);
  svgIcon(f, iconName, 11, 8, 16, active ? C.ink : C.muted);
  T(f, 36, 8, label, { size: 12, fw: active ? 'm' : 'r', color: active ? C.ink : C.ink2, lh: 16 });
  if (count) T(f, 12, 8, count, { size: 11, mono: true, color: active ? C.ink2 : C.muted, w: 168, align: 'RIGHT', lh: 16 });
  f.name = 'nav/' + label;
  return f;
}

function sidebar(root, active) {
  var s = card(root, 0, 0, 212, 900, { fill: C.sunken, border: false, r: 0, name: 'Shell / Sidebar' });
  vline(s, 211, 0, 900, C.hair);
  brandMark(s, 16, 17, 22, C.ink);
  T(s, 45, 17, 'cadelora', { size: 16, fw: 'b', color: C.ink, ls: -0.32, lh: 20 });
  svgIcon(s, 'chevrons-up-down', 182, 21, 13, '#5A5A5A');
  hline(s, 0, 55, 212, C.hair);
  T(s, 20, 71, 'Workspace', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  var items = [
    ['Runs', 'play-circle', '1,284'], ['Actions', 'alert-circle', '7'], ['Schedules', 'calendar', '9'],
    ['Batches', 'layers', '2'], ['Queues', 'list', '6'], ['Workers', 'server', '14'], ['Sandboxes', 'box', '3']
  ];
  var y = 96;
  for (var i = 0; i < items.length; i++) { navRow(s, items[i][0], items[i][1], items[i][2], y, active === items[i][0]); y += 34; }
  T(s, 20, y + 16, 'Manage', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  y += 38;
  var items2 = [['Notifications', 'bell', '3'], ['Usage & billing', 'credit-card', ''], ['Settings', 'sliders', '']];
  for (var j = 0; j < items2.length; j++) { navRow(s, items2[j][0], items2[j][1], items2[j][2], y, active === items2[j][0]); y += 34; }
  hline(s, 0, 792, 212, C.hair);
  var foot = [['Status', 'pulse', true], ['Docs', 'book', true]];
  var fy = 806;
  for (var k = 0; k < foot.length; k++) {
    svgIcon(s, foot[k][1], 18, fy + 7, 16, C.ink2);
    var ft = T(s, 44, fy + 7, foot[k][0], { size: 12, color: C.ink2, lh: 16 });
    svgIcon(s, 'arrow-up-right', 44 + Math.ceil(ft.width) + 6, fy + 9, 12, C.muted);
    fy += 28;
  }
  svgIcon(s, 'moon', 18, fy + 7, 16, C.ink2);
  T(s, 44, fy + 7, 'Dark', { size: 12, color: C.ink2, lh: 16 });
  kbd(s, 156, fy + 6, '⌘L', { h: 20, w: 36 });
  return s;
}

function topbar(root, o) {
  o = o || {};
  var t = card(root, 212, 0, 1228, 56, { fill: C.bg, border: false, r: 0, name: 'Shell / Topbar' });
  var hl = rect(t, 0, 0, 1228, 1, '#FFFFFF'); hl.opacity = 0.04;
  hline(t, 0, 55, 1228, C.hair);
  var ws = card(t, 24, 10, 174, 36, { fill: null, border: false, r: 8 });
  wsTile(ws, 5, 5, 26, 'AP', { fs: 11 });
  T(ws, 39, 10, 'Acme Production', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  svgIcon(ws, 'chevron-down', 152, 11, 14, C.muted);
  vline(t, 208, 16, 24, '#242424');
  var crumbs = o.crumbs || [{ label: 'Runs', icon: 'play-circle' }];
  var cx = 222;
  for (var i = 0; i < crumbs.length; i++) {
    var c = crumbs[i];
    var last = i === crumbs.length - 1;
    if (c.icon) { svgIcon(t, c.icon, cx, 20, 15, last ? C.ink2 : C.muted); cx += 21; }
    var ct = T(t, cx, 20, c.label, { size: 12, fw: last ? 'sb' : 'r', color: last ? C.ink : C.ink2, mono: c.mono, lh: 16 });
    cx += Math.ceil(ct.width) + 9;
    if (!last) { svgIcon(t, 'chevron-right', cx, 22, 12, '#5A5A5A'); cx += 18; }
  }
  var sb = card(t, 612, 12, 284, 32, { fill: '#0A0A0A', border: '#242424', r: 8 });
  svgIcon(sb, 'search', 10, 8, 15, C.muted);
  T(sb, 32, 8, o.search || 'Search or jump to…', { size: 12, color: C.muted, lh: 16 });
  kbd(sb, 240, 6, '⌘K', { h: 20, w: 34 });
  var ep = card(t, 904, 12, 156, 32, { fill: '#0A0A0A', border: '#242424', r: 8 });
  circle(ep, 8, 10, 12, C.success, { opacity: 0.16 });
  circle(ep, 11, 13, 6, C.success);
  T(ep, 24, 8, 'production', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  T(ep, 97, 8, 'US East', { size: 11, color: C.muted, lh: 16 });
  svgIcon(ep, 'chevron-down', 133, 9, 13, C.muted);
  iconBtn(t, 1070, 12, 'help-circle', { state: 'idle' });
  var bell = iconBtn(t, 1110, 12, 'bell', { state: o.bellActive ? 'active' : 'idle' });
  var cnt = o.bellCount === undefined ? 3 : o.bellCount;
  if (cnt) {
    var str = String(cnt);
    var bw = str.length > 1 ? 22 : 18;
    var bdg = card(bell, 32 - bw, 0, bw, 18, { fill: C.ink, border: '#000000', r: 9, bw: 1.5 });
    T(bdg, 0, 1, str, { size: 11, fw: 'sb', color: '#0A0A0A', w: bw, align: 'CENTER', lh: 16 });
  }
  vline(t, 1154, 16, 24, '#242424');
  var ab = card(t, 1168, 12, 32, 32, { fill: null, border: false, r: 9 });
  avatar(ab, 2, 2, 28, 'MO', { grad: ['#5B7CFA', '#A855F7'], presence: C.success });
  return t;
}

function pageHeader(root, title, sub, actions, o) {
  o = o || {};
  T(root, 236, 76, title, { size: 24, fw: 'sb', color: C.ink, ls: -0.4, lh: 32, name: 'Page title' });
  if (sub) T(root, 236, 112, sub, { size: 13, color: C.muted, lh: 20 });
  if (actions && actions.length) {
    var built = [];
    var total = 0;
    for (var i = 0; i < actions.length; i++) {
      var a = actions[i];
      var b = btn(root, 0, 84, a.label, { h: a.h || 32, v: a.v || 'secondary', icon: a.icon, w: a.w, size: a.size });
      built.push(b); total += b.width;
    }
    var x = 1412 - total - 8 * (built.length - 1);
    for (var j = 0; j < built.length; j++) { built[j].x = x; x += built[j].width + 8; }
  }
}

function kpiCard(parent, x, y, w, o) {
  o = o || {};
  var h = o.h || 92;
  var f = card(parent, x, y, w, h, { fill: C.card, border: C.hair, r: 10 });
  T(f, 16, 12, o.label, { size: 12, fw: 'm', color: C.muted, lh: 16 });
  T(f, 16, 32, o.value, { size: 22, fw: 'sb', color: C.ink, ls: -0.2, lh: 28 });
  if (o.sub) T(f, 16, 64, o.sub, { size: 11, color: C.muted, lh: 16 });
  if (o.chip) {
    var ch = chip(f, 0, 34, o.chip.label, o.chip.tone || 'neutral', { h: 24, size: 11, lh: 16, icon: o.chip.icon });
    ch.x = w - 16 - ch.width;
  } else if (o.right) {
    T(f, 0, 36, o.right, { size: 11, color: C.muted, w: w - 32, align: 'RIGHT', lh: 16 });
  }
  return f;
}

function banner(parent, x, y, w, o) {
  o = o || {};
  var h = o.h || 76;
  var tone = o.tone || 'info';
  var color = STATUS[tone] || C.info;
  var f = card(parent, x, y, w, h, { fill: mix(color, C.card, 0.08), border: mix(color, C.card, 0.30), r: 10 });
  svgIcon(f, o.icon || CHIP_ICONS[tone] || 'info', 16, 16, 18, color);
  T(f, 44, 14, o.title, { size: 13, fw: 'sb', color: C.ink, lh: 20 });
  if (o.body) T(f, 44, 36, o.body, { size: 12, color: C.ink2, lh: 20, w: w - 44 - 16 - (o.actionW || 0) });
  if (o.actions && o.actions.length) {
    var built = [], total = 0;
    for (var i = 0; i < o.actions.length; i++) {
      var a = o.actions[i];
      var b = btn(f, 0, 0, a.label, { h: 32, v: a.v || 'secondary', icon: a.icon, w: a.w });
      built.push(b); total += b.width;
    }
    var ax = w - 16 - total - 8 * (built.length - 1);
    for (var j = 0; j < built.length; j++) { built[j].x = ax; built[j].y = Math.round((h - 32) / 2); ax += built[j].width + 8; }
  }
  return f;
}

function codeBlock(parent, x, y, w, h, lines, o) {
  o = o || {};
  var f = card(parent, x, y, w, h, { fill: C.sunken, border: '#242424', r: 10 });
  var top = 0;
  if (o.header) {
    T(f, 16, 10, o.header, { size: 11, fw: 'sb', color: C.muted, lh: 16 });
    if (o.copy !== false) {
      var cp = btn(f, w - 16 - 66, 6, 'Copy', { h: 24, icon: 'copy', iconSize: 12, size: 11, lh: 16, gap: 4, padX: 8 });
      cp.x = w - 16 - cp.width;
    }
    hline(f, 0, 35, w, '#242424');
    top = 35;
  }
  var lh = o.lh || 20;
  var size = o.size || 12;
  var startY = top + (o.header ? 12 : 14);
  for (var i = 0; i < lines.length; i++) {
    if (o.numbers) {
      T(f, 14, startY + i * lh, String(i + 1), { size: size, mono: true, color: '#5E5E5E', lh: lh, w: 22, align: 'RIGHT' });
      T(f, 48, startY + i * lh, lines[i], { size: size, mono: true, color: o.color || C.ink2, lh: lh });
    } else {
      T(f, 16, startY + i * lh, lines[i], { size: size, mono: true, color: o.color || C.ink2, lh: lh });
    }
  }
  return f;
}

function pagination(parent, x, y, w, o) {
  o = o || {};
  T(parent, x, y + 6, o.left || '', { size: 11, color: C.muted, lh: 16 });
  var items = o.items || ['Previous', '1', '2', '3', 'Next'];
  var activeIdx = o.active === undefined ? 1 : o.active;
  var built = [], total = 0;
  for (var i = 0; i < items.length; i++) {
    var label = items[i];
    var on = i === activeIdx;
    var dis = (i === 0 || i === items.length - 1) && o.disableEdges;
    var b = btn(parent, 0, y, label, { h: 28, size: 11, lh: 16, icon: label === 'Previous' ? 'chevron-left' : (label === 'Next' ? 'chevron-right' : null), iconSize: 12, gap: 4, padX: 10, v: on ? 'subtle' : 'secondary', disabled: dis, w: (label === 'Previous' || label === 'Next') ? 84 : 30, r: 6 });
    built.push(b); total += b.width;
  }
  var cx = x + w - total - 6 * (built.length - 1);
  for (var j = 0; j < built.length; j++) { built[j].x = cx; cx += built[j].width + 6; }
}

function modalFrame(root, w, h, o) {
  o = o || {};
  var scrim = rect(root, 0, 0, 1440, 900, '#000000', { opacity: 0.64, name: 'Scrim' });
  var x = Math.round((1440 - w) / 2);
  var y = o.y !== undefined ? o.y : Math.round((900 - h) / 2);
  var f = card(root, x, y, w, h, { fill: C.panel, border: '#3A3A3A', r: 14, name: o.name || 'Modal' });
  f.effects = [
    { type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.55 }, offset: { x: 0, y: 24 }, radius: 56, spread: 0, visible: true, blendMode: 'NORMAL' },
    { type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.35 }, offset: { x: 0, y: 4 }, radius: 12, spread: 0, visible: true, blendMode: 'NORMAL' }
  ];
  var hl = rect(f, 1, 0, w - 2, 1, '#FFFFFF'); hl.opacity = 0.06;
  return f;
}

function modalHeader(f, w, title, sub, o) {
  o = o || {};
  T(f, 24, 24, title, { size: 18, fw: 'sb', color: C.ink, ls: -0.2, lh: 24, w: w - 72 });
  if (sub) T(f, 24, 54, sub, { size: 13, color: C.ink2, lh: 20, w: w - 48 });
  var xb = iconBtn(f, w - 24 - 28, 22, 'x', { size: 28, iconSize: 16, color: C.muted });
  return xb;
}

function modalFooter(f, w, h, primary, secondary) {
  var fy = h - 68;
  hline(f, 0, fy, w, C.hair);
  var p = btn(f, 0, fy + 18, primary.label, { h: 32, v: primary.v || 'primary', icon: primary.icon, w: primary.w });
  p.x = w - 24 - p.width;
  if (secondary) {
    var s = btn(f, 0, fy + 18, secondary.label, { h: 32, v: secondary.v || 'secondary', icon: secondary.icon, w: secondary.w });
    s.x = p.x - 8 - s.width;
  }
  return fy;
}

function newScreen(page, name, idx) {
  var old = page.children.filter(function (c) { return c.name === name; });
  for (var i = 0; i < old.length; i++) old[i].remove();
  var f = figma.createFrame();
  page.appendChild(f);
  f.name = name;
  f.resize(1440, 900);
  f.x = idx * 1500; f.y = 0;
  f.fills = [solidFill(C.bg)];
  f.clipsContent = true;
  return f;
}

function clearPage(page) {
  for (var i = page.children.length - 1; i >= 0; i--) page.children[i].remove();
}

/* ---------- auth / onboarding helpers ---------- */
function authBrand(root, x, y, small) {
  var size = small ? 22 : 24;
  brandMark(root, x || 56, y || 40, size, C.ink);
  T(root, (x || 56) + size + 8, (y || 40) + 1, 'cadelora', { size: small ? 17 : 18, fw: 'b', color: C.ink, ls: -0.36, lh: 24 });
}

function authSplit(root) {
  var p = rect(root, 720, 0, 720, 900, C.sunken, { name: 'Panel / Product proof' });
  p.clipsContent = true;
  vline(p, 0, 0, 900, C.hair);
  for (var gx = 60; gx < 720; gx += 60) rect(p, gx, 0, 1, 900, '#0C0C0C');
  for (var gy = 60; gy < 900; gy += 60) rect(p, 0, gy, 720, 1, '#0C0C0C');
  return p;
}

function authHelperTop(root, lead, link) {
  var lt = T(root, 0, 42, link, { size: 13, fw: 'sb', color: C.ink, lh: 20 });
  lt.textDecoration = 'UNDERLINE';
  lt.x = 1384 - Math.ceil(lt.width);
  var ld = T(root, 0, 42, lead, { size: 13, color: C.ink2, lh: 20 });
  ld.x = lt.x - 8 - Math.ceil(ld.width);
}

function authFooter(root, o) {
  o = o || {};
  var y = 856;
  T(root, 56, y, '© 2026 Cadelora, Inc.', { size: 12, color: C.muted, lh: 16 });
  T(root, 206, y, 'Privacy', { size: 12, color: C.muted, lh: 16 });
  T(root, 262, y, 'Terms', { size: 12, color: C.muted, lh: 16 });
  if (o.right) T(root, 0, y, o.right, { size: 12, color: C.muted, w: 1384 - 56, align: 'RIGHT', lh: 16 });
}

function richLine(parent, x, y, parts, size, lh) {
  var cur = x;
  for (var i = 0; i < parts.length; i++) {
    var p = parts[i];
    var t = T(parent, cur, y, p.t, { size: size || 12, fw: p.fw || 'r', color: p.color || C.muted, lh: lh || 16 });
    if (p.underline) t.textDecoration = 'UNDERLINE';
    cur += t.width + (p.gap === undefined ? 0 : p.gap);
  }
  return cur;
}

function authField(parent, x, y, w, label, value, o) {
  o = o || {};
  fieldLabel(parent, x, y, label, { color: C.ink2 });
  if (o.labelRight) T(parent, x, y, o.labelRight, { size: 12, fw: 'm', color: o.labelRightColor || C.ink2, w: w, align: 'RIGHT', lh: 16 });
  var inp = inputField(parent, x, y + 24, w, value, Object.assign({ h: 44, size: 13, lh: 20, r: 10 }, o));
  return inp;
}

function dividerLabel(parent, cx, y, w, label) {
  T(parent, cx - 120, y, label, { size: 12, color: C.muted, w: 240, align: 'CENTER', lh: 16 });
  var tw = 160;
  hline(parent, cx - w / 2, y + 8, (w - tw) / 2, C.hair);
  hline(parent, cx + tw / 2, y + 8, (w - tw) / 2, C.hair);
}

function authSocial(parent, x, y, w, label, logo, o) {
  o = o || {};
  var h = o.h || 48;
  var f = card(parent, x, y, w, h, { fill: C.card, border: C.strong, r: 10 });
  var t = T(f, 0, 0, label, { size: 14, fw: 'sb', color: C.ink, lh: 20 });
  var tw = Math.ceil(t.width);
  var gs = 18;
  var contentW = gs + 10 + tw;
  var sx = Math.round((w - contentW) / 2);
  logoGlyph(f, logo, sx, Math.round((h - gs) / 2), gs);
  t.x = sx + gs + 10;
  t.y = Math.round((h - 20) / 2);
  f.name = 'btn/' + label;
  return f;
}

function authEyebrow(parent, x, y, label) {
  return T(parent, x, y, label, { size: 11, fw: 'sb', color: C.muted, ls: 0.8, lh: 16 });
}
var LOGO_PATHS = {"google":"M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z","microsoft":"M0 0v11.408h11.408V0zm12.594 0v11.408H24V0zM0 12.594V24h11.408V12.594zm12.594 0V24H24V12.594z","github":"M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12","slack":"M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zM18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zM17.688 8.834a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312zM15.165 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zM15.165 17.688a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z","stripe":"M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.594-7.305h.003z","claude":"m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z","openai":"M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z","googlegemini":"M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81","cursor":"M11.503.131 1.891 5.678a.84.84 0 0 0-.42.726v11.188c0 .3.162.575.42.724l9.609 5.55a1 1 0 0 0 .998 0l9.61-5.55a.84.84 0 0 0 .42-.724V6.404a.84.84 0 0 0-.42-.726L12.497.131a1.01 1.01 0 0 0-.996 0M2.657 6.338h18.55c.263 0 .43.287.297.515L12.23 22.918c-.062.107-.229.064-.229-.06V12.335a.59.59 0 0 0-.295-.51l-9.11-5.257c-.109-.063-.064-.23.061-.23","cloudflare":"M16.5088 16.8447c.1475-.5068.0908-.9707-.1553-1.3154-.2246-.3164-.6045-.499-1.0615-.5205l-8.6592-.1123a.1559.1559 0 0 1-.1333-.0713c-.0283-.042-.0351-.0986-.021-.1553.0278-.084.1123-.1484.2036-.1562l8.7359-.1123c1.0351-.0489 2.1601-.8868 2.5537-1.9136l.499-1.3013c.0215-.0561.0293-.1128.0147-.168-.5625-2.5463-2.835-4.4453-5.5499-4.4453-2.5039 0-4.6284 1.6177-5.3876 3.8614-.4927-.3658-1.1187-.5625-1.794-.499-1.2026.119-2.1665 1.083-2.2861 2.2856-.0283.31-.0069.6128.0635.894C1.5683 13.171 0 14.7754 0 16.752c0 .1748.0142.3515.0352.5273.0141.083.0844.1475.1689.1475h15.9814c.0909 0 .1758-.0645.2032-.1553l.12-.4268zm2.7568-5.5634c-.0771 0-.1611 0-.2383.0112-.0566 0-.1054.0415-.127.0976l-.3378 1.1744c-.1475.5068-.0918.9707.1543 1.3164.2256.3164.6055.498 1.0625.5195l1.8437.1133c.0557 0 .1055.0263.1329.0703.0283.043.0351.1074.0214.1562-.0283.084-.1132.1485-.204.1553l-1.921.1123c-1.041.0488-2.1582.8867-2.5527 1.914l-.1406.3585c-.0283.0713.0215.1416.0986.1416h6.5977c.0771 0 .1474-.0489.169-.126.1122-.4082.1757-.837.1757-1.2803 0-2.6025-2.125-4.727-4.7344-4.727","amazons3":"M20.913 13.147l.12-.895c.947.576 1.258.922 1.354 1.071-.16.031-.562.046-1.474-.176zm-2.174 7.988a.547.547 0 0 0-.005.073c0 .084-.207.405-1.124.768a10.28 10.28 0 0 1-1.438.432c-1.405.325-3.128.504-4.853.504-4.612 0-7.412-1.184-7.412-1.704a.547.547 0 0 0-.005-.073L1.81 5.602c.135.078.28.154.432.227.042.02.086.038.128.057.134.062.272.122.417.18l.179.069c.154.058.314.114.478.168.043.013.084.029.13.043.207.065.423.127.646.187l.176.044c.175.044.353.087.534.127a23.414 23.414 0 0 0 .843.17l.121.023c.252.045.508.085.768.122.071.011.144.02.216.03.2.027.4.053.604.077l.24.027c.245.026.49.05.74.07l.081.009c.275.022.552.04.83.056l.233.012c.21.01.422.018.633.025a33.088 33.088 0 0 0 2.795-.026l.232-.011c.278-.016.555-.034.83-.056l.08-.008c.25-.02.497-.045.742-.072l.238-.026c.205-.024.408-.05.609-.077.07-.01.141-.019.211-.03.261-.037.519-.078.772-.122l.111-.02c.215-.04.427-.082.634-.125l.212-.047c.186-.041.368-.085.546-.13l.166-.042c.225-.06.444-.122.654-.189.04-.012.077-.026.115-.038a10.6 10.6 0 0 0 .493-.173c.058-.021.114-.044.17-.066.15-.06.293-.12.43-.185.038-.017.079-.034.116-.052.153-.073.3-.15.436-.228l-.976 7.245c-2.488-.78-5.805-2.292-7.311-3a1.09 1.09 0 0 0-1.088-1.085c-.6 0-1.088.489-1.088 1.088 0 .6.488 1.089 1.088 1.089.196 0 .378-.056.537-.148 1.72.812 5.144 2.367 7.715 3.15zm-7.42-20.047c5.677 0 9.676 1.759 9.75 2.736l-.014.113c-.01.033-.031.067-.048.101-.015.028-.026.057-.047.087-.024.033-.058.068-.09.102-.028.03-.051.06-.084.09-.038.035-.087.07-.133.105-.04.03-.074.06-.119.091-.053.036-.116.071-.177.107-.05.03-.095.06-.15.09-.068.036-.147.073-.222.11-.059.028-.114.057-.177.085-.084.038-.177.074-.268.111-.068.027-.13.054-.203.082-.097.036-.205.072-.31.107-.075.026-.148.053-.228.079-.111.035-.233.069-.35.103-.085.024-.165.05-.253.073-.124.034-.258.065-.389.098-.093.022-.181.046-.278.068-.139.032-.287.061-.433.091-.098.02-.191.041-.293.06-.155.03-.32.057-.482.084-.1.018-.198.036-.302.052-.166.026-.342.048-.515.072-.11.014-.213.03-.325.044-.181.023-.372.041-.56.06-.11.012-.218.025-.332.036-.188.016-.386.029-.58.043-.122.009-.24.02-.364.028-.207.012-.422.02-.635.028-.12.005-.234.012-.354.016a35.605 35.605 0 0 1-2.069 0c-.12-.004-.234-.011-.352-.016-.214-.008-.43-.016-.637-.028-.122-.008-.238-.02-.36-.027-.195-.015-.394-.028-.584-.044-.11-.01-.215-.024-.324-.035-.19-.02-.384-.038-.568-.06l-.315-.044c-.176-.024-.355-.046-.525-.073-.1-.015-.192-.033-.29-.05-.167-.028-.335-.055-.494-.086-.096-.018-.183-.038-.276-.056-.151-.032-.305-.062-.45-.095-.09-.02-.173-.043-.26-.064-.138-.034-.277-.067-.407-.102-.082-.022-.157-.046-.235-.069a11.75 11.75 0 0 1-.368-.108c-.075-.024-.141-.049-.213-.073-.11-.037-.223-.075-.325-.113-.067-.025-.125-.051-.188-.077-.096-.038-.195-.076-.282-.115-.06-.027-.11-.054-.166-.08-.08-.039-.162-.077-.233-.116-.052-.028-.094-.055-.142-.084-.063-.038-.13-.075-.185-.113-.043-.029-.075-.058-.113-.086-.048-.037-.098-.073-.139-.11-.032-.029-.054-.057-.08-.087-.033-.035-.069-.07-.093-.104-.02-.03-.031-.058-.046-.086-.018-.035-.039-.068-.049-.102l-.015-.113c.076-.977 4.074-2.736 9.748-2.736zm12.182 12.124c-.118-.628-.84-1.291-2.31-2.128l.963-7.16a.531.531 0 0 0 .005-.073C22.16 1.581 16.447 0 11.32 0 6.194 0 .482 1.581.482 3.851a.58.58 0 0 0 .005.072L2.819 21.25c.071 2.002 5.236 2.75 8.5 2.75 1.805 0 3.615-.188 5.098-.531.598-.138 1.133-.3 1.592-.48 1.18-.467 1.789-1.053 1.813-1.739l.945-7.018c.557.131 1.016.197 1.389.197.54 0 .902-.137 1.134-.413a.956.956 0 0 0 .21-.804Z","archil":"M3.5 20.5V11.2C3.5 6.68 7.12 3 11.55 3h.9C16.88 3 20.5 6.68 20.5 11.2v9.3h-4.1v-9.1c0-2.55-2.05-4.6-4.6-4.6s-4.6 2.05-4.6 4.6v9.1H3.5Zm8.05-8.9h4.1v4.1h-4.1v-4.1Z","modal":"M4.89 5.57 0 14.002l2.521 4.4h5.05l4.396-7.718 4.512 7.709 4.996.037L24 14.057l-4.857-8.452-5.073-.015-2.076 3.598L9.94 5.57Zm.837.729h3.787l1.845 3.252H7.572Zm9.189.021 3.803.012 4.228 7.355-3.736-.027zm-9.82.346L6.94 9.914l-4.209 7.389-1.892-3.3Zm9.187.014 4.297 7.343-1.892 3.282-4.3-7.344zm-6.713 3.6h3.79l-4.212 7.394H3.361Zm11.64 4.109 3.74.027-1.893 3.281-3.74-.027z","flydotio":"M11.987 0c-2.45-.01-5.002.925-6.541 2.897-1.17 1.502-1.664 3.474-1.49 5.356.29 2.112 1.476 3.96 2.676 5.672a41.5 41.5 0 0 0 4.216 4.831c-1.063.832-1.943 2.286-1.357 3.644.821 2.32 4.665 2.05 5.122-.372.39-1.288-.694-2.533-1.428-3.309 2.388-2.431 4.706-5.036 6.17-8.145.595-1.32.902-2.802.614-4.24-.28-2.341-1.823-4.473-3.967-5.46C14.76.266 13.364.016 11.987 0m-.236 1.577v15.534C9.881 13.483 7.724 9.266 8.73 5.069c.35-1.539 1.253-3.309 3.02-3.492m1.996.04c1.534.357 3.031 1.096 3.906 2.48 1.3 1.93 1.318 4.55.1 6.521-1.268 2.395-3.06 4.463-4.916 6.415 1.472-2.974 3.074-6.106 3.182-9.5-.043-2.08-.438-4.612-2.272-5.916M11.97 20.103c.848.342 1.597 1.983.153 2.173-.664.15-1.367-.599-.995-1.222.213-.355.488-.73.842-.95","e2b":"M3.5 3.5h10.2v4.1H7.6v3.1h5.1v4.1H7.6v5.7H3.5V3.5Zm12.1 0h4.9v4.1h-4.9V3.5Zm0 8.4h4.9v4.1h-4.9v-4.1Zm0 4.7h4.9v4.1h-4.9v-4.1Z","minio":"M13.2072.006c-.6216-.0478-1.2.1943-1.6211.582a2.15 2.15 0 0 0-.0938 3.0352l3.4082 3.5507a3.042 3.042 0 0 1-.664 4.6875l-.463.2383V7.2853a15.4198 15.4198 0 0 0-8.0174 10.4862v.0176l6.5487-3.3281v7.621L13.7794 24V13.6817l.8965-.4629a4.4432 4.4432 0 0 0 1.2207-7.0292l-3.371-3.5254a.7489.7489 0 0 1 .037-1.0547.7522.7522 0 0 1 1.0567.0371l.4668.4863-.006.0059 4.0704 4.2441a.0566.0566 0 0 0 .082 0 .06.06 0 0 0 0-.0703l-3.1406-5.1425-.1484.1425.1484-.1445C14.4945.3926 13.8287.0538 13.2072.006Zm-.9024 9.8652v2.9941l-4.1523 2.1484a13.9787 13.9787 0 0 1 2.7676-3.9277 14.1784 14.1784 0 0 1 1.3847-1.2148z","googlecloud":"M12.19 2.38a9.344 9.344 0 0 0-9.234 6.893c.053-.02-.055.013 0 0-3.875 2.551-3.922 8.11-.247 10.941l.006-.007-.007.03a6.717 6.717 0 0 0 4.077 1.356h5.173l.03.03h5.192c6.687.053 9.376-8.605 3.835-12.35a9.365 9.365 0 0 0-2.821-4.552l-.043.043.006-.05A9.344 9.344 0 0 0 12.19 2.38zm-.358 4.146c1.244-.04 2.518.368 3.486 1.15a5.186 5.186 0 0 1 1.862 4.078v.518c3.53-.07 3.53 5.262 0 5.193h-5.193l-.008.009v-.04H6.785a2.59 2.59 0 0 1-1.067-.23h.001a2.597 2.597 0 1 1 3.437-3.437l3.013-3.012A6.747 6.747 0 0 0 8.11 8.24c.018-.01.04-.026.054-.023a5.186 5.186 0 0 1 3.67-1.69z","nodedotjs":"M11.998,24c-0.321,0-0.641-0.084-0.922-0.247l-2.936-1.737c-0.438-0.245-0.224-0.332-0.08-0.383 c0.585-0.203,0.703-0.25,1.328-0.604c0.065-0.037,0.151-0.023,0.218,0.017l2.256,1.339c0.082,0.045,0.197,0.045,0.272,0l8.795-5.076 c0.082-0.047,0.134-0.141,0.134-0.238V6.921c0-0.099-0.053-0.192-0.137-0.242l-8.791-5.072c-0.081-0.047-0.189-0.047-0.271,0 L3.075,6.68C2.99,6.729,2.936,6.825,2.936,6.921v10.15c0,0.097,0.054,0.189,0.139,0.235l2.409,1.392 c1.307,0.654,2.108-0.116,2.108-0.89V7.787c0-0.142,0.114-0.253,0.256-0.253h1.115c0.139,0,0.255,0.112,0.255,0.253v10.021 c0,1.745-0.95,2.745-2.604,2.745c-0.508,0-0.909,0-2.026-0.551L2.28,18.675c-0.57-0.329-0.922-0.945-0.922-1.604V6.921 c0-0.659,0.353-1.275,0.922-1.603l8.795-5.082c0.557-0.315,1.296-0.315,1.848,0l8.794,5.082c0.57,0.329,0.924,0.944,0.924,1.603 v10.15c0,0.659-0.354,1.273-0.924,1.604l-8.794,5.078C12.643,23.916,12.324,24,11.998,24z M19.099,13.993 c0-1.9-1.284-2.406-3.987-2.763c-2.731-0.361-3.009-0.548-3.009-1.187c0-0.528,0.235-1.233,2.258-1.233 c1.807,0,2.473,0.389,2.747,1.607c0.024,0.115,0.129,0.199,0.247,0.199h1.141c0.071,0,0.138-0.031,0.186-0.081 c0.048-0.054,0.074-0.123,0.067-0.196c-0.177-2.098-1.571-3.076-4.388-3.076c-2.508,0-4.004,1.058-4.004,2.833 c0,1.925,1.488,2.457,3.895,2.695c2.88,0.282,3.103,0.703,3.103,1.269c0,0.983-0.789,1.402-2.642,1.402 c-2.327,0-2.839-0.584-3.011-1.742c-0.02-0.124-0.126-0.215-0.253-0.215h-1.137c-0.141,0-0.254,0.112-0.254,0.253 c0,1.482,0.806,3.248,4.655,3.248C17.501,17.007,19.099,15.91,19.099,13.993z","python":"M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0M8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095m9.656 4.364v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088","go":"M1.811 10.231c-.047 0-.058-.023-.035-.059l.246-.315c.023-.035.081-.058.128-.058h4.172c.046 0 .058.035.035.07l-.199.303c-.023.036-.082.07-.117.07zM.047 11.306c-.047 0-.059-.023-.035-.058l.245-.316c.023-.035.082-.058.129-.058h5.328c.047 0 .07.035.058.07l-.093.28c-.012.047-.058.07-.105.07zm2.828 1.075c-.047 0-.059-.035-.035-.07l.163-.292c.023-.035.07-.07.117-.07h2.337c.047 0 .07.035.07.082l-.023.28c0 .047-.047.082-.082.082zm12.129-2.36c-.736.187-1.239.327-1.963.514-.176.046-.187.058-.34-.117-.174-.199-.303-.327-.548-.444-.737-.362-1.45-.257-2.115.175-.795.514-1.204 1.274-1.192 2.22.011.935.654 1.706 1.577 1.835.795.105 1.46-.175 1.987-.77.105-.13.198-.27.315-.434H10.47c-.245 0-.304-.152-.222-.35.152-.362.432-.97.596-1.274a.315.315 0 01.292-.187h4.253c-.023.316-.023.631-.07.947a4.983 4.983 0 01-.958 2.29c-.841 1.11-1.94 1.8-3.33 1.986-1.145.152-2.209-.07-3.143-.77-.865-.655-1.356-1.52-1.484-2.595-.152-1.274.222-2.419.993-3.424.83-1.086 1.928-1.776 3.272-2.02 1.098-.2 2.15-.07 3.096.571.62.41 1.063.97 1.356 1.648.07.105.023.164-.117.2m3.868 6.461c-1.064-.024-2.034-.328-2.852-1.029a3.665 3.665 0 01-1.262-2.255c-.21-1.32.152-2.489.947-3.529.853-1.122 1.881-1.706 3.272-1.95 1.192-.21 2.314-.095 3.33.595.923.63 1.496 1.484 1.648 2.605.198 1.578-.257 2.863-1.344 3.962-.771.783-1.718 1.273-2.805 1.495-.315.06-.63.07-.934.106zm2.78-4.72c-.011-.153-.011-.27-.034-.387-.21-1.157-1.274-1.81-2.384-1.554-1.087.245-1.788.935-2.045 2.033-.21.912.234 1.835 1.075 2.21.643.28 1.285.244 1.905-.07.923-.48 1.425-1.228 1.484-2.233z","ubuntu":"M17.61.455a3.41 3.41 0 0 0-3.41 3.41 3.41 3.41 0 0 0 3.41 3.41 3.41 3.41 0 0 0 3.41-3.41 3.41 3.41 0 0 0-3.41-3.41zM12.92.8C8.923.777 5.137 2.941 3.148 6.451a4.5 4.5 0 0 1 .26-.007 4.92 4.92 0 0 1 2.585.737A8.316 8.316 0 0 1 12.688 3.6 4.944 4.944 0 0 1 13.723.834 11.008 11.008 0 0 0 12.92.8zm9.226 4.994a4.915 4.915 0 0 1-1.918 2.246 8.36 8.36 0 0 1-.273 8.303 4.89 4.89 0 0 1 1.632 2.54 11.156 11.156 0 0 0 .559-13.089zM3.41 7.932A3.41 3.41 0 0 0 0 11.342a3.41 3.41 0 0 0 3.41 3.409 3.41 3.41 0 0 0 3.41-3.41 3.41 3.41 0 0 0-3.41-3.41zm2.027 7.866a4.908 4.908 0 0 1-2.915.358 11.1 11.1 0 0 0 7.991 6.698 11.234 11.234 0 0 0 2.422.249 4.879 4.879 0 0 1-.999-2.85 8.484 8.484 0 0 1-.836-.136 8.304 8.304 0 0 1-5.663-4.32zm11.405.928a3.41 3.41 0 0 0-3.41 3.41 3.41 3.41 0 0 0 3.41 3.41 3.41 3.41 0 0 0 3.41-3.41 3.41 3.41 0 0 0-3.41-3.41z","pagerduty":"M16.965 1.18C15.085.164 13.769 0 10.683 0H3.73v14.55h6.926c2.743 0 4.8-.164 6.61-1.37 1.975-1.303 3.004-3.484 3.004-6.007 0-2.716-1.262-4.896-3.305-5.994zm-5.5 10.326h-4.21V3.113l3.977-.027c3.62-.028 5.43 1.234 5.43 4.128 0 3.113-2.248 4.292-5.197 4.292zM3.73 17.61h3.525V24H3.73Z","visa":"M9.112 8.262L5.97 15.758H3.92L2.374 9.775c-.094-.368-.175-.503-.461-.658C1.447 8.864.677 8.627 0 8.479l.046-.217h3.3a.904.904 0 01.894.764l.817 4.338 2.018-5.102zm8.033 5.049c.008-1.979-2.736-2.088-2.717-2.972.006-.269.262-.555.822-.628a3.66 3.66 0 011.913.336l.34-1.59a5.207 5.207 0 00-1.814-.333c-1.917 0-3.266 1.02-3.278 2.479-.012 1.079.963 1.68 1.698 2.04.756.367 1.01.603 1.006.931-.005.504-.602.725-1.16.734-.975.015-1.54-.263-1.992-.473l-.351 1.642c.453.208 1.289.39 2.156.398 2.037 0 3.37-1.006 3.377-2.564m5.061 2.447H24l-1.565-7.496h-1.656a.883.883 0 00-.826.55l-2.909 6.946h2.036l.405-1.12h2.488zm-2.163-2.656l1.02-2.815.588 2.815zm-8.16-4.84l-1.603 7.496H8.34l1.605-7.496z","anthropic":"M17.3041 3.541h-3.6718l6.696 16.918H24Zm-10.6082 0L0 20.459h3.7442l1.3693-3.5527h7.0052l1.3693 3.5528h3.7442L10.5363 3.5409Zm-.3712 10.2232 2.2914-5.9456 2.2914 5.9456Z","vercel":"m12 1.608 12 20.784H0Z"};
/* Batch 1 — Page 03: CD-001..CD-008 auth, SSO, MFA */
var page = figma.root.children.find(function (p) { return p.name === '03 - Flow 01: Auth, SSO, MFA & Onboarding'; });
await figma.setCurrentPageAsync(page);
clearPage(page);
await loadFonts();

/* ============================ CD-001 · Sign up ============================ */
(function () {
  var root = newScreen(page, 'CD-001 · Sign up', 0);
  authBrand(root, 56, 40);
  authHelperTop(root, 'Already have an account?', 'Sign in');
  authEyebrow(root, 140, 112, 'GET STARTED · FREE FOR 14 DAYS');
  T(root, 140, 134, 'Create your account', { size: 32, fw: 'sb', color: C.ink, ls: -0.6, lh: 40 });
  T(root, 140, 184, 'Run background jobs, schedules, and queues on infrastructure you control.', { size: 13, color: C.ink2, lh: 20, w: 420 });
  authSocial(root, 140, 240, 420, 'Continue with Google', 'google');
  authSocial(root, 140, 298, 420, 'Continue with Microsoft', 'microsoft');
  authSocial(root, 140, 356, 420, 'Continue with GitHub', 'github');
  dividerLabel(root, 350, 422, 420, 'or continue with email');
  authField(root, 140, 456, 420, 'Work email', 'alex@northwind.dev', { name: 'Input · Work email' });
  authField(root, 140, 544, 420, 'Password', '••••••••••••••', { name: 'Input · Password (focused)', focus: true, trailing: 'eye', labelRight: 'Good' });
  var rules = [
    ['12+ characters', 140, 624, true],
    ['Upper & lowercase', 360, 624, true],
    ['Number or symbol', 140, 652, true],
    ['Not a common password', 360, 652, false]
  ];
  for (var i = 0; i < rules.length; i++) {
    var r = rules[i];
    if (r[3]) svgIcon(root, 'check-circle', r[1], r[2], 14, C.success);
    else svgIcon(root, 'circle', r[1], r[2], 14, C.muted);
    T(root, r[1] + 20, r[2] - 1, r[0], { size: 12, color: r[3] ? C.ink2 : C.muted, lh: 16 });
  }
  btn(root, 140, 696, 'Create account', { h: 48, v: 'primary', w: 420, size: 14, lh: 20, r: 10 });
  T(root, 140, 760, 'Already have an account?  Sign in', { size: 12, color: C.muted, w: 420, align: 'CENTER', lh: 16 });
  T(root, 140, 792, 'By creating an account, you agree to our Terms of Service and Privacy Policy.', { size: 11, color: C.muted, w: 420, align: 'CENTER', lh: 16 });
  authFooter(root, { right: 'SOC 2 Type II · Status' });

  var p = authSplit(root);
  authEyebrow(p, 64, 104, 'BACKGROUND RUNS · BUILT FOR PRODUCTION');
  T(p, 64, 126, 'Queues, retries, and replays for background work.', { size: 30, fw: 'sb', color: C.ink, ls: -0.5, lh: 36, w: 580 });
  T(p, 64, 210, 'Every run is recorded with its input, attempts, and output, so you can replay it or confirm what happened.', { size: 14, color: C.ink2, lh: 22, w: 540 });
  var mc = card(p, 64, 270, 592, 348, { fill: C.card, border: '#242424', r: 14 });
  T(mc, 20, 18, 'Runs', { size: 13, fw: 'sb', color: C.ink, lh: 20 });
  T(mc, 68, 19, 'Acme Production', { size: 11, color: C.muted, lh: 16 });
  var live = chip(mc, 0, 16, 'Live', 'running', { icon: 'loader', h: 24 });
  live.x = 592 - 20 - live.width;
  hline(mc, 0, 56, 592, C.hair);
  var mrows = [
    ['running', 'Send invoice PDF', 'run_9f3k2a', 'Running'],
    ['success', 'Export usage report', 'run_7b22e1', 'Succeeded'],
    ['failed', 'Sync Stripe payouts', 'run_8c1d04', 'Failed']
  ];
  for (var m = 0; m < mrows.length; m++) {
    var d = mrows[m], ry = 56 + m * 68;
    if (m > 0) hline(mc, 0, ry, 592, C.hair);
    var tile = card(mc, 20, ry + 18, 30, 30, { fill: mix(STATUS[d[0]], C.card, 0.12), border: mix(STATUS[d[0]], C.card, 0.30), r: 8 });
    svgIcon(tile, CHIP_ICONS[d[0]], 7, 7, 16, STATUS[d[0]]);
    T(mc, 62, ry + 14, d[1], { size: 13, fw: 'sb', color: C.ink, lh: 20 });
    T(mc, 62, ry + 36, d[2], { size: 11, mono: true, color: C.muted, lh: 16 });
    runChip(mc, 592 - 20 - 112, ry + 22, d[0], d[3], { w: 112 });
  }
  hline(mc, 0, 260, 592, C.hair);
  svgIcon(mc, 'rotate-ccw', 20, 282, 16, C.ink2);
  T(mc, 46, 281, 'Replay from the original input', { size: 12, color: C.ink2, lh: 16 });
  T(mc, 0, 281, '12.4s average', { size: 11, color: C.muted, w: 572, align: 'RIGHT', lh: 16 });
  hline(mc, 0, 316, 592, C.hair);
  svgIcon(mc, 'clock', 20, 324, 14, C.muted);
  T(mc, 42, 323, 'Last run finished 2m ago', { size: 11, color: C.muted, lh: 16 });
  var stats = [
    ['99.99%', 'Delivery SLA · 90 days'],
    ['38ms', 'Median queue wait · 24h'],
    ['12M+', 'Runs every day']
  ];
  for (var s = 0; s < stats.length; s++) {
    T(p, 64 + s * 200, 648, stats[s][0], { size: 22, fw: 'sb', color: C.ink, ls: -0.2, lh: 28 });
    T(p, 64 + s * 200, 678, stats[s][1], { size: 12, color: C.muted, lh: 16 });
  }
  hline(p, 64, 724, 592, C.hair);
  T(p, 64, 744, 'Works with the tools you already use', { size: 11, fw: 'sb', color: C.muted, ls: 0.6, lh: 16 });
  var logos = ['claude', 'openai', 'cursor', 'googlegemini'];
  for (var l = 0; l < logos.length; l++) logoTile(p, logos[l], 64 + l * 38, 770, 30, { glyphSize: 17 });
  T(p, 64 + 4 * 38 + 6, 778, 'Claude, ChatGPT, Cursor, Gemini, and 25+ integrations', { size: 12, color: C.ink2, lh: 16 });
})();

/* ============================ CD-002 · Sign in ============================ */
(function () {
  var root = newScreen(page, 'CD-002 · Sign in', 1);
  authBrand(root, 56, 40);
  authHelperTop(root, 'New to Cadelora?', 'Create an account');
  authEyebrow(root, 140, 112, 'WELCOME BACK');
  T(root, 140, 134, 'Sign in to Cadelora', { size: 32, fw: 'sb', color: C.ink, ls: -0.6, lh: 40 });
  T(root, 140, 184, 'Pick up where you left off. Your runs keep moving while you are away.', { size: 13, color: C.ink2, lh: 20, w: 420 });
  authSocial(root, 140, 236, 134, 'Google', 'google', { h: 44, size: 12 });
  authSocial(root, 286, 236, 134, 'Microsoft', 'microsoft', { h: 44, size: 12 });
  authSocial(root, 432, 236, 134, 'GitHub', 'github', { h: 44, size: 12 });
  dividerLabel(root, 350, 306, 420, 'or sign in with email');
  authField(root, 140, 340, 420, 'Work email', 'musa@acme.io', { name: 'Input · Work email' });
  authField(root, 140, 428, 420, 'Password', '••••••••••••••', { name: 'Input · Password (focused)', focus: true, trailing: 'eye', labelRight: 'Forgot password?' });
  checkbox(root, 140, 522, true, 'Keep me signed in for 30 days');
  btn(root, 140, 558, 'Sign in', { h: 48, v: 'primary', w: 420, size: 14, lh: 20, r: 10 });
  btn(root, 140, 626, 'Sign in with a passkey', { h: 44, icon: 'key', w: 206, size: 12 });
  btn(root, 354, 626, 'Continue with SSO', { h: 44, icon: 'building', w: 206, size: 12 });
  svgIcon(root, 'lock', 140, 700, 14, C.muted);
  T(root, 160, 699, 'Device verification keeps your account secure · SOC 2 Type II', { size: 12, color: C.muted, lh: 16 });
  authFooter(root, { right: 'Status · Docs' });

  var p = authSplit(root);
  authEyebrow(p, 64, 104, 'WORKSPACE PULSE');
  T(p, 64, 126, 'Your runs kept moving.', { size: 30, fw: 'sb', color: C.ink, ls: -0.5, lh: 36 });
  T(p, 64, 172, 'Sign in to see live throughput, retries, and anything that needs attention.', { size: 14, color: C.ink2, lh: 22, w: 540 });
  var pc = card(p, 64, 250, 592, 310, { fill: C.card, border: '#242424', r: 14 });
  T(pc, 24, 20, 'Today', { size: 12, fw: 'sb', color: C.muted, lh: 16 });
  T(pc, 24, 40, '12,480', { size: 32, fw: 'sb', color: C.ink, ls: -0.6, lh: 40 });
  T(pc, 160, 58, 'runs', { size: 14, color: C.muted, lh: 20 });
  var sc = chip(pc, 0, 22, '99.98% succeeded', 'success', { h: 24 });
  sc.x = 592 - 24 - sc.width;
  var heights = [22, 34, 28, 46, 38, 54, 44, 62, 50, 70, 58, 78, 64, 86];
  for (var b = 0; b < heights.length; b++) rect(pc, 24 + b * 39, 210 - heights[b], 26, heights[b], b === 13 ? C.ink : '#262626', { r: 4 });
  hline(pc, 24, 210, 544, '#2C2C2C');
  T(pc, 24, 220, '00:00', { size: 11, color: C.muted, lh: 16 });
  T(pc, 0, 220, 'Now · 10:42 UTC', { size: 11, color: C.muted, w: 544, align: 'RIGHT', lh: 16 });
  hline(pc, 24, 248, 544, C.hair);
  svgIcon(pc, 'alert-triangle', 24, 264, 16, C.retry);
  T(pc, 48, 263, '3 runs need attention', { size: 12, fw: 'm', color: C.ink, lh: 16 });
  T(pc, 0, 263, 'Review runs', { size: 12, fw: 'sb', color: C.ink2, w: 544, align: 'RIGHT', lh: 16 });
  var sec = card(p, 64, 592, 592, 104, { fill: C.card, border: C.hair, r: 12 });
  var st = card(sec, 20, 22, 36, 36, { fill: '#141414', border: '#242424', r: 10 });
  svgIcon(st, 'shield-check', 9, 9, 18, C.ink2);
  T(sec, 70, 20, 'Security by default', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(sec, 70, 46, 'SOC 2 Type II · SSO and passkeys · Audit log on every action.', { size: 12, color: C.ink2, lh: 16 });
  T(sec, 70, 68, 'No credit card required for the 14-day trial.', { size: 11, color: C.muted, lh: 16 });
  var stats = [['99.99%', 'Delivery SLA · 90 days'], ['38ms', 'Median queue wait · 24h'], ['12M+', 'Runs every day']];
  for (var s = 0; s < stats.length; s++) {
    T(p, 64 + s * 200, 740, stats[s][0], { size: 22, fw: 'sb', color: C.ink, ls: -0.2, lh: 28 });
    T(p, 64 + s * 200, 770, stats[s][1], { size: 12, color: C.muted, lh: 16 });
  }
})();

/* ============================ CD-003 · Enterprise SSO ============================ */
(function () {
  var root = newScreen(page, 'CD-003 · Enterprise SSO', 2);
  authBrand(root, 56, 40);
  authHelperTop(root, 'Need an account?', 'Sign up');
  authEyebrow(root, 140, 112, 'ENTERPRISE');
  T(root, 140, 134, 'Sign in with SSO', { size: 32, fw: 'sb', color: C.ink, ls: -0.6, lh: 40 });
  T(root, 140, 184, 'Enter your work email and we will route you to your identity provider.', { size: 13, color: C.ink2, lh: 20, w: 420 });
  authField(root, 140, 232, 420, 'Work email', 'alex@northwind.dev', { name: 'Input · Work email' });
  T(root, 140, 304, 'We find your workspace by email domain.', { size: 11, color: C.muted, lh: 16 });
  btn(root, 140, 336, 'Continue with SSO', { h: 48, v: 'primary', w: 420, size: 14, lh: 20, icon: 'building', r: 10 });
  dividerLabel(root, 350, 412, 420, 'or use a provider directly');
  var providers = [
    { logo: 'microsoft', name: 'Microsoft Entra ID', sub: 'SAML 2.0 · SCIM provisioning' },
    { logo: 'google', name: 'Google Workspace', sub: 'OIDC · domain-wide delegation' },
    { logo: null, name: 'Other identity provider', sub: 'Okta, OneLogin, SAML 2.0, or OIDC' }
  ];
  for (var i = 0; i < providers.length; i++) {
    var pr = providers[i], y = 444 + i * 72;
    var c = card(root, 140, y, 420, 64, { fill: C.card, border: C.strong, r: 10 });
    if (pr.logo) logoTile(c, pr.logo, 14, 16, 32, { glyphSize: 18 });
    else { var t = card(c, 14, 16, 32, 32, { fill: '#141414', border: '#242424', r: 8 }); svgIcon(t, 'key', 8, 8, 16, C.ink2); }
    T(c, 58, 12, pr.name, { size: 13, fw: 'sb', color: C.ink, lh: 20 });
    T(c, 58, 34, pr.sub, { size: 11, color: C.muted, lh: 16 });
    svgIcon(c, 'chevron-right', 392, 24, 16, C.muted);
  }
  svgIcon(root, 'shield', 140, 684, 14, C.muted);
  T(root, 160, 683, 'SSO sessions expire after 8 hours unless your admin changes the policy.', { size: 12, color: C.muted, lh: 16 });
  btn(root, 140, 716, 'Back to sign in', { h: 32, v: 'ghost', icon: 'arrow-left', size: 12 });
  authFooter(root, { right: 'SOC 2 Type II · Status' });

  var p = authSplit(root);
  authEyebrow(p, 64, 104, 'IDENTITY PROVIDERS');
  T(p, 64, 126, 'Bring your identity provider.', { size: 30, fw: 'sb', color: C.ink, ls: -0.5, lh: 36 });
  T(p, 64, 172, 'Members sign in with the accounts they already use. Connect Okta, Microsoft Entra ID, Google Workspace, or any SAML 2.0 and OIDC provider.', { size: 14, color: C.ink2, lh: 22, w: 560 });
  var idps = [
    { logo: 'microsoft', name: 'Microsoft Entra ID', sub: 'SAML 2.0 · SCIM' },
    { logo: 'google', name: 'Google Workspace', sub: 'OIDC · SCIM' },
    { logo: null, icon: 'key', name: 'SAML 2.0 / OIDC', sub: 'Okta, OneLogin, and others' },
    { logo: null, icon: 'shield-check', name: 'SCIM provisioning', sub: 'Sync members and groups' }
  ];
  for (var j = 0; j < idps.length; j++) {
    var idp = idps[j], x = 64 + (j % 2) * 304, y = 286 + Math.floor(j / 2) * 116;
    var c = card(p, x, y, 288, 100, { fill: C.card, border: '#242424', r: 12 });
    if (idp.logo) logoTile(c, idp.logo, 18, 18, 32, { glyphSize: 18 });
    else { var t2 = card(c, 18, 18, 32, 32, { fill: '#141414', border: '#242424', r: 8 }); svgIcon(t2, idp.icon, 8, 8, 16, C.ink2); }
    T(c, 18, 60, idp.name, { size: 13, fw: 'sb', color: C.ink, lh: 20 });
    T(c, 18, 80, idp.sub, { size: 11, color: C.muted, lh: 16 });
  }
  var inc = card(p, 64, 548, 592, 148, { fill: C.card, border: C.hair, r: 12 });
  T(inc, 20, 16, 'Included with SSO', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  var feats = ['SAML 2.0 and OIDC', 'SCIM provisioning', 'Domain verification', 'Audit log export'];
  for (var f = 0; f < feats.length; f++) {
    var fx = 20 + (f % 2) * 290, fy = 54 + Math.floor(f / 2) * 32;
    svgIcon(inc, 'check', fx, fy, 14, C.success);
    T(inc, fx + 22, fy - 1, feats[f], { size: 12, color: C.ink2, lh: 16 });
  }
  T(p, 64, 724, 'HIPAA BAA and custom session policies are available on Enterprise.', { size: 12, color: C.muted, lh: 16 });
})();

/* ============================ CD-004 · Verify your email ============================ */
(function () {
  var root = newScreen(page, 'CD-004 · Verify your email', 3);
  authBrand(root, 56, 40);
  authHelperTop(root, 'Wrong email?', 'Use another address');
  var c = card(root, 500, 132, 440, 548, { fill: C.card, border: C.hair, r: 14 });
  var t = card(c, 32, 32, 40, 40, { fill: '#141414', border: '#242424', r: 10 });
  svgIcon(t, 'mail', 10, 10, 20, C.ink2);
  T(c, 32, 92, 'Check your email', { size: 28, fw: 'sb', color: C.ink, ls: -0.5, lh: 34 });
  T(c, 32, 136, 'We sent a 6-digit code to alex@northwind.dev. It expires in 10 minutes.', { size: 13, color: C.ink2, lh: 20, w: 376 });
  var digits = ['4', '8', '2', '1', '', ''];
  for (var i = 0; i < 6; i++) {
    var bx = 68 + i * 52;
    var focused = i === 4;
    var b = card(c, bx, 196, 44, 52, { fill: C.inset, border: focused ? C.focus : C.inputBorder, r: 8, bw: focused ? 2 : 1 });
    if (digits[i]) T(b, 0, 14, digits[i], { size: 20, fw: 'sb', color: C.ink, w: 44, align: 'CENTER', lh: 24 });
    else if (focused) rect(b, 21, 14, 2, 24, C.focus);
  }
  T(c, 0, 270, 'Didn\'t get it? Resend code in 0:24', { size: 12, color: C.muted, w: 440, align: 'CENTER', lh: 16 });
  btn(c, 32, 306, 'Verify email', { h: 44, v: 'disabled', w: 376, size: 13, lh: 20, r: 10 });
  T(c, 32, 358, 'Enter all 6 digits to continue.', { size: 11, color: C.muted, lh: 16 });
  btn(c, 32, 392, 'Open Gmail', { h: 40, icon: 'mail', w: 184, size: 12 });
  btn(c, 224, 392, 'Open Outlook', { h: 40, icon: 'mail', w: 184, size: 12 });
  T(c, 0, 452, 'Use a different email', { size: 12, fw: 'sb', color: C.ink2, w: 440, align: 'CENTER', lh: 16 });
  T(c, 0, 484, 'Check your spam folder if it doesn\'t arrive within a minute.', { size: 11, color: C.muted, w: 440, align: 'CENTER', lh: 16 });
  authFooter(root, { right: 'SOC 2 Type II · Status' });
})();

/* ============================ CD-005 · Reset password ============================ */
(function () {
  var root = newScreen(page, 'CD-005 · Reset password', 4);
  authBrand(root, 56, 40);
  authHelperTop(root, 'Remembered it?', 'Sign in');
  authEyebrow(root, 140, 112, 'PASSWORD RESET');
  T(root, 140, 134, 'Reset your password', { size: 32, fw: 'sb', color: C.ink, ls: -0.6, lh: 40 });
  T(root, 140, 184, 'Enter the email you use for Cadelora. We will send a link to choose a new password.', { size: 13, color: C.ink2, lh: 20, w: 420 });
  authField(root, 140, 240, 420, 'Work email', 'musa@acme.io', { name: 'Input · Work email' });
  btn(root, 140, 336, 'Send reset link', { h: 48, v: 'primary', w: 420, size: 14, lh: 20, r: 10 });
  btn(root, 140, 400, 'Back to sign in', { h: 32, v: 'ghost', icon: 'arrow-left', size: 12 });
  svgIcon(root, 'clock', 140, 454, 14, C.muted);
  T(root, 160, 453, 'The link expires after 30 minutes and works once.', { size: 12, color: C.muted, lh: 16 });
  authFooter(root, { right: 'SOC 2 Type II · Status' });

  var p = authSplit(root);
  authEyebrow(p, 64, 104, 'WHAT HAPPENS NEXT');
  T(p, 64, 126, 'Choose a new password in a few clicks.', { size: 30, fw: 'sb', color: C.ink, ls: -0.5, lh: 36, w: 580 });
  T(p, 64, 176, 'We will email a single-use link. Your current password stays active until you finish.', { size: 14, color: C.ink2, lh: 22, w: 540 });
  var mail = card(p, 64, 250, 592, 236, { fill: C.card, border: '#242424', r: 14 });
  var mh = card(mail, 20, 18, 30, 30, { fill: '#141414', border: '#242424', r: 8 });
  svgIcon(mh, 'mail', 7, 7, 16, C.ink2);
  T(mail, 60, 16, 'Cadelora <no-reply@cadelora.dev>', { size: 12, fw: 'm', color: C.ink2, lh: 16 });
  T(mail, 60, 36, 'to musa@acme.io', { size: 11, color: C.muted, lh: 16 });
  T(mail, 0, 24, '10:42', { size: 11, color: C.muted, w: 572, align: 'RIGHT', lh: 16 });
  hline(mail, 0, 64, 592, C.hair);
  T(mail, 20, 82, 'Reset your Cadelora password', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(mail, 20, 112, 'Hi Musa,', { size: 13, color: C.ink2, lh: 20 });
  T(mail, 20, 138, 'Use the button below to choose a new password. This link expires in 30 minutes.', { size: 13, color: C.ink2, lh: 20, w: 540 });
  btn(mail, 20, 182, 'Reset password', { h: 36, v: 'primary', icon: 'key', size: 13, w: 160 });
  var steps = [
    ['1', 'Open the email', 'It arrives within a minute.'],
    ['2', 'Choose a new password', 'Use at least 12 characters.'],
    ['3', 'Sign in again', 'Other devices stay signed in.']
  ];
  for (var i = 0; i < steps.length; i++) {
    var sy = 534 + i * 68;
    var num = card(p, 64, sy, 28, 28, { fill: '#141414', border: '#242424', r: 14 });
    T(num, 0, 5, steps[i][0], { size: 12, fw: 'sb', color: C.ink, w: 28, align: 'CENTER', lh: 16 });
    T(p, 108, sy - 2, steps[i][1], { size: 13, fw: 'sb', color: C.ink, lh: 20 });
    T(p, 108, sy + 22, steps[i][2], { size: 12, color: C.muted, lh: 16 });
  }
  T(p, 64, 760, 'Didn\'t get the email? Check spam or contact your workspace owner.', { size: 12, color: C.muted, lh: 16 });
})();

/* ============================ CD-006 · Two-factor authentication ============================ */
(function () {
  var root = newScreen(page, 'CD-006 · Two-factor authentication', 5);
  authBrand(root, 56, 40);
  authHelperTop(root, 'Signing in as musa@acme.io', 'Use another account');
  var c = card(root, 480, 120, 480, 632, { fill: C.card, border: C.hair, r: 14 });
  var t = card(c, 32, 32, 40, 40, { fill: '#141414', border: '#242424', r: 10 });
  svgIcon(t, 'shield-check', 10, 10, 20, C.ink2);
  T(c, 32, 92, 'Two-factor authentication', { size: 28, fw: 'sb', color: C.ink, ls: -0.5, lh: 34 });
  T(c, 32, 136, 'Enter the 6-digit code from your authenticator app for Acme Production.', { size: 13, color: C.ink2, lh: 20, w: 416 });
  fieldLabel(c, 32, 190, 'Verification code', { color: C.ink2 });
  var digits = ['1', '9', '4', '2', '8', '6'];
  for (var i = 0; i < 6; i++) {
    var bx = 100 + i * 48;
    var focused = i === 5;
    var b = card(c, bx, 214, 40, 48, { fill: C.inset, border: focused ? C.focus : C.inputBorder, r: 8, bw: focused ? 2 : 1 });
    T(b, 0, 12, digits[i], { size: 18, fw: 'sb', color: C.ink, w: 40, align: 'CENTER', lh: 24 });
  }
  checkbox(c, 32, 284, true, 'Trust this device for 30 days');
  btn(c, 32, 322, 'Verify and sign in', { h: 44, v: 'primary', w: 416, size: 13, lh: 20, r: 10 });
  dividerLabel(c, 240, 388, 416, 'or use another method');
  btn(c, 32, 422, 'Use a passkey instead', { h: 40, icon: 'fingerprint', w: 416, size: 12 });
  T(c, 32, 484, 'Use a recovery code', { size: 12, fw: 'sb', color: C.ink2, lh: 16 });
  T(c, 0, 484, 'Lost your device?', { size: 12, fw: 'sb', color: C.ink2, w: 448, align: 'RIGHT', lh: 16 });
  T(c, 0, 516, 'Codes refresh every 30 seconds.', { size: 11, color: C.muted, w: 480, align: 'CENTER', lh: 16 });
  var back = btn(root, 0, 776, 'Back to sign in', { h: 32, v: 'ghost', icon: 'arrow-left', size: 12 });
  back.x = 720 - Math.round(back.width / 2);
  authFooter(root, { right: 'SOC 2 Type II · Status' });
})();

/* ============================ CD-007 · Add a passkey ============================ */
(function () {
  var root = newScreen(page, 'CD-007 · Add a passkey', 6);
  authBrand(root, 56, 40);
  authHelperTop(root, 'Signed in as musa@acme.io', 'Sign out');
  var c = card(root, 470, 112, 500, 680, { fill: C.card, border: C.hair, r: 14 });
  var t = card(c, 32, 32, 40, 40, { fill: '#141414', border: '#242424', r: 10 });
  svgIcon(t, 'fingerprint', 10, 10, 20, C.ink2);
  T(c, 32, 92, 'Add a passkey', { size: 28, fw: 'sb', color: C.ink, ls: -0.5, lh: 34 });
  T(c, 32, 136, 'Sign in faster with your fingerprint, face, or screen lock. Passkeys stay on your device.', { size: 13, color: C.ink2, lh: 20, w: 436 });
  var dev = card(c, 32, 192, 436, 68, { fill: C.sunken, border: '#242424', r: 10 });
  svgIcon(dev, 'device', 16, 24, 20, C.ink2);
  T(dev, 48, 14, 'MacBook Pro · Chrome', { size: 13, fw: 'sb', color: C.ink, lh: 20 });
  T(dev, 48, 36, 'This device · last active 2 minutes ago', { size: 11, color: C.muted, lh: 16 });
  var tag1 = tag(dev, 0, 24, 'This device', { icon: 'check' });
  tag1.x = 436 - 16 - tag1.width;
  var feats = ['Phishing-resistant sign-in', 'No password to remember', 'Works across your devices'];
  for (var i = 0; i < feats.length; i++) {
    svgIcon(c, 'check-circle', 32, 286 + i * 30, 16, C.success);
    T(c, 56, 286 + i * 30, feats[i], { size: 12, color: C.ink2, lh: 16 });
  }
  btn(c, 32, 392, 'Create passkey', { h: 44, v: 'primary', w: 436, size: 13, lh: 20, icon: 'fingerprint', r: 10 });
  checkbox(c, 32, 456, false, 'Don\'t ask again on this device');
  btn(c, 32, 494, 'Not now', { h: 40, v: 'secondary', w: 436, size: 12 });
  T(c, 32, 552, 'You can add or remove passkeys later in Settings → Security.', { size: 11, color: C.muted, w: 436, align: 'CENTER', lh: 16 });
  authFooter(root, { right: 'SOC 2 Type II · Status' });
})();

/* ============================ CD-008 · Recovery codes ============================ */
(function () {
  var root = newScreen(page, 'CD-008 · Recovery codes', 7);
  authBrand(root, 56, 40);
  authHelperTop(root, 'Need help?', 'Contact support');
  var c = card(root, 440, 108, 560, 692, { fill: C.card, border: C.hair, r: 14 });
  var t = card(c, 32, 28, 40, 40, { fill: '#141414', border: '#242424', r: 10 });
  svgIcon(t, 'key', 10, 10, 20, C.ink2);
  T(c, 32, 84, 'Save your recovery codes', { size: 28, fw: 'sb', color: C.ink, ls: -0.5, lh: 34 });
  T(c, 32, 128, 'Use a code if you lose access to your authenticator app or passkey. Each code works once.', { size: 13, color: C.ink2, lh: 20, w: 496 });
  var warn = card(c, 32, 180, 496, 56, { fill: mix(C.retry, C.card, 0.08), border: mix(C.retry, C.card, 0.30), r: 10 });
  svgIcon(warn, 'alert-triangle', 14, 18, 16, C.retry);
  T(warn, 40, 8, 'These codes won\'t be shown again.', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  T(warn, 40, 28, 'Store them somewhere safe, like a password manager.', { size: 11, color: C.ink2, lh: 16 });
  var cc = card(c, 32, 252, 496, 176, { fill: C.sunken, border: '#242424', r: 10 });
  var codes = ['k7f2-9qdx', 'm3v8-2plt', 'r9c4-8xwn', 't2h6-4jzb', 'p8w1-6yrk', 'd4n9-3fqa', 'x6b2-7mse', 'h5j8-1vcu', 'q3z7-5atn', 'w9g4-2kdr'];
  for (var i = 0; i < codes.length; i++) {
    var col = i < 5 ? 0 : 1, row = i % 5;
    T(cc, 24 + col * 244, 20 + row * 30, codes[i], { size: 13, mono: true, color: C.ink2, lh: 20 });
  }
  btn(c, 32, 448, 'I\'ve saved my codes', { h: 44, v: 'primary', w: 496, size: 13, lh: 20, icon: 'check', r: 10 });
  btn(c, 32, 504, 'Download .txt', { h: 36, icon: 'download', w: 172, size: 12 });
  btn(c, 212, 504, 'Copy codes', { h: 36, icon: 'copy', w: 152, size: 12 });
  btn(c, 372, 504, 'Print', { h: 36, icon: 'printer', w: 156, size: 12 });
  T(c, 32, 560, 'Keep them somewhere safe. You can generate new codes in Settings → Security.', { size: 11, color: C.muted, w: 496, align: 'CENTER', lh: 16 });
  authFooter(root, { right: 'SOC 2 Type II · Status' });
})();
