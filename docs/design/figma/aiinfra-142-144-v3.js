/* Page 15 — AI & Infrastructure: CD-142..CD-144 (App Chrome v3) */
function build142(page) {
  var root = screen(page, 'CD-142 · AI connections', 0);
  sidebar(root, 'Settings');
  topbar(root, ['Acme Production', 'Settings', 'AI connections']);
  pageHead(root, 'AI connections', 'Apps and agents that can work in Acme Production.');
  btn(root, 1412 - 156 - 8 - 124, 66, 'Audit log', { h: 32, size: 12, icon: 'external-link', w: 124 });
  btn(root, 1412 - 156, 66, 'Add connection', { h: 32, size: 12, v: 'primary', icon: 'plus', w: 156 });
  settingsTabs(root, 'AI connections', 124);

  var kpis = [
    ['Active connections', '5', '3 sign-ins · 2 CLI tokens'],
    ['Actions · 24h', '1,284', '0 errors · 7 blocked by policy'],
    ['Blocked by policy · 24h', '7', '4 missing permission · 3 need approval'],
    ['Pending approvals', '2', 'Oldest expires in 1 min']
  ];
  for (var i = 0; i < kpis.length; i++) metric(root, 236 + i * 298, 164, 282, kpis[i][0], kpis[i][1], kpis[i][2], { h: 80 });

  /* Workspace policy */
  var pol = card(root, 236, 260, 820, 116, { fill: C.card, border: C.hair, r: 10 });
  T(pol, 16, 12, 'WORKSPACE POLICY', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  T(pol, 380, 12, 'Applies to all connections unless changed', { size: 11, color: C.muted, w: 424, align: 'RIGHT' });
  var modes = [
    ['View only', 'View runs and queues'],
    ['Ask before changes', 'Safe actions run automatically'],
    ['Ask for every change', 'A person approves each change'],
    ['Run approved actions', 'Approved actions run automatically']
  ];
  for (var m = 0; m < modes.length; m++) {
    var mx = 16 + m * 199;
    var sel = modes[m][0] === 'Ask before changes';
    var mc = card(pol, mx, 42, 191, 58, { fill: sel ? '#141414' : C.sunken, border: sel ? C.ink : C.hair, r: 8 });
    T(mc, 12, 9, modes[m][0], { size: 12, fw: 'sb', color: sel ? C.ink : C.ink2, lh: 15 });
    T(mc, 12, 27, modes[m][1], { size: 11, color: sel ? C.ink2 : C.muted, w: 165, lh: 13 });
    if (sel) svgIcon(mc, 'check', 191 - 26, 10, 14, C.success);
  }

  /* Connections table */
  var tbl = card(root, 236, 392, 820, 406, { fill: C.card, border: C.hair, r: 10 });
  T(tbl, 16, 12, 'CONNECTED APPS & AGENTS', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  T(tbl, 520, 12, '5 active · sorted by last used', { size: 11, color: C.muted, w: 284, align: 'RIGHT' });
  rect(tbl, 0, 36, 820, 28, C.sunken);
  hline(tbl, 0, 64, 820, C.hair);
  var heads = [['APP', 16], ['PERMISSIONS', 230], ['POLICY', 370], ['LAST USED', 560], ['', 742]];
  for (var h = 0; h < heads.length; h++) T(tbl, heads[h][1], 44, heads[h][0], { size: 11, fw: 'sb', color: C.muted, ls: 0.6 });
  var rows = [
    { logo: 'claude', name: 'Claude Desktop', sub: 'claude.ai · Sign-in', scopes: 'View runs\nRun tasks · +1', mode: 'Ask before changes', icon: 'shield-check', used: '2 min ago', tok: 'cdlr_ai_7f3c…' },
    { logo: 'openai', name: 'ChatGPT', sub: 'chatgpt.com · Sign-in', scopes: 'View runs\nRun batches', mode: 'Ask before changes', icon: 'shield-check', used: '1 hr ago', tok: 'cdlr_ai_2b81…' },
    { logo: 'cursor', name: 'Cursor', sub: 'cursor.sh · Sign-in', scopes: 'View runs\nView queues', mode: 'View only', icon: 'eye', used: 'Yesterday', tok: 'conn_91ac…' },
    { logo: 'openai', name: 'Codex CLI', sub: 'CLI access · access key', scopes: 'View runs\nReplay runs', mode: 'Ask for every change', icon: 'shield', used: '3 days ago', tok: 'cdlr_ai_9d07…' },
    { logo: 'googlegemini', name: 'Gemini CLI', sub: 'CLI access · access key', scopes: 'View runs\nView usage', mode: 'View only', icon: 'eye', used: 'Never', tok: 'cdlr_ai_4c22…' }
  ];
  for (var r = 0; r < rows.length; r++) {
    var d = rows[r], ry = 64 + r * 62;
    logoTile(tbl, d.logo, 16, ry + 17, 28, { r: 7, logoSize: 17 });
    T(tbl, 54, ry + 12, d.name, { size: 12, fw: 'sb', color: C.ink, lh: 16 });
    T(tbl, 54, ry + 30, d.sub, { size: 11, color: C.muted, lh: 14 });
    T(tbl, 230, ry + 14, d.scopes, { size: 11, color: C.ink2, lh: 15 });
    chip(tbl, 370, ry + 19, d.mode, C.ink2, d.icon, { h: 24, size: 11, padX: 9 });
    T(tbl, 560, ry + 24, d.used, { size: 11, color: C.ink2, lh: 15 });
    btn(tbl, 738, ry + 18, 'Revoke', { v: 'danger', w: 66, h: 26, size: 11, pad: 9 });
    if (r < rows.length - 1) hline(tbl, 16, ry + 62, 788, C.hair);
  }
  hline(tbl, 0, 374, 820, C.hair);
  T(tbl, 16, 386, '5 of 5 shown · no billing, admin, or delete access', { size: 11, color: C.muted, lh: 14 });
  var auditLink = T(tbl, 0, 386, 'Open audit log →', { size: 11, fw: 'm', color: C.ink2, lh: 14 });
  auditLink.x = 804 - auditLink.width;

  /* Add connection */
  var add = card(root, 1076, 260, 336, 372, { fill: C.card, border: C.hair, r: 10 });
  T(add, 16, 12, 'ADD CONNECTION', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  T(add, 16, 32, 'Connect an app or agent to Acme Production.', { size: 11, color: C.muted, w: 300, lh: 15 });
  var providers = [
    ['claude', 'Claude', 'Sign in with Claude'],
    ['openai', 'ChatGPT', 'Sign in with ChatGPT'],
    ['openai', 'Codex', 'Access key'],
    ['cursor', 'Cursor', 'Sign in with Cursor'],
    ['googlegemini', 'Gemini', 'Access key']
  ];
  for (var p = 0; p < providers.length; p++) {
    var py = 62 + p * 54;
    logoTile(add, providers[p][0], 16, py + 10, 30, { r: 8, logoSize: 18 });
    T(add, 58, py + 8, providers[p][1], { size: 12, fw: 'sb', color: C.ink, lh: 16 });
    T(add, 58, py + 25, providers[p][2], { size: 11, color: C.muted, lh: 14 });
    svgIcon(add, 'chevron-right', 304, py + 18, 14, C.muted);
    if (p < providers.length - 1) hline(add, 16, py + 54, 304, C.hair);
  }
  T(add, 16, 342, 'Each connection gets one workspace and limited permissions.', { size: 11, color: C.muted, w: 300, lh: 14 });

  /* Audit & safety */
  var safe = card(root, 1076, 644, 336, 154, { fill: C.card, border: C.hair, r: 10 });
  T(safe, 16, 12, 'AUDIT & SAFETY', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  var notes = [
    ['shield-check', C.success, 'Every action is logged: allowed, blocked, or waiting.'],
    ['refresh', C.ink2, 'Revoking a connection ends access right away.'],
    ['lock', C.ink2, 'Agents cannot access billing, admin, or delete tools.']
  ];
  for (var n = 0; n < notes.length; n++) {
    svgIcon(safe, notes[n][0], 16, 38 + n * 32, 14, notes[n][1]);
    T(safe, 40, 36 + n * 32, notes[n][2], { size: 11, color: C.ink2, w: 276, lh: 15 });
  }
  var sl = T(safe, 16, 134, 'Open audit log →', { size: 11, fw: 'm', color: C.ink, lh: 14 });
  T(safe, 176, 134, 'Policy docs', { size: 11, color: C.muted, lh: 14 });
  svgIcon(safe, 'external-link', 244, 134, 12, C.muted);
}

function build143(page) {
  var root = screen(page, 'CD-143 · Claude Desktop connection', 1);
  sidebar(root, 'Settings');
  topbar(root, ['Acme Production', 'Settings', 'AI connections', 'Claude Desktop']);

  T(root, 236, 66, '← AI connections', { size: 12, fw: 'm', color: C.ink2, lh: 16 });
  logoTile(root, 'claude', 236, 88, 36, { r: 9, logoSize: 20 });
  T(root, 284, 86, 'Claude Desktop', { size: 24, fw: 'sb', color: C.ink, ls: -0.4, lh: 32 });
  chip(root, 490, 92, 'Connected', C.success, 'check', { h: 24, size: 11 });
  chip(root, 596, 92, 'Sign-in', C.running, 'shield', { h: 24, size: 11 });
  btn(root, 1412 - 124, 88, 'Revoke access', { v: 'danger', w: 124, h: 32, size: 12, icon: 'x' });
  btn(root, 1412 - 124 - 8 - 84, 88, 'Copy ID', { v: 'secondary', w: 84, h: 32, size: 12, icon: 'copy' });
  T(root, 236, 132, 'Acme Production  ·  approved by ada@acme.dev  ·  last used 2 min ago', { size: 12, color: C.muted, w: 1176, lh: 16 });

  /* Connection details */
  var idc = card(root, 236, 160, 820, 120, { fill: C.card, border: C.hair, r: 10 });
  T(idc, 16, 12, 'CONNECTION DETAILS', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  function fieldCol(parent, x, y, label, value, mono, w) {
    T(parent, x, y, label, { size: 11, color: C.muted, lh: 14 });
    T(parent, x, y + 17, value, { size: 12, color: C.ink, mono: !!mono, w: w || 240, lh: 16 });
  }
  fieldCol(idc, 16, 38, 'App', 'Claude Desktop');
  fieldCol(idc, 280, 38, 'App ID', 'claude.ai', true, 240);
  fieldCol(idc, 544, 38, 'Connection ID', 'conn_01933a12', true);
  fieldCol(idc, 16, 72, 'Workspace', 'Acme Production');
  fieldCol(idc, 280, 72, 'Approved by', 'ada@acme.dev · owner');
  fieldCol(idc, 544, 72, 'Created', 'Nov 18, 2026 · 10:42 UTC');

  /* Access & security */
  var og = card(root, 236, 292, 820, 128, { fill: C.card, border: C.hair, r: 10 });
  T(og, 16, 12, 'ACCESS & SECURITY', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  fieldCol(og, 16, 36, 'Sign-in', 'Secure browser sign-in');
  fieldCol(og, 280, 36, 'Access key', 'Valid for 15 minutes');
  fieldCol(og, 544, 36, 'Renewal', 'Rotates every 30 days');
  fieldCol(og, 16, 68, 'Permissions', 'Limited by role and policy');
  fieldCol(og, 280, 68, 'Revoked', 'Takes effect immediately');
  fieldCol(og, 544, 68, 'Last used', '2 min ago');
  T(og, 16, 104, 'Advanced: https://api.cadelora.dev/ai', { size: 11, mono: true, color: C.muted, lh: 14 });

  /* Permission matrix */
  var sm = card(root, 236, 432, 820, 240, { fill: C.card, border: C.hair, r: 10 });
  T(sm, 16, 12, 'PERMISSIONS', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  T(sm, 380, 12, 'Granted = requested, limited by role and policy', { size: 11, color: C.muted, w: 424, align: 'RIGHT' });
  rect(sm, 0, 36, 820, 26, C.sunken);
  hline(sm, 0, 62, 820, C.hair);
  var scHeads = [['PERMISSION', 16], ['ALLOWS', 200], ['REQUESTED', 456], ['GRANTED', 562], ['ROLE LIMIT', 660]];
  for (var sh = 0; sh < scHeads.length; sh++) T(sm, scHeads[sh][1], 43, scHeads[sh][0], { size: 11, fw: 'sb', color: C.muted, ls: 0.6 });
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
    var sy = 62 + s * 22;
    var sc = scopes[s];
    if (s % 2 === 1) rect(sm, 0, sy, 820, 23, '#070707');
    T(sm, 16, sy + 3, sc[0], { size: 12, fw: 'm', color: C.ink, lh: 15 });
    T(sm, 200, sy + 3, sc[1], { size: 11, color: C.ink2, lh: 15 });
    svgIcon(sm, sc[2] ? 'check' : 'minus', 468, sy + 4, 14, sc[2] ? C.success : C.muted);
    svgIcon(sm, sc[3] ? 'check' : 'minus', 574, sy + 4, 14, sc[3] ? C.success : C.muted);
    T(sm, 660, sy + 3, sc[4], { size: 11, color: C.muted, lh: 15 });
    if (s < scopes.length - 1) hline(sm, 16, sy + 22, 788, '#101010');
  }

  /* Allowed actions */
  var at = card(root, 236, 684, 820, 168, { fill: C.card, border: C.hair, r: 10 });
  T(at, 16, 12, 'ALLOWED ACTIONS · 9 OF 12', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  T(at, 440, 12, 'Hidden actions are not shown to the AI app', { size: 11, color: C.muted, w: 364, align: 'RIGHT' });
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
      var ch = tag(at, tx, y, lab, { h: 26, size: 11, color: col, border: kind === 'hidden' ? C.hair : C.strong, icon: kind === 'hidden' ? 'lock' : null });
      tx += ch.width + 8;
    }
  }
  toolRow(tools1, 38);
  toolRow(tools2, 70);
  T(at, 16, 106, 'Cancel run and Run batch need approval. Changes start with a preview. Limit: 120 requests per minute.', { size: 11, color: C.muted, lh: 15 });
  T(at, 16, 128, 'Approval requests are single-use and expire after 5 minutes.', { size: 11, color: C.muted, lh: 15 });

  /* Right: policy & confirmation */
  var pc = card(root, 1076, 160, 336, 252, { fill: C.card, border: C.hair, r: 10 });
  T(pc, 16, 12, 'POLICY & APPROVAL', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  chip(pc, 16, 38, 'Ask before changes', C.success, 'shield-check', { h: 24, size: 11 });
  T(pc, 276, 42, 'Change', { size: 11, fw: 'm', color: C.ink2, lh: 15 });
  T(pc, 16, 72, 'Safe actions run automatically. Changes that can affect customers need approval.', { size: 11, color: C.muted, w: 304, lh: 15 });
  hline(pc, 16, 128, 304, C.hair);
  T(pc, 16, 138, 'CONFIRMATION RULES', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  var rules = [
    ['Run task', 'Auto', C.success],
    ['Run batch', 'Needs approval', C.retry],
    ['Cancel run', 'Needs approval', C.retry],
    ['Replay run', 'Needs approval', C.retry]
  ];
  for (var cr = 0; cr < rules.length; cr++) {
    var ry = 158 + cr * 22;
    T(pc, 16, ry + 3, rules[cr][0], { size: 11, color: C.ink, lh: 15 });
    var cch = chip(pc, 0, ry, rules[cr][1], rules[cr][2], null, { h: 20, size: 11, padX: 8 });
    cch.x = 320 - cch.width;
  }

  /* Right: preview & limits */
  var dr = card(root, 1076, 424, 336, 168, { fill: C.card, border: C.hair, r: 10 });
  T(dr, 16, 12, 'PREVIEW & LIMITS', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  toggle(dr, 16, 36, true);
  T(dr, 60, 39, 'Preview changes before they run', { size: 11, color: C.ink2, lh: 15 });
  hline(dr, 16, 70, 304, C.hair);
  var drRows = [
    ['Needs approval', 'Ask before changes'],
    ['Rate limit', '120/min · 20 changes/min'],
    ['Parallel waits', '5'],
    ['Max wait', '25 s']
  ];
  for (var d2 = 0; d2 < drRows.length; d2++) {
    var dy = 84 + d2 * 20;
    T(dr, 16, dy, drRows[d2][0], { size: 11, color: C.muted, lh: 15 });
    T(dr, 150, dy, drRows[d2][1], { size: 11, color: C.ink2, w: 170, align: 'RIGHT', lh: 15 });
  }

  /* Right: recent activity */
  var rc = card(root, 1076, 604, 336, 248, { fill: C.card, border: C.hair, r: 10 });
  T(rc, 16, 12, 'RECENT ACTIVITY', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  T(rc, 220, 12, 'View all →', { size: 11, color: C.ink2, w: 100, align: 'RIGHT' });
  rect(rc, 22, 44, 1, 184, C.hair);
  var calls = [
    ['Run task', 'allowed · preview', C.success, '2 min ago'],
    ['View run', 'allowed · 12 ms', C.success, '2 min ago'],
    ['Cancel run', 'approval needed', C.retry, '14 min ago'],
    ['Replay run', 'blocked · no permission', C.failed, '1 hr ago'],
    ['View runs', 'allowed · 14 items', C.success, '2 hr ago']
  ];
  for (var c2 = 0; c2 < calls.length; c2++) {
    var cy = 42 + c2 * 40;
    circle(rc, 19, cy + 4, 7, calls[c2][2]);
    T(rc, 36, cy, calls[c2][0], { size: 11, fw: 'm', color: C.ink, lh: 15 });
    T(rc, 36, cy + 16, calls[c2][1], { size: 11, color: C.muted, lh: 14 });
    T(rc, 216, cy + 1, calls[c2][3], { size: 11, color: C.muted, w: 104, align: 'RIGHT', lh: 14 });
  }
}

function build144(page) {
  var root = screen(page, 'CD-144 · Storage & artifacts', 2);
  sidebar(root, 'Settings');
  topbar(root, ['Acme Production', 'Settings', 'Storage & files']);
  pageHead(root, 'Storage & files', 'Where run files and large inputs are stored for Acme Production.');
  btn(root, 1412 - 132, 66, 'Test connection', { h: 32, size: 12, icon: 'refresh', w: 132 });
  btn(root, 1412 - 132 - 8 - 124, 66, 'Save changes', { h: 32, size: 12, v: 'primary', w: 124 });
  settingsTabs(root, 'Storage & files', 124);

  /* Migration banner */
  var ban = card(root, 236, 164, 1176, 78, { fill: mix(C.running, C.card, 0.1), border: mix(C.running, C.card, 0.32), r: 10 });
  svgIcon(ban, 'refresh', 16, 18, 18, C.running);
  T(ban, 44, 12, 'Copying files · 62%', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  T(ban, 44, 32, '128 of 206 files copied and checked. New files are saved to both stores during the move.', { size: 11, color: C.ink2, w: 760, lh: 15 });
  bar(ban, 860, 24, 180, 6, 62, C.running);
  T(ban, 860, 38, '128 / 206 checked', { size: 11, color: C.muted, lh: 14 });
  btn(ban, 1086, 25, 'Pause', { v: 'secondary', w: 70, h: 28, size: 11 });

  var metrics = [
    ['STORAGE PROVIDER', 'Archil', 'Primary file store'],
    ['REGION', 'US East', 'Same region as compute'],
    ['STORED', '50.0 GiB', '5.0 GiB active · 45.0 GiB archive'],
    ['EST. MONTHLY COST', '$31.11', 'Storage, tool calls, and data transfer']
  ];
  for (var mi = 0; mi < metrics.length; mi++) metric(root, 236 + mi * 298, 254, 282, metrics[mi][0], metrics[mi][1], metrics[mi][2], { h: 80 });

  /* Storage status */
  var st = card(root, 236, 346, 820, 196, { fill: C.card, border: C.hair, r: 10 });
  T(st, 16, 12, 'STORAGE STATUS', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  var hc = chip(st, 0, 9, 'Healthy', C.success, 'check', { h: 24, size: 11 }); hc.x = 804 - hc.width;
  T(st, 560, 13, 'Checked 12s ago', { size: 11, color: C.muted, w: 150, align: 'RIGHT', lh: 14 });
  function rowKV(parent, x, y, w, label, value, mono) {
    T(parent, x, y, label, { size: 11, color: C.muted, lh: 15 });
    T(parent, x + 132, y, value, { size: 11, color: C.ink2, mono: !!mono, lh: 15 });
  }
  rowKV(st, 16, 44, 300, 'Connection', 'Healthy · 38 ms');
  rowKV(st, 16, 68, 300, 'Region', 'US East');
  rowKV(st, 16, 92, 300, 'Access key', 'key-••••••••7f2a · rotated 12 days ago', true);
  rowKV(st, 16, 116, 300, 'Last check', 'Passed 12s ago');
  hline(st, 16, 140, 788, C.hair);
  T(st, 16, 150, 'ADVANCED', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  T(st, 16, 168, 'Endpoint s3.green.us-east-1.aws.prod.archil.com · mode archil', { size: 11, mono: true, color: C.muted, w: 788, lh: 14 });

  /* Storage by customer */
  var dm = card(root, 236, 554, 820, 180, { fill: C.card, border: C.hair, r: 10 });
  T(dm, 16, 12, 'STORAGE BY CUSTOMER', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  T(dm, 320, 12, 'One folder per customer · separate access for each', { size: 11, color: C.muted, w: 484, align: 'RIGHT' });
  rect(dm, 0, 36, 820, 26, C.sunken);
  hline(dm, 0, 62, 820, C.hair);
  var dmHeads = [['CUSTOMER', 16], ['PROVIDER', 190], ['REGION', 340], ['ACCESS', 460], ['STATUS', 600]];
  for (var dh = 0; dh < dmHeads.length; dh++) T(dm, dmHeads[dh][1], 43, dmHeads[dh][0], { size: 11, fw: 'sb', color: C.muted, ls: 0.6 });
  var disks = [
    ['Acme Production', 'archil', 'Archil', 'US East', 'Managed', 'Active', C.success],
    ['Northwind Labs', 'archil', 'Archil', 'US East', 'Own storage', 'Syncing', C.retry],
    ['Internal staging', 'minio', 'MinIO', 'Local', 'Default', 'Active', C.success]
  ];
  for (var dr2 = 0; dr2 < disks.length; dr2++) {
    var dy2 = 62 + dr2 * 38;
    var dd = disks[dr2];
    T(dm, 16, dy2 + 10, dd[0], { size: 12, fw: 'm', color: C.ink, lh: 15 });
    logoNode(dm, dd[1], 190, dy2 + 11, 14);
    T(dm, 210, dy2 + 10, dd[2], { size: 11, color: C.ink2, lh: 15 });
    T(dm, 340, dy2 + 10, dd[3], { size: 11, color: C.ink2, lh: 15 });
    T(dm, 460, dy2 + 10, dd[4], { size: 11, color: C.ink2, lh: 15 });
    circle(dm, 600, dy2 + 15, 6, dd[6]);
    T(dm, 612, dy2 + 10, dd[5], { size: 11, color: C.ink2, lh: 15 });
    if (dr2 < disks.length - 1) hline(dm, 16, dy2 + 38, 788, C.hair);
  }

  /* Retention & verification */
  var rv = card(root, 236, 746, 820, 106, { fill: C.card, border: C.hair, r: 10 });
  T(rv, 16, 12, 'RETENTION', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  T(rv, 16, 34, 'Files are kept 30 days on Pro and 90 days on Team.', { size: 11, color: C.ink2, lh: 14 });
  T(rv, 16, 52, 'Unfinished uploads are cleared after 15 minutes.', { size: 11, color: C.ink2, lh: 14 });
  T(rv, 16, 70, 'Deleting a customer removes their files and records a receipt.', { size: 11, color: C.ink2, lh: 14 });
  vline(rv, 400, 14, 78, C.hair);
  T(rv, 420, 12, 'FILE INTEGRITY', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  T(rv, 420, 34, 'Checked on upload and on every download.', { size: 11, color: C.ink2, lh: 14 });
  T(rv, 420, 52, '0 mismatches · 206 files checked', { size: 11, color: C.success, lh: 14 });
  T(rv, 420, 70, 'Last check 2 min ago · downloads pause on a mismatch', { size: 11, color: C.ink2, lh: 14 });

  /* Right: storage mode */
  var ff = card(root, 1076, 346, 336, 232, { fill: C.card, border: C.hair, r: 10 });
  T(ff, 16, 12, 'STORAGE MODE', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  T(ff, 140, 12, 'For new uploads', { size: 11, color: C.muted, w: 180, align: 'RIGHT', lh: 14 });
  var seg = [['archil', 'Archil'], ['amazons3', 'Amazon S3'], ['minio', 'Local MinIO']];
  for (var sg = 0; sg < 3; sg++) {
    var sy2 = 40 + sg * 38;
    var son = sg === 0;
    var sbox = card(ff, 16, sy2, 304, 32, { fill: son ? '#141414' : C.sunken, border: son ? C.ink : C.hair, r: 8 });
    logoNode(sbox, seg[sg][0], 10, 8, 16);
    T(sbox, 34, 7, seg[sg][1], { size: 12, fw: son ? 'm' : 'r', color: son ? C.ink : C.ink2, lh: 16 });
    if (son) svgIcon(sbox, 'check', 304 - 26, 9, 14, C.success);
  }
  T(ff, 16, 160, 'Archil is used for new uploads. Existing files stay available in the old store.', { size: 11, color: C.muted, w: 304, lh: 15 });
  T(ff, 16, 200, 'Advanced settings →', { size: 11, fw: 'm', color: C.ink2, lh: 14 });

  /* Right: usage & cost */
  var uc = card(root, 1076, 590, 336, 160, { fill: C.card, border: C.hair, r: 10 });
  T(uc, 16, 12, 'USAGE & COST', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  T(uc, 236, 12, 'This month', { size: 11, color: C.muted, w: 84, align: 'RIGHT' });
  var costs = [
    ['Active storage · 5.0 GiB', '$2.50'],
    ['Archive storage · 45.0 GiB', '$22.50'],
    ['Tool calls · 20,000', '$5.00'],
    ['Data transfer · 7.4 GB', '$1.11']
  ];
  for (var c3 = 0; c3 < costs.length; c3++) {
    var cy3 = 38 + c3 * 21;
    T(uc, 16, cy3, costs[c3][0], { size: 11, color: C.muted, lh: 15 });
    T(uc, 200, cy3, costs[c3][1], { size: 11, mono: true, color: C.ink2, w: 120, align: 'RIGHT', lh: 15 });
  }
  hline(uc, 16, 114, 304, C.hair);
  T(uc, 16, 124, 'Billed this month', { size: 11, fw: 'm', color: C.ink2, lh: 15 });
  T(uc, 200, 122, '$31.11', { size: 13, fw: 'sb', color: C.ink, w: 120, align: 'RIGHT', lh: 17 });
  T(uc, 16, 142, 'View pricing →', { size: 11, fw: 'm', color: C.ink2, lh: 14 });

  /* Right: private downloads */
  var nb = card(root, 1076, 762, 336, 90, { fill: C.card, border: C.hair, r: 10 });
  svgIcon(nb, 'lock', 16, 14, 16, C.ink2);
  T(nb, 40, 15, 'PRIVATE DOWNLOADS', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  T(nb, 16, 40, 'Downloads go through Cadelora after sign-in. Storage keys never reach the browser.', { size: 11, color: C.ink2, w: 304, lh: 15 });
}
