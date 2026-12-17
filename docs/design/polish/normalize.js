
/* ---------- content normalization ---------- */
function isChrome(n) { return n.name && n.name.indexOf('App Chrome') === 0; }
function eachContent(root, fn) {
  (function w(n) {
    if (isChrome(n)) return;
    fn(n);
    if (n.children) n.children.slice().forEach(w);
  })(root);
}
function normalizeColors(root) {
  var map = { '7A7A7A': '8A8A8A', '6E6E6E': '8A8A8A', '707070': '8A8A8A', '757575': '8A8A8A', '666666': '8A8A8A', '5E5E5E': '8A8A8A', '4A4A4A': '8A8A8A', '3D3D3D': '8A8A8A', '808080': '8A8A8A' };
  eachContent(root, function (n) {
    if (n.type !== 'TEXT') return;
    if (/disabled/i.test(n.name)) return;
    var h = textHex(n);
    if (map[h]) { var op = n.fills[0].opacity; setFillHex(n, map[h], op); }
  });
}
function normalizeType(root) {
  eachContent(root, function (n) {
    if (n.type !== 'TEXT') return;
    var fs = n.fontSize, fw = n.fontName.style;
    var ns = fs;
    if (fs < 11) ns = 11;
    else if (fs === 11.5) ns = 12;
    else if (fs === 12) ns = 12.5;
    else if (fs === 12.5) ns = 13;
    if (ns !== fs) { n.fontSize = ns; }
    // section titles: semibold/bold 12.5-14 -> 15
    if ((fw === 'Semi Bold' || fw === 'Bold') && fs >= 12.5 && fs <= 14.2 && n.characters.length <= 46) {
      n.fontSize = 15; n.lineHeight = { value: 22, unit: 'PIXELS' };
    }
    // KPI values: bold 18-22 -> 22/28 semibold
    if ((fw === 'Bold' || fw === 'Semi Bold') && fs >= 17.5 && fs <= 22.5 && n.characters.length <= 12) {
      n.fontSize = 22; n.fontName = FONT.sb; n.lineHeight = { value: 28, unit: 'PIXELS' };
      if (n.letterSpacing === undefined || n.letterSpacing.value === 0) n.letterSpacing = { value: -0.2, unit: 'PIXELS' };
    }
  });
}
function normalizeTitle(root) {
  var title = null, sub = null;
  root.children.forEach(function (c) {
    if (c.type !== 'TEXT') return;
    if (c.y < 130 && c.fontSize >= 18 && c.fontSize <= 26 && (!title || c.y < title.y)) title = c;
  });
  if (!title) return;
  var oldTitleY = title.y;
  title.fontName = FONT.sb;
  title.fontSize = 24;
  title.lineHeight = { value: 30, unit: 'PIXELS' };
  title.letterSpacing = { value: -0.4, unit: 'PIXELS' };
  title.y = oldTitleY;
  var ty = title.y;
  root.children.forEach(function (c) {
    if (c.type !== 'TEXT' || c === title) return;
    if (c.y > oldTitleY + 10 && c.y < oldTitleY + 48 && c.fontSize <= 14 && c.fontSize >= 11) {
      if (!sub || c.y < sub.y) sub = c;
    }
  });
  if (sub) {
    sub.fontSize = 13;
    sub.lineHeight = { value: 20, unit: 'PIXELS' };
    sub.y = ty + 32;
  }
}
function iconNameFrom(n) {
  var nm = (n.name || '').replace(/^icon[\/-]?/, '').replace(/^icon/, '');
  if (!nm) nm = 'dot';
  return ICONS[nm] ? nm : 'dot';
}
function isChipFrame(n) {
  if (n.type !== 'FRAME') return false;
  if (n.name && /^(chip-|chip\/|pill\/|status-|tag-)/.test(n.name)) return true;
  if (n.height >= 18 && n.height <= 24 && n.width <= 230 && n.cornerRadius >= 10 && n.children && n.children.length >= 1 && n.children.length <= 2) {
    var texts = n.children.filter(function (c) { return c.type === 'TEXT'; });
    if (texts.length !== 1) return false;
    var others = n.children.filter(function (c) { return c.type !== 'TEXT'; });
    if (others.length === 0) return true;
    if (others.length === 1 && /icon/i.test(others[0].name)) return true;
  }
  return false;
}
function rebuildChip(n) {
  var kids = n.children.slice();
  var label = kids.find(function (c) { return c.type === 'TEXT'; });
  if (!label) return;
  var iconNode = kids.find(function (c) { return c.type !== 'TEXT'; });
  var isLogo = iconNode && iconNode.name && iconNode.name.indexOf('logo/') === 0;
  var logoNm = iconNode ? iconNode.name : '';
  var ico = null, icoName = null;
  if (iconNode) {
    if (isLogo) icoName = 'logo';
    else icoName = iconNameFrom(iconNode);
    iconNode.remove();
  }
  var lc = textHex(label) || 'A6A6A6';
  var neutral = ['A6A6A6', '8A8A8A', 'FAFAFA', 'FFFFFF'].indexOf(lc) >= 0;
  var fill, border, color;
  if (neutral) { fill = '#141414'; border = '#2C2C2C'; color = (lc === 'FAFAFA' || lc === 'FFFFFF') ? '#FAFAFA' : '#A6A6A6'; }
  else { fill = mix(lc, '#0A0A0A', 0.12); border = mix(lc, '#0A0A0A', 0.30); color = '#' + lc; }
  var oldH = n.height, oldY = n.y;
  label.fontName = FONT.sb; label.fontSize = 11; label.lineHeight = { value: 16, unit: 'PIXELS' };
  setFillHex(label, color);
  label.textAutoResize = 'WIDTH_AND_HEIGHT';
  var gap = 6;
  var icoSize = 14;
  if (isLogo && icoName === 'logo') {
    ico = logoNode(n, logoNm.replace('logo/', ''), 0, 0, 14, '#FAFAFA');
  } else if (icoName) {
    ico = svgIcon(n, icoName, 0, 0, icoSize, color);
  }
  var contentW = (ico ? icoSize + gap : 0) + label.width;
  var padX = 10;
  var w = Math.ceil(contentW + padX * 2);
  n.fills = [{ type: 'SOLID', color: hex(fill) }];
  n.strokes = [{ type: 'SOLID', color: hex(border) }];
  n.strokeWeight = 1; n.strokeAlign = 'INSIDE';
  n.cornerRadius = 12;
  n.resize(w, 24);
  n.y = oldY - (24 - oldH) / 2;
  n.name = 'v3chip/' + label.characters;
  var startX = Math.round((w - contentW) / 2);
  if (ico) { ico.x = startX; ico.y = 5; }
  label.x = startX + (ico ? icoSize + gap : 0);
  label.y = 4;
}
function normalizeChips(root) {
  var list = [];
  eachContent(root, function (n) { if (isChipFrame(n)) list.push(n); });
  // outer first; skip chips nested inside chips
  list.forEach(function (n) {
    var p = n.parent, nested = false;
    while (p && p !== root) { if (list.indexOf(p) >= 0) { nested = true; break; } p = p.parent; }
    if (!nested) rebuildChip(n);
  });
}
function normalizeTabCounts(root) {
  eachContent(root, function (n) {
    if (n.type === 'FRAME' && n.name === 'Tab count' && n.children && n.children[0] && n.children[0].type === 'TEXT') {
      var t = n.children[0];
      t.fontName = FONT.sb; t.fontSize = 11; t.lineHeight = { value: 16, unit: 'PIXELS' };
      t.textAutoResize = 'WIDTH_AND_HEIGHT';
      var w = Math.max(22, Math.ceil(t.width) + 12);
      n.resize(w, 18); n.cornerRadius = 9;
      t.textAutoResize = 'NONE'; t.resize(w, 16); t.x = 0; t.y = 1; t.textAlignHorizontal = 'CENTER';
      n.y = n.y - 1;
    }
  });
}
function isButtonFrame(n) {
  if (n.type !== 'FRAME') return false;
  if (/^(btn|button)/i.test(n.name)) return true;
  if (n.height < 26 || n.height > 44) return false;
  if (!n.children || n.children.length < 1 || n.children.length > 2) return false;
  var texts = n.children.filter(function (c) { return c.type === 'TEXT'; });
  if (texts.length !== 1) return false;
  var t = texts[0];
  var others = n.children.filter(function (c) { return c.type !== 'TEXT'; });
  if (others.length > 1) return false;
  if (others.length === 1) {
    var ic = others[0];
    if (ic.x > n.width / 2) return false;
    if (!/icon/i.test(ic.name)) return false;
  }
  if (n.cornerRadius < 5 || n.cornerRadius > 12) return false;
  var left = t.x, right = n.width - (t.x + t.width);
  if (left < 6 || right < 6) return false;
  if (Math.abs(left - right) > Math.max(6, n.width * 0.1)) return false;
  // exclude inputs with dark inset fill + muted text left aligned
  return true;
}
function rebuildButton(n) {
  var h = n.height;
  var kids = n.children.slice();
  var label = kids.find(function (c) { return c.type === 'TEXT'; });
  var iconNode = kids.find(function (c) { return c.type !== 'TEXT'; });
  var icoName = null;
  if (iconNode) { icoName = iconNameFrom(iconNode); iconNode.remove(); }
  var size = h <= 28 ? 11.5 : (h >= 36 ? 13 : 12);
  var lh = h >= 36 ? 20 : 16;
  var iconSize = h <= 30 ? 14 : 16;
  var gap = h >= 36 ? 8 : 6;
  var color = textHex(label) || 'FAFAFA';
  label.fontName = FONT.sb; label.fontSize = size; label.lineHeight = { value: lh, unit: 'PIXELS' };
  label.textAutoResize = 'WIDTH_AND_HEIGHT';
  var ico = icoName ? svgIcon(n, icoName, 0, 0, iconSize, '#' + color) : null;
  var contentW = (ico ? iconSize + gap : 0) + label.width;
  if (contentW > n.width - 16) {
    var nw = Math.ceil(contentW + 28);
    var dx = (nw - n.width) / 2;
    n.x -= dx;
    n.resize(nw, h);
  }
  var startX = Math.round((n.width - contentW) / 2);
  if (ico) { ico.x = startX; ico.y = Math.round((h - iconSize) / 2); }
  label.x = startX + (ico ? iconSize + gap : 0);
  label.y = Math.round((h - lh) / 2);
  n.name = 'v3btn/' + label.characters;
}
function normalizeButtons(root) {
  var list = [];
  eachContent(root, function (n) { if (isButtonFrame(n)) list.push(n); });
  list.forEach(function (n) {
    var p = n.parent, nested = false;
    while (p && p !== root) { if (list.indexOf(p) >= 0) { nested = true; break; } p = p.parent; }
    if (!nested) rebuildButton(n);
  });
  // icon-only buttons: small square frames with one icon child
  eachContent(root, function (n) {
    if (n.type !== 'FRAME' || n.children.length !== 1) return;
    if (n.width < 24 || n.width > 40 || Math.abs(n.width - n.height) > 1) return;
    var c = n.children[0];
    if (c.type !== 'FRAME' || !/icon/i.test(c.name)) return;
    if (n.name && n.name.indexOf('v3') === 0) return;
    c.x = Math.round((n.width - c.width) / 2);
    c.y = Math.round((n.height - c.height) / 2);
  });
}
function normalizeContent(root) {
  normalizeColors(root);
  normalizeType(root);
  normalizeTitle(root);
  normalizeKPIs(root);
  normalizeChips(root);
  normalizeButtons(root);
  normalizeTabCounts(root);
  cleanGlyphs(root);
}

