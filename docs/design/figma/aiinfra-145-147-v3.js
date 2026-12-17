/* Page 15 — AI & Infrastructure: CD-145..CD-147 (App Chrome v3) */
function build145(page) {
  var root = screen(page, 'CD-145 · Artifacts', 3);
  sidebar(root, 'Runs');
  topbar(root, ['Acme Production', { label: 'Files', icon: 'file-text' }]);
  pageHead(root, 'Files', 'Files created by your runs. Downloads are checked and stay private.');
  btn(root, 1412 - 128, 66, 'Upload file', { h: 32, size: 12, v: 'primary', icon: 'upload', w: 128 });
  btn(root, 1412 - 128 - 8 - 152, 66, 'Storage settings', { h: 32, size: 12, icon: 'sliders', w: 152 });

  tabsRow(root, 236, 124, [
    { label: 'All', count: 206 }, { label: 'Ready', count: 198 }, { label: 'Uploading', count: 3 },
    { label: 'Deleted', count: 0 }, { label: 'Expired', count: 5 }
  ], 'All', { w: 1176 });

  input(root, 236, 164, 280, 'Search files, runs, or types…', { icon: 'search', h: 32, size: 12, placeholder: true });
  input(root, 528, 164, 140, 'All storage', { chevron: true, h: 32, size: 12, color: C.ink2 });
  input(root, 680, 164, 132, 'All regions', { chevron: true, h: 32, size: 12, color: C.ink2 });
  input(root, 824, 164, 150, 'Retention: any', { chevron: true, h: 32, size: 12, color: C.ink2 });
  T(root, 1000, 172, 'Copying files · 62%', { size: 11, color: C.muted, w: 412, align: 'RIGHT', lh: 14 });

  /* Files table */
  var tbl = card(root, 236, 208, 820, 604, { fill: C.card, border: C.hair, r: 10 });
  rect(tbl, 0, 0, 820, 36, C.sunken);
  hline(tbl, 0, 36, 820, C.hair);
  var heads = [['FILE', 16], ['RUN', 250], ['STORAGE', 350], ['REGION', 500], ['RETENTION', 600], ['SHARE', 738]];
  for (var h = 0; h < heads.length; h++) T(tbl, heads[h][1], 12, heads[h][0], { size: 11, fw: 'sb', color: C.muted, ls: 0.6 });
  var rows = [
    ['receipt-8821.pdf', 'application/pdf · 2.4 MiB', 'run_9f3k…c21a', 'archil', 'Archil', 'US East', '30 days'],
    ['invoice-8821.json', 'application/json · 18 KiB', 'run_9f3k…c21a', 'archil', 'Archil', 'US East', '30 days'],
    ['report-2026-W47.pdf', 'application/pdf · 8.1 MiB', 'run_66e2…1b4d', 'archil', 'Archil', 'US East', '30 days'],
    ['export-customers.csv', 'text/csv · 1.2 MiB', 'run_51c8…4a0a', 'archil', 'Archil', 'US East', '90 days'],
    ['input-raw.json', 'application/json · 64 KiB', 'run_4b71…e0c3', 'minio', 'MinIO', 'Local', '7 days'],
    ['weekly-digest.html', 'text/html · 340 KiB', 'run_8f2c…a91d', 'archil', 'Archil', 'US East', '30 days'],
    ['render-frame-04.png', 'image/png · 5.6 MiB', 'run_9d03…77fa', 'archil', 'Archil', 'US East', '30 days'],
    ['audit-log-nov.jsonl', 'application/x-ndjson · 420 KiB', 'run_71bc…9d20', 'archil', 'Archil', 'US East', '30 days']
  ];
  for (var r = 0; r < rows.length; r++) {
    var d = rows[r], ry = 36 + r * 64;
    var tile = card(tbl, 16, ry + 18, 28, 28, { fill: '#141414', border: C.strong, r: 7 });
    svgIcon(tile, 'file-text', 7, 7, 14, C.ink2);
    T(tbl, 52, ry + 13, d[0], { size: 12, fw: 'sb', color: C.ink, lh: 16 });
    T(tbl, 52, ry + 32, d[1], { size: 11, color: C.muted, lh: 14 });
    T(tbl, 250, ry + 24, d[2], { size: 11, mono: true, color: C.ink2, lh: 15 });
    logoNode(tbl, d[3], 350, ry + 13, 14);
    T(tbl, 370, ry + 12, d[4], { size: 11, color: C.ink2, lh: 15 });
    svgIcon(tbl, 'check', 350, ry + 33, 12, C.success);
    T(tbl, 366, ry + 32, 'Integrity check passed', { size: 11, color: C.muted, lh: 14 });
    T(tbl, 500, ry + 24, d[5], { size: 11, color: C.ink2, lh: 15 });
    T(tbl, 600, ry + 24, d[6], { size: 11, color: C.ink2, lh: 15 });
    btn(tbl, 738, ry + 19, 'Share', { v: 'secondary', w: 66, h: 26, size: 11, icon: 'share', pad: 9 });
    if (r < rows.length - 1) hline(tbl, 16, ry + 63, 788, C.hair);
  }
  hline(tbl, 0, 548, 820, C.hair);
  T(tbl, 16, 564, 'Showing 8 of 206 files', { size: 11, color: C.muted, lh: 15 });
  var more = T(tbl, 0, 564, 'Load more →', { size: 11, fw: 'm', color: C.ink2, lh: 15 });
  more.x = 804 - more.width;

  /* Right: storage usage */
  var du = card(root, 1076, 208, 336, 300, { fill: C.card, border: C.hair, r: 10 });
  T(du, 16, 12, 'STORAGE USAGE', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  var hc = chip(du, 0, 9, 'Healthy', C.success, 'check', { h: 24, size: 11 }); hc.x = 320 - hc.width;
  T(du, 16, 36, 'Storage · US East', { size: 11, color: C.muted, lh: 14 });
  T(du, 16, 58, '50.0 GiB', { size: 24, fw: 'sb', color: C.ink, ls: -0.4, lh: 30 });
  T(du, 142, 68, 'of 100 GiB soft limit', { size: 11, color: C.muted, lh: 14 });
  bar(du, 16, 98, 304, 6, 50, C.running);
  circle(du, 16, 118, 6, C.running); T(du, 28, 114, 'Active 5.0 GiB', { size: 11, color: C.muted, lh: 14 });
  circle(du, 142, 118, 6, '#4A5A73'); T(du, 154, 114, 'Archive 45.0 GiB', { size: 11, color: C.muted, lh: 14 });
  hline(du, 16, 136, 304, C.hair);
  var duRows = [
    ['Active storage · 5.0 GiB', '$2.50'],
    ['Archive storage · 45.0 GiB', '$22.50'],
    ['Tool calls · 20,000', '$5.00'],
    ['Data transfer · 7.4 GB', '$1.11']
  ];
  for (var u = 0; u < duRows.length; u++) {
    var uy = 148 + u * 21;
    T(du, 16, uy, duRows[u][0], { size: 11, color: C.muted, lh: 15 });
    T(du, 200, uy, duRows[u][1], { size: 11, mono: true, color: C.ink2, w: 120, align: 'RIGHT', lh: 15 });
  }
  hline(du, 16, 238, 304, C.hair);
  T(du, 16, 250, 'Billed this month', { size: 11, fw: 'm', color: C.ink2, lh: 15 });
  T(du, 200, 248, '$31.11', { size: 13, fw: 'sb', color: C.ink, w: 120, align: 'RIGHT', lh: 17 });
  T(du, 16, 272, 'View pricing →', { size: 11, fw: 'm', color: C.ink2, lh: 14 });

  /* Right: recent share links */
  var sl = card(root, 1076, 520, 336, 170, { fill: C.card, border: C.hair, r: 10 });
  T(sl, 16, 12, 'RECENT SHARE LINKS', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  T(sl, 236, 12, 'Audited', { size: 11, color: C.muted, w: 84, align: 'RIGHT' });
  var links = [
    ['receipt-8821.pdf', '15 min · ada@acme.dev · expires in 12m', 'Active', C.success],
    ['report-W47.pdf', '1 hour · jordan@acme.dev · expired 2h ago', 'Expired', C.cancelled],
    ['export-customers.csv', '24 h · ada@acme.dev · revoked', 'Revoked', C.cancelled]
  ];
  for (var l = 0; l < links.length; l++) {
    var ly = 42 + l * 38;
    svgIcon(sl, 'link', 16, ly + 1, 14, C.muted);
    T(sl, 38, ly - 1, links[l][0], { size: 11, fw: 'm', color: C.ink, lh: 15 });
    T(sl, 38, ly + 15, links[l][1], { size: 11, color: C.muted, lh: 14 });
    T(sl, 236, ly, links[l][2], { size: 11, fw: 'm', color: links[l][3], w: 84, align: 'RIGHT', lh: 15 });
  }
  T(sl, 16, 152, 'Every share link is logged.', { size: 11, color: C.muted, lh: 14 });

  /* Right: private downloads */
  var nb = card(root, 1076, 702, 336, 150, { fill: C.card, border: C.hair, r: 10 });
  svgIcon(nb, 'lock', 16, 14, 16, C.ink2);
  T(nb, 40, 15, 'PRIVATE DOWNLOADS', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  T(nb, 16, 40, 'Share links are created on the server after sign-in, last up to 7 days, and are checked on every download. Storage keys never reach the browser.', { size: 11, color: C.ink2, w: 304, lh: 15 });
  T(nb, 16, 122, 'Storage settings →', { size: 11, fw: 'm', color: C.ink, lh: 14 });

  /* Share-link modal */
  scrim(root, 0.72);
  var md = card(root, 440, 205, 560, 470, { fill: C.card, border: C.strong, r: 14, shadow: 0.6 });
  var mi = card(md, 20, 20, 36, 36, { fill: '#141414', border: C.strong, r: 9 });
  svgIcon(mi, 'link', 10, 10, 16, C.ink2);
  T(md, 68, 18, 'Create share link', { size: 16, fw: 'sb', color: C.ink, ls: -0.2, lh: 20 });
  T(md, 68, 40, 'receipt-8821.pdf · US East', { size: 11, color: C.muted, lh: 14 });
  svgIcon(md, 'x', 524, 22, 16, C.muted);
  hline(md, 0, 76, 560, C.hair);

  T(md, 20, 92, 'LINK EXPIRES', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  var ttls = ['5 min', '15 min', '1 hour', '24 hours'];
  for (var tt = 0; tt < ttls.length; tt++) {
    var tx2 = 20 + tt * 132;
    var ton = tt === 1;
    var tc = card(md, tx2, 112, 124, 34, { fill: ton ? '#141414' : C.sunken, border: ton ? C.ink : C.hair, r: 8 });
    T(tc, 0, 9, ttls[tt], { size: 12, fw: ton ? 'm' : 'r', color: ton ? C.ink : C.ink2, w: 124, align: 'CENTER', lh: 16 });
  }
  T(md, 20, 154, 'Default 15 minutes · maximum 7 days', { size: 11, color: C.muted, lh: 14 });

  var lp = card(md, 20, 178, 520, 76, { fill: C.sunken, border: C.hair, r: 9 });
  T(lp, 12, 10, 'SHARE LINK', { size: 11, fw: 'sb', color: C.muted, ls: 0.6 });
  T(lp, 12, 28, 'https://share.cadelora.dev/s/8f3a…c91e?exp=1795000900', { size: 11, mono: true, color: C.ink, w: 400, lh: 15 });
  T(lp, 12, 50, 'Anyone with the link can download · expires in 15 minutes', { size: 11, color: C.muted, lh: 14 });
  btn(lp, 432, 24, 'Copy', { v: 'secondary', w: 76, h: 28, size: 11, icon: 'copy' });

  var an = card(md, 20, 268, 520, 92, { fill: mix(C.running, C.card, 0.08), border: mix(C.running, C.card, 0.28), r: 9 });
  svgIcon(an, 'shield-check', 14, 16, 18, C.running);
  T(an, 42, 12, 'Every share link is logged', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  T(an, 42, 32, 'Creating a link records who made it, which file, how long it lasts, and their IP address. Downloads are logged and checked.', { size: 11, color: C.ink2, w: 456, lh: 15 });

  checkbox(md, 20, 378, true);
  T(md, 46, 376, 'I understand anyone with this link can download the file until it expires.', { size: 11, color: C.ink2, lh: 15 });
  hline(md, 0, 408, 560, C.hair);
  btn(md, 292, 422, 'Cancel', { v: 'secondary', w: 88, h: 34, size: 12 });
  btn(md, 390, 422, 'Create link', { v: 'primary', w: 150, h: 34, size: 12 });
}

function build146(page) {
  var root = screen(page, 'CD-146 · Sandbox workspace', 4);
  sidebar(root, 'Sandboxes');
  topbar(root, ['Acme Production', 'Sandboxes', 'Sandbox workspace']);
  pageHead(root, 'Sandbox workspace', 'Run untrusted or AI-generated tasks in a separate sandbox.');
  btn(root, 1412 - 124, 66, 'Save changes', { h: 32, size: 12, v: 'primary', w: 124 });
  btn(root, 1412 - 124 - 8 - 84, 66, 'Docs', { h: 32, size: 12, icon: 'book', w: 84 });

  /* Enable card */
  var en = card(root, 236, 112, 1176, 80, { fill: C.card, border: C.hair, r: 10 });
  var et = card(en, 16, 22, 36, 36, { fill: '#141414', border: C.strong, r: 9 });
  svgIcon(et, 'box', 10, 10, 16, C.ink2);
  T(en, 64, 14, 'Sandboxed execution', { size: 13, fw: 'sb', color: C.ink, lh: 17 });
  chip(en, 224, 12, 'Beta', C.retry, null, { h: 22, size: 11 });
  T(en, 64, 36, 'Isolated sandboxes for untrusted or AI-generated tasks. Trusted workers are unchanged.', { size: 12, color: C.ink2, lh: 16 });
  T(en, 890, 36, 'Enabled · 2 tasks opted in', { size: 12, fw: 'm', color: C.ink2, w: 220, align: 'RIGHT', lh: 16 });
  toggle(en, 1124, 30, true);

  /* Execution mode */
  var em = card(root, 236, 204, 820, 200, { fill: C.card, border: C.hair, r: 10 });
  T(em, 16, 12, 'EXECUTION MODE', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  var optA = card(em, 16, 40, 386, 112, { fill: '#141414', border: C.ink, r: 10 });
  circle(optA, 16, 17, 14, null, C.ink, 1.5);
  circle(optA, 20, 21, 6, C.ink);
  T(optA, 38, 12, 'On-demand sandbox', { size: 13, fw: 'sb', color: C.ink, lh: 17 });
  var oc = chip(optA, 0, 10, '5 min max', C.running, null, { h: 22, size: 11 }); oc.x = 386 - 14 - oc.width;
  T(optA, 38, 38, 'A new sandbox for each command, with your files available. Includes 2 vCPU and 4 GiB memory.', { size: 11, color: C.ink2, w: 332, lh: 15 });
  T(optA, 38, 86, '$0.05 / 1,000 calls · execution included', { size: 11, mono: true, color: C.muted, lh: 14 });

  var optB = card(em, 418, 40, 386, 112, { fill: C.sunken, border: C.hair, r: 10 });
  circle(optB, 16, 17, 14, null, C.muted, 1.5);
  T(optB, 38, 12, 'Persistent sandbox', { size: 13, fw: 'sb', color: C.ink2, lh: 17 });
  var oc2 = chip(optB, 0, 10, '24 h max', C.cancelled, null, { h: 22, size: 11 }); oc2.x = 386 - 14 - oc2.width;
  T(optB, 38, 38, 'Pause and resume without losing memory. Restore a snapshot in about 33 ms. Supports private ports.', { size: 11, color: C.ink2, w: 332, lh: 15 });
  T(optB, 38, 86, '$0.055/vCPU-hr + $0.020/GiB-hr', { size: 11, mono: true, color: C.muted, lh: 14 });

  svgIcon(em, 'info', 16, 166, 14, C.muted);
  T(em, 36, 163, 'Commands stop after 5 minutes. Files stay in storage after the sandbox ends.', { size: 11, color: C.muted, w: 760, lh: 15 });

  /* Files & environment */
  var dm = card(root, 236, 416, 820, 160, { fill: C.card, border: C.hair, r: 10 });
  T(dm, 16, 12, 'FILES & ENVIRONMENT', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  function kv2(x, y, label, val, mono) {
    T(dm, x, y, label, { size: 11, color: C.muted, lh: 15 });
    T(dm, x + 100, y, val, { size: 11, color: C.ink2, mono: !!mono, lh: 15 });
  }
  kv2(16, 44, 'Files', 'Available inside the sandbox');
  kv2(16, 68, 'Working folder', 'Sandbox root');
  kv2(16, 92, 'Base image', 'python:3.13 · public image', true);
  kv2(420, 44, 'Resources', '2 vCPU / 4 GiB · up to 32 vCPU, 64 GiB');
  kv2(420, 68, 'Session', '24 h max · pause after 30 min idle');
  kv2(420, 92, 'Images', 'Private images available on request');
  T(dm, 16, 128, 'Advanced: mount path /mnt/archil · input up to 100 KiB · output up to 4 MiB each', { size: 11, mono: true, color: C.muted, lh: 14 });

  /* Network access */
  var eg = card(root, 236, 588, 820, 150, { fill: C.card, border: C.hair, r: 10 });
  T(eg, 16, 12, 'NETWORK ACCESS', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  var dfw = chip(eg, 0, 9, 'Blocked by default', C.success, 'lock', { h: 24, size: 11 }); dfw.x = 804 - dfw.width;
  T(eg, 16, 44, 'ALLOWED SITES', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  var c1 = tag(eg, 16, 62, 'pypi.org', { h: 26, size: 11, mono: true, color: C.ink2, border: C.strong });
  var c2 = tag(eg, 16 + c1.width + 8, 62, 'files.pythonhosted.org', { h: 26, size: 11, mono: true, color: C.ink2, border: C.strong });
  var c3 = tag(eg, 16 + c1.width + 8 + c2.width + 8, 62, 'api.stripe.com', { h: 26, size: 11, mono: true, color: C.running, border: mix(C.running, C.card, 0.3), icon: 'key' });
  var addX = 16 + c1.width + 8 + c2.width + 8 + c3.width + 12;
  T(eg, addX, 68, '+ Add site', { size: 11, fw: 'm', color: C.ink2, lh: 15 });
  T(eg, addX + 72, 68, 'Cadelora signs in for you', { size: 11, color: C.muted, lh: 15 });
  svgIcon(eg, 'shield', 16, 102, 14, C.muted);
  T(eg, 36, 100, 'Sandboxes cannot reach private networks, other sandboxes, or cloud metadata.', { size: 11, color: C.muted, w: 760, lh: 15 });

  /* Safety strip */
  var fq = card(root, 236, 750, 820, 102, { fill: C.card, border: C.hair, r: 10 });
  svgIcon(fq, 'shield-check', 16, 16, 16, C.success);
  T(fq, 40, 12, 'Cadelora handles retries, approvals, and limits', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  T(fq, 40, 32, 'Billing and run state stay in Cadelora. The sandbox never controls them.', { size: 11, color: C.ink2, w: 344, lh: 15 });
  vline(fq, 400, 14, 74, C.hair);
  T(fq, 420, 12, 'BEFORE EACH RUN', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  T(fq, 420, 34, 'Usage limit check: stops new runs at the limit', { size: 11, color: C.ink2, lh: 15 });
  T(fq, 420, 52, 'Customer budget check: pauses new runs', { size: 11, color: C.ink2, lh: 15 });
  T(fq, 420, 70, 'Usage recorded for billing', { size: 11, color: C.ink2, lh: 15 });

  /* Right: cost estimate */
  var ce = card(root, 1076, 204, 336, 204, { fill: C.card, border: C.hair, r: 10 });
  T(ce, 16, 12, 'COST ESTIMATE', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  var mt = chip(ce, 0, 9, 'Metered', C.running, null, { h: 22, size: 11 }); mt.x = 320 - mt.width;
  T(ce, 16, 40, '$0.095', { size: 24, fw: 'sb', color: C.ink, ls: -0.4, lh: 30 });
  T(ce, 112, 50, '/ hr', { size: 11, color: C.muted, lh: 14 });
  T(ce, 16, 72, '1 vCPU / 2 GiB persistent sandbox', { size: 11, color: C.muted, lh: 14 });
  hline(ce, 16, 94, 304, C.hair);
  var cr = [['On-demand sandbox', '$0.05 / 1k calls'], ['Active storage', '$0.20 / GiB-mo'], ['Data transfer', '$0.07 / GB']];
  for (var c = 0; c < cr.length; c++) {
    T(ce, 16, 106 + c * 22, cr[c][0], { size: 11, color: C.muted, lh: 15 });
    T(ce, 160, 106 + c * 22, cr[c][1], { size: 11, mono: true, color: C.ink2, w: 160, align: 'RIGHT', lh: 15 });
  }
  T(ce, 16, 176, '25,000 worker minutes ≈ $39.58, billed as usage.', { size: 11, color: C.retry, w: 304, lh: 14 });

  /* Right: limits */
  var qt = card(root, 1076, 420, 336, 180, { fill: C.card, border: C.hair, r: 10 });
  T(qt, 16, 12, 'LIMITS', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  var qrows = [
    ['Concurrent sandboxes', '3 / 20', 15],
    ['Storage', '50 / 100 GiB', 50],
    ['Max session', '24 h', null],
    ['Max vCPU / memory', '32 vCPU · 64 GiB', null],
    ['Concurrent commands', '32', null]
  ];
  for (var q = 0; q < qrows.length; q++) {
    var qy = 38 + q * 26;
    T(qt, 16, qy, qrows[q][0], { size: 11, color: C.muted, lh: 15 });
    T(qt, 180, qy, qrows[q][1], { size: 11, mono: true, color: C.ink2, w: 140, align: 'RIGHT', lh: 15 });
    if (qrows[q][2] !== null) bar(qt, 16, qy + 16, 304, 4, qrows[q][2], C.running);
  }

  /* Right: secrets */
  var cb = card(root, 1076, 612, 336, 142, { fill: C.card, border: C.hair, r: 10 });
  svgIcon(cb, 'key', 16, 14, 16, C.ink2);
  T(cb, 40, 15, 'SECRETS', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  T(cb, 16, 40, 'Cadelora uses secrets on your behalf. They are never copied into the sandbox.', { size: 11, color: C.ink2, w: 304, lh: 15 });
  T(cb, 16, 114, 'Network settings →', { size: 11, fw: 'm', color: C.ink, lh: 14 });

  /* Right: safety defaults */
  var sd = card(root, 1076, 766, 336, 86, { fill: C.card, border: C.hair, r: 10 });
  T(sd, 16, 12, 'SAFETY DEFAULTS', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  var saf = ['Secrets stay outside the sandbox', 'Outbound network blocked by default', 'Usage limits checked before each run'];
  for (var s = 0; s < saf.length; s++) {
    svgIcon(sd, 'check', 16, 35 + s * 17, 12, C.success);
    T(sd, 34, 33 + s * 17, saf[s], { size: 11, color: C.ink2, lh: 15 });
  }
}

function build147(page) {
  var root = screen(page, 'CD-147 · Approval policies', 5);
  sidebar(root, 'Settings');
  topbar(root, ['Acme Production', 'Settings', 'Approval policies']);
  pageHead(root, 'Approval policies', 'Choose which AI actions need a person to approve them.');
  btn(root, 1412 - 124, 66, 'Save changes', { h: 32, size: 12, v: 'primary', w: 124 });
  btn(root, 1412 - 124 - 8 - 108, 66, 'Audit log', { h: 32, size: 12, icon: 'external-link', w: 108 });
  settingsTabs(root, 'Approval policies', 124);

  var kpis = [
    ['ACTIONS NEEDING APPROVAL', '3 of 12', 'Run batch, Cancel run, Replay run'],
    ['PENDING APPROVALS', '2', 'Oldest expires in 1 min'],
    ['APPROVAL EXPIRY', '5 min', 'Single-use · tied to the action'],
    ['PREVIEW REQUIRED', '6 actions', 'Check changes before running']
  ];
  for (var ki = 0; ki < kpis.length; ki++) metric(root, 236 + ki * 298, 164, 282, kpis[ki][0], kpis[ki][1], kpis[ki][2], { h: 80 });

  /* Approval matrix */
  var mx = card(root, 236, 256, 820, 300, { fill: C.card, border: C.hair, r: 10 });
  T(mx, 16, 12, 'ACTIONS THAT NEED APPROVAL', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  T(mx, 360, 12, 'Cadelora checks approvals before running the action.', { size: 11, color: C.muted, w: 444, align: 'RIGHT' });
  rect(mx, 0, 36, 820, 26, C.sunken);
  hline(mx, 0, 62, 820, C.hair);
  var mh = [['ACTION', 16], ['RISK', 194], ['POLICY', 290], ['APPROVERS', 452], ['PREVIEW', 568], ['NOTIFY', 680]];
  for (var h = 0; h < mh.length; h++) T(mx, mh[h][1], 43, mh[h][0], { size: 11, fw: 'sb', color: C.muted, ls: 0.6 });
  var mrows = [
    ['Run task', 'Safe change', 'Auto', 'success', 'check', '—', 'Not needed', '—'],
    ['Run batch', 'Safe change', 'Ask', 'retry', 'clock', '1 approver', 'Required', 'Slack + email'],
    ['Create schedule', 'Safe change', 'Ask', 'retry', 'clock', '1 approver', 'Required', 'Slack'],
    ['Cancel run', 'Destructive', 'Ask', 'retry', 'clock', '1 approver', 'Optional', 'Slack + email'],
    ['Replay run', 'Destructive', 'Two-person', 'running', 'users', '2 approvers', 'Required', 'Slack + email'],
    ['Pause queue', 'Destructive', 'Two-person', 'running', 'users', '2 approvers', 'Required', 'Slack'],
    ['View run + results', 'Data read', 'Auto', 'success', 'check', '—', 'Not needed', '—'],
    ['Billing, delete, admin', 'Sensitive', 'Blocked', 'failed', 'ban', '—', 'Not needed', '—']
  ];
  for (var r = 0; r < mrows.length; r++) {
    var ry = 62 + r * 29;
    var d = mrows[r];
    if (r % 2 === 1) rect(mx, 0, ry, 820, 29, '#070707');
    T(mx, 16, ry + 8, d[0], { size: 11, fw: 'm', color: C.ink, lh: 15 });
    T(mx, 194, ry + 8, d[1], { size: 11, color: C.ink2, lh: 15 });
    chip(mx, 290, ry + 4, d[2], C[d[3]], d[4], { h: 21, size: 11, padX: 8 });
    T(mx, 452, ry + 8, d[5], { size: 11, color: C.ink2, lh: 15 });
    T(mx, 568, ry + 8, d[6], { size: 11, color: d[6] === 'Required' ? C.ink : C.ink2, lh: 15 });
    if (d[7].indexOf('Slack') >= 0) {
      logoNode(mx, 'slack', 680, ry + 7, 14);
      T(mx, 698, ry + 8, d[7], { size: 11, color: C.ink2, lh: 15 });
    } else {
      T(mx, 680, ry + 8, d[7], { size: 11, color: C.ink2, lh: 15 });
    }
    if (r < mrows.length - 1) hline(mx, 16, ry + 29, 788, '#101010');
  }

  /* Approval rules */
  var fq = card(root, 236, 568, 820, 126, { fill: C.card, border: C.hair, r: 10 });
  T(fq, 16, 12, 'APPROVAL RULES', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  T(fq, 16, 40, 'APPROVERS', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  var q1 = card(fq, 16, 58, 184, 40, { fill: C.sunken, border: C.hair, r: 8 });
  T(q1, 12, 12, '1 approver', { size: 12, color: C.ink2, lh: 16 });
  var q2 = card(fq, 208, 58, 184, 40, { fill: '#141414', border: C.ink, r: 8 });
  T(q2, 12, 12, '2 approvers', { size: 12, fw: 'm', color: C.ink, lh: 16 });
  svgIcon(q2, 'check', 158, 13, 14, C.success);
  T(fq, 16, 104, 'Requester cannot approve their own action.', { size: 11, color: C.muted, lh: 14 });
  vline(fq, 400, 14, 98, C.hair);
  T(fq, 420, 40, 'APPROVAL WINDOW', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  var aw = card(fq, 420, 58, 140, 40, { fill: C.sunken, border: C.hair, r: 8 });
  T(aw, 12, 12, '15 min', { size: 12, color: C.ink, lh: 16 });
  svgIcon(aw, 'chevron-down', 114, 13, 14, C.muted);
  T(fq, 580, 58, 'On timeout, the action is denied. Approvals apply only to the exact action requested.', { size: 11, color: C.ink2, w: 224, lh: 15 });

  /* Approval expiry */
  var ct = card(root, 236, 706, 820, 146, { fill: C.card, border: C.hair, r: 10 });
  T(ct, 16, 12, 'APPROVAL EXPIRY', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  T(ct, 16, 40, 'EXPIRES AFTER', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  var ttls = ['1 min', '5 min', '15 min'];
  for (var t = 0; t < ttls.length; t++) {
    var tx3 = 16 + t * 96;
    var ton = t === 1;
    var tc = card(ct, tx3, 58, 88, 34, { fill: ton ? '#141414' : C.sunken, border: ton ? C.ink : C.hair, r: 8 });
    T(tc, 0, 9, ttls[t], { size: 12, fw: ton ? 'm' : 'r', color: ton ? C.ink : C.ink2, w: 88, align: 'CENTER', lh: 16 });
  }
  T(ct, 16, 104, 'Single use. Consumed when the action runs.', { size: 11, color: C.muted, lh: 14 });
  vline(ct, 400, 14, 118, C.hair);
  T(ct, 420, 40, 'WHAT IT COVERS', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  var bind = card(ct, 420, 58, 384, 44, { fill: C.sunken, border: C.hair, r: 7 });
  T(bind, 12, 13, 'One action · exact details · 5 minutes', { size: 12, color: C.ink, lh: 16 });
  T(ct, 420, 112, 'Confirm it\'s you with your passkey for destructive actions.', { size: 11, color: C.muted, lh: 14 });

  /* Right: guardrails */
  var gr = card(root, 1076, 256, 336, 230, { fill: C.card, border: C.hair, r: 10 });
  T(gr, 16, 12, 'PREVIEW & GUARDRAILS', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  var toggles = ['Require a preview before changes', 'Create action IDs automatically', 'Show the exact summary to approvers', 'Notify approvers in Slack'];
  for (var g = 0; g < toggles.length; g++) {
    toggle(gr, 16, 38 + g * 32, true);
    if (g === 3) logoNode(gr, 'slack', 60, 41 + g * 32, 14);
    T(gr, g === 3 ? 80 : 60, 41 + g * 32, toggles[g], { size: 11, color: C.ink2, lh: 15 });
  }
  hline(gr, 16, 170, 304, C.hair);
  svgIcon(gr, 'shield-check', 16, 182, 14, C.success);
  T(gr, 40, 176, 'Every AI action is added to the audit log, including allowed, blocked, and waiting.', { size: 11, color: C.muted, w: 272, lh: 15 });

  /* Right: pending approvals */
  var pa = card(root, 1076, 498, 336, 224, { fill: C.card, border: C.hair, r: 10 });
  T(pa, 16, 12, 'PENDING APPROVALS · 2', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  var pend = [
    ['Replay run', 'run_66e2…1b4d · Claude Desktop', '1 of 2 · expires in 1 min', C.retry, 'claude'],
    ['Run batch', '84 items · ChatGPT', '1 of 1 · expires in 3 min', C.success, 'openai']
  ];
  for (var p = 0; p < pend.length; p++) {
    var py = 40 + p * 92;
    var pc = card(pa, 16, py, 304, 82, { fill: C.sunken, border: C.hair, r: 8 });
    T(pc, 12, 10, pend[p][0], { size: 12, fw: 'm', color: C.ink, lh: 16 });
    logoTile(pc, pend[p][4], 304 - 12 - 24, 10, 24, { r: 6, logoSize: 14 });
    T(pc, 12, 28, pend[p][1], { size: 11, color: C.muted, lh: 14 });
    T(pc, 12, 46, pend[p][2], { size: 11, color: pend[p][3], w: 164, lh: 14 });
    btn(pc, 184, 48, 'Deny', { v: 'secondary', w: 54, h: 24, size: 11, pad: 8 });
    btn(pc, 244, 48, 'Approve', { v: 'primary', w: 64, h: 24, size: 11, pad: 8 });
  }

  /* Right: audit */
  var au = card(root, 1076, 734, 336, 118, { fill: C.card, border: C.hair, r: 10 });
  T(au, 16, 12, 'AUDIT', { size: 11, fw: 'sb', color: C.muted, ls: 0.8 });
  var al = T(au, 0, 12, 'Open audit log →', { size: 11, fw: 'm', color: C.ink2, lh: 14 });
  al.x = 320 - al.width;
  var evs = ['Approval requested · 2 min ago', 'Approval granted · 2 min ago', 'Action approved · 14 min ago', 'Approval expired · 1 hr ago'];
  for (var e = 0; e < evs.length; e++) {
    T(au, 16, 34 + e * 16, evs[e], { size: 11, color: C.ink2, lh: 14 });
  }
  T(au, 16, 100, 'Only admins can change these policies.', { size: 11, color: C.muted, w: 304, lh: 14 });
}
