/* Page 15 — AI & Infrastructure simplification pass (CD-142, CD-143, CD-144, CD-147) */
/* Requires the page-15 helper prelude (p15-000 lines 1-261). */

function build142(page) {
  var root = screen(page, 'CD-142 · AI connections', 0);
  sidebar(root, 'Settings');
  topbar(root, ['Acme Production', 'Settings', 'AI connections']);
  pageHead(root, 'AI connections', 'Apps and agents connected to Acme Production.');
  btn(root, 1412 - 156, 66, 'Add connection', { h: 32, size: 12, v: 'primary', icon: 'plus', w: 156 });
  btn(root, 1412 - 156 - 8 - 124, 66, 'Audit log', { h: 32, size: 12, icon: 'external-link', w: 124 });
  settingsTabs(root, 'AI connections', 124);

  /* Workspace policy bar */
  var pol = card(root, 236, 168, 820, 76, { fill: C.card, border: C.hair, r: 10 });
  T(pol, 20, 16, 'Workspace policy', { size: 13, fw: 'sb', color: C.ink, lh: 18 });
  T(pol, 20, 42, 'Safe actions run automatically. Changes need approval.', { size: 12, color: C.muted, lh: 16 });
  var sel = card(pol, 564, 20, 236, 36, { fill: C.sunken, border: C.strong, r: 8 });
  T(sel, 12, 9, 'Ask before changes', { size: 12, fw: 'm', color: C.ink, lh: 18 });
  svgIcon(sel, 'chevron-down', 210, 11, 14, C.muted);

  /* Connections list */
  var tbl = card(root, 236, 260, 820, 436, { fill: C.card, border: C.hair, r: 10 });
  T(tbl, 20, 16, 'Connections', { size: 14, fw: 'sb', color: C.ink, lh: 18 });
  T(tbl, 0, 18, '5 active', { size: 12, color: C.muted, w: 800, align: 'RIGHT', lh: 16 });
  rect(tbl, 0, 52, 820, 32, C.sunken);
  hline(tbl, 0, 84, 820, C.hair);
  var heads = [['APP', 20], ['ACCESS', 290], ['POLICY', 470], ['LAST USED', 620]];
  for (var h = 0; h < heads.length; h++) T(tbl, heads[h][1], 60, heads[h][0], { size: 11, fw: 'sb', color: C.muted, ls: 0.6, lh: 14 });
  var rows = [
    { logo: 'claude', name: 'Claude Desktop', sub: 'Sign-in', access: 'View, run', policy: 'Ask before changes', used: '2 min ago' },
    { logo: 'openai', name: 'ChatGPT', sub: 'Sign-in', access: 'View, run', policy: 'Ask before changes', used: '1 hr ago' },
    { logo: 'cursor', name: 'Cursor', sub: 'Sign-in', access: 'View', policy: 'View only', used: 'Yesterday' },
    { logo: 'openai', name: 'Codex CLI', sub: 'Access key', access: 'View, manage', policy: 'Ask for every change', used: '3 days ago' },
    { logo: 'googlegemini', name: 'Gemini CLI', sub: 'Access key', access: 'View', policy: 'View only', used: 'Never' }
  ];
  for (var r = 0; r < rows.length; r++) {
    var d = rows[r], ry = 84 + r * 62;
    logoTile(tbl, d.logo, 20, ry + 15, 32, { r: 8, logoSize: 18 });
    T(tbl, 64, ry + 12, d.name, { size: 13, fw: 'sb', color: C.ink, lh: 17 });
    T(tbl, 64, ry + 32, d.sub, { size: 12, color: C.muted, lh: 15 });
    T(tbl, 290, ry + 23, d.access, { size: 12, color: C.ink2, lh: 16 });
    T(tbl, 470, ry + 23, d.policy, { size: 12, color: C.ink2, lh: 16 });
    T(tbl, 620, ry + 23, d.used, { size: 12, color: d.used === 'Never' ? C.muted : C.ink2, lh: 16 });
    btn(tbl, 708, ry + 17, 'Disconnect', { v: 'ghost', w: 92, h: 28, size: 12 });
    if (r < rows.length - 1) hline(tbl, 20, ry + 62, 780, '#141414');
  }
  hline(tbl, 0, 394, 820, C.hair);
  T(tbl, 20, 408, '5 connections · all actions are logged', { size: 12, color: C.muted, lh: 16 });
  T(tbl, 0, 408, 'No billing, admin, or delete access', { size: 12, color: C.muted, w: 800, align: 'RIGHT', lh: 16 });

  /* Add connection */
  var add = card(root, 1076, 168, 336, 358, { fill: C.card, border: C.hair, r: 10 });
  T(add, 20, 16, 'Add connection', { size: 14, fw: 'sb', color: C.ink, lh: 18 });
  T(add, 20, 40, 'Connect an app or agent to Acme Production.', { size: 12, color: C.muted, lh: 16 });
  var providers = [
    ['claude', 'Claude', 'Sign in with Claude'],
    ['openai', 'ChatGPT', 'Sign in with ChatGPT'],
    ['openai', 'Codex', 'Access key'],
    ['cursor', 'Cursor', 'Sign in with Cursor'],
    ['googlegemini', 'Gemini', 'Access key']
  ];
  for (var p = 0; p < providers.length; p++) {
    var py = 72 + p * 54;
    logoTile(add, providers[p][0], 20, py + 11, 32, { r: 8, logoSize: 18 });
    T(add, 64, py + 9, providers[p][1], { size: 13, fw: 'sb', color: C.ink, lh: 17 });
    T(add, 64, py + 28, providers[p][2], { size: 12, color: C.muted, lh: 15 });
    svgIcon(add, 'chevron-right', 302, py + 20, 14, C.muted);
    if (p < providers.length - 1) hline(add, 20, py + 54, 296, '#141414');
  }
}

