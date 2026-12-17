// Shared helpers for Cadelora Flow 02 screens CD-027..CD-036
const C = {
  bg: '#000000', card: '#0A0A0A', sunken: '#050505', ink: '#FAFAFA', ink2: '#A6A6A6',
  muted: '#7A7A7A', hairline: '#1A1A1A', strong: '#2C2C2C', success: '#4CC38A',
  failed: '#F87171', retry: '#E8B84A', running: '#8FB4E8', unknown: '#A8A0B8',
  cancelled: '#8A8A8A', focus: '#8AB4F8'
};

const CHIP = {
  success: { bg: '#0E1B15', st: '#1F4D38', fg: '#4CC38A' },
  failed: { bg: '#1D1213', st: '#5A2A2A', fg: '#F87171' },
  retry: { bg: '#1C1810', st: '#5A4618', fg: '#E8B84A' },
  running: { bg: '#111823', st: '#2C4466', fg: '#8FB4E8' },
  unknown: { bg: '#17161C', st: '#3B3747', fg: '#A8A0B8' },
  cancelled: { bg: '#151515', st: '#333333', fg: '#8A8A8A' },
  neutral: { bg: '#0A0A0A', st: '#2C2C2C', fg: '#A6A6A6' },
  neutralStrong: { bg: '#151515', st: '#333333', fg: '#A6A6A6' }
};

function rgb(hex) {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.substring(0, 2), 16) / 255,
    g: parseInt(h.substring(2, 4), 16) / 255,
    b: parseInt(h.substring(4, 6), 16) / 255
  };
}

function solid(hex, opacity) {
  const f = { type: 'SOLID', color: rgb(hex) };
  if (opacity !== undefined && opacity < 1) f.opacity = opacity;
  return f;
}

function box(parent, name, x, y, w, h, opts) {
  opts = opts || {};
  const f = figma.createFrame();
  f.name = name;
  f.resize(w, h);
  f.x = x; f.y = y;
  f.fills = opts.fill ? [solid(opts.fill, opts.fillOpacity)] : [];
  if (opts.stroke) {
    f.strokes = [solid(opts.stroke)];
    f.strokeWeight = 1;
    f.strokeAlign = 'INSIDE';
  } else {
    f.strokes = [];
  }
  if (opts.r) f.cornerRadius = opts.r;
  f.clipsContent = !!opts.clip;
  if (opts.opacity !== undefined) f.opacity = opts.opacity;
  if (opts.shadow) {
    f.effects = [{
      type: 'DROP_SHADOW', visible: true, blendMode: 'NORMAL',
      color: { r: 0, g: 0, b: 0, a: 0.65 },
      offset: { x: 0, y: 16 }, radius: 40, spread: 0
    }];
  }
  parent.appendChild(f);
  return f;
}

function txt(parent, name, x, y, str, size, style, color, opts) {
  opts = opts || {};
  const t = figma.createText();
  t.name = name;
  t.fontName = { family: opts.mono ? 'JetBrains Mono' : 'Inter', style: style };
  t.fontSize = size;
  if (opts.ls !== undefined) t.letterSpacing = { unit: 'PIXELS', value: opts.ls };
  if (opts.lh) t.lineHeight = { unit: 'PERCENT', value: opts.lh };
  t.characters = str;
  t.fills = [solid(color, opts.opacity)];
  if (opts.w) {
    t.textAutoResize = 'NONE';
    t.resize(opts.w, opts.h || Math.ceil(size * 1.4));
    if (opts.align) t.textAlignHorizontal = opts.align;
  }
  parent.appendChild(t);
  t.x = x; t.y = y;
  return t;
}

function para(parent, name, x, y, w, str, size, style, color, lhPct, opts) {
  opts = opts || {};
  const t = figma.createText();
  t.name = name;
  t.fontName = { family: opts.mono ? 'JetBrains Mono' : 'Inter', style: style };
  t.fontSize = size;
  t.lineHeight = { unit: 'PERCENT', value: lhPct || 150 };
  t.characters = str;
  t.fills = [solid(color, opts.opacity)];
  if (opts.ls !== undefined) t.letterSpacing = { unit: 'PIXELS', value: opts.ls };
  t.resize(w, Math.ceil(size * (lhPct || 150) / 100));
  t.textAutoResize = 'HEIGHT';
  parent.appendChild(t);
  t.x = x; t.y = y;
  return t;
}

