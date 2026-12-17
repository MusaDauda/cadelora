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
  return chip(parent, x, y, label, tone, Object.assign({}, o, { icon: o.icon || CHIP_ICONS[tone] || 'circle' }));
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

/* ---------- onboarding shell ---------- */
var ONB_STEPS = [
  ['Create an API key', 'Key and name'],
  ['Trigger your first run', 'Task and input'],
  ['Start a worker', 'Connect a worker'],
  ['Watch your run', 'Live logs and result'],
  ['Connect a webhook', 'Notify your team']
];
function onbShell(root, step, done, cardH) {
  var tb = card(root, 0, 0, 1440, 64, { fill: C.bg, border: false, r: 0, name: 'Shell / Setup topbar' });
  hline(tb, 0, 63, 1440, C.hair);
  authBrand(tb, 40, 18);
  var doneAll = step > 5;
  var skip = T(tb, 0, 22, doneAll ? 'Go to Runs' : 'Skip setup', { size: 13, fw: 'sb', color: C.ink, lh: 20 });
  skip.textDecoration = 'UNDERLINE';
  skip.x = 1400 - Math.ceil(skip.width);
  T(tb, skip.x - 18 - 150, 23, doneAll ? 'All 5 steps complete' : ('Step ' + step + ' of 5'), { size: 12, color: C.muted, lh: 20, w: 150, align: 'RIGHT' });
  var rail = card(root, 0, 64, 260, 836, { fill: C.sunken, border: false, r: 0, name: 'Shell / Setup rail' });
  vline(rail, 259, 0, 836, C.hair);
  T(rail, 24, 26, 'SET UP CADELORA', { size: 11, fw: 'sb', color: C.muted, ls: 0.8, lh: 16 });
  T(rail, 24, 50, '5 steps · about 3 minutes', { size: 12, color: C.muted, lh: 16 });
  T(rail, 24, 78, done + ' of 5 complete', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  rect(rail, 24, 102, 212, 2, '#1F1F1F', { r: 1 });
  if (done > 0) rect(rail, 24, 102, Math.round(212 * done / 5), 2, C.ink, { r: 1 });
  for (var i = 0; i < ONB_STEPS.length; i++) {
    var y = 136 + i * 56;
    var isDone = i < done;
    var isOn = (i === step - 1) && step <= 5;
    if (step === 6) { isDone = true; isOn = false; }
    var c = card(rail, 24, y, 24, 24, { fill: isDone ? mix(C.success, C.card, 0.12) : (isOn ? C.ink : C.card), border: isDone ? mix(C.success, C.card, 0.30) : (isOn ? C.ink : C.strong), r: 12 });
    if (isDone) svgIcon(c, 'check', 5, 5, 14, C.success);
    else T(c, 0, 4, String(i + 1), { size: 12, fw: 'sb', color: isOn ? '#0A0A0A' : C.muted, w: 24, align: 'CENTER', lh: 16 });
    T(rail, 60, y - 1, ONB_STEPS[i][0], { size: 13, fw: isOn ? 'sb' : 'm', color: isOn ? C.ink : (isDone ? C.ink2 : C.muted), lh: 20 });
    T(rail, 60, y + 19, ONB_STEPS[i][1], { size: 11, color: C.muted, lh: 16 });
    if (i < ONB_STEPS.length - 1) rect(rail, 35.5, y + 26, 1, 28, C.hair);
  }
  T(rail, 24, 792, 'Need a hand?', { size: 12, color: C.muted, lh: 16 });
  var gl = T(rail, 24, 816, 'Read the quickstart guide', { size: 12, fw: 'sb', color: C.ink2, lh: 16 });
  gl.textDecoration = 'UNDERLINE';
  var cardF = card(root, 304, 108, 580, cardH || 664, { fill: C.card, border: C.hair, r: 14, name: 'Setup card' });
  return cardF;
}
function onbAside(root, y, title, items, o) {
  o = o || {};
  var pad = 20;
  var hh = 56;
  for (var hi = 0; hi < items.length; hi++) hh += typeof items[hi] === 'string' ? 30 : 66;
  var h = o.h || (hh + 16);
  var c = card(root, 932, y, 340, h, { fill: C.card, border: C.hair, r: 12 });
  if (o.icon) {
    var it = card(c, pad, 18, 28, 28, { fill: '#141414', border: '#242424', r: 8 });
    svgIcon(it, o.icon, 7, 7, 14, o.tone || C.ink2);
    T(c, pad + 40, 22, title, { size: 15, fw: 'sb', color: C.ink, lh: 20 });
    var sy = 64;
  } else {
    T(c, pad, 18, title, { size: 15, fw: 'sb', color: C.ink, lh: 20 });
    var sy = 52;
  }
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    if (typeof item === 'string') {
      svgIcon(c, 'check', pad, sy + 1, 14, C.success);
      T(c, pad + 22, sy, item, { size: 12, color: C.ink2, lh: 16, w: 340 - pad * 2 - 22 });
      sy += 30;
    } else {
      T(c, pad, sy, item.t, { size: 12, fw: 'sb', color: item.color || C.ink, lh: 16 });
      T(c, pad, sy + 20, item.d, { size: 11, color: C.muted, lh: 16, w: 340 - pad * 2 });
      sy += 54;
    }
  }
  return c;
}