function build143(page) {
  ICONS['chevron-left'] = '<path d="M15 18l-6-6 6-6"/>';
  ICONS['more'] = '<circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/>';
  var root = screen(page, 'CD-143 · Claude Desktop connection', 1);
  sidebar(root, 'Settings');
  topbar(root, ['Acme Production', 'Settings', 'AI connections', 'Claude Desktop']);

  /* Header */
  svgIcon(root, 'chevron-left', 236, 65, 14, C.muted);
  T(root, 256, 64, 'AI connections', { size: 12, fw: 'm', color: C.ink2, lh: 16 });
  logoTile(root, 'claude', 236, 94, 44, { r: 11, logoSize: 24 });
  var nm = T(root, 292, 92, 'Claude Desktop', { size: 24, fw: 'sb', color: C.ink, ls: -0.4, lh: 32 });
  chip(root, 292 + Math.round(nm.width) + 12, 96, 'Connected', C.success, 'check', { h: 24, size: 11 });
  T(root, 292, 132, 'Acme Production · Added by ada@acme.dev · Last used 2 min ago', { size: 12, color: C.muted, lh: 16 });
  iconBtn(root, 1240, 98, 'more', { size: 32 });
  btn(root, 1280, 98, 'Disconnect', { v: 'danger', w: 132, h: 32, size: 12 });
  hline(root, 236, 168, 1176, C.hair);

  /* Left: what Claude can do */
  var can = card(root, 236, 188, 764, 308, { fill: C.card, border: C.hair, r: 10 });
  T(can, 20, 18, 'What Claude Desktop can do', { size: 14, fw: 'sb', color: C.ink, lh: 18 });
  var perms = [
    ['View', 'Runs, logs, schedules, and usage', true],
    ['Run', 'Start runs and batches; cancel needs approval', true],
    ['Manage', 'Replay runs and edit schedules', false]
  ];
  for (var p = 0; p < perms.length; p++) {
    var py = 56 + p * 66;
    T(can, 20, py + 12, perms[p][0], { size: 13, fw: 'sb', color: C.ink, lh: 17 });
    T(can, 20, py + 32, perms[p][1], { size: 12, color: C.muted, lh: 16 });
    toggle(can, 708, py + 23, perms[p][2]);
    if (p < perms.length - 1) hline(can, 20, py + 66, 724, '#141414');
  }
  svgIcon(can, 'shield-check', 20, 273, 14, C.muted);
  T(can, 42, 272, "Cadelora enforces these permissions. Claude can't access billing, members, or delete tools.", { size: 12, color: C.muted, lh: 16 });

  /* Left: rules & limits */
  var rules = card(root, 236, 512, 764, 296, { fill: C.card, border: C.hair, r: 10 });
  T(rules, 20, 18, 'Rules & limits', { size: 14, fw: 'sb', color: C.ink, lh: 18 });
  T(rules, 20, 69, 'Approval policy', { size: 12, color: C.ink2, lh: 16 });
  var psel = card(rules, 524, 62, 220, 32, { fill: C.sunken, border: C.strong, r: 8 });
  T(psel, 12, 7, 'Ask before changes', { size: 12, fw: 'm', color: C.ink, lh: 18 });
  svgIcon(psel, 'chevron-down', 194, 9, 14, C.muted);
  hline(rules, 20, 100, 724, '#141414');
  T(rules, 20, 113, 'Approval expiry', { size: 12, color: C.ink2, lh: 16 });
  T(rules, 0, 113, '5 min, single use', { size: 12, color: C.ink, w: 744, align: 'RIGHT', lh: 16 });
  hline(rules, 20, 140, 724, '#141414');
  T(rules, 20, 153, 'Rate limit', { size: 12, color: C.ink2, lh: 16 });
  T(rules, 0, 153, '120 requests per minute', { size: 12, color: C.ink, w: 744, align: 'RIGHT', lh: 16 });
  hline(rules, 20, 180, 724, '#141414');
  T(rules, 20, 190, 'Test run before changes', { size: 12, color: C.ink, lh: 16 });
  T(rules, 20, 208, 'Preview changes before they run.', { size: 12, color: C.muted, lh: 16 });
  toggle(rules, 708, 198, true);
  hline(rules, 0, 244, 764, C.hair);
  svgIcon(rules, 'chevron-right', 20, 261, 14, C.muted);
  T(rules, 42, 259, 'Advanced details', { size: 12, fw: 'm', color: C.ink, lh: 16 });
  T(rules, 0, 259, 'Allowed actions, confirmation rules, and limits', { size: 12, color: C.muted, w: 744, align: 'RIGHT', lh: 16 });

  /* Right: connection */
  var con = card(root, 1024, 188, 388, 344, { fill: C.card, border: C.hair, r: 10 });
  T(con, 20, 18, 'Connection', { size: 14, fw: 'sb', color: C.ink, lh: 18 });
  var meta = [
    ['Workspace', 'Acme Production'],
    ['Connected by', 'ada@acme.dev'],
    ['Added', 'Nov 18, 2026'],
    ['Last used', '2 min ago']
  ];
  for (var m = 0; m < meta.length; m++) {
    var my = 54 + m * 36;
    T(con, 20, my + 10, meta[m][0], { size: 12, color: C.muted, lh: 16 });
    T(con, 0, my + 10, meta[m][1], { size: 12, color: C.ink, w: 368, align: 'RIGHT', lh: 16 });
  }
  T(con, 20, 208, 'Connection ID', { size: 12, color: C.muted, lh: 16 });
  T(con, 0, 208, 'conn_0193…3a12', { size: 12, mono: true, color: C.ink, w: 332, align: 'RIGHT', lh: 16 });
  iconBtn(con, 340, 204, 'copy', { size: 24, iconSize: 13 });
  hline(con, 20, 246, 348, C.hair);
  var key = card(con, 20, 260, 348, 64, { fill: C.sunken, border: C.hair, r: 8 });
  T(key, 12, 11, 'Access key', { size: 12, fw: 'm', color: C.ink, lh: 16 });
  T(key, 12, 31, 'Expires in 14 min · auto-renews', { size: 12, color: C.muted, lh: 16 });
  btn(key, 264, 18, 'Revoke', { v: 'danger', w: 72, h: 28, size: 12 });

  /* Right: recent activity */
  var act = card(root, 1024, 548, 388, 256, { fill: C.card, border: C.hair, r: 10 });
  T(act, 20, 18, 'Recent activity', { size: 14, fw: 'sb', color: C.ink, lh: 18 });
  T(act, 0, 18, 'View all →', { size: 12, fw: 'm', color: C.ink2, w: 368, align: 'RIGHT', lh: 16 });
  var calls = [
    ['Run task', 'Allowed', '2 min ago', C.success],
    ['Cancel run', 'Needs approval', '14 min ago', C.retry],
    ['Replay run', 'Blocked', '1 hr ago', C.failed],
    ['View runs', 'Allowed', '2 hr ago', C.success]
  ];
  for (var c = 0; c < calls.length; c++) {
    var cy = 52 + c * 46;
    circle(act, 21, cy + 5, 6, calls[c][3]);
    T(act, 38, cy, calls[c][0], { size: 12, fw: 'm', color: C.ink, lh: 16 });
    T(act, 38, cy + 19, calls[c][1], { size: 12, color: C.muted, lh: 16 });
    T(act, 0, cy, calls[c][2], { size: 12, color: C.muted, w: 368, align: 'RIGHT', lh: 16 });
    if (c < calls.length - 1) hline(act, 20, cy + 45, 348, '#141414');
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
  var st = card(root, 236, 346, 820, 152, { fill: C.card, border: C.hair, r: 10 });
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

  /* Storage by customer */
  var dm = card(root, 236, 520, 820, 180, { fill: C.card, border: C.hair, r: 10 });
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
  var rv = card(root, 236, 716, 820, 106, { fill: C.card, border: C.hair, r: 10 });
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

function build147(page) {
  var root = screen(page, 'CD-147 · Approval policies', 5);
  sidebar(root, 'Settings');
  topbar(root, ['Acme Production', 'Settings', 'Approval policies']);
  pageHead(root, 'Approval policies', 'Choose which AI actions need a person to approve.');
  btn(root, 1412 - 124, 66, 'Save changes', { h: 32, size: 12, v: 'primary', w: 124 });
  btn(root, 1412 - 124 - 8 - 108, 66, 'Audit log', { h: 32, size: 12, icon: 'external-link', w: 108 });
  settingsTabs(root, 'Approval policies', 124);

  /* Actions card */
  var act = card(root, 236, 168, 820, 464, { fill: C.card, border: C.hair, r: 10 });
  T(act, 20, 18, 'Actions that need approval', { size: 14, fw: 'sb', color: C.ink, lh: 18 });
  T(act, 20, 42, 'Applies to every AI connection in Acme Production.', { size: 12, color: C.muted, lh: 16 });
  rect(act, 0, 70, 820, 30, C.sunken);
  hline(act, 0, 100, 820, C.hair);
  T(act, 20, 77, 'ACTION', { size: 11, fw: 'sb', color: C.muted, ls: 0.6, lh: 14 });
  T(act, 0, 77, 'POLICY', { size: 11, fw: 'sb', color: C.muted, ls: 0.6, w: 800, align: 'RIGHT', lh: 14 });
  var actions = [
    ['Run task', 'Start one run', 'No approval'],
    ['Run batch', 'Start a batch of runs', '1 approver'],
    ['Cancel run', 'Stop a running run', '1 approver'],
    ['Replay run', 'Run failed runs again', '2 approvers'],
    ['Create schedule', 'Add or edit schedules', '1 approver'],
    ['Pause queue', 'Stop new runs from starting', '2 approvers'],
    ['Billing, delete, and admin', 'Always blocked for AI connections', null]
  ];
  for (var a = 0; a < actions.length; a++) {
    var ay = 100 + a * 50;
    T(act, 20, ay + 8, actions[a][0], { size: 13, fw: 'sb', color: C.ink, lh: 17 });
    T(act, 20, ay + 27, actions[a][1], { size: 12, color: C.muted, lh: 16 });
    if (actions[a][2]) {
      var sbox = card(act, 620, ay + 9, 180, 32, { fill: C.sunken, border: C.strong, r: 8 });
      T(sbox, 12, 7, actions[a][2], { size: 12, fw: 'm', color: C.ink, lh: 18 });
      svgIcon(sbox, 'chevron-down', 154, 9, 14, C.muted);
    } else {
      var blk = chip(act, 620, ay + 13, 'Blocked', C.failed, 'ban', { h: 24, size: 11 });
      blk.x = 800 - blk.width;
    }
    if (a < actions.length - 1) hline(act, 20, ay + 50, 780, '#141414');
  }

  /* Approval window card */
  var win = card(root, 236, 648, 820, 132, { fill: C.card, border: C.hair, r: 10 });
  T(win, 20, 18, 'Approval window', { size: 14, fw: 'sb', color: C.ink, lh: 18 });
  T(win, 20, 42, 'Requests are single-use and tied to the exact action.', { size: 12, color: C.muted, lh: 16 });
  segmented(win, 20, 78, 260, 36, ['1 min', '5 min', '15 min'], 1, { size: 12 });
  T(win, 0, 88, "Requester can't approve their own action.", { size: 12, color: C.muted, w: 780, align: 'RIGHT', lh: 16 });

  /* Right: guardrails */
  var gr = card(root, 1076, 168, 336, 244, { fill: C.card, border: C.hair, r: 10 });
  T(gr, 20, 18, 'Guardrails', { size: 14, fw: 'sb', color: C.ink, lh: 18 });
  var guards = [
    ['Test run before changes', null],
    ['Require passkey for destructive actions', null],
    ['Notify approvers in Slack', 'slack']
  ];
  for (var g = 0; g < guards.length; g++) {
    var gy = 54 + g * 44;
    if (guards[g][1]) {
      logoNode(gr, guards[g][1], 20, gy + 3, 14);
      T(gr, 40, gy + 2, guards[g][0], { size: 12, color: C.ink2, lh: 16 });
    } else {
      T(gr, 20, gy + 2, guards[g][0], { size: 12, color: C.ink2, lh: 16 });
    }
    toggle(gr, 280, gy, true);
  }
  hline(gr, 20, 198, 296, C.hair);
  svgIcon(gr, 'shield-check', 20, 211, 14, C.muted);
  T(gr, 42, 210, 'Every AI action is logged.', { size: 12, color: C.muted, lh: 16 });

  /* Right: pending approvals */
  var pa = card(root, 1076, 428, 336, 242, { fill: C.card, border: C.hair, r: 10 });
  T(pa, 20, 18, 'Pending approvals', { size: 14, fw: 'sb', color: C.ink, lh: 18 });
  badgeNum(pa, 296, 16, 2, C.retry);
  var pend = [
    ['Replay run', 'run_66e2…1b4d · Claude Desktop', '1 of 2 · 1 min left', C.retry, 'claude'],
    ['Run batch', '84 items · ChatGPT', '1 of 1 · 3 min left', C.success, 'openai']
  ];
  for (var p = 0; p < pend.length; p++) {
    var py = 54 + p * 90;
    var pc = card(pa, 20, py, 296, 82, { fill: C.sunken, border: C.hair, r: 8 });
    T(pc, 12, 10, pend[p][0], { size: 13, fw: 'sb', color: C.ink, lh: 17 });
    logoTile(pc, pend[p][4], 260, 10, 24, { r: 6, logoSize: 14 });
    T(pc, 12, 29, pend[p][1], { size: 12, color: C.muted, lh: 16 });
    T(pc, 12, 52, pend[p][2], { size: 12, color: pend[p][3], lh: 16 });
    btn(pc, 158, 47, 'Deny', { v: 'secondary', w: 54, h: 26, size: 12, padX: 10 });
    btn(pc, 218, 47, 'Approve', { v: 'primary', w: 66, h: 26, size: 12, padX: 10 });
  }
  T(root, 1076, 686, 'Only admins can change these policies.', { size: 12, color: C.muted, lh: 16 });
}
