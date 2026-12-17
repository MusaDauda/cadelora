/* ---------- post-pass layout fixes ---------- */
function topAncestor(n, root) { var p = n; while (p.parent && p.parent !== root) p = p.parent; return p; }
function findText(root, str, exact) {
  var res = null;
  eachContent(root, function (n) { if (!res && n.type === 'TEXT' && (exact === false ? n.characters.indexOf(str) >= 0 : n.characters === str)) res = n; });
  return res;
}
function findAllText(root, str, exact) {
  var out = [];
  eachContent(root, function (n) { if (n.type === 'TEXT' && (exact === false ? n.characters.indexOf(str) >= 0 : n.characters === str)) out.push(n); });
  return out;
}
function removeBtn(root, label) {
  var t = findText(root, label, true); if (!t) return false;
  var p = t.parent;
  if (p && p.type === 'FRAME' && p.parent && p.height <= 44 && p.width <= 280 && (p.name.indexOf('v3btn') === 0 || p.name.indexOf('btn') === 0)) { p.remove(); return true; }
  t.remove(); return true;
}
function btnStyle(root, label, variant) {
  var t = findText(root, label, true); if (!t || !t.parent || t.parent.type !== 'FRAME') return false;
  var p = t.parent;
  var bg = '#0A0A0A', bd = '#2C2C2C', fg = '#FAFAFA';
  if (variant === 'primary') { bg = '#FAFAFA'; bd = '#FAFAFA'; fg = '#0A0A0A'; }
  else if (variant === 'ghost') { bg = null; bd = false; fg = '#A6A6A6'; }
  else if (variant === 'danger') { bg = '#1A1011'; bd = '#6E3535'; fg = '#F87171'; }
  else if (variant === 'disabled') { bg = '#111111'; bd = '#1F1F1F'; fg = '#5E5E5E'; }
  p.fills = bg ? [{ type: 'SOLID', color: hex(bg) }] : [];
  p.strokes = bd ? [{ type: 'SOLID', color: hex(bd) }] : [];
  p.strokeWeight = 1; p.strokeAlign = 'INSIDE';
  t.fills = [{ type: 'SOLID', color: hex(fg) }];
  var ic = p.children.find(function (c) { return c.type === 'FRAME' && /icon/i.test(c.name); });
  if (ic) { var nm = ic.name.replace('icon/', ''); var ix = ic.x, iy = ic.y, isz = ic.width; ic.remove(); svgIcon(p, nm, ix, iy, isz, fg); }
  return true;
}
function fixHeaderChips(root) {
  var title = null;
  root.children.forEach(function (c) { if (c.type === 'TEXT' && c.y < 130 && c.fontSize >= 22 && c.fontSize <= 26 && (!title || c.y < title.y)) title = c; });
  if (!title) return;
  var right = title.x + title.width + 12;
  root.children.forEach(function (c) {
    if (c === title || c.type !== 'FRAME') return;
    if (c.y >= title.y - 12 && c.y <= title.y + 14 && c.x >= title.x && c.x < right + 40 && c.width < 320 && c.height <= 30) { if (c.x < right) c.x = right; right = c.x + c.width + 8; }
  });
}
function fixSubtitleCollision(root) {
  var sub = null;
  root.children.forEach(function (c) { if (c.type === 'TEXT' && c.y < 160 && c.fontSize === 13 && c.lineHeight && c.lineHeight.value === 20 && (!sub || c.y < sub.y)) sub = c; });
  if (!sub) return;
  var limit = sub.y + 28;
  root.children.forEach(function (c) { if (c !== sub && c.type !== 'TEXT' && c.y >= sub.y - 2 && c.y < limit && c.height <= 44 && c.x >= 230) c.y = limit; });
}
function fixTabCounts(root) {
  var texts = root.children.filter(function (c) { return c.type === 'TEXT' && c.y > 120 && c.y < 420; });
  root.children.forEach(function (c) {
    if (c.type === 'FRAME' && c.name === 'Tab count') {
      var left = texts.filter(function (t) { return Math.abs(t.y - (c.y + 1)) <= 6 && t.x + t.width <= c.x + 6 && t.x > c.x - 260; });
      if (left.length) { left.sort(function (a, b) { return b.x - a.x; }); var t = left[0]; c.x = t.x + t.width + 7; c.y = t.y + (t.height - c.height) / 2; }
    }
  });
  root.children.forEach(function (c) {
    if (c.type === 'RECTANGLE' && c.name === 'tab-underline') {
      var cands = texts.filter(function (t) { return t.y < c.y && c.y - t.y <= 36 && Math.abs(t.x - c.x) <= 40; });
      if (cands.length) { var t = cands[0]; t.textAutoResize = 'WIDTH_AND_HEIGHT'; c.x = t.x; c.y = t.y + t.height + 5; c.resize(t.width, 2); }
    }
  });
}
function setTabs(root, items, active, findLabel, gap, size) {
  var ft = findText(root, findLabel, true);
  if (!ft) return false;
  var y = ft.y;
  root.children.slice().forEach(function (c) {
    if (c.type === 'TEXT' && Math.abs(c.y - y) <= 5 && c.x >= 230 && c.x < 1300 && c.fontSize <= 14.5) c.remove();
    else if (c.type === 'RECTANGLE' && c.name === 'tab-underline') c.remove();
    else if ((c.type === 'RECTANGLE' || c.type === 'FRAME') && Math.abs(c.y - (y + 24)) <= 2 && c.height <= 2 && c.width >= 1000 && c.x >= 230) c.remove();
  });
  var x = 236; gap = gap || 20; size = size || 12;
  items.forEach(function (lab) {
    var on = lab === active;
    var t = T(root, x, y, lab, { size: size, fw: on ? 'sb' : 'm', color: on ? C.ink : C.muted, lh: 16 });
    var tw = Math.round(t.width);
    if (on) { var ul = rect(root, x, y + 24, tw, 2, C.ink); ul.name = 'tab-underline'; }
    x += tw + gap;
  });
  var div = hline(root, 236, y + 25, 1176, C.hair); div.name = 'tabs-divider';
  return true;
}
var SETTINGS_TABS = ['General', 'Members', 'Roles', 'API keys', 'Webhooks', 'AI access', 'AI assistant', 'Approvals', 'Storage', 'Sandboxes', 'Customer portal', 'Compliance', 'Audit log', 'SSO', 'Data & privacy'];
var BILLING_TABS = ['Usage', 'Invoices', 'Spend limits', 'Sandbox usage', 'Payment'];
var SCHEDULE_TABS = ['Overview', 'Upcoming runs', 'Run history', 'Missed runs', 'Versions', 'Settings'];
function removeTopByText(root, str) {
  var t = findText(root, str, true); if (!t) return false;
  var top = topAncestor(t, root); if (top && top !== t) { top.remove(); return true; }
  return false;
}