function chip(parent, x, y, label, key, opts) {
  opts = opts || {};
  const m = CHIP[key] || CHIP.neutral;
  const f = box(parent, 'Chip', x, y, 10, opts.h || 22, { fill: m.bg, stroke: m.st, r: 99 });
  const t = txt(f, 'Label', 0, 0, label, opts.size || 10.5, 'Semi Bold', opts.fg || m.fg);
  const padX = opts.padX !== undefined ? opts.padX : 10;
  const w = opts.w || Math.round(t.width + padX * 2);
  f.resize(w, opts.h || 22);
  t.x = padX;
  t.y = Math.round(((opts.h || 22) - t.height) / 2);
  return f;
}

function button(parent, x, y, w, h, label, variant, opts) {
  opts = opts || {};
  let fill = C.card, stroke = C.strong, fg = C.ink;
  if (variant === 'primary') { fill = C.ink; stroke = null; fg = '#0A0A0A'; }
  else if (variant === 'danger') { fill = C.failed; stroke = null; fg = '#0A0A0A'; }
  else if (variant === 'dangerOutline') { fill = C.card; stroke = '#5A2A2A'; fg = C.failed; }
  else if (variant === 'muted') { fill = C.card; stroke = C.hairline; fg = C.muted; }
  else if (variant === 'ghost') { fill = null; stroke = null; fg = opts.fg || C.ink2; }
  else if (variant === 'active') { fill = '#151515'; stroke = C.strong; fg = C.ink; }
  const f = box(parent, 'Button', x, y, w, h, { fill: fill, stroke: stroke, r: opts.r || 7 });
  const t = txt(f, 'Label', 0, 0, label, opts.size || 12, opts.style || 'Semi Bold', fg);
  if (opts.align === 'left') {
    t.x = 12;
  } else {
    t.x = Math.round((w - t.width) / 2);
  }
  t.y = Math.round((h - t.height) / 2);
  return f;
}

function vec(parent, x, y, d, color, sw, fillColor) {
  const v = figma.createVector();
  v.vectorPaths = [{ windingRule: 'NONE', data: d }];
  if (fillColor) {
    v.fills = [solid(fillColor)];
  } else {
    v.fills = [];
  }
  if (color) {
    v.strokes = [solid(color)];
    v.strokeWeight = sw || 1.25;
    v.strokeCap = 'ROUND';
    v.strokeJoin = 'ROUND';
  } else {
    v.strokes = [];
  }
  parent.appendChild(v);
  v.x = x; v.y = y;
  return v;
}

