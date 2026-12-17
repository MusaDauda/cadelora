/* Flow 01 onboarding CD-011..CD-016 — align header/progress treatment with CD-009/CD-010 */
var FONTS = [
  { family: 'Inter', style: 'Regular' }, { family: 'Inter', style: 'Medium' },
  { family: 'Inter', style: 'Semi Bold' }, { family: 'Inter', style: 'Bold' },
  { family: 'JetBrains Mono', style: 'Regular' }
];
for (var fi = 0; fi < FONTS.length; fi++) { try { await figma.loadFontAsync(FONTS[fi]); } catch (e) {} }

var INK = '#FAFAFA', INK2 = '#A6A6A6', MUTED = '#7A7A7A', HAIR = '#1A1A1A', STRONG = '#2C2C2C', CARD = '#0A0A0A', SUNKEN = '#050505';
var SUCCESS = '#4CC38A', SUCCESS_BG = '#0E1B15', SUCCESS_ST = '#1F4D38';
function rgb(h) { h = h.replace('#', ''); return { r: parseInt(h.substring(0, 2), 16) / 255, g: parseInt(h.substring(2, 4), 16) / 255, b: parseInt(h.substring(4, 6), 16) / 255 }; }
function fill(n, h) { n.fills = h ? [{ type: 'SOLID', color: rgb(h) }] : []; }
function stroke(n, h, w) { n.strokes = h ? [{ type: 'SOLID', color: rgb(h) }] : []; if (h) { n.strokeWeight = w || 1; n.strokeAlign = 'INSIDE'; } }
function mkText(parent, str, x, y, size, style, color, opts) {
  opts = opts || {};
  var t = figma.createText();
  t.fontName = { family: opts.mono ? 'JetBrains Mono' : 'Inter', style: style };
  t.fontSize = size;
  t.characters = str;
  fill(t, color);
  if (opts.ls !== undefined) t.letterSpacing = { unit: 'PIXELS', value: opts.ls };
  if (opts.lh !== undefined) t.lineHeight = { unit: 'PIXELS', value: opts.lh };
  if (opts.underline) t.textDecoration = 'UNDERLINE';
  parent.appendChild(t);
  if (opts.w !== undefined) {
    t.textAutoResize = 'HEIGHT';
    t.resize(opts.w, opts.lh || Math.ceil(size * 1.4));
    if (opts.align) t.textAlignHorizontal = opts.align;
  } else {
    t.textAutoResize = 'WIDTH_AND_HEIGHT';
  }
  t.x = x; t.y = y;
  return t;
}
function mkRect(parent, x, y, w, h, color, r) {
  var f = figma.createFrame();
  f.name = 'rule';
  f.resize(w, h);
  fill(f, color);
  f.strokes = [];
  if (r) f.cornerRadius = r;
  parent.appendChild(f);
  f.x = x; f.y = y;
  return f;
}
var ICON_SVG = {
  check: '<path d="M4 12l5 5L20 7"/>',
  mark: '<path d="M37 15.5A16 16 0 1 0 37 32.5" stroke-width="4.8"/><circle cx="37" cy="24" r="3.4" fill="#FAFAFA" stroke="none"/>'
};
function mkIcon(parent, name, x, y, size, color) {
  var body = ICON_SVG[name] || ICON_SVG.check;
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>';
  if (name === 'mark') svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 48 48" fill="none" stroke="' + color + '" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>';
  var n = figma.createNodeFromSvg(svg);
  n.name = 'icon/' + name;
  parent.appendChild(n);
  n.x = x; n.y = y;
  n.fills = [];
  return n;
}
function styleText(t, size, style, color, opts) {
  opts = opts || {};
  t.fontName = { family: opts.mono ? 'JetBrains Mono' : 'Inter', style: style };
  t.fontSize = size;
  fill(t, color);
  if (opts.ls !== undefined) t.letterSpacing = { unit: 'PIXELS', value: opts.ls };
  if (opts.lh !== undefined) t.lineHeight = { unit: 'PIXELS', value: opts.lh };
  if (opts.underline) t.textDecoration = 'UNDERLINE';
}