function normalizeKPIs(root) {
  root.children.forEach(function (c) {
    if (c.type !== 'FRAME') return;
    var texts = c.children.filter(function (t) { return t.type === 'TEXT'; });
    if (texts.length !== 3) return;
    if (!(c.height >= 62 && c.height <= 84 && c.width >= 210 && c.width <= 310)) return;
    texts.sort(function (a, b) { return a.y - b.y; });
    if (texts[0].fontSize > 12.5 || texts[1].fontSize < 17) return;
    c.resize(c.width, 80);
    texts[0].fontName = FONT.m; texts[0].fontSize = 11; texts[0].lineHeight = { value: 16, unit: 'PIXELS' }; texts[0].y = 10; setFillHex(texts[0], '8A8A8A');
    texts[1].fontName = FONT.sb; texts[1].fontSize = 22; texts[1].lineHeight = { value: 28, unit: 'PIXELS' }; texts[1].y = 27; texts[1].letterSpacing = { value: -0.2, unit: 'PIXELS' };
    texts[2].fontSize = 11; texts[2].lineHeight = { value: 16, unit: 'PIXELS' }; texts[2].y = 57; setFillHex(texts[2], '8A8A8A');
    c.children.forEach(function (ch) { if (ch.type === 'FRAME' && ch !== c && /v3chip|chip/.test(ch.name)) ch.y = 12; });
  });
}
function cleanGlyphs(root) {
  var targets = [];
  eachContent(root, function (n) { if (n.type === 'TEXT') targets.push(n); });
  targets.forEach(function (n) {
    if (!n.parent) return;
    var s = n.characters;
    var col = textHex(n) || '8A8A8A';
    var m;
    if ((m = s.match(/^←\s*(.*)$/))) {
      var ox = n.x;
      n.characters = m[1];
      n.x = ox + 20;
      var ic = svgIcon(n.parent, 'arrow-left', ox, n.y + Math.max(0, (n.height - 14) / 2), 14, col);
      ic.name = 'icon/arrow-left';
      return;
    }
    if ((m = s.match(/^(.*?)\s*(→|↗|›)$/))) {
      n.characters = m[1];
      var kind = m[2] === '↗' ? 'arrow-up-right' : 'chevron-right';
      var isz = m[2] === '↗' ? 12 : 13;
      if (n.textAlignHorizontal === 'RIGHT' && n.width > 300) {
        var oldW = n.width;
        n.resize(oldW - 16, n.height);
        svgIcon(n.parent, kind, n.x + oldW - 12, n.y + Math.max(0, (n.height - isz) / 2), isz, col);
      } else {
        svgIcon(n.parent, kind, n.x + n.width + 4, n.y + Math.max(0, (n.height - isz) / 2), isz, col);
      }
      return;
    }
    if ((m = s.match(/^(.*?)\s*▾$/))) {
      n.characters = m[1];
      var p = n.parent;
      if (p && p.type === 'FRAME' && p.width > n.width + 26 && p.height >= 26 && p.height <= 44) {
        n.x = 12;
        n.y = Math.round((p.height - 16) / 2);
        svgIcon(p, 'chevron-down', p.width - 24, Math.round((p.height - 13) / 2), 13, col);
      } else {
        svgIcon(p, 'chevron-down', n.x + n.width + 4, n.y + Math.max(0, (n.height - 13) / 2), 13, col);
      }
      return;
    }
    if (s.indexOf('🔒') >= 0) {
      n.characters = s.replace(/🔒\s*/g, '');
      svgIcon(n.parent, 'lock', n.x, n.y, 14, col);
    }
    if (s.indexOf('⋯') >= 0) {
      n.characters = s.replace(/\s*⋯\s*/g, '');
    }
    if (/^Page \d+ of \d+$/.test(n.characters)) { n.remove(); }
  });
}
