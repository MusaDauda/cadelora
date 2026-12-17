/* ===== Cadelora v3 polish runtime (App Chrome shell + normalization) ===== */
C.muted = '#8A8A8A';
C.ink2 = '#A6A6A6';
C.hair = '#1A1A1A';
var EXTRA_ICONS = {
  'edit':'<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  'x-circle':'<circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/>',
  'minus-circle':'<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/>',
  'eye':'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  'zap':'<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
  'replay':'<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
  'grid':'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  'share':'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98"/>',
  'send':'<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>',
  'history':'<path d="M3 3v6h6"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L3 9"/><path d="M12 7v5l3 2"/>',
  'message':'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  'ban':'<circle cx="12" cy="12" r="10"/><path d="M4.93 4.93l14.14 14.14"/>',
  'scale':'<path d="M12 3v18M7 21h10M5 7l-3 6a3 3 0 0 0 6 0L5 7zM19 7l-3 6a3 3 0 0 0 6 0l-3-6zM5 7h14"/>',
  'file':'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
  'link':'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  'hard-drive':'<path d="M22 12H2M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><path d="M6 16h.01M10 16h.01"/>',
  'key':'<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3L21 2M16 7l3 3M14 9l2 2"/>',
  'terminal':'<path d="M4 17l6-5-6-5M12 19h8"/>',
  'info':'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  'lock':'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  'dot':'<circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
  'pause':'<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  'play':'<path d="M6 3l14 9-14 9V3z"/>',
  'users':'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  'download':'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  'upload':'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  'copy':'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  'trash':'<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',
  'shield':'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  'shield-check':'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
  'help-circle':'<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4"/><path d="M12 17h.01"/>',
  'alert-circle':'<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
  'alert-triangle':'<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
  'clock':'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  'refresh':'<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
  'check-circle':'<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/>',
  'loader':'<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>',
  'circle':'<circle cx="12" cy="12" r="10"/>',
  'more':'<circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
  'chevron-down':'<path d="M6 9l6 6 6-6"/>',
  'chevron-right':'<path d="M9 18l6-6-6-6"/>',
  'chevron-left':'<path d="M15 18l-6-6 6-6"/>',
  'chevron-up':'<path d="M6 15l6-6 6 6"/>',
  'arrow-left':'<path d="M19 12H5M11 6l-6 6 6 6"/>',
  'arrow-up-right':'<path d="M7 17L17 7M7 7h10v10"/>',
  'external-link':'<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14L21 3"/>',
  'mail':'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 6L2 7"/>',
  'globe':'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  'plus':'<path d="M12 5v14M5 12h14"/>',
  'minus':'<path d="M5 12h14"/>',
  'x':'<path d="M18 6L6 18M6 6l12 12"/>',
  'check':'<path d="M20 6L9 17l-5-5"/>',
  'box':'<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"/>',
  'archive':'<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4"/>',
  'file-text':'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  'search':'<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>',
  'bell':'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  'pulse':'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  'book':'<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  'sliders':'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  'credit-card':'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  'server':'<rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/><path d="M6 6.5h.01M6 17.5h.01"/>',
  'list':'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  'layers':'<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>',
  'calendar':'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  'play-circle':'<circle cx="12" cy="12" r="10"/><path d="M10 8l6 4-6 4V8z"/>',
  'sun':'<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>',
  'moon':'<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  'monitor':'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  'log-out':'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
  'chevrons-up-down':'<path d="M7 15l5 5 5-5M7 9l5-5 5 5"/>',
  'command':'<path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/>',
  'cpu':'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>'
};
EXTRA_ICONS['cpu']='<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>';
EXTRA_ICONS['chevronDown']=EXTRA_ICONS['chevron-down'];
EXTRA_ICONS['chevronRight']=EXTRA_ICONS['chevron-right'];
EXTRA_ICONS['alert']=EXTRA_ICONS['alert-triangle'];
EXTRA_ICONS['dots']=EXTRA_ICONS['more'];
EXTRA_ICONS['external']=EXTRA_ICONS['external-link'];
for (var k in EXTRA_ICONS) ICONS[k] = EXTRA_ICONS[k];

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
  removeOldShell(root);
  var kids = root.children.slice();
  var scrimIdx = -1;
  for (var i = 0; i < kids.length; i++) { if (isScrim(kids[i])) { scrimIdx = i; break; } }
  kids.forEach(function (c, idx) {
    var overlay = scrimIdx >= 0 && idx >= scrimIdx;
    if (overlay) return;
    if (c.y >= 56) c.y += 12;
  });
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
    // re-add real logo with original name
    var nm = (iconNode && iconNode.name) || '';
    ico = logoNode(n, nm.replace('logo/', ''), 0, 0, 14, '#FAFAFA');
    icoName = 'logo';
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
  normalizeChips(root);
  normalizeButtons(root);
  normalizeTabCounts(root);
}