var page = figma.root.children.find(function (p) { return p.name === '03 - Flow 01: Auth, SSO, MFA & Onboarding'; });
await figma.setCurrentPageAsync(page);

var STEP_META = {
  'CD-011': { n: 1, active: 0, eyebrow: 'STEP 1 OF 5 · API KEY' },
  'CD-012': { n: 2, active: 1, eyebrow: 'STEP 2 OF 5 · FIRST RUN' },
  'CD-013': { n: 3, active: 2, eyebrow: 'STEP 3 OF 5 · WORKER' },
  'CD-014': { n: 4, active: 3, eyebrow: 'STEP 4 OF 5 · LIVE RUN' },
  'CD-015': { n: 5, active: 4, eyebrow: 'STEP 5 OF 5 · WEBHOOK' },
  'CD-016': { n: 5, active: 5, eyebrow: 'STEP 5 OF 5 · COMPLETE' }
};
STEP_META['CD-013'].eyebrow = 'STEP 3 OF 5 · WORKER';

function refineTopbar(f, meta, linkLabel, helperLabel) {
  // brand mark -> match CD-009 24px mark at 40,18 and wordmark 19 Bold ls -0.5
  var oldMark = f.children.find(function (c) { return c.type === 'FRAME' && c.width === 22 && c.height === 22; });
  if (oldMark) oldMark.remove();
  var mark = mkIcon(f, 'mark', 40, 18, 24, INK);
  mark.name = 'cadelora-mark';
  var word = f.children.find(function (c) { return c.type === 'TEXT' && c.characters === 'cadelora'; });
  if (word) { styleText(word, 19, 'Bold', INK, { ls: -0.5 }); word.x = 72; word.y = 19; }

  // helper pair top-right, aligned to right margin 40 (auth helperTop style)
  var oldLink = f.children.find(function (c) { return c.type === 'TEXT' && (c.characters === 'Skip setup' || c.characters === 'Go to Runs'); });
  if (oldLink) oldLink.remove();
  var link = mkText(f, linkLabel, 0, 20, 13, 'Semi Bold', INK, { underline: true });
  link.x = 1400 - link.width;
  var helper = mkText(f, helperLabel, 0, 20, 13, 'Regular', INK2);
  helper.x = link.x - 10 - helper.width;
}

function refineSidebar(s, activeIdx, doneCount) {
  var texts = s.children.filter(function (c) { return c.type === 'TEXT'; });
  var eyebrow = texts.find(function (t) { return t.characters === 'GET STARTED'; });
  if (eyebrow) styleText(eyebrow, 11, 'Semi Bold', MUTED, { ls: 1.3 });
  var title = texts.find(function (t) { return t.characters === 'Set up Cadelora'; });
  if (title) { styleText(title, 20, 'Semi Bold', INK, { ls: -0.3 }); title.y = 116; }
  var sub = texts.find(function (t) { return t.characters.indexOf('5 steps') === 0; });
  if (sub) { styleText(sub, 12, 'Regular', MUTED); sub.y = 146; }

  // progress bar + count
  var frac = mkText(s, doneCount + ' of 5 complete', 0, 146, 11, 'Regular', MUTED);
  frac.x = 272 - frac.width;
  mkRect(s, 28, 172, 244, 2, HAIR, 1);
  if (doneCount > 0) mkRect(s, 28, 172, Math.round(244 * doneCount / 5), 2, INK, 1);

  // step rows: 5 circles at y = 201 + 54*i, labels at x=62
  var circles = s.children.filter(function (c) { return c.type === 'FRAME' && c.width === 22 && c.height === 22; })
    .sort(function (a, b) { return a.y - b.y; });
  var labels = s.children.filter(function (c) { return c.type === 'TEXT' && c.x === 62; })
    .sort(function (a, b) { return a.y - b.y; });
  for (var i = 0; i < circles.length; i++) {
    var c = circles[i];
    var num = c.children.find(function (k) { return k.type === 'TEXT'; });
    if (i < activeIdx) {
      fill(c, SUCCESS_BG); stroke(c, SUCCESS_ST, 1);
      if (num) num.remove();
      if (!c.children.some(function (k) { return k.name === 'icon/check'; })) mkIcon(c, 'check', 5, 5, 12, SUCCESS);
    } else if (i === activeIdx) {
      fill(c, INK); stroke(c, null);
      if (num) styleText(num, 11, 'Bold', CARD);
    } else {
      fill(c, CARD); stroke(c, STRONG, 1);
      if (num) styleText(num, 11, 'Semi Bold', MUTED);
    }
    if (labels[i]) {
      if (i === activeIdx) styleText(labels[i], 13, 'Semi Bold', INK);
      else if (i < activeIdx) styleText(labels[i], 13, 'Regular', INK2);
      else styleText(labels[i], 13, 'Regular', MUTED);
    }
    if (i < circles.length - 1) {
      // subtle connector between circles
      var con = mkRect(s, 38.5, c.y + 24, 1, 28, HAIR);
      s.insertChild(3, con);
    }
  }

  // footer help link -> auth link style (ink2 + underline)
  var help = texts.find(function (t) { return t.characters.indexOf('Need a hand') === 0; });
  if (help) help.remove();
  var lead = mkText(s, 'Need a hand?', 28, 840, 12, 'Regular', MUTED);
  mkText(s, 'Read the quickstart guide', 28 + lead.width + 6, 840, 12, 'Medium', INK2, { underline: true });
}

