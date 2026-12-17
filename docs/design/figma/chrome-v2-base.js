/* Page 20 — App Chrome: shared helpers (extends design/figma-prelude.js) */
ICONS['chevron-up'] = '<path d="M6 15l6-6 6 6"/>';
ICONS['log-out'] = '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>';
ICONS['help-circle'] = '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4"/><path d="M12 17h.01"/>';
ICONS['monitor'] = '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>';
ICONS['camera'] = '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>';
ICONS['user-plus'] = '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>';
ICONS['check-check'] = '<path d="M18 6L7 17l-5-5"/><path d="M22 10l-7.5 7.5L13 16"/>';
ICONS['inbox'] = '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>';
ICONS['map-pin'] = '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>';
ICONS['cpu'] = '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>';
ICONS['git-branch'] = '<path d="M6 3v12"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>';
ICONS['chevrons-up-down'] = '<path d="M7 15l5 5 5-5M7 9l5-5 5 5"/>';

var BRAND = {
  claude: '<g stroke="#D97757" stroke-width="2.1" stroke-linecap="round" fill="none"><path d="M12 3.2v17.6M3.2 12h17.6M5.8 5.8l12.4 12.4M18.2 5.8L5.8 18.2"/><path d="M12 3.2v4M12 16.8v4M3.2 12h4M16.8 12h4" stroke-width="2.6"/></g>',
  openai: '<g fill="none" stroke="#FAFAFA" stroke-width="1.7"><ellipse cx="12" cy="7.4" rx="3.1" ry="5.4"/><ellipse cx="12" cy="7.4" rx="3.1" ry="5.4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="7.4" rx="3.1" ry="5.4" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1.4" fill="#FAFAFA" stroke="none"/></g>',
  github: '<path fill="#FAFAFA" d="M12 .6C5.7.6.6 5.7.6 12c0 5.1 3.3 9.4 7.8 10.9.6.1.8-.2.8-.6v-2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.2-1.3-5.2-5.7 0-1.3.4-2.3 1.2-3.1-.1-.3-.5-1.5.1-3 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.5.2 2.7.1 3 .7.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.2 5.7.4.4.8 1.1.8 2.1v3.2c0 .3.2.7.8.6A11.4 11.4 0 0 0 23.4 12C23.4 5.7 18.3.6 12 .6z"/>',
  google: '<path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.4z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.4 13.9a6 6 0 0 1 0-3.8V7.5H3.1a10 10 0 0 0 0 9l3.3-2.6z"/><path fill="#EA4335" d="M12 6.1c1.5 0 2.8.5 3.8 1.5l2.9-2.9A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.9 5.5l3.3 2.6C7.2 7.8 9.4 6.1 12 6.1z"/>',
  microsoft: '<rect x="2" y="2" width="9" height="9" fill="#F25022"/><rect x="13" y="2" width="9" height="9" fill="#7FBA00"/><rect x="2" y="13" width="9" height="9" fill="#00A4EF"/><rect x="13" y="13" width="9" height="9" fill="#FFB900"/>',
  slack: '<rect x="10.4" y="2" width="3.2" height="8.4" rx="1.6" fill="#36C5F0"/><rect x="13.6" y="10.4" width="8.4" height="3.2" rx="1.6" fill="#2EB67D"/><rect x="10.4" y="13.6" width="3.2" height="8.4" rx="1.6" fill="#ECB22E"/><rect x="2" y="10.4" width="8.4" height="3.2" rx="1.6" fill="#E01E5A"/>',
  figma: '<path fill="#F24E1E" d="M8.5 2H12v6.7H8.5a3.35 3.35 0 1 1 0-6.7z"/><path fill="#FF7262" d="M12 2h3.5a3.35 3.35 0 1 1 0 6.7H12V2z"/><path fill="#A259FF" d="M12 8.7h3.5a3.35 3.35 0 1 1 0 6.7H12V8.7z"/><path fill="#1ABCFE" d="M8.5 8.7H12v6.7H8.5a3.35 3.35 0 1 1 0-6.7z"/><path fill="#0ACF83" d="M8.5 15.4H12v3.3a3.35 3.35 0 1 1-3.5-3.3z"/>',
  vercel: '<path fill="#FAFAFA" d="M12 3l10 17.5H2L12 3z"/>',
  linear: '<circle cx="12" cy="12" r="9.2" fill="none" stroke="#FAFAFA" stroke-width="1.7"/><path d="M4.6 14.6l4.8 4.8M4.1 11.2l8.7 8.7M5.1 7.8l11.1 11.1M7.6 5.1l11.3 11.3" stroke="#FAFAFA" stroke-width="1.5" stroke-linecap="round"/>',
  stripe: '<rect x="2" y="2" width="20" height="20" rx="5" fill="#635BFF"/><path fill="#fff" d="M12.3 10.2c-1.6-.5-2.2-.8-2.2-1.4 0-.5.4-.8 1.2-.8 1 0 2 .3 3 .8V6.3a8 8 0 0 0-3-.5c-2.5 0-4.2 1.3-4.2 3.3 0 2.2 1.7 3 4 3.7 1.6.5 2 .9 2 1.5s-.5 1-1.4 1c-1.1 0-2.4-.4-3.5-1v2.6c1.1.5 2.3.7 3.5.7 2.6 0 4.4-1.2 4.4-3.4 0-2.3-1.8-3.2-3.8-3.8z"/>',
  notion: '<rect x="2" y="2" width="20" height="20" rx="4" fill="#FAFAFA"/><path fill="#0A0A0A" d="M7 17V7l2.2-.3 5 7.6V7h2v10l-2 .3-5.2-7.9V17H7z"/>'
};