const SIDEBAR_ICONS = {
  runs: [
    { x: 1.875, y: 1.875, d: 'M 11.25 5.625 C 11.25 8.7316 8.7316 11.25 5.625 11.25 C 2.5184 11.25 0 8.7316 0 5.625 C 0 2.5184 2.5184 0 5.625 0 C 8.7316 0 11.25 2.5184 11.25 5.625 Z' },
    { x: 6.25, y: 5.3125, d: 'M 0 0 L 3.4375 2.1875 L 0 4.375 L 0 0 Z' }
  ],
  schedules: [
    { x: 1.875, y: 3.125, d: 'M 1.875 0 L 9.375 0 C 10.4105 0 11.25 0.8395 11.25 1.875 L 11.25 8.125 C 11.25 9.1605 10.4105 10 9.375 10 L 1.875 10 C 0.8395 10 0 9.1605 0 8.125 L 0 1.875 C 0 0.8395 0.8395 0 1.875 0 Z' },
    { x: 1.875, y: 1.875, d: 'M 3.125 0 L 3.125 2.5 M 8.125 0 L 8.125 2.5 M 0 4.375 L 11.25 4.375' }
  ],
  batches: [
    { x: 1.875, y: 1.875, d: 'M 5.625 0 L 11.25 3.125 L 5.625 6.25 L 0 3.125 L 5.625 0 Z' },
    { x: 1.875, y: 8.125, d: 'M 0 0 L 5.625 3.125 L 11.25 0' }
  ],
  queues: [
    { x: 2.5, y: 4.375, d: 'M 0 0 L 10 0 M 0 3.125 L 10 3.125 M 0 6.25 L 6.25 6.25' }
  ],
  workers: [
    { x: 2.5, y: 2.5, d: 'M 1.25 0 L 8.75 0 C 9.4404 0 10 0.5596 10 1.25 L 10 3.125 C 10 3.8154 9.4404 4.375 8.75 4.375 L 1.25 4.375 C 0.5596 4.375 0 3.8154 0 3.125 L 0 1.25 C 0 0.5596 0.5596 0 1.25 0 Z' },
    { x: 2.5, y: 8.125, d: 'M 1.25 0 L 8.75 0 C 9.4404 0 10 0.5596 10 1.25 L 10 3.125 C 10 3.8154 9.4404 4.375 8.75 4.375 L 1.25 4.375 C 0.5596 4.375 0 3.8154 0 3.125 L 0 1.25 C 0 0.5596 0.5596 0 1.25 0 Z' },
    { x: 5, y: 4.6875, d: 'M 0 0 L 0.006 0 M 0 5.625 L 0.006 5.625' }
  ],
  usage: [
    { x: 1.875, y: 3.125, d: 'M 1.875 0 L 9.375 0 C 10.4105 0 11.25 0.8395 11.25 1.875 L 11.25 6.875 C 11.25 7.9105 10.4105 8.75 9.375 8.75 L 1.875 8.75 C 0.8395 8.75 0 7.9105 0 6.875 L 0 1.875 C 0 0.8395 0.8395 0 1.875 0 Z' },
    { x: 1.875, y: 6.25, d: 'M 0 0 L 11.25 0 M 2.5 3.125 L 4.375 3.125' }
  ],
  settings: [
    { x: 2.5, y: 4.375, d: 'M 0 0 L 6.25 0 M 8.75 0 L 10 0 M 0 6.25 L 1.25 6.25 M 3.75 6.25 L 10 6.25' },
    { x: 8.75, y: 3.125, d: 'M 2.5 1.25 C 2.5 1.9404 1.9404 2.5 1.25 2.5 C 0.5596 2.5 0 1.9404 0 1.25 C 0 0.5596 0.5596 0 1.25 0 C 1.9404 0 2.5 0.5596 2.5 1.25 Z' },
    { x: 3.75, y: 9.375, d: 'M 2.5 1.25 C 2.5 1.9404 1.9404 2.5 1.25 2.5 C 0.5596 2.5 0 1.9404 0 1.25 C 0 0.5596 0.5596 0 1.25 0 C 1.9404 0 2.5 0.5596 2.5 1.25 Z' }
  ],
  status: [
    { x: 1.875, y: 3.75, d: 'M 0 3.75 L 2.5 3.75 L 3.75 0 L 6.25 7.5 L 7.5 3.75 L 11.25 3.75' }
  ],
  docs: [
    { x: 2.5, y: 1.875, d: 'M 0 1.25 C 0 0.9185 0.1317 0.6005 0.3661 0.3661 C 0.6005 0.1317 0.9185 0 1.25 0 L 9.375 0 L 9.375 10 L 1.25 10 C 0.9185 10 0.6005 10.1317 0.3661 10.3661 C 0.1317 10.6005 0 10.9185 0 11.25 L 0 1.25 Z' },
    { x: 5, y: 4.375, d: 'M 0 0 L 4.375 0' }
  ]
};

function drawIcon(parent, key, color) {
  const list = SIDEBAR_ICONS[key] || [];
  for (let i = 0; i < list.length; i++) {
    vec(parent, list[i].x, list[i].y, list[i].d, color, 1.25);
  }
}

