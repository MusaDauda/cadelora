/* CD-145, CD-146, CD-147 — AI & Infrastructure (page 15), plain-English copy */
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

/* ============================ CD-145 · Artifacts ============================ */
(function build145() {
  var root = newScreen(page, 'CD-145 · Artifacts', 4500);
  sidebar(root, 'Runs');
  topbar(root, ['Acme Production', 'Artifacts']);
  headX(root, 'Artifacts', 'Files created by your runs. Downloads are checked and stay private.', [
    { label: 'Storage settings', w: 152, icon: 'sliders' },
    { label: 'Upload file', w: 128, v: 'primary', icon: 'upload' }
  ]);

  /* Filter tabs */
  var tabs = [['All', '206'], ['Ready', '198'], ['Staging', '3'], ['Deleted', '0'], ['Purged', '5']];
  var tx = 236;
  for (var t = 0; t < tabs.length; t++) {
    var on = t === 0;
    T(root, tx, 124, tabs[t][0], { size: 11.5, fw: on ? 'sb' : 'm', color: on ? C.ink : C.muted });
    var tw = tabs[t][0].length * 6.2;
    T(root, tx + tw + 8, 125, tabs[t][1], { size: 10, color: on ? C.ink2 : C.muted, mono: true });
    if (on) rect(root, tx, 143, Math.round(tw), 2, C.ink, { r: 1 });
    tx += tw + 8 + tabs[t][1].length * 6 + 26;
  }
  hline(root, 236, 147, 1176, C.hair);

  /* Filter row */
  input(root, 236, 160, 280, 'Search files, runs, or types…', { icon: 'search', h: 34, placeholder: true, size: 11 });
  input(root, 528, 160, 140, 'All storage', { chevron: true, h: 34, size: 11 });
  input(root, 680, 160, 132, 'All regions', { chevron: true, h: 34, size: 11 });
  input(root, 824, 160, 150, 'Retention: any', { chevron: true, h: 34, size: 11 });
  T(root, 1000, 170, 'Copying to Archil · 62%', { size: 10.5, color: C.muted, w: 412, align: 'RIGHT' });

  /* Artifacts table */
  var tbl = card(root, 236, 208, 820, 604, { fill: C.card, border: C.hair, r: 10 });
  rect(tbl, 0, 0, 820, 34, C.sunken);
  hline(tbl, 0, 34, 820, C.hair);
  var heads = [['FILE', 16], ['RUN', 178], ['STORAGE', 276], ['REGION', 366], ['INTEGRITY', 464], ['RETENTION', 602], ['SHARE', 738]];
  for (var h = 0; h < heads.length; h++) T(tbl, heads[h][1], 11, heads[h][0], { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6 });
  var rows = [
    ['receipt-8821.pdf', 'application/pdf · 2.4 MiB', 'run_9f3k…c21a', 'Archil', 'US East', '7c1a9d2e…4f8b', '30 days'],
    ['invoice-8821.json', 'application/json · 18 KiB', 'run_9f3k…c21a', 'Archil', 'US East', '9b02e7a1…c3d5', '30 days'],
    ['report-2026-W47.pdf', 'application/pdf · 8.1 MiB', 'run_66e2…1b4d', 'Archil', 'US East', '4f8b2c6d…9a10', '30 days'],
    ['export-customers.csv', 'text/csv · 1.2 MiB', 'run_51c8…4a0a', 'Archil', 'US East', 'e2a7c9f4…7b31', '90 days'],
    ['payload-raw.json', 'application/json · 64 KiB', 'run_4b71…e0c3', 'MinIO', 'Local', '0d9e3a17…2c88', '7 days'],
    ['weekly-digest.html', 'text/html · 340 KiB', 'run_8f2c…a91d', 'Archil', 'US East', 'a71f4e02…6d9c', '30 days'],
    ['render-frame-04.png', 'image/png · 5.6 MiB', 'run_9d03…77fa', 'Archil', 'US East', 'c3b81f6a…e402', '30 days'],
    ['audit-log-nov.jsonl', 'application/x-ndjson · 420 KiB', 'run_71bc…9d20', 'Archil', 'US East', 'b82e4d91…5a07', '30 days']
  ];
  for (var r = 0; r < rows.length; r++) {
    var d = rows[r], ry = 34 + r * 64;
    var tile = card(tbl, 16, ry + 18, 28, 28, { fill: '#141414', border: C.strong, r: 7 });
    svgIcon(tile, 'file-text', 7, 7, 14, C.ink2);
    T(tbl, 52, ry + 14, d[0], { size: 11.5, fw: 'sb', color: C.ink });
    T(tbl, 52, ry + 32, d[1], { size: 10, color: C.muted });
    T(tbl, 178, ry + 26, d[2], { size: 10, mono: true, color: C.ink2 });
    var isArchil = d[3] === 'Archil';
    tagChip(tbl, 276, ry + 21, d[3], isArchil ? C.running : C.cancelled, { h: 20, size: 9.5, border: mix(isArchil ? C.running : C.cancelled, C.card, 0.3), fill: mix(isArchil ? C.running : C.cancelled, C.card, 0.11) });
    T(tbl, 366, ry + 26, d[4], { size: 10.5, color: C.ink2 });
    svgIcon(tbl, 'check', 464, ry + 25, 12, C.success);
    T(tbl, 482, ry + 26, d[5], { size: 10, mono: true, color: C.ink2 });
    T(tbl, 602, ry + 26, d[6], { size: 10.5, color: C.ink2 });
    btn(tbl, 738, ry + 19, 'Share', { v: 'secondary', w: 66, h: 26, size: 10.5, pad: 12 });
    if (r < rows.length - 1) hline(tbl, 16, ry + 63, 788, C.hair);
  }
  hline(tbl, 0, 546, 820, C.hair);
  T(tbl, 16, 564, 'Showing 8 of 206 files', { size: 10.5, color: C.muted });
  var more = T(tbl, 0, 564, 'Load more →', { size: 10.5, fw: 'm', color: C.ink2 });
  more.x = 804 - more.width;

  /* Right: storage usage */
  var du = card(root, 1076, 208, 336, 300, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(du, 'STORAGE USAGE');
  chip(du, 336 - 16 - chipW('Healthy', 10, 'check', 8), 9, 'Healthy', C.success, 'check', { h: 22, size: 10 });
  T(du, 16, 36, 'dsk-4f8a…3d16 · US East', { size: 10.5, mono: true, color: C.muted });
  T(du, 16, 60, '50.0 GiB', { size: 22, fw: 'b', color: C.ink, ls: -0.3 });
  T(du, 136, 70, 'of 100 GiB soft limit', { size: 10.5, color: C.muted });
  bar(du, 16, 98, 304, 6, 0.5, C.running);
  circle(du, 16, 116, 6, C.running); T(du, 28, 112, 'Active 5.0 GiB', { size: 10, color: C.muted });
  circle(du, 124, 116, 6, '#4A5A73'); T(du, 136, 112, 'Archive 45.0 GiB', { size: 10, color: C.muted });
  hline(du, 16, 134, 304, C.hair);
  var duRows = [
    ['Active storage · 5.0 GiB', '$2.50'],
    ['Archive storage · 45.0 GiB', '$22.50'],
    ['Tool calls · 20,000', '$5.00'],
    ['Egress · 7.4 GB', '$1.11']
  ];
  for (var u = 0; u < duRows.length; u++) {
    var uy = 146 + u * 21;
    T(du, 16, uy, duRows[u][0], { size: 10.5, color: C.muted });
    T(du, 200, uy, duRows[u][1], { size: 10.5, mono: true, color: C.ink2, w: 120, align: 'RIGHT' });
  }
  hline(du, 16, 236, 304, C.hair);
  T(du, 16, 248, 'Billed this month', { size: 11, fw: 'm', color: C.ink2 });
  T(du, 200, 247, '$31.11', { size: 12, fw: 'sb', color: C.ink, w: 120, align: 'RIGHT' });
  T(du, 16, 268, 'Storage $0.50/GiB-month · commands $0.25/1,000 · egress $0.15/GB', { size: 10, color: C.muted, w: 304, lh: 14 });

  /* Right: recent share links */
  var sl = card(root, 1076, 520, 336, 170, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(sl, 'RECENT SHARE LINKS');
  T(sl, 236, 14, 'Audited', { size: 10, color: C.muted, w: 84, align: 'RIGHT' });
  var links = [
    ['receipt-8821.pdf', '15 min · ada@acme.dev · expires in 12m', 'Active', C.success],
    ['report-W47.pdf', '1 hour · jordan@acme.dev · expired 2h ago', 'Expired', C.muted],
    ['export-customers.csv', '24 h · ada@acme.dev · revoked', 'Revoked', C.failed]
  ];
  for (var l = 0; l < links.length; l++) {
    var ly = 42 + l * 36;
    svgIcon(sl, 'link', 16, ly + 1, 14, C.muted);
    T(sl, 38, ly - 2, links[l][0], { size: 11, fw: 'm', color: C.ink });
    T(sl, 38, ly + 14, links[l][1], { size: 10, color: C.muted });
    T(sl, 236, ly, links[l][2], { size: 10, fw: 'm', color: links[l][3], w: 84, align: 'RIGHT' });
  }
  T(sl, 16, 148, 'Every share link is logged.', { size: 10, color: C.muted });

  /* Right: private downloads */
  var nb = card(root, 1076, 702, 336, 150, { fill: C.card, border: C.hair, r: 10 });
  svgIcon(nb, 'lock', 16, 15, 16, C.ink2);
  T(nb, 40, 17, 'PRIVATE DOWNLOADS', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
  T(nb, 16, 42, 'Share links are created on the server after sign-in, last up to 7 days, and are checked on every download. Storage keys never reach the browser.', { size: 10.5, color: C.ink2, w: 304, lh: 15 });
  T(nb, 16, 120, 'Storage settings →', { size: 11, fw: 'm', color: C.ink });

  /* Share-link modal */
  scrim(root, 0.72);
  var md = card(root, 440, 205, 560, 470, { fill: C.card, border: C.strong, r: 14, shadow: 0.6 });
  var mi = card(md, 20, 20, 36, 36, { fill: '#141414', border: C.strong, r: 9 });
  svgIcon(mi, 'link', 10, 10, 16, C.ink2);
  T(md, 68, 18, 'Create share link', { size: 16, fw: 'b', color: C.ink, ls: -0.2 });
  T(md, 68, 40, 'receipt-8821.pdf · Archil · US East', { size: 11, color: C.muted });
  svgIcon(md, 'x', 524, 22, 16, C.muted);
  hline(md, 0, 76, 560, C.hair);

  T(md, 20, 92, 'LINK EXPIRES', { size: 10, fw: 'sb', color: C.muted, ls: 0.8 });
  var ttls = ['5 min', '15 min', '1 hour', '24 hours'];
  for (var tt = 0; tt < ttls.length; tt++) {
    var tx2 = 20 + tt * 132;
    var ton = tt === 1;
    var tc = card(md, tx2, 112, 124, 34, { fill: ton ? '#141414' : C.sunken, border: ton ? C.ink : C.hair, r: 8 });
    T(tc, 0, 9, ttls[tt], { size: 11.5, fw: ton ? 'm' : 'r', color: ton ? C.ink : C.ink2, w: 124, align: 'CENTER' });
  }
  T(md, 20, 154, 'Default 15 minutes · maximum 7 days', { size: 10, color: C.muted });

  var lp = card(md, 20, 178, 520, 76, { fill: C.sunken, border: C.hair, r: 9 });
  T(lp, 12, 10, 'SHARE LINK', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6 });
  T(lp, 12, 28, 'https://share.cadelora.dev/s/8f3a…c91e?exp=1795000900', { size: 10.5, mono: true, color: C.ink, w: 400 });
  T(lp, 12, 50, 'Anyone with the link can download · expires in 15 minutes', { size: 10, color: C.muted });
  btn(lp, 432, 24, 'Copy', { v: 'secondary', w: 76, h: 28, size: 11 });

  var an = card(md, 20, 268, 520, 92, { fill: mix(C.running, C.card, 0.08), border: mix(C.running, C.card, 0.28), r: 9 });
  svgIcon(an, 'shield-check', 14, 16, 18, C.running);
  T(an, 42, 12, 'Every share link is logged', { size: 12, fw: 'sb', color: C.ink });
  T(an, 42, 32, 'Creating a link records who made it, which file, how long it lasts, and their IP address. Downloads are logged and checked.', { size: 11, color: C.ink2, w: 456, lh: 16 });

  checkbox(md, 20, 378, true);
  T(md, 46, 376, 'I understand anyone with this link can download the file until it expires.', { size: 11.5, color: C.ink2 });
  hline(md, 0, 408, 560, C.hair);
  btn(md, 292, 422, 'Cancel', { v: 'secondary', w: 88, h: 34, size: 12 });
  btn(md, 390, 422, 'Create link', { v: 'primary', w: 150, h: 34, size: 12 });
})();

/* ============================ CD-146 · Sandbox workspace ============================ */
(function build146() {
  var root = newScreen(page, 'CD-146 · Sandbox workspace', 6000);
  sidebar(root, 'Workers');
  topbar(root, ['Acme Production', 'Workers', 'Sandbox workspace']);
  headX(root, 'Sandbox workspace', 'Run untrusted or AI-generated tasks in an isolated environment.', [
    { label: 'Docs', w: 84, icon: 'book' },
    { label: 'Save changes', w: 120, v: 'primary' }
  ]);

  /* Enable card */
  var en = card(root, 236, 112, 1176, 80, { fill: C.card, border: C.hair, r: 10 });
  var et = card(en, 16, 22, 36, 36, { fill: '#141414', border: C.strong, r: 9 });
  svgIcon(et, 'box', 10, 10, 16, C.ink2);
  T(en, 64, 16, 'Sandboxed execution', { size: 12.5, fw: 'sb', color: C.ink });
  chip(en, 224, 12, 'Beta', C.retry, null, { h: 20, size: 9.5 });
  T(en, 64, 36, 'Isolated sandboxes for untrusted or AI-generated tasks. Trusted workers are unchanged.', { size: 11.5, color: C.ink2 });
  T(en, 890, 36, 'Enabled · 2 tasks opted in', { size: 11.5, fw: 'm', color: C.ink2, w: 220, align: 'RIGHT' });
  toggle(en, 1124, 30, true);

  /* Execution mode */
  var em = card(root, 236, 204, 820, 196, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(em, 'EXECUTION MODE');
  var optA = card(em, 16, 40, 386, 112, { fill: '#141414', border: C.ink, r: 10 });
  circle(optA, 16, 17, 14, null, C.ink, 1.5);
  circle(optA, 20, 21, 6, C.ink);
  T(optA, 38, 14, 'On-demand sandbox', { size: 12.5, fw: 'sb', color: C.ink });
  chip(optA, 386 - 14 - chipW('≤ 5 min', 9.5, null, 8), 12, '≤ 5 min', C.running, null, { h: 20, size: 9.5 });
  T(optA, 38, 38, 'Fresh isolated sandbox per command with your files at /mnt/archil. Includes 2 vCPU and 4 GiB memory.', { size: 11, color: C.ink2, w: 332, lh: 16 });
  T(optA, 38, 86, '$0.05 / 1,000 calls · execution included', { size: 10.5, mono: true, color: C.muted });

  var optB = card(em, 418, 40, 386, 112, { fill: C.sunken, border: C.hair, r: 10 });
  circle(optB, 16, 17, 14, null, C.muted, 1.5);
  T(optB, 38, 14, 'Persistent sandbox', { size: 12.5, fw: 'sb', color: C.ink2 });
  chip(optB, 386 - 14 - chipW('≤ 24 h', 9.5, null, 8), 12, '≤ 24 h', C.cancelled, null, { h: 20, size: 9.5 });
  T(optB, 38, 38, 'Pause and resume without losing memory. Restore a snapshot in about 33 ms. Supports private ports.', { size: 11, color: C.ink2, w: 332, lh: 16 });
  T(optB, 38, 86, '$0.055/vCPU-hr + $0.020/GiB-hr', { size: 10.5, mono: true, color: C.muted });

  svgIcon(em, 'info', 16, 164, 14, C.muted);
  T(em, 36, 162, 'Commands stop after 5 minutes. Files stay on the mounted disk, not inside the sandbox.', { size: 10.5, color: C.muted, w: 760 });

  /* Files & environment */
  var dm = card(root, 236, 412, 820, 160, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(dm, 'FILES & ENVIRONMENT');
  function kv2(x, y, label, val, mono) {
    T(dm, x, y, label, { size: 10.5, color: C.muted });
    T(dm, x + 96, y - 0.5, val, { size: 10.5, color: C.ink2, mono: !!mono });
  }
  kv2(16, 44, 'Mount path', '/mnt/archil', true);
  kv2(16, 68, 'Files', 'dsk-4f8a… · mounted automatically', true);
  kv2(16, 92, 'Working folder', '/mnt/archil (root)', true);
  kv2(420, 44, 'Base image', 'python:3.13 · public image', true);
  kv2(420, 68, 'Resources', '2 vCPU / 4 GiB · up to 32 vCPU, 64 GiB');
  kv2(420, 92, 'Session', '24 h max · pause after 30 min idle');
  T(dm, 16, 128, 'Private images available on request · command input up to 100 KiB · output up to 4 MiB each', { size: 10, color: C.muted });

  /* Network access */
  var eg = card(root, 236, 584, 820, 150, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(eg, 'NETWORK ACCESS');
  var dfw = chipW('Blocked by default', 10, 'lock', 8);
  chip(eg, 820 - 16 - dfw, 9, 'Blocked by default', C.success, 'lock', { h: 22, size: 10 });
  T(eg, 16, 42, 'ALLOWED SITES', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.8 });
  var c1 = tagChip(eg, 16, 60, 'pypi.org', C.ink2, { h: 24, size: 10, mono: true, border: C.strong });
  var c2 = tagChip(eg, 16 + c1.width + 8, 60, 'files.pythonhosted.org', C.ink2, { h: 24, size: 10, mono: true, border: C.strong });
  var c3 = tagChip(eg, 16 + c1.width + 8 + c2.width + 8, 60, 'api.stripe.com', C.running, { h: 24, size: 10, mono: true, border: mix(C.running, C.card, 0.3), icon: 'key' });
  var addX = 16 + c1.width + 8 + c2.width + 8 + c3.width + 12;
  T(eg, addX, 64, '+ Add site', { size: 11, fw: 'm', color: C.ink2 });
  T(eg, addX + 64, 64, 'api.stripe.com signs in for you', { size: 10, color: C.muted });
  svgIcon(eg, 'shield', 16, 100, 14, C.muted);
  T(eg, 36, 98, 'Sandboxes cannot reach private networks, other sandboxes, or cloud metadata.', { size: 10.5, color: C.muted, w: 760 });

  /* Safety strip */
  var fq = card(root, 236, 746, 820, 106, { fill: C.card, border: C.hair, r: 10 });
  svgIcon(fq, 'shield-check', 16, 16, 16, C.success);
  T(fq, 40, 14, 'Cadelora stays in control', { size: 11.5, fw: 'sb', color: C.ink });
  T(fq, 40, 34, 'Retries, approvals, action records, and usage limits are handled by Cadelora. The sandbox never controls billing or run state.', { size: 10.5, color: C.ink2, w: 344, lh: 15 });
  vline(fq, 400, 14, 78, C.hair);
  T(fq, 420, 14, 'BEFORE EACH RUN', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.8 });
  T(fq, 420, 36, 'Usage limit check — blocks new runs at the limit', { size: 10.5, color: C.ink2 });
  T(fq, 420, 54, 'Customer budget check — pauses new runs', { size: 10.5, color: C.ink2 });
  T(fq, 420, 72, 'Usage recorded for billing', { size: 10.5, color: C.ink2 });

  /* Right: cost estimate */
  var ce = card(root, 1076, 204, 336, 200, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(ce, 'COST ESTIMATE');
  chip(ce, 336 - 16 - chipW('Metered', 9.5, null, 8), 9, 'Metered', C.running, null, { h: 20, size: 9.5 });
  T(ce, 16, 38, '$0.095', { size: 22, fw: 'b', color: C.ink, ls: -0.3 });
  T(ce, 104, 46, '/ hr', { size: 11, color: C.muted });
  T(ce, 16, 68, '1 vCPU / 2 GiB persistent sandbox', { size: 10.5, color: C.muted });
  hline(ce, 16, 90, 304, C.hair);
  var cr = [['On-demand sandbox', '$0.05 / 1k calls'], ['Active storage', '$0.20 / GiB-mo'], ['Egress', '$0.07 / GB']];
  for (var c = 0; c < cr.length; c++) {
    T(ce, 16, 102 + c * 22, cr[c][0], { size: 10.5, color: C.muted });
    T(ce, 160, 102 + c * 22, cr[c][1], { size: 10.5, mono: true, color: C.ink2, w: 160, align: 'RIGHT' });
  }
  T(ce, 16, 170, '25,000 worker-minutes ≈ $39.58 — billed as usage.', { size: 10, color: C.retry, w: 304, lh: 13 });

  /* Right: limits */
  var qt = card(root, 1076, 416, 336, 180, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(qt, 'LIMITS');
  T(qt, 16, 38, 'Concurrent sandboxes', { size: 10.5, color: C.muted });
  T(qt, 180, 38, '3 / 20', { size: 10.5, mono: true, color: C.ink2, w: 140, align: 'RIGHT' });
  bar(qt, 16, 54, 304, 4, 0.15, C.running);
  T(qt, 16, 70, 'Storage', { size: 10.5, color: C.muted });
  T(qt, 180, 70, '50 / 100 GiB', { size: 10.5, mono: true, color: C.ink2, w: 140, align: 'RIGHT' });
  bar(qt, 16, 86, 304, 4, 0.5, C.running);
  T(qt, 16, 104, 'Max session', { size: 10.5, color: C.muted });
  T(qt, 180, 104, '24 h', { size: 10.5, mono: true, color: C.ink2, w: 140, align: 'RIGHT' });
  T(qt, 16, 126, 'Max vCPU / memory', { size: 10.5, color: C.muted });
  T(qt, 180, 126, '32 vCPU · 64 GiB', { size: 10.5, mono: true, color: C.ink2, w: 140, align: 'RIGHT' });
  T(qt, 16, 148, 'Concurrent commands', { size: 10.5, color: C.muted });
  T(qt, 180, 148, '32', { size: 10.5, mono: true, color: C.ink2, w: 140, align: 'RIGHT' });

  /* Right: secrets */
  var cb = card(root, 1076, 608, 336, 142, { fill: C.card, border: C.hair, r: 10 });
  svgIcon(cb, 'key', 16, 15, 16, C.ink2);
  T(cb, 40, 17, 'SECRETS', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.8 });
  T(cb, 16, 42, 'Secrets are added outside the sandbox only when needed. Access keys and customer secrets never enter the sandbox.', { size: 10.5, color: C.ink2, w: 304, lh: 15 });
  T(cb, 16, 108, 'Network settings →', { size: 11, fw: 'm', color: C.ink });

  /* Right: safety defaults */
  var sd = card(root, 1076, 762, 336, 90, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(sd, 'SAFETY DEFAULTS');
  var saf = ['No secrets inside the sandbox', 'Outbound network blocked by default', 'Usage limits checked before each run'];
  for (var s = 0; s < saf.length; s++) {
    svgIcon(sd, 'check', 16, 35 + s * 18, 12, C.success);
    T(sd, 34, 34 + s * 18, saf[s], { size: 10.5, color: C.ink2 });
  }
})();

/* ============================ CD-147 · Approval policies ============================ */
(function build147() {
  var root = newScreen(page, 'CD-147 · Approval policies', 7500);
  sidebar(root, 'Settings');
  topbar(root, ['Acme Production', 'Settings', 'Approval policies']);
  headX(root, 'Approval policies', 'Choose which AI actions need a human to approve them.', [
    { label: 'Audit log', w: 108, icon: 'external-link' },
    { label: 'Save changes', w: 120, v: 'primary' }
  ]);
  settingsTabsX(root, 'Approval policies');

  metric(root, 236, 164, 285, 'ACTIONS NEEDING APPROVAL', '3 of 12', 'Run batch, Cancel run, Replay run', { h: 76 });
  metric(root, 533, 164, 285, 'PENDING APPROVALS', '2', 'oldest expires in 1 min', { h: 76 });
  metric(root, 830, 164, 285, 'APPROVAL EXPIRY', '5 min', 'single-use · tied to the action', { h: 76 });
  metric(root, 1127, 164, 285, 'DRY RUN REQUIRED', '6 actions', 'changes check before running', { h: 76 });

  /* Approval matrix */
  var mx = card(root, 236, 252, 820, 300, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(mx, 'ACTIONS THAT NEED APPROVAL');
  T(mx, 400, 14, 'Enforced by Cadelora, never by the AI app', { size: 10, color: C.muted, w: 404, align: 'RIGHT' });
  rect(mx, 0, 40, 820, 24, C.sunken);
  hline(mx, 0, 64, 820, C.hair);
  var mh = [['ACTION', 16], ['RISK', 194], ['POLICY', 290], ['APPROVERS', 460], ['DRY RUN', 580], ['NOTIFY', 680]];
  for (var h = 0; h < mh.length; h++) T(mx, mh[h][1], 46, mh[h][0], { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6 });
  var mrows = [
    ['Run task', 'Safe change', 'Auto', 'success', '—', 'Optional', '—'],
    ['Run batch', 'Safe change', 'Ask', 'retry', '1 approver', 'Required', 'Slack + email'],
    ['Create schedule', 'Safe change', 'Ask', 'retry', '1 approver', 'Required', 'Slack'],
    ['Cancel run', 'Destructive', 'Ask', 'retry', '1 approver', 'Optional', 'Slack + email'],
    ['Replay run', 'Destructive', 'Two people', 'running', '2 approvers', 'Required', 'Slack + email'],
    ['Pause queue (soon)', 'Destructive', 'Two people', 'running', '2 approvers', 'Required', 'Slack'],
    ['View run + results', 'Data read', 'Ask', 'retry', '1 approver', 'n/a', '—'],
    ['Billing, delete, admin', 'Sensitive', 'Blocked', 'failed', '—', 'n/a', '—']
  ];
  for (var r = 0; r < mrows.length; r++) {
    var ry = 64 + r * 28;
    var d = mrows[r];
    if (r % 2 === 1) rect(mx, 0, ry, 820, 28, '#070707');
    T(mx, 16, ry + 8, d[0], { size: 10.5, fw: 'm', color: C.ink });
    T(mx, 194, ry + 8, d[1], { size: 10.5, color: C.ink2 });
    chip(mx, 290, ry + 4, d[2], C[d[3]], null, { h: 20, size: 9.5 });
    T(mx, 460, ry + 8, d[4], { size: 10.5, color: C.ink2 });
    T(mx, 580, ry + 8, d[5], { size: 10.5, color: d[5] === 'Required' ? C.ink : C.ink2 });
    T(mx, 680, ry + 8, d[6], { size: 10.5, color: C.ink2 });
    if (r < mrows.length - 1) hline(mx, 16, ry + 28, 788, '#101010');
  }

  /* Approval rules */
  var fq = card(root, 236, 564, 820, 130, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(fq, 'APPROVAL RULES');
  T(fq, 16, 40, 'APPROVERS', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.8 });
  var q1 = card(fq, 16, 58, 184, 40, { fill: C.sunken, border: C.hair, r: 8 });
  T(q1, 12, 12, '1 approver', { size: 11, color: C.ink2 });
  var q2 = card(fq, 208, 58, 184, 40, { fill: '#141414', border: C.ink, r: 8 });
  T(q2, 12, 12, '2 approvers', { size: 11, fw: 'm', color: C.ink });
  svgIcon(q2, 'check', 158, 13, 14, C.success);
  T(fq, 16, 106, 'Requester cannot approve their own action.', { size: 10, color: C.muted });
  vline(fq, 400, 14, 102, C.hair);
  T(fq, 420, 40, 'APPROVAL WINDOW', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.8 });
  var aw = card(fq, 420, 58, 140, 40, { fill: C.sunken, border: C.hair, r: 8 });
  T(aw, 12, 12, '15 min', { size: 11, color: C.ink });
  svgIcon(aw, 'chevron-down', 114, 13, 14, C.muted);
  T(fq, 580, 58, 'On timeout, the action is denied. Approvals apply only to the exact action requested.', { size: 10.5, color: C.ink2, w: 224, lh: 15 });

  /* Approval expiry */
  var ct = card(root, 236, 706, 820, 146, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(ct, 'APPROVAL EXPIRY');
  T(ct, 16, 40, 'EXPIRES AFTER', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.8 });
  var ttls = ['1 min', '5 min', '15 min'];
  for (var t = 0; t < ttls.length; t++) {
    var tx3 = 16 + t * 96;
    var ton = t === 1;
    var tc = card(ct, tx3, 58, 88, 34, { fill: ton ? '#141414' : C.sunken, border: ton ? C.ink : C.hair, r: 8 });
    T(tc, 0, 9, ttls[t], { size: 11, fw: ton ? 'm' : 'r', color: ton ? C.ink : C.ink2, w: 88, align: 'CENTER' });
  }
  T(ct, 16, 104, 'Single use · consumed when the action runs', { size: 10, color: C.muted });
  vline(ct, 400, 14, 118, C.hair);
  T(ct, 420, 40, 'WHAT IT COVERS', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.8 });
  var bind = card(ct, 420, 58, 384, 44, { fill: C.sunken, border: C.hair, r: 7 });
  T(bind, 12, 14, 'One action · exact details · 5 minutes', { size: 11, color: C.ink });
  T(ct, 420, 112, 'Two-step sign-in is required for destructive actions.', { size: 10, color: C.muted });

  /* Right: guardrails */
  var gr = card(root, 1076, 252, 336, 230, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(gr, 'DRY RUN & GUARDRAILS');
  var toggles = ['Require a dry run before changes', 'Create action IDs automatically', 'Show the exact summary to approvers', 'Notify approvers in Slack'];
  for (var g = 0; g < toggles.length; g++) {
    toggle(gr, 16, 38 + g * 32, true);
    T(gr, 60, 41 + g * 32, toggles[g], { size: 11, color: C.ink2 });
  }
  hline(gr, 16, 170, 304, C.hair);
  svgIcon(gr, 'shield-check', 16, 182, 14, C.success);
  T(gr, 40, 178, 'Every AI action — allowed, blocked, or waiting — is added to the audit log.', { size: 10.5, color: C.muted, w: 272, lh: 15 });

  /* Right: pending approvals */
  var pa = card(root, 1076, 494, 336, 224, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(pa, 'PENDING APPROVALS · 2');
  var pend = [
    ['Replay run', 'run_66e2…1b4d · Claude Desktop', '1 of 2 approved · expires in 1 min', C.retry],
    ['Run batch', '84 items · ChatGPT', '1 of 1 approved · expires in 3 min', C.success]
  ];
  for (var p = 0; p < pend.length; p++) {
    var py = 40 + p * 92;
    var pc = card(pa, 16, py, 304, 82, { fill: C.sunken, border: C.hair, r: 8 });
    T(pc, 12, 10, pend[p][0], { size: 11, fw: 'm', color: C.ink });
    T(pc, 12, 28, pend[p][1], { size: 10, color: C.muted });
    T(pc, 12, 46, pend[p][2], { size: 10, color: pend[p][3], w: 170 });
    btn(pc, 192, 48, 'Deny', { v: 'secondary', w: 52, h: 24, size: 10, pad: 10 });
    btn(pc, 252, 48, 'Approve', { v: 'primary', w: 64, h: 24, size: 10, pad: 10 });
  }

  /* Right: audit */
  var au = card(root, 1076, 730, 336, 122, { fill: C.card, border: C.hair, r: 10 });
  sectionTitle(au, 'AUDIT');
  var al = T(au, 0, 14, 'Open audit log →', { size: 10.5, fw: 'm', color: C.ink2 });
  al.x = 320 - al.width;
  var evs = ['Approval requested · 2 min ago', 'Approval granted · 2 min ago', 'Action approved · 14 min ago', 'Approval expired · 1 hr ago'];
  for (var e = 0; e < evs.length; e++) {
    T(au, 16, 36 + e * 16, evs[e], { size: 10, color: C.ink2 });
  }
  T(au, 16, 102, 'Only admins can change these policies in the console.', { size: 10, color: C.muted, w: 304 });
})();