function refineCardHeader(card, meta, isComplete) {
  var kids = card.children.slice();
  var title = kids.find(function (c) { return c.type === 'TEXT' && c.y < 60; });
  var sub = kids.find(function (c) { return c.type === 'TEXT' && c !== title && c.y < 90; });
  var others = kids.filter(function (c) { return c !== title && c !== sub; });

  var shift = isComplete ? 20 : 24;
  for (var i = 0; i < others.length; i++) others[i].y += shift;

  if (isComplete) {
    // eyebrow above title, below icon tile (icon ends at 84)
    var eb = mkText(card, meta.eyebrow, 28, 96, 11, 'Semi Bold', MUTED, { ls: 1.3 });
    card.insertChild(1, eb);
    if (title) { styleText(title, 28, 'Semi Bold', INK, { ls: -0.5, lh: 34 }); title.y = 114; }
    if (sub) {
      styleText(sub, 14, 'Regular', INK2, { lh: 21 });
      sub.textAutoResize = 'HEIGHT';
      sub.resize(520, 21);
      sub.x = 28; sub.y = 156;
    }
  } else {
    var eb2 = mkText(card, meta.eyebrow, 28, 18, 11, 'Semi Bold', MUTED, { ls: 1.3 });
    card.insertChild(0, eb2);
    if (title) { styleText(title, 28, 'Semi Bold', INK, { ls: -0.5, lh: 34 }); title.y = 38; }
    if (sub) {
      styleText(sub, 14, 'Regular', INK2, { lh: 21 });
      sub.textAutoResize = 'HEIGHT';
      sub.resize(520, 21);
      sub.x = 28; sub.y = 80;
    }
  }
  // complete screen footer link style
  if (isComplete) {
    var guide = card.children.find(function (c) { return c.type === 'TEXT' && c.characters.indexOf('Read the 5-minute guide') === 0; });
    if (guide) { styleText(guide, 12, 'Medium', INK2, { underline: true }); }
  }
}

var report = [];
for (var key in STEP_META) {
  var meta = STEP_META[key];
  var f = page.children.find(function (c) { return c.name.indexOf(key) === 0; });
  if (!f) { report.push(key + ': MISSING'); continue; }
  var isComplete = key === 'CD-016';
  refineTopbar(f, meta, isComplete ? 'Go to Runs' : 'Skip setup', isComplete ? 'All 5 steps complete' : ('Step ' + meta.n + ' of 5'));
  var card = f.children.find(function (c) { return c.type === 'FRAME' && c.width === 600; });
  if (!isComplete) {
    var side = f.children.find(function (c) { return c.type === 'FRAME' && c.width === 300; });
    if (side) refineSidebar(side, meta.active, meta.active);
  }
  if (card) refineCardHeader(card, meta, isComplete);
  report.push(key + ': ok');
}
return report.join(' | ') + ' | children=' + page.children.length;