function gradFill(node, c1, c2) {
  node.fills = [{
    type: 'GRADIENT_LINEAR',
    gradientTransform: [[1, 0, 0], [0, 1, 0]],
    gradientStops: [
      { position: 0, color: { r: hex(c1).r, g: hex(c1).g, b: hex(c1).b, a: 1 } },
      { position: 1, color: { r: hex(c2).r, g: hex(c2).g, b: hex(c2).b, a: 1 } }
    ]
  }];
}

function brandGlyph(parent, name, x, y, size) {
  var body = BRAND[name] || BRAND.claude;
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 24 24">' + body + '</svg>';
  var n = figma.createNodeFromSvg(svg);
  parent.appendChild(n);
  n.x = x; n.y = y; n.name = 'brand/' + name;
  n.fills = []; n.clipsContent = false;
  return n;
}

function logoTile(parent, name, x, y, size, o) {
  o = o || {};
  var pal = {
    claude: ['#1B1411', '#3D2A20'],
    openai: ['#0F0F0F', '#2A2A2A'],
    github: ['#101010', '#262626'],
    google: ['#101010', '#262626'],
    slack: ['#101010', '#262626'],
    figma: ['#101010', '#262626'],
    linear: ['#101010', '#262626'],
    vercel: ['#0F0F0F', '#242424'],
    stripe: ['#12101F', '#2A2550'],
    notion: ['#101010', '#262626']
  };
  var p = pal[name] || ['#111111', '#262626'];
  var f = card(parent, x, y, size, size, { fill: o.fill || p[0], border: o.border || p[1], r: o.r === undefined ? Math.round(size * 0.27) : o.r });
  var gs = Math.round(size * 0.56);
  brandGlyph(f, name, Math.round((size - gs) / 2), Math.round((size - gs) / 2), gs);
  return f;
}

function avatarGrad(parent, x, y, size, initials, c1, c2, o) {
  o = o || {};
  var e = figma.createEllipse();
  parent.appendChild(e);
  e.x = x; e.y = y; e.resize(size, size);
  gradFill(e, c1 || '#5B7CFA', c2 || '#A855F7');
  e.strokes = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1, a: 0.14 } }];
  e.strokeWeight = 1; e.strokeAlign = 'INSIDE';
  var fs = o.fs || Math.round(size * 0.34);
  T(parent, x, y + Math.round((size - fs * 1.36) / 2) - 0.5, initials, { size: fs, fw: 'sb', color: '#FFFFFF', w: size, align: 'CENTER' });
  if (o.presence) {
    var d = Math.round(size * 0.3);
    if (d < 9) d = 9;
    circle(parent, x + size - d - 1, y + size - d - 1, d + 2, '#000000');
    circle(parent, x + size - d, y + size - d, d, o.presence);
  }
  return e;
}

ICONS['smartphone'] = '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>';