/* ---------- console: run detail shared ---------- */
function statStrip(root, y, items) {
  var gap = 12, w = 285, h = 76;
  for (var i = 0; i < items.length; i++) {
    var x = 236 + i * (w + gap);
    var c = card(root, x, y, w, h, { fill: C.card, border: C.hair, r: 10 });
    T(c, 16, 12, items[i].label, { size: 11, fw: 'm', color: C.muted, lh: 16 });
    T(c, 16, 34, items[i].value, { size: 20, fw: 'sb', color: C.ink, ls: -0.2, lh: 28 });
  }
}
function runDetailShell(root, o) {
  o = o || {};
  sidebar(root, 'Runs');
  topbar(root, { crumbs: [{ label: 'Runs', icon: 'play-circle' }, { label: o.runId, mono: true }] });
  var title = T(root, 236, 76, o.title, { size: 24, fw: 'sb', color: C.ink, ls: -0.4, lh: 32 });
  runChip(root, 236 + Math.ceil(title.width) + 12, 80, o.tone, o.statusLabel, { h: 24 });
  var idT = T(root, 236, 114, o.runId, { size: 12, mono: true, color: C.ink2, lh: 18 });
  svgIcon(root, 'copy', 236 + Math.ceil(idT.width) + 10, 116, 14, C.muted);
  T(root, 236 + Math.ceil(idT.width) + 32, 115, o.meta, { size: 12, color: C.muted, lh: 16 });
  var acts = [];
  if (o.actions) {
    for (var i = 0; i < o.actions.length; i++) {
      var a = o.actions[i];
      acts.push(btn(root, 0, 80, a.label, { h: 32, v: a.v || 'secondary', icon: a.icon, w: a.w, disabled: a.disabled }));
    }
  }
  var rightEdge = 1412 - 40;
  var total = 0;
  for (var j = 0; j < acts.length; j++) total += acts[j].width;
  var ax = rightEdge - total - 8 * Math.max(0, acts.length - 1);
  for (var k = 0; k < acts.length; k++) { acts[k].x = ax; ax += acts[k].width + 8; }
  iconBtn(root, 1412 - 32, 80, 'more', { size: 32, iconSize: 16, color: C.ink2 });
  if (o.note) T(root, 0, 118, o.note, { size: 11, color: C.muted, w: 1372 - 32, align: 'RIGHT', lh: 16 });
  statStrip(root, 152, o.stats);
  tabs(root, 236, 244, ['Summary', 'Logs', 'Payload', 'Files', 'Advanced'], o.activeTab || 'Summary', { width: 1176 });
  return 296;
}
function railCard(root, y, title, rows, o) {
  o = o || {};
  var pad = 16;
  var h = o.h || (48 + rows.length * (o.rowH || 30) + 8);
  var c = card(root, 1080, y, 332, h, { fill: C.card, border: C.hair, r: 10 });
  T(c, pad, 14, title, { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  if (o.chip) {
    var ch = chip(c, 0, 12, o.chip, o.chipTone || 'neutral', { h: 24 });
    ch.x = 332 - pad - ch.width;
  }
  for (var i = 0; i < rows.length; i++) {
    var ry = 48 + i * (o.rowH || 30);
    T(c, pad, ry, rows[i][0], { size: 11, color: C.muted, lh: 16 });
    T(c, 0, ry, rows[i][1], { size: 11, fw: 'm', color: rows[i][2] || C.ink2, w: 332 - pad, align: 'RIGHT', lh: 16, mono: rows[i][3] });
  }
  return c;
}
function railNote(root, y, title, body, o) {
  o = o || {};
  var h = o.h || 84;
  var c = card(root, 1080, y, 332, h, { fill: C.card, border: C.hair, r: 10 });
  T(c, 16, 14, title, { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(c, 16, 42, body, { size: 12, color: C.ink2, lh: 18, w: 300 });
  if (o.link) T(c, 16, h - 28, o.link, { size: 12, fw: 'sb', color: C.ink2, lh: 16 });
  return c;
}

/* ---------- console: runs list shared ---------- */
function runsShell(root, actions, title, sub) {
  sidebar(root, 'Runs');
  topbar(root, { crumbs: [{ label: 'Runs', icon: 'play-circle' }] });
  pageHeader(root, title || 'Runs', sub || 'Every run in Acme Production, newest first.', actions);
}
function runsKpis(root) {
  kpiCard(root, 236, 148, 381, { label: 'Running now', value: '18', sub: 'across 6 queues', chip: { label: 'Live', tone: 'running', icon: 'loader' } });
  kpiCard(root, 633, 148, 381, { label: 'Succeeded · last 24h', value: '1,284', sub: '96.4% of finished runs', chip: { label: '+8.2%', tone: 'success' } });
  kpiCard(root, 1030, 148, 381, { label: 'Needs attention', value: '37', sub: '25 failed · 11 retrying · 1 unknown', chip: { label: '25 failed', tone: 'failed', icon: 'alert-triangle' } });
}
function runsToolbar(root, y) {
  inputField(root, 900, y, 176, 'Filter runs…', { icon: 'search', h: 32, placeholder: true, fill: '#0A0A0A', border: '#242424' });
  selectField(root, 1084, y, 122, 'All statuses', { h: 32, fill: '#0A0A0A', border: '#242424' });
  selectField(root, 1214, y, 150, 'Last 24 hours', { h: 32, icon: 'clock', fill: '#0A0A0A', border: '#242424' });
  iconBtn(root, 1380, y, 'more', { size: 32, iconSize: 16 });
}
function runsTable(root, y, rows, o) {
  o = o || {};
  var rowH = o.rowH || 56, headH = 36, footH = 52;
  var h = headH + rows.length * rowH + footH;
  var tc = card(root, 236, y, 1176, h, { fill: C.card, border: C.hair, r: 10, clip: true });
  rect(tc, 0, 0, 1176, headH, C.sunken);
  hline(tc, 0, headH, 1176, C.hair);
  checkbox(tc, 20, 10, false, null, { indeterminate: !!o.someSelected });
  T(tc, 56, 10, 'Run', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(tc, 292, 10, 'Task', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(tc, 500, 10, 'Queue', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(tc, 604, 10, 'Status', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(tc, 764, 10, 'Attempt', { size: 11, fw: 'sb', color: C.muted, w: 76, align: 'RIGHT', lh: 16 });
  T(tc, 884, 10, 'Duration', { size: 11, fw: 'sb', color: C.muted, w: 76, align: 'RIGHT', lh: 16 });
  T(tc, 990, 10, 'Started (UTC)', { size: 11, fw: 'sb', color: C.muted, w: 100, align: 'RIGHT', lh: 16 });
  for (var i = 0; i < rows.length; i++) {
    var d = rows[i], ry = headH + i * rowH;
    if (d.selected) rect(tc, 0, ry, 1176, rowH, '#101010');
    hline(tc, 0, ry, 1176, '#161616');
    checkbox(tc, 20, ry + Math.round((rowH - 16) / 2), !!d.selected, null);
    var idT = T(tc, 56, ry + 10, d.id, { size: 12, mono: true, fw: 'm', color: C.ink, lh: 18 });
    svgIcon(tc, 'copy', 56 + Math.ceil(idT.width) + 10, ry + 12, 14, C.muted);
    T(tc, 56, ry + 30, d.meta, { size: 11, color: C.muted, lh: 16 });
    T(tc, 292, ry + 9, d.task, { size: 13, fw: 'm', color: C.ink, lh: 18 });
    T(tc, 292, ry + 29, d.ver, { size: 11, mono: true, color: C.muted, lh: 16 });
    T(tc, 500, ry + Math.round((rowH - 16) / 2), d.queue, { size: 12, color: C.ink2, lh: 16 });
    runChip(tc, 604, ry + Math.round((rowH - 24) / 2), d.tone, d.status, { h: 24 });
    T(tc, 764, ry + Math.round((rowH - 16) / 2), d.attempt, { size: 12, color: C.ink2, w: 76, align: 'RIGHT', lh: 16 });
    T(tc, 884, ry + Math.round((rowH - 16) / 2), d.dur, { size: 12, mono: true, color: d.dur === '—' ? C.muted : C.ink2, w: 76, align: 'RIGHT', lh: 16 });
    T(tc, 990, ry + Math.round((rowH - 16) / 2), d.started, { size: 11, mono: true, color: C.ink2, w: 100, align: 'RIGHT', lh: 16 });
    svgIcon(tc, 'more', 1120, ry + Math.round((rowH - 16) / 2), 16, C.muted);
  }
  var fy = headH + rows.length * rowH;
  hline(tc, 0, fy, 1176, C.hair);
  T(tc, 20, fy + 18, o.left || '', { size: 11, color: C.muted, lh: 16 });
  pagination(tc, 0, fy + 12, 1156, { left: '', items: o.items || ['Previous', '1', '2', '3', '…', '161', 'Next'], active: o.active === undefined ? 1 : o.active, disableEdges: true });
  return tc;
}

/* ---------- console: schedules shared ---------- */
function scheduleHeader(root, activeTab) {
  sidebar(root, 'Schedules');
  topbar(root, { crumbs: [{ label: 'Schedules', icon: 'calendar' }, { label: 'Payroll export' }] });
  var title = T(root, 236, 76, 'Payroll export', { size: 24, fw: 'sb', color: C.ink, ls: -0.4, lh: 32 });
  runChip(root, 236 + Math.ceil(title.width) + 12, 80, 'success', 'Active', { h: 24 });
  var idT = T(root, 236, 114, 'sch_payroll', { size: 12, mono: true, color: C.ink2, lh: 18 });
  svgIcon(root, 'copy', 236 + Math.ceil(idT.width) + 10, 116, 14, C.muted);
  T(root, 236 + Math.ceil(idT.width) + 32, 115, 'Every day at 02:30 · America/New_York (UTC−5) · owned by Priya Raman', { size: 12, color: C.muted, lh: 16 });
  var runB = btn(root, 0, 80, 'Run now', { h: 32, v: 'primary', icon: 'play', w: 108 });
  var pauseB = btn(root, 0, 80, 'Pause', { h: 32, v: 'secondary', icon: 'pause', w: 96 });
  var kebab = iconBtn(root, 1412 - 32, 80, 'more', { size: 32, iconSize: 16, color: C.ink2 });
  kebab.x = 1412 - 32; pauseB.x = kebab.x - 8 - pauseB.width; runB.x = pauseB.x - 8 - runB.width;
  kpiCard(root, 236, 152, 381, { label: 'Success rate', value: '97.2%', sub: '35 of 36 runs · last 30 days', right: 'Last 30 days' });
  kpiCard(root, 633, 152, 381, { label: 'Next run', value: 'in 20h 48m', sub: 'Thu, Dec 17 · 02:30 EST (07:30 UTC)' });
  kpiCard(root, 1030, 152, 381, { label: 'Active version', value: 'v4', sub: 'Since Dec 12, 2026', right: '3 older versions' });
  tabs(root, 236, 260, [{ label: 'Overview' }, { label: 'Runs' }, { label: 'Missed runs', count: 2 }, { label: 'Versions' }, { label: 'Settings' }], activeTab, { width: 1176 });
  return 310;
}
function scheduleOverviewBody(root) {
  var nc = card(root, 236, 310, 820, 256, { fill: C.card, border: C.hair, r: 10, clip: true });
  T(nc, 16, 14, 'Next 5 runs', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(nc, 0, 16, 'America/New_York (EST)', { size: 11, color: C.muted, w: 788, align: 'RIGHT', lh: 16 });
  rect(nc, 0, 48, 820, 32, C.sunken); hline(nc, 0, 48, 820, C.hair); hline(nc, 0, 80, 820, C.hair);
  T(nc, 16, 56, 'Local time', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(nc, 300, 56, 'UTC', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(nc, 450, 56, 'Starts in', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(nc, 0, 56, 'Status', { size: 11, fw: 'sb', color: C.muted, w: 788, align: 'RIGHT', lh: 16 });
  var runs = [
    ['Thu, Dec 17 · 02:30 EST', '07:30 UTC', '20h 48m'],
    ['Fri, Dec 18 · 02:30 EST', '07:30 UTC', '1d 20h'],
    ['Sat, Dec 19 · 02:30 EST', '07:30 UTC', '2d 20h'],
    ['Sun, Dec 20 · 02:30 EST', '07:30 UTC', '3d 20h'],
    ['Mon, Dec 21 · 02:30 EST', '07:30 UTC', '4d 20h']
  ];
  for (var i = 0; i < runs.length; i++) {
    var y = 80 + i * 34;
    if (i > 0) hline(nc, 0, y, 820, '#161616');
    T(nc, 16, y + 9, runs[i][0], { size: 12, fw: 'm', color: C.ink2, lh: 16 });
    T(nc, 300, y + 9, runs[i][1], { size: 11, mono: true, color: C.ink2, lh: 16 });
    T(nc, 450, y + 9, runs[i][2], { size: 11, color: C.muted, lh: 16 });
    T(nc, 0, y + 9, 'Scheduled', { size: 11, color: C.muted, w: 788, align: 'RIGHT', lh: 16 });
  }
  var rc = card(root, 236, 582, 820, 248, { fill: C.card, border: C.hair, r: 10, clip: true });
  T(rc, 16, 14, 'Recent runs', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(rc, 0, 16, 'View all 36 runs', { size: 12, fw: 'sb', color: C.ink2, w: 788, align: 'RIGHT', lh: 16 });
  rect(rc, 0, 48, 820, 32, C.sunken); hline(rc, 0, 48, 820, C.hair); hline(rc, 0, 80, 820, C.hair);
  T(rc, 16, 56, 'Run', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(rc, 300, 56, 'Status', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(rc, 470, 56, 'Started (UTC)', { size: 11, fw: 'sb', color: C.muted, lh: 16 });
  T(rc, 0, 56, 'Duration', { size: 11, fw: 'sb', color: C.muted, w: 788, align: 'RIGHT', lh: 16 });
  var recent = [
    ['run_a1b2c3', 'Wed, Dec 16 · 02:30 EST', 'success', 'Succeeded', 'Dec 16 · 07:30', '42.8s'],
    ['run_b2c3d4', 'Tue, Dec 15 · 02:30 EST', 'success', 'Succeeded', 'Dec 15 · 07:30', '41.2s'],
    ['run_c3d4e5', 'Mon, Dec 14 · 02:30 EST', 'success', 'Succeeded', 'Dec 14 · 07:30', '43.5s']
  ];
  for (var j = 0; j < recent.length; j++) {
    var ry = 80 + j * 54;
    if (j > 0) hline(rc, 0, ry, 820, '#161616');
    var idT = T(rc, 16, ry + 10, recent[j][0], { size: 12, mono: true, fw: 'm', color: C.ink, lh: 18 });
    T(rc, 16, ry + 30, recent[j][1], { size: 11, color: C.muted, lh: 16 });
    runChip(rc, 300, ry + 15, recent[j][2], recent[j][3], { h: 24 });
    T(rc, 470, ry + 19, recent[j][4], { size: 11, mono: true, color: C.ink2, lh: 16 });
    T(rc, 0, ry + 19, recent[j][5], { size: 12, mono: true, color: C.ink2, w: 788, align: 'RIGHT', lh: 16 });
  }
  railCard(root, 310, 'Schedule', [
    ['Task', 'Generate payroll'], ['Queue', 'payments'], ['Timezone', 'America/New_York'], ['Owner', 'Priya Raman'], ['Created', 'Nov 2, 2026']
  ]);
  railCard(root, 528, 'Linked objects', [['Task', 'Generate payroll'], ['Queue', 'payments']], { h: 128 });
  railNote(root, 668, 'Usage', '1 run per occurrence · 36 runs in the last 30 days.', { h: 92 });
}