function buildSidebar(f) {
  const s = box(f, 'Sidebar', 0, 0, 212, 900, { fill: C.sunken });
  box(s, 'Sidebar hairline', 211, 0, 1, 900, { fill: C.hairline });

  // logo
  const logo = box(s, 'Logo', 16, 16, 18, 18, {});
  vec(logo, 2.8, 3.0, 'M 11.08 2.81 C 10.39 1.71 9.36 0.86 8.14 0.4 C 6.93 -0.07 5.59 -0.13 4.34 0.23 C 3.09 0.59 1.99 1.35 1.21 2.39 C 0.42 3.43 0 4.7 0 6 C 0 7.3 0.42 8.57 1.21 9.61 C 1.99 10.65 3.09 11.41 4.34 11.77 C 5.59 12.13 6.93 12.07 8.14 11.6 C 9.36 11.14 10.39 10.29 11.08 9.19', C.ink, 1.875);
  const dot = figma.createEllipse();
  dot.name = 'Logo node';
  dot.resize(2.7, 2.7);
  dot.fills = [solid(C.ink)];
  logo.appendChild(dot);
  dot.x = 12.5; dot.y = 7.65;
  txt(s, 'Wordmark', 40, 14, 'cadelora', 14, 'Bold', C.ink);

  // workspace switcher
  const ws = box(s, 'Workspace switcher', 12, 48, 188, 32, { fill: C.card, stroke: C.hairline, r: 7 });
  txt(ws, 'Workspace', 10, 8, 'Acme Production', 12, 'Semi Bold', C.ink);
  txt(ws, 'Caret', 166, 8, '▾', 11, 'Regular', C.muted);

  // nav
  const navItems = [
    { key: 'runs', label: 'Runs', count: '1,284', active: true, y: 90 },
    { key: 'schedules', label: 'Schedules', count: '9', y: 129 },
    { key: 'batches', label: 'Batches', count: '2', y: 161 },
    { key: 'queues', label: 'Queues', count: '6', y: 193 },
    { key: 'workers', label: 'Workers', count: '14', y: 225 }
  ];
  for (let i = 0; i < navItems.length; i++) {
    const it = navItems[i];
    if (it.active) {
      const a = box(s, 'Nav active', 12, it.y, 188, 30, { fill: C.card, stroke: C.hairline, r: 6 });
      const ic = box(a, 'Icon', 10, 7, 15, 15, {});
      drawIcon(ic, it.key, C.ink);
      txt(a, 'Label', 32, 7, it.label, 12.5, 'Semi Bold', C.ink);
      txt(a, 'Count', 148, 8, it.count, 10.5, 'Regular', C.muted);
    } else {
      const ic = box(s, 'Icon', 22, it.y, 15, 15, {});
      drawIcon(ic, it.key, C.muted);
      txt(s, 'Label ' + it.label, 44, it.y, it.label, 12.5, 'Medium', C.ink2);
      txt(s, 'Count ' + it.label, 160, it.y + 1, it.count, 10.5, 'Regular', C.muted);
    }
  }

  txt(s, 'Section', 22, 266, 'WORKSPACE', 10, 'Semi Bold', C.muted, { ls: 1.2 });
  const icU = box(s, 'Icon usage', 22, 295, 15, 15, {});
  drawIcon(icU, 'usage', C.muted);
  txt(s, 'Usage & billing', 44, 295, 'Usage & billing', 12.5, 'Medium', C.ink2);
  const icS = box(s, 'Icon settings', 22, 327, 15, 15, {});
  drawIcon(icS, 'settings', C.muted);
  txt(s, 'Settings', 44, 327, 'Settings', 12.5, 'Medium', C.ink2);

  box(s, 'Footer hairline', 12, 784, 188, 1, { fill: C.hairline });
  const icSt = box(s, 'Icon status', 22, 802, 15, 15, {});
  drawIcon(icSt, 'status', C.muted);
  txt(s, 'Status link', 44, 802, 'Status ↗', 12, 'Medium', C.ink2);
  const icD = box(s, 'Icon docs', 22, 832, 15, 15, {});
  drawIcon(icD, 'docs', C.muted);
  txt(s, 'Docs link', 44, 832, 'Docs ↗', 12, 'Medium', C.ink2);
  txt(s, 'Theme toggle', 44, 862, '◐  Light', 12, 'Medium', C.muted);
}

function buildTopbar(f, crumbs) {
  const t = box(f, 'Topbar', 213, 0, 1227, 46, { fill: C.bg });
  box(f, 'Topbar hairline', 212, 46, 1228, 1, { fill: C.hairline });
  let x = 236;
  for (let i = 0; i < crumbs.length; i++) {
    const last = i === crumbs.length - 1;
    const node = txt(t, 'Crumb ' + crumbs[i], x, 15, crumbs[i], 12, last ? 'Semi Bold' : 'Regular', last ? C.ink : C.muted);
    x += node.width + 10;
    if (!last) {
      const sl = txt(t, 'Crumb sep', x, 15, '/', 12, 'Regular', C.hairline);
      x += sl.width + 10;
    }
  }
  // search
  const sf = box(t, 'QuickFind', 687, 9, 280, 28, { fill: C.card, stroke: C.hairline, r: 7 });
  txt(sf, 'Placeholder', 10, 7, 'Search runs, queues, workers…', 11.5, 'Regular', C.muted);
  txt(sf, 'Shortcut', 246, 7, '⌘K', 10, 'Regular', C.muted, { mono: true });
  // env pill
  const env = box(t, 'Environment', 979, 9, 96, 28, { fill: C.card, stroke: C.hairline, r: 6 });
  const dot = figma.createEllipse();
  dot.name = 'Env dot';
  dot.resize(6, 6);
  dot.fills = [solid(C.success)];
  env.appendChild(dot);
  dot.x = 10; dot.y = 11;
  txt(env, 'Env label', 22, 7, 'production ▾', 11, 'Medium', C.ink2);
  // bell
  const bell = box(t, 'Notifications', 1083, 9, 28, 28, { fill: C.card, stroke: C.hairline, r: 6 });
  const bic = box(bell, 'Bell icon', 6, 6, 15, 15, {});
  vec(bic, 2, 1, 'M 11 8.5 L 11 5.5 C 11 3.6 9.6 2 7.75 2 C 5.9 2 4.5 3.6 4.5 5.5 L 4.5 8.5 L 3.2 10 L 12.3 10 Z', C.ink2, 1.25);
  vec(bic, 6.5, 11.5, 'M 0 0 L 2.5 0', C.ink2, 1.25);
  // avatar
  const av = box(t, 'Avatar', 1123, 9, 28, 28, { fill: C.ink, r: 99 });
  txt(av, 'Initials', 7, 6, 'MO', 10, 'Bold', '#0A0A0A');
}

