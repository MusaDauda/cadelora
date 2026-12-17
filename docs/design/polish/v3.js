/* ===== Cadelora v3 polish runtime (App Chrome shell + normalization) ===== */
C.muted = '#8A8A8A';
C.ink2 = '#A6A6A6';
C.hair = '#1A1A1A';


function rgbHex(c){ if(!c) return ''; return [c.r,c.g,c.b].map(function(v){var s=Math.round(v*255).toString(16);return s.length<2?'0'+s:s;}).join('').toUpperCase(); }
function setFillHex(n, h, op){ n.fills=[{type:'SOLID',color:hex(h), opacity: op===undefined?1:op}]; }
function textHex(t){ if(t.fills && t.fills[0] && t.fills[0].type==='SOLID') return rgbHex(t.fills[0].color); return ''; }

/* ---------- App Chrome v3 ---------- */
function navRowV3(s, label, iconName, count, y, active) {
  var f = card(s, 8, y, 196, 32, { fill: active ? '#121212' : null, border: active ? '#242424' : false, r: 8 });
  if (active) { var bar = rect(f, 0, 9, 2, 14, C.ink); bar.cornerRadius = 1; }
  svgIcon(f, iconName, 11, 8, 16, active ? C.ink : '#8A8A8A');
  T(f, 36, 8, label, { size: 12.5, fw: active ? 'm' : 'r', color: active ? C.ink : C.ink2, lh: 16 });
  if (count) T(f, 0, 8.5, count, { size: 11, color: active ? C.ink2 : C.muted, w: 180, align: 'RIGHT', mono: true, lh: 15 });
  return f;
}
function sidebarV3(root, active) {
  var s = card(root, 0, 0, 212, 900, { fill: C.sunken, border: false, r: 0 });
  s.name = 'App Chrome / Sidebar';
  vline(s, 211, 0, 900, '#171717');
  brandMark(s, 16, 16, 24, C.ink);
  T(s, 47, 19.5, 'cadelora', { size: 15.5, fw: 'b', color: C.ink, ls: -0.35, lh: 19 });
  hline(s, 0, 55, 212, '#171717');
  T(s, 20, 73, 'Workspace', { size: 11, fw: 'sb', color: C.muted, ls: 0.8, lh: 16 });
  var items = [
    ['Runs', 'play-circle', '1,284'],
    ['Actions', 'alert-circle', '7'],
    ['Schedules', 'calendar', '9'],
    ['Batches', 'layers', '2'],
    ['Queues', 'list', '6'],
    ['Workers', 'server', '14'],
    ['Sandboxes', 'box', '3']
  ];
  var y = 96;
  for (var i = 0; i < items.length; i++) { navRowV3(s, items[i][0], items[i][1], items[i][2], y, active === items[i][0]); y += 34; }
  T(s, 20, y + 16, 'Manage', { size: 11, fw: 'sb', color: C.muted, ls: 0.8, lh: 16 });
  y += 38;
  var items2 = [['Notifications', 'bell', '3'], ['Usage & billing', 'credit-card', ''], ['Settings', 'sliders', '']];
  for (var j = 0; j < items2.length; j++) { navRowV3(s, items2[j][0], items2[j][1], items2[j][2], y, active === items2[j][0]); y += 34; }
  hline(s, 0, 792, 212, '#171717');
  var foot = [['Status', 'pulse'], ['Docs', 'book']];
  var fy = 806;
  for (var k = 0; k < foot.length; k++) {
    svgIcon(s, foot[k][1], 18, fy + 6, 16, C.ink2);
    var ft = T(s, 44, fy + 6, foot[k][0], { size: 12.5, color: C.ink2, lh: 16 });
    svgIcon(s, 'arrow-up-right', 44 + Math.round(ft.width) + 8, fy + 9, 11, C.muted);
    fy += 30;
  }
  svgIcon(s, 'moon', 18, fy + 6, 16, C.ink2);
  T(s, 44, fy + 6, 'Dark', { size: 12.5, color: C.ink2, lh: 16 });
  kb2(s, 160, fy + 4, '⌘L', { h: 20, size: 11, lh: 15, w: 30 });
  root.insertChild(0, s);
  return s;
}
function topbarV3(root, o) {
  o = o || {};
  var t = card(root, 212, 0, 1228, 56, { fill: C.bg, border: false, r: 0 });
  t.name = 'App Chrome / Topbar';
  hline(t, 0, 55, 1228, '#171717');
  var ws = o.ws || {};
  var wsbg = card(t, 24, 10, 174, 36, { fill: ws.active ? '#161616' : null, border: ws.active ? '#2C2C2C' : false, r: 8 });
  wsTile2(wsbg, 5, 5, 26, 'AP', '#4F6BED', '#8B5CF6', { fs: 9.5 });
  T(wsbg, 39, 10, 'Acme Production', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  svgIcon(wsbg, ws.active ? 'chevron-up' : 'chevron-down', 154, 11, 14, ws.active ? C.ink : C.muted);
  vline(t, 208, 16, 24, '#1F1F1F');
  var crumbs = o.crumbs || [{ label: 'Runs', icon: 'play-circle' }];
  var cx = 222;
  for (var i = 0; i < crumbs.length; i++) {
    var c = crumbs[i];
    var last = i === crumbs.length - 1;
    if (c.icon) { svgIcon(t, c.icon, cx, 20.5, 15, last ? C.ink2 : '#8A8A8A'); cx += 21; }
    var ct = T(t, cx, 20.5, c.label, { size: c.mono ? 12 : 12, fw: last ? 'sb' : 'r', color: last ? C.ink : C.ink2, mono: c.mono, lh: 16 });
    cx += Math.round(ct.width) + 9;
    if (!last) { svgIcon(t, 'chevron-right', cx, 22, 12, '#5E5E5E'); cx += 18; }
  }
  var sr = o.search || {};
  var sb = card(t, 612, 12, 284, 32, { fill: sr.active ? '#111111' : '#0A0A0A', border: sr.active ? '#3A3A3A' : '#1E1E1E', r: 8 });
  if (sr.focus) { var ring = card(t, 609, 9, 290, 38, { fill: null, border: C.focus, r: 10 }); ring.opacity = 0.4; }
  svgIcon(sb, 'search', 10, 8.5, 15, sr.active ? C.ink : C.muted);
  if (sr.text) {
    var st = T(sb, 32, 8, sr.text, { size: 12, fw: 'm', color: C.ink, lh: 16 });
    if (sr.caret) rect(sb, 32 + Math.round(st.width) + 2, 9, 1.5, 14, C.ink);
    kb2(sb, 240, 6, 'esc', { w: 34 });
  } else {
    T(sb, 32, 8, sr.placeholder || 'Search or jump to…', { size: 12, color: C.muted, lh: 16 });
    kb2(sb, 240, 6, '⌘K', { w: 34 });
  }
  var env = o.env || {};
  var ep = card(t, 904, 12, 156, 32, { fill: env.hover ? '#121212' : '#0A0A0A', border: env.hover ? '#242424' : '#1E1E1E', r: 8 });
  circle(ep, 8, 10, 12, C.success).opacity = 0.16;
  circle(ep, 11, 13, 6, C.success);
  T(ep, 24, 8, 'production', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  T(ep, 96, 8.5, 'US East', { size: 11, color: C.muted, lh: 15 });
  svgIcon(ep, 'chevron-down', 133, 9.5, 13, C.muted);
  iconBtn2(t, 1070, 12, 'help-circle', { state: o.helpState || 'idle' });
  var bell = o.bell || {};
  var bb = iconBtn2(t, 1110, 12, 'bell', { state: bell.active ? 'active' : 'idle' });
  if (bell.count) {
    var str = String(bell.count);
    var bw = str.length > 1 ? 22 : 19;
    var bdg = card(bb, 32 - bw, 0, bw, 18, { fill: C.ink, border: '#000000', r: 9, bw: 1.5 });
    T(bdg, 0, 1, str, { size: 11, fw: 'b', color: '#0A0A0A', w: bw, align: 'CENTER', lh: 16 });
  }
  vline(t, 1154, 16, 24, '#1F1F1F');
  var av = o.avatar || {};
  var ab = card(t, 1168, 12, 32, 32, { fill: av.active ? '#161616' : null, border: av.active ? '#2C2C2C' : false, r: 9 });
  avatar2(ab, 2, 2, 28, 'MO', '#5B7CFA', '#A855F7', { presence: C.success, fs: 10.5 });
  root.insertChild(1, t);
  return t;
}

function removeOldShell(root) {
  var kids = root.children.slice();
  kids.forEach(function (c) {
    if (c.type === 'FRAME' && c.x <= 1 && c.y <= 1 && Math.round(c.width) === 212 && Math.round(c.height) === 900) c.remove();
    else if (c.type === 'FRAME' && c.y <= 1 && c.height <= 48 && c.width >= 1200 && c.x >= 200 && c.x <= 220) c.remove();
    else if (c.type === 'RECTANGLE' && Math.abs(c.y - 46) <= 1 && c.height <= 2 && c.width >= 1200) c.remove();
  });
}
function isScrim(n) {
  return (n.width >= 1390 && n.height >= 800) || (n.height >= 850 && n.x >= 600 && n.width <= 700);
}
function replaceShell(root, active, crumbs) {
  var hadChrome = root.children.some(function (c) { return isChrome(c); });
  removeOldShell(root);
  if (hadChrome) { root.children.filter(function (c) { return isChrome(c); }).forEach(function (c) { c.remove(); }); }
  var kids = root.children.slice();
  var scrimIdx = -1;
  for (var i = 0; i < kids.length; i++) { if (isScrim(kids[i])) { scrimIdx = i; break; } }
  if (!hadChrome) {
    kids.forEach(function (c, idx) {
      var overlay = scrimIdx >= 0 && idx >= scrimIdx;
      if (overlay) return;
      if (c.y >= 56) c.y += 12;
    });
  }
  sidebarV3(root, active);
  topbarV3(root, { crumbs: crumbs, bell: { count: 3 } });
  // make sure scrim + overlay are still topmost
  if (scrimIdx >= 0) {
    var overlays = root.children.filter(function (c) { return c.name !== 'App Chrome / Sidebar' && c.name !== 'App Chrome / Topbar' && isScrim(c); });
    overlays.forEach(function (o) { root.appendChild(o); });
    // move any nodes that were after scrim and are not overlay (e.g. stray avatars) under the scrim
    var after = root.children.slice();
    var sIdx = -1;
    for (var j = 0; j < after.length; j++) { if (isScrim(after[j])) { sIdx = j; break; } }
    // find non-overlay nodes after first scrim: those with y>56 and small (stray labels) and not dialog/drawer
    for (var j = after.length - 1; j > sIdx; j--) {
      var n = after[j];
      if (isScrim(n)) continue;
      if (n.x < 600 && n.width < 500 && n.height < 120) {
        // stray content node; move before scrim
        var si = root.children.findIndex(function (c) { return isScrim(c); });
        root.insertChild(si, n);
      }
    }
  }
}
