/* CD-145 · Artifacts (page 15) — aligned with official price book */
await loadFonts();
var page = figma.root.children.find(function (p) { return p.name === '15 - AI & Infrastructure'; });
if (!page) { page = figma.createPage(); page.name = '15 - AI & Infrastructure'; }
await figma.setCurrentPageAsync(page);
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