function shell(page, num, name, crumbs) {
  const f = figma.createFrame();
  f.name = name;
  f.resize(1440, 900);
  f.x = (num - 17) * 1500;
  f.y = 0;
  f.fills = [solid(C.bg)];
  f.clipsContent = true;
  page.appendChild(f);
  buildSidebar(f);
  buildTopbar(f, crumbs || ['Acme Production', 'Runs']);
  return f;
}

// Run detail header, stat strip, attempts card, tabs
function runChrome(f, cfg) {
  // back row
  txt(f, 'Back', 236, 64, '← Runs', 11.5, 'Semi Bold', C.ink2);
  txt(f, 'Back sep', 292, 64, '/', 11.5, 'Regular', C.muted);
  txt(f, 'Run id crumb', 306, 64, cfg.runId, 11.5, 'Regular', C.muted, { mono: true });

  // header
  chip(f, 236, 88, cfg.statusLabel, cfg.statusKey);
  const rid = txt(f, 'Run id', 328, 92, cfg.runId, 14, 'Regular', C.ink, { mono: true });
  chip(f, Math.round(328 + rid.width + 18), 88, cfg.liveLabel, cfg.liveKey || 'neutral');

  // actions (right aligned to 1412)
  const actions = cfg.actions || [];
  let total = 0;
  for (let i = 0; i < actions.length; i++) total += actions[i].w + (i ? 10 : 0);
  let ax = 1412 - total;
  for (let i = 0; i < actions.length; i++) {
    const a = actions[i];
    button(f, ax, 86, a.w, 30, a.label, a.variant);
    ax += a.w + 10;
  }

  // meta line
  txt(f, 'Meta', 236, 126, cfg.meta, 11.5, 'Regular', C.muted);

  // stat strip
  const stats = cfg.stats || [];
  for (let i = 0; i < stats.length; i++) {
    const x = 236 + i * 138;
    const c = box(f, 'Stat ' + stats[i].label, x, 152, 130, 52, { fill: C.card, stroke: C.hairline, r: 8 });
    txt(c, 'Label', 12, 9, stats[i].label, 9.5, 'Semi Bold', C.muted, { ls: 0.6 });
    txt(c, 'Value', 12, 24, stats[i].value, 12.5, 'Semi Bold', C.ink);
  }

  // attempts card
  const one = cfg.mode === 'one';
  const cardH = one ? 160 : 232;
  const card = box(f, 'Attempts', 236, 220, 820, cardH, { fill: C.card, stroke: C.hairline, r: 10 });
  txt(card, 'Title', 16, 14, 'Attempts', 12, 'Semi Bold', C.ink);
  if (cfg.attemptsSubtitle) {
    const st = txt(card, 'Subtitle', 0, 15, cfg.attemptsSubtitle, 10.5, 'Regular', C.muted);
    st.x = Math.round(820 - 16 - st.width);
  }
  const rows = cfg.attempts || [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const ry = one ? 44 : 44 + i * 72;
    const row = box(card, 'Attempt row ' + (i + 1), 12, ry, 796, 66, { fill: C.sunken, stroke: C.hairline, r: 9 });
    txt(row, 'Attempt label', 14, 14, r.label, 10.5, 'Semi Bold', C.muted, { ls: 0.4 });
    txt(row, 'Title', 84, 10, r.title, 12, 'Semi Bold', C.ink);
    txt(row, 'Sub', 84, 30, r.sub, 11, 'Regular', C.muted);
    const ch = chip(row, 0, 22, r.chipLabel, r.chipKey);
    ch.x = Math.round(796 - 12 - ch.width);
  }
  if (cfg.attemptNote) {
    const nt = txt(card, 'More attempts', 16, 188, cfg.attemptNote, 10.5, 'Regular', C.ink2);
  }
  if (cfg.fence) {
    txt(card, 'Fence line', 16, one ? 130 : 206, cfg.fence, 10.5, 'Regular', C.muted, { mono: true });
  }

  // tabs
  const tabsY = one ? 400 : 470;
  const tabX = { Summary: 236, Logs: 320, Payload: 368, Events: 438, Artifacts: 498, Advanced: 568 };
  const tabs = cfg.tabs || ['Summary', 'Logs', 'Payload', 'Events', 'Artifacts', 'Advanced'];
  for (let i = 0; i < tabs.length; i++) {
    const name = tabs[i];
    const active = name === cfg.activeTab;
    const label = name === 'Artifacts' ? 'Files' : name;
    const t = txt(f, 'Tab ' + name, tabX[name], tabsY, label, 11.5, active ? 'Semi Bold' : 'Medium', active ? C.ink : C.muted);
    if (active) {
      box(f, 'Tab indicator', tabX[name], tabsY + 20, Math.round(t.width), 3, { fill: C.ink, r: 2 });
    }
  }
  box(f, 'Tab hairline', 236, tabsY + 22, 820, 1, { fill: C.hairline });
  return tabsY + 32;
}

