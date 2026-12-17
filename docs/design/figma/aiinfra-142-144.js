/* CD-142, CD-143, CD-144 — AI & Infrastructure (page 15), plain-English copy */
await loadFonts();

var page = figma.root.children.find(function (p) { return p.name === '15 - AI & Infrastructure'; });
if (!page) { page = figma.createPage(); page.name = '15 - AI & Infrastructure'; }
await figma.setCurrentPageAsync(page);

var AI_TABS = ['General', 'Members', 'Roles', 'API keys', 'Webhooks', 'AI connections', 'Approval policies', 'Storage & artifacts', 'Audit log', 'SSO', 'Data & privacy'];
function settingsTabsX(root, active) {
  var x = 236;
  for (var i = 0; i < AI_TABS.length; i++) {
    var lab = AI_TABS[i];
    var w = Math.round(lab.length * 6.1 + 30);
    var on = lab === active;
    T(root, x + 15, 122, lab, { size: 12, fw: on ? 'm' : 'r', color: on ? C.ink : C.ink2 });
    if (on) rect(root, x + 15, 143, w - 30, 2, C.ink);
    x += w;
  }
  hline(root, 236, 146, 1176, C.hair);
}
function headX(root, title, sub, buttons) {
  T(root, 236, 62, title, { size: 19, fw: 'b', color: C.ink, ls: -0.2 });
  if (sub) T(root, 236, 89, sub, { size: 12, color: C.muted, w: 880 });
  if (buttons) {
    var total = 0;
    for (var i = 0; i < buttons.length; i++) total += buttons[i].w + (i ? 10 : 0);
    var bx = 1412 - total;
    for (var j = 0; j < buttons.length; j++) {
      var b = buttons[j];
      btn(root, bx, 66, b.label, { v: b.v || 'secondary', w: b.w, h: 30, size: 11.5, icon: b.icon });
      bx += b.w + 10;
    }
  }
}
function tagChip(parent, x, y, label, color, o) {
  o = o || {};
  var size = o.size || 10, h = o.h || 22;
  var factor = o.mono ? 0.62 : 0.56;
  var w = o.w || Math.round(label.length * size * factor + 18 + (o.icon ? 13 : 0));
  var f = card(parent, x, y, w, h, { fill: o.fill || C.sunken, border: o.border || C.hair, r: o.r === undefined ? 6 : o.r });
  if (o.icon) svgIcon(f, o.icon, 7, Math.round((h - 11) / 2), 11, o.color || C.muted);
  T(f, o.icon ? 21 : 9, Math.round((h - size * 1.36) / 2) - 0.5, label, { size: size, mono: !!o.mono, color: color || C.ink2 });
  return f;
}
function bar(parent, x, y, w, h, pct, color) {
  rect(parent, x, y, w, h, C.hair, { r: h / 2 });
  if (pct > 0) rect(parent, x, y, Math.max(2, Math.round(w * pct)), h, color || C.ink, { r: h / 2 });
}
function sectionTitle(parent, label, y) {
  T(parent, 16, y === undefined ? 12 : y, label, { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
}
function rowKV(parent, x, y, w, label, value, mono) {
  T(parent, x, y, label, { size: 10.5, color: C.muted });
  T(parent, x + 132, y - 0.5, value, { size: 11, color: C.ink2, mono: !!mono });
}
function fieldCol(parent, x, y, label, value, mono, w) {
  T(parent, x, y, label, { size: 10, color: C.muted });
  T(parent, x, y + 15, value, { size: 11.5, color: C.ink, mono: !!mono, w: w || 240 });
}

/* ============================ CD-142 · AI connections ============================ */
(function build142() {
  var root = newScreen(page, 'CD-142 · AI connections', 0);
  sidebar(root, 'Settings');
  topbar(root, ['Acme Production', 'Settings', 'AI connections']);
  headX(root, 'AI connections', 'Apps and agents that can work in Acme Production.', [
    { label: 'Audit log', w: 108, icon: 'external-link' },
    { label: 'Add connection', w: 150, v: 'primary', icon: 'plus' }
  ]);
  settingsTabsX(root, 'AI connections');

  metric(root, 236, 164, 285, 'ACTIVE CONNECTIONS', '4', '1 CLI access · 3 sign-ins', { h: 76 });
  metric(root, 533, 164, 285, 'ACTIONS · 24H', '1,284', '0 errors · 7 blocked by policy', { h: 76 });
  metric(root, 830, 164, 285, 'BLOCKED BY POLICY · 24H', '7', '4 missing permission · 3 need approval', { h: 76 });
  metric(root, 1127, 164, 285, 'PENDING APPROVALS', '2', 'oldest expires in 1 min', { h: 76 });

  /* Policy mode card */
  var pol = card(root, 236, 258, 820, 110, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(pol, 'WORKSPACE POLICY');
  T(pol, 384, 14, 'Applies to all connections unless changed', { size: 10.5, color: C.muted, w: 420, align: 'RIGHT' });
  var modes = [
    ['Read only', 'View runs and queues'],
    ['Standard', 'Safe changes, ask first'],
    ['Strict', 'Ask for every change'],
    ['Trusted', 'Auto-approve allowed tasks']
  ];
  for (var m = 0; m < modes.length; m++) {
    var mx = 16 + m * 199;
    var sel = modes[m][0] === 'Standard';
    var mc = card(pol, mx, 42, 191, 54, { fill: sel ? '#141414' : C.sunken, border: sel ? C.ink : C.hair, r: 8 });
    T(mc, 12, 9, modes[m][0], { size: 11.5, fw: 'sb', color: sel ? C.ink : C.ink2 });
    T(mc, 12, 28, modes[m][1], { size: 10, color: sel ? C.ink2 : C.muted });
    if (sel) svgIcon(mc, 'check', 191 - 24, 10, 12, C.success);
  }

  /* Connections table */
  var tbl = card(root, 236, 380, 820, 444, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(tbl, 'CONNECTED APPS & AGENTS');
  T(tbl, 584, 14, '4 active · sorted by last used', { size: 10.5, color: C.muted, w: 220, align: 'RIGHT' });
  rect(tbl, 0, 40, 820, 26, C.sunken);
  hline(tbl, 0, 66, 820, C.hair);
  var heads = [['APP', 16], ['WORKSPACE', 172], ['PERMISSIONS', 274], ['POLICY', 430], ['LAST USED', 524], ['ACCESS KEY', 602], ['', 730]];
  for (var h = 0; h < heads.length; h++) T(tbl, heads[h][1], 47, heads[h][0], { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6 });
  var rows = [
    { icon: 'message', name: 'Claude Desktop', sub: 'claude.ai · Sign-in', ws: 'Acme Production', scopes: 'View runs\nRun tasks · +1', mode: 'Standard', tone: 'success', used: '2 min ago', tok: 'cdlr_ai_7f3c…9a2e' },
    { icon: 'command', name: 'ChatGPT', sub: 'chatgpt.com · Sign-in', ws: 'Acme Production', scopes: 'View runs\nRun batches', mode: 'Standard', tone: 'success', used: '1 hr ago', tok: 'cdlr_ai_2b81…c4d0' },
    { icon: 'terminal', name: 'Cursor', sub: 'cursor.sh · Sign-in', ws: 'Acme Production', scopes: 'View runs\nView queues', mode: 'Read only', tone: 'running', used: 'Yesterday', tok: 'conn_91ac…' },
    { icon: 'terminal', name: 'Codex CLI', sub: 'CLI access · tbk_ai', ws: 'Acme Production', scopes: 'View runs\nReplay runs', mode: 'Strict', tone: 'retry', used: '3 days ago', tok: 'cdlr_ai_9d07…1f6b' },
    { icon: 'globe', name: 'Gemini CLI', sub: 'CLI access · tbk_ai', ws: 'Acme Production', scopes: 'View runs\nView usage', mode: 'Read only', tone: 'running', used: 'Never', tok: 'cdlr_ai_4c22…e8a1' }
  ];
  for (var r = 0; r < rows.length; r++) {
    var d = rows[r], ry = 66 + r * 66;
    var tile = card(tbl, 16, ry + 19, 28, 28, { fill: '#141414', border: C.strong, r: 7 });
    svgIcon(tile, d.icon, 7, 7, 14, C.ink2);
    T(tbl, 52, ry + 14, d.name, { size: 12, fw: 'sb', color: C.ink });
    T(tbl, 52, ry + 32, d.sub, { size: 10.5, color: C.muted });
    T(tbl, 172, ry + 25, d.ws, { size: 11, color: C.ink2 });
    T(tbl, 274, ry + 16, d.scopes, { size: 10.5, color: C.ink2, lh: 14 });
    chip(tbl, 430, ry + 22, d.mode, C[d.tone], null, { h: 22, size: 10 });
    T(tbl, 524, ry + 25, d.used, { size: 10.5, color: C.ink2 });
    T(tbl, 602, ry + 25, d.tok, { size: 10, mono: true, color: C.ink2 });
    btn(tbl, 738, ry + 20, 'Revoke', { v: 'danger', w: 66, h: 26, size: 10.5, pad: 10 });
    hline(tbl, 16, ry + 65, 788, C.hair);
  }
  hline(tbl, 0, 396, 820, C.hair);
  T(tbl, 16, 413, '5 of 5 shown · no billing, admin, or delete access', { size: 10.5, color: C.muted });
  var auditLink = T(tbl, 0, 413, 'Open audit log →', { size: 10.5, fw: 'm', color: C.ink2 });
  auditLink.x = 804 - auditLink.width;

  /* Add connection */
  var add = card(root, 1076, 258, 336, 370, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(add, 'ADD CONNECTION');
  T(add, 16, 32, 'Connect an app or agent to Acme Production.', { size: 10.5, color: C.muted, w: 300, lh: 15 });
  var providers = [
    ['message', 'Claude', 'Sign in with Claude'],
    ['command', 'ChatGPT', 'Sign in with ChatGPT'],
    ['terminal', 'Codex', 'Access key'],
    ['edit', 'Cursor', 'Sign in with Cursor'],
    ['globe', 'Gemini', 'Access key']
  ];
  for (var p = 0; p < providers.length; p++) {
    var py = 66 + p * 54;
    var pt = card(add, 16, py + 12, 30, 30, { fill: '#141414', border: C.strong, r: 8 });
    svgIcon(pt, providers[p][0], 8, 8, 14, C.ink2);
    T(add, 58, py + 10, providers[p][1], { size: 12.5, fw: 'sb', color: C.ink });
    T(add, 58, py + 27, providers[p][2], { size: 10.5, color: C.muted });
    svgIcon(add, 'chevron-right', 304, py + 20, 14, C.muted);
    if (p < providers.length - 1) hline(add, 16, py + 54, 304, C.hair);
  }
  T(add, 16, 344, 'Each connection gets one workspace and limited permissions.', { size: 10, color: C.muted, w: 300 });

  /* Audit & safety */
  var safe = card(root, 1076, 640, 336, 184, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(safe, 'AUDIT & SAFETY');
  var notes = [
    ['shield-check', C.success, 'Every action is logged — allowed, blocked, or waiting.'],
    ['refresh', C.ink2, 'Revoking a connection cancels future access immediately.'],
    ['lock', C.ink2, 'Agents can never access billing, admin, or delete tools.']
  ];
  for (var n = 0; n < notes.length; n++) {
    svgIcon(safe, notes[n][0], 16, 42 + n * 34, 14, notes[n][1]);
    T(safe, 40, 41 + n * 34, notes[n][2], { size: 11, color: C.ink2, w: 276, lh: 15 });
  }
  T(safe, 16, 148, 'Open audit log →', { size: 11.5, fw: 'm', color: C.ink });
  T(safe, 16, 166, 'Policy docs ↗', { size: 10.5, color: C.muted });
})();

/* ============================ CD-143 · Claude Desktop connection ============================ */
(function build143() {
  var root = newScreen(page, 'CD-143 · Claude Desktop connection', 1500);
  sidebar(root, 'Settings');
  topbar(root, ['Acme Production', 'Settings', 'AI connections', 'Claude Desktop']);

  T(root, 236, 62, '← AI connections', { size: 11.5, fw: 'sb', color: C.ink2 });
  T(root, 352, 62, '/', { size: 11.5, color: C.muted });
  T(root, 366, 62, 'Claude Desktop', { size: 11.5, color: C.muted });

  var ht = card(root, 236, 86, 36, 36, { fill: '#141414', border: C.strong, r: 9 });
  svgIcon(ht, 'message', 10, 10, 16, C.ink2);
  T(root, 284, 88, 'Claude Desktop', { size: 19, fw: 'b', color: C.ink, ls: -0.2 });
  chip(root, 452, 92, 'Connected', C.success, 'check', { h: 22, size: 10 });
  chip(root, 556, 92, 'Sign-in', C.running, 'shield', { h: 22, size: 10 });
  btn(root, 1220, 86, 'Copy ID', { v: 'secondary', w: 86, h: 30, size: 11.5 });
  btn(root, 1316, 86, 'Revoke all', { v: 'danger', w: 96, h: 30, size: 11.5, icon: 'x' });
  T(root, 236, 130, 'conn_01933a12  ·  Acme Production  ·  approved by ada@acme.dev  ·  last used 2 min ago', { size: 11, color: C.muted, w: 1176 });

  /* Connection details */
  var idc = card(root, 236, 160, 820, 104, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(idc, 'CONNECTION DETAILS');
  fieldCol(idc, 16, 38, 'App', 'Claude Desktop');
  fieldCol(idc, 280, 38, 'App ID', 'claude.ai', true, 240);
  fieldCol(idc, 544, 38, 'Access ID', 'conn_01933a12', true);
  fieldCol(idc, 16, 70, 'Workspace', 'Acme Production');
  fieldCol(idc, 280, 70, 'Approved by', 'ada@acme.dev · owner');
  fieldCol(idc, 544, 70, 'Created', 'Nov 18, 2026 · 10:42 UTC');

  /* Access & security */
  var og = card(root, 236, 276, 820, 120, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(og, 'ACCESS & SECURITY');
  fieldCol(og, 16, 38, 'Sign-in', 'Secure browser sign-in');
  fieldCol(og, 280, 38, 'Access key', 'Valid for 15 minutes');
  fieldCol(og, 544, 38, 'Renewal', 'Rotates every 30 days');
  fieldCol(og, 16, 72, 'Permissions', 'Limited by role and policy');
  fieldCol(og, 280, 72, 'Revoked', 'Takes effect immediately');
  fieldCol(og, 544, 72, 'Last used', '2 min ago');
  T(og, 16, 103, 'Advanced setup: https://api.cadelora.dev/ai', { size: 9, mono: true, color: C.muted });

  /* Permission matrix */
  var sm = card(root, 236, 408, 820, 252, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(sm, 'PERMISSIONS');
  T(sm, 380, 14, 'Granted = requested, limited by role and policy', { size: 10, color: C.muted, w: 424, align: 'RIGHT' });
  rect(sm, 0, 40, 820, 24, C.sunken);
  hline(sm, 0, 64, 820, C.hair);
  var scHeads = [['PERMISSION', 16], ['ALLOWS', 200], ['REQUESTED', 468], ['GRANTED', 566], ['ROLE LIMIT', 660]];
  for (var sh = 0; sh < scHeads.length; sh++) T(sm, scHeads[sh][1], 46, scHeads[sh][0], { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6 });
  var scopes = [
    ['View runs', 'See runs and their status', true, true, 'Viewer'],
    ['Run tasks', 'Start new runs', true, true, 'Developer'],
    ['View run results', 'Read run output', true, false, 'Developer'],
    ['Replay runs', 'Retry failed runs', true, false, 'Operator'],
    ['View schedules', 'See schedules', true, true, 'Viewer'],
    ['Create schedules', 'Add or edit schedules', true, false, 'Developer'],
    ['Run batches', 'Start batch runs', true, true, 'Developer'],
    ['View usage', 'See usage and limits', true, true, 'Viewer']
  ];
  for (var s = 0; s < scopes.length; s++) {
    var sy = 64 + s * 23;
    var sc = scopes[s];
    if (s % 2 === 1) rect(sm, 0, sy, 820, 23, '#070707');
    T(sm, 16, sy + 5, sc[0], { size: 10.5, fw: 'm', color: C.ink });
    T(sm, 200, sy + 5, sc[1], { size: 10.5, color: C.ink2 });
    T(sm, 468, sy + 4, sc[2] ? '✓' : '–', { size: 11, fw: 'm', color: sc[2] ? C.success : C.muted });
    T(sm, 566, sy + 4, sc[3] ? '✓' : '–', { size: 11, fw: 'm', color: sc[3] ? C.success : C.muted });
    T(sm, 660, sy + 5, sc[4], { size: 10.5, color: C.muted });
    if (s < scopes.length - 1) hline(sm, 16, sy + 23, 788, '#101010');
  }

  /* Allowed actions */
  var at = card(root, 236, 672, 820, 180, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(at, 'ALLOWED ACTIONS · 9 OF 12');
  T(at, 440, 14, 'Hidden actions are not shown to the AI app', { size: 10, color: C.muted, w: 364, align: 'RIGHT' });
  var tools1 = [
    ['View queues', 'ok'], ['View tasks', 'ok'], ['Run task', 'ok'], ['View run', 'ok'], ['Wait for run', 'ok'], ['View runs', 'ok']
  ];
  var tools2 = [
    ['Cancel run', 'warn'], ['Preview schedule', 'ok'], ['Run batch', 'ok'], ['View usage', 'ok'], ['Replay run', 'hidden'], ['Create schedule', 'hidden']
  ];
  function toolRow(list, y) {
    var tx = 16;
    for (var i = 0; i < list.length; i++) {
      var lab = list[i][0], kind = list[i][1];
      var col = kind === 'hidden' ? C.muted : kind === 'warn' ? C.retry : C.ink2;
      var w = Math.round(lab.length * 10.5 * 0.56 + 18 + (kind === 'hidden' ? 13 : 0));
      tagChip(at, tx, y, lab, col, { h: 24, size: 10.5, icon: kind === 'hidden' ? 'lock' : null, border: kind === 'hidden' ? C.hair : C.strong });
      tx += w + 8;
    }
  }
  toolRow(tools1, 44);
  toolRow(tools2, 76);
  T(at, 16, 118, 'Approval required for Cancel run and Run batch · changes start as a dry run · 120 requests/min', { size: 10.5, color: C.muted });
  T(at, 16, 142, 'Approval requests are single-use and expire after 5 minutes.', { size: 10.5, color: C.muted });

  /* Right: policy & confirmation */
  var pc = card(root, 1076, 160, 336, 236, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(pc, 'POLICY & APPROVAL');
  chip(pc, 16, 38, 'Standard', C.success, 'shield-check', { h: 24, size: 10.5 });
  T(pc, 276, 42, 'Change', { size: 11, fw: 'm', color: C.ink2 });
  T(pc, 16, 70, 'Safe changes run automatically. Risky actions ask for approval.', { size: 10.5, color: C.muted, w: 304, lh: 15 });
  hline(pc, 16, 110, 304, C.hair);
  sectionTitle(pc, 'CONFIRMATION RULES', 122);
  var rules = [
    ['Run task', 'Auto', C.success],
    ['Run batch', 'Ask user', C.retry],
    ['Cancel run', 'Ask user', C.retry],
    ['Replay run', 'Always ask', C.retry]
  ];
  for (var cr = 0; cr < rules.length; cr++) {
    var ry = 142 + cr * 22;
    T(pc, 16, ry + 3, rules[cr][0], { size: 10.5, color: C.ink });
    var cw = chipW(rules[cr][1], 9.5, null, 8);
    chip(pc, 320 - cw, ry, rules[cr][1], rules[cr][2], null, { h: 20, size: 9.5 });
  }

  /* Right: dry-run & limits */
  var dr = card(root, 1076, 408, 336, 168, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(dr, 'DRY RUN & LIMITS');
  toggle(dr, 16, 36, true);
  T(dr, 60, 39, 'Dry run by default', { size: 11, color: C.ink2 });
  hline(dr, 16, 70, 304, C.hair);
  var drRows = [
    ['Approval required', 'Standard + Strict'],
    ['Rate limit', '120/min · 20 changes/min'],
    ['Parallel waits', '5'],
    ['Max wait', '25 s']
  ];
  for (var d2 = 0; d2 < drRows.length; d2++) {
    var dy = 84 + d2 * 21;
    T(dr, 16, dy, drRows[d2][0], { size: 10.5, color: C.muted });
    T(dr, 150, dy, drRows[d2][1], { size: 10.5, color: C.ink2, w: 170, align: 'RIGHT' });
  }

  /* Right: recent activity */
  var rc = card(root, 1076, 588, 336, 264, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(rc, 'RECENT ACTIVITY');
  T(rc, 220, 14, 'View all →', { size: 10.5, color: C.ink2, w: 100, align: 'RIGHT' });
  rect(rc, 22, 46, 1, 192, C.hair);
  var calls = [
    ['Run task', 'allowed · dry run', C.success, '2 min ago'],
    ['View run', 'allowed · 12 ms', C.success, '2 min ago'],
    ['Cancel run', 'approval needed', C.retry, '14 min ago'],
    ['Replay run', 'blocked · no permission', C.failed, '1 hr ago'],
    ['View runs', 'allowed · 14 items', C.success, '2 hr ago']
  ];
  for (var c2 = 0; c2 < calls.length; c2++) {
    var cy = 44 + c2 * 42;
    circle(rc, 19, cy + 4, 7, calls[c2][2]);
    T(rc, 36, cy, calls[c2][0], { size: 10.5, fw: 'm', color: C.ink });
    T(rc, 36, cy + 17, calls[c2][1], { size: 10, color: C.muted });
    T(rc, 216, cy + 1, calls[c2][3], { size: 10, color: C.muted, w: 104, align: 'RIGHT' });
  }
})();

/* ============================ CD-144 · Storage & artifacts ============================ */
(function build144() {
  var root = newScreen(page, 'CD-144 · Storage & artifacts', 3000);
  sidebar(root, 'Settings');
  topbar(root, ['Acme Production', 'Settings', 'Storage & artifacts']);
  headX(root, 'Storage & artifacts', 'Where run files and large payloads are stored for Acme Production.', [
    { label: 'Test connection', w: 132, icon: 'refresh' },
    { label: 'Save changes', w: 120, v: 'primary' }
  ]);
  settingsTabsX(root, 'Storage & artifacts');

  /* Migration banner */
  var ban = card(root, 236, 164, 1176, 78, { fill: mix(C.running, C.card, 0.1), border: mix(C.running, C.card, 0.32), r: 10 });
  svgIcon(ban, 'refresh', 16, 18, 18, C.running);
  T(ban, 44, 12, 'Copying existing files — 62% done', { size: 12, fw: 'sb', color: C.ink });
  T(ban, 44, 31, '128 of 206 files copied and checked · New files are saved to both stores during the move', { size: 11.5, color: C.ink2, w: 780 });
  bar(ban, 860, 24, 180, 4, 0.62, C.running);
  T(ban, 860, 36, '128 / 206 checked', { size: 10, color: C.muted });
  btn(ban, 1086, 25, 'Pause', { v: 'secondary', w: 70, h: 28, size: 11 });

  metric(root, 236, 252, 285, 'BACKEND', 'Archil', 'Primary file store', { h: 76 });
  metric(root, 533, 252, 285, 'REGION', 'US East', 'Same region as compute', { h: 76 });
  metric(root, 830, 252, 285, 'STORED', '50.0 GiB', '5.0 GiB active · 45.0 GiB archive', { h: 76 });
  metric(root, 1127, 252, 285, 'EST. MONTHLY COST', '$31.11', 'Storage, commands, and egress', { h: 76 });

  /* Storage status */
  var st = card(root, 236, 342, 820, 196, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(st, 'STORAGE STATUS');
  chip(st, 820 - 16 - chipW('Healthy', 10, 'check', 8), 9, 'Healthy', C.success, 'check', { h: 22, size: 10 });
  T(st, 560, 13, 'Checked 12s ago', { size: 10.5, color: C.muted, w: 160, align: 'RIGHT' });
  rowKV(st, 16, 44, 300, 'Connection', 'Healthy · 38 ms');
  rowKV(st, 16, 68, 300, 'Region', 'US East');
  rowKV(st, 16, 92, 300, 'Access key', 'key-••••••••7f2a · rotated 12 days ago', true);
  rowKV(st, 16, 116, 300, 'Last check', 'Passed 12s ago');
  hline(st, 16, 140, 788, C.hair);
  T(st, 16, 152, 'ADVANCED', { size: 9, fw: 'sb', color: C.muted, ls: 0.8 });
  T(st, 16, 168, 'Endpoint s3.green.us-east-1.aws.prod.archil.com · mode archil', { size: 9.5, mono: true, color: C.muted, w: 788 });

  /* Storage by customer */
  var dm = card(root, 236, 550, 820, 180, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(dm, 'STORAGE BY CUSTOMER');
  T(dm, 320, 14, 'One disk per customer · separate access for each', { size: 10, color: C.muted, w: 484, align: 'RIGHT' });
  rect(dm, 0, 40, 820, 24, C.sunken);
  hline(dm, 0, 64, 820, C.hair);
  var dmHeads = [['CUSTOMER', 16], ['PROVIDER', 176], ['DISK', 268], ['REGION', 472], ['MODE', 594], ['STATUS', 682]];
  for (var dh = 0; dh < dmHeads.length; dh++) T(dm, dmHeads[dh][1], 46, dmHeads[dh][0], { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6 });
  var disks = [
    ['Acme Production', 'archil', 'dsk-4f8a91c2e7b03d16', 'US East', 'Managed', 'Active', C.success],
    ['Northwind Labs', 'archil', 'dsk-9c02be71a4f6d835', 'US East', 'Own storage', 'Syncing', C.retry],
    ['Internal staging', 'minio', '—', 'Local', 'Default', 'Active', C.success]
  ];
  for (var dr2 = 0; dr2 < disks.length; dr2++) {
    var dy2 = 64 + dr2 * 38;
    var dd = disks[dr2];
    T(dm, 16, dy2 + 11, dd[0], { size: 11, fw: 'm', color: C.ink });
    T(dm, 176, dy2 + 11, dd[1], { size: 10.5, mono: true, color: C.ink2 });
    T(dm, 268, dy2 + 11, dd[2], { size: 10.5, mono: true, color: dd[2] === '—' ? C.muted : C.ink2 });
    T(dm, 472, dy2 + 11, dd[3], { size: 10.5, color: C.ink2 });
    T(dm, 594, dy2 + 11, dd[4], { size: 10.5, color: C.ink2 });
    circle(dm, 682, dy2 + 15, 6, dd[6]);
    T(dm, 694, dy2 + 11, dd[5], { size: 10.5, color: C.ink2 });
    if (dr2 < disks.length - 1) hline(dm, 16, dy2 + 38, 788, C.hair);
  }

  /* Retention & verification */
  var rv = card(root, 236, 742, 820, 110, { fill: C.card, border: C.hair, r: 10 });
  T(rv, 16, 12, 'RETENTION', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
  T(rv, 16, 34, 'Files are kept 30 days on Pro and 90 days on Team.', { size: 10.5, color: C.ink2 });
  T(rv, 16, 52, 'Unfinished uploads are cleared after 15 minutes.', { size: 10.5, color: C.ink2 });
  T(rv, 16, 70, 'Deleting a customer removes their files and records a receipt.', { size: 10.5, color: C.ink2 });
  vline(rv, 400, 14, 82, C.hair);
  T(rv, 420, 12, 'FILE INTEGRITY', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
  T(rv, 420, 34, 'Checked on upload and on every download.', { size: 10.5, color: C.ink2 });
  T(rv, 420, 52, '0 mismatches · 206 files checked', { size: 10.5, color: C.success });
  T(rv, 420, 70, 'Last check 2 min ago · downloads pause on a mismatch', { size: 10.5, color: C.ink2 });

  /* Right: storage mode */
  var ff = card(root, 1076, 342, 336, 188, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(ff, 'STORAGE MODE');
  T(ff, 236, 14, 'For new uploads', { size: 10, color: C.muted, w: 84, align: 'RIGHT' });
  var seg = ['Archil', 'Amazon S3', 'Local MinIO'];
  for (var sg = 0; sg < 3; sg++) {
    var sx = 16 + sg * 104;
    var son = seg[sg] === 'Archil';
    var sbox = card(ff, sx, 42, 96, 32, { fill: son ? '#141414' : C.sunken, border: son ? C.ink : C.hair, r: 7 });
    T(sbox, 0, 8, seg[sg], { size: 10.5, fw: son ? 'm' : 'r', color: son ? C.ink : C.ink2, w: 96, align: 'CENTER' });
  }
  T(ff, 16, 92, 'Archil is used for new uploads. Existing files stay available in the old store.', { size: 10.5, color: C.muted, w: 304, lh: 15 });
  T(ff, 16, 162, 'Advanced: CADELORA_ARTIFACT_BACKEND=archil', { size: 9, mono: true, color: C.muted, w: 304 });

  /* Right: usage & cost */
  var uc = card(root, 1076, 542, 336, 190, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(uc, 'USAGE & COST');
  T(uc, 236, 14, 'This month', { size: 10, color: C.muted, w: 84, align: 'RIGHT' });
  var costs = [
    ['Active storage · 5.0 GiB', '$2.50'],
    ['Archive storage · 45.0 GiB', '$22.50'],
    ['Tool calls · 20,000', '$5.00'],
    ['Egress · 7.4 GB', '$1.11']
  ];
  for (var c3 = 0; c3 < costs.length; c3++) {
    var cy3 = 40 + c3 * 21;
    T(uc, 16, cy3, costs[c3][0], { size: 10.5, color: C.muted });
    T(uc, 200, cy3, costs[c3][1], { size: 10.5, mono: true, color: C.ink2, w: 120, align: 'RIGHT' });
  }
  hline(uc, 16, 126, 304, C.hair);
  T(uc, 16, 138, 'Billed this month', { size: 11, fw: 'm', color: C.ink2 });
  T(uc, 200, 137, '$31.11', { size: 12, fw: 'sb', color: C.ink, w: 120, align: 'RIGHT' });
  T(uc, 16, 156, 'Storage $0.50/GiB-month · commands $0.25/1,000 · egress $0.15/GB', { size: 10, color: C.muted, w: 304, lh: 14 });

  /* Right: private downloads */
  var nb = card(root, 1076, 744, 336, 108, { fill: C.card, border: C.hair, r: 10 });
  svgIcon(nb, 'lock', 16, 15, 16, C.ink2);
  T(nb, 40, 17, 'PRIVATE DOWNLOADS', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
  T(nb, 16, 42, 'Downloads always go through Cadelora after sign-in and a file integrity check. Storage keys never reach the browser or workers.', { size: 10.5, color: C.ink2, w: 304, lh: 15 });
})();