// Right column cards
function provenanceCard(f, y, d) {
  const c = box(f, 'Provenance', 1076, y, 336, d.h || 180, { fill: C.card, stroke: C.hairline, r: 10 });
  txt(c, 'Heading', 14, 14, 'PROVENANCE', 9.5, 'Semi Bold', C.muted, { ls: 1 });
  const rows = d.rows || [];
  let ry = 42;
  for (let i = 0; i < rows.length; i++) {
    txt(c, 'Label ' + i, 14, ry, rows[i].label, 10.5, 'Regular', C.muted);
    txt(c, 'Value ' + i, 14, ry + 16, rows[i].value, 11, rows[i].mono ? 'Regular' : 'Regular', rows[i].strong ? C.ink : C.ink2, { mono: rows[i].mono });
    ry += 46;
  }
  return c;
}

function quotaCard(f, y, d) {
  const c = box(f, 'QuotaGuard', 1076, y, 336, 150, { fill: C.card, stroke: C.hairline, r: 10 });
  txt(c, 'Heading', 14, 14, d.heading || 'USAGE LIMIT', 9.5, 'Semi Bold', C.muted, { ls: 1 });
  txt(c, 'Quota label', 14, 42, 'Usage impact', 10.5, 'Regular', C.muted);
  txt(c, 'Quota value', 14, 58, d.impact, 11, 'Regular', C.ink2);
  box(c, 'Divider', 14, 86, 308, 1, { fill: C.hairline });
  txt(c, 'Limit label', 14, 100, 'Spend limit', 10.5, 'Regular', C.muted);
  txt(c, 'Limit value', 14, 116, d.limit, 11, 'Regular', C.ink2);
  return c;
}

function activityCard(f, y, h, items) {
  const c = box(f, 'Activity', 1076, y, 336, h, { fill: C.card, stroke: C.hairline, r: 10 });
  txt(c, 'Heading', 14, 14, 'ACTIVITY', 9.5, 'Semi Bold', C.muted, { ls: 1 });
  const step = items.length > 4 ? 54 : 60;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const iy = 44 + i * step;
    const dot = figma.createEllipse();
    dot.name = 'Dot';
    dot.resize(7, 7);
    dot.fills = [solid(it.color || C.running)];
    c.appendChild(dot);
    dot.x = 16; dot.y = iy + 4;
    txt(c, 'Title ' + i, 34, iy, it.title, 11, 'Medium', C.ink);
    txt(c, 'Sub ' + i, 34, iy + 18, it.sub, 10, 'Regular', C.muted);
  }
  return c;
}

// Dim overlay for dialogs / drawers
function scrim(f, w, h, opacity) {
  return box(f, 'Scrim', 0, 0, w || 1440, h || 900, { fill: '#000000', fillOpacity: opacity || 0.72 });
}

function sectionLabel(parent, x, y, label) {
  return txt(parent, label, x, y, label, 9.5, 'Semi Bold', C.muted, { ls: 0.9 });
}
