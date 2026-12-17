/* CD-174..CD-177 — Page 19 Storage & compute providers */
await loadFonts();

var PAGE_NAME = '19 - Storage & compute providers';
var page = figma.root.children.find(function (p) { return p.name === PAGE_NAME; });
if (!page) { page = figma.createPage(); page.name = PAGE_NAME; }
await figma.setCurrentPageAsync(page);

/* ============================ CD-174 · Settings — Storage providers ============================ */
(function build174() {
  var root = newScreen(page, 'CD-174 · Settings — Storage providers', 0);
  shellSidebar(root, 'Settings');
  shellTopbar(root, ['Acme Production', 'Settings', 'Storage providers']);
  pageTitleP(root, 'Storage providers', 'Files are stored with the provider you choose. You can use different providers for different regions or customers.', [
    { label: 'Routing rules', w: 136, v: 'secondary', icon: 'list' },
    { label: 'Add storage provider', w: 182, v: 'primary', icon: 'plus' }
  ]);
  settingsTabsP(root, 'Storage providers');

  /* Default provider card */
  var d = card(root, 236, 162, 1176, 132, { fill: C.card, border: C.strong, r: 10 });
  T(d, 20, 16, 'DEFAULT STORAGE PROVIDER', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
  var dn = T(d, 20, 36, 'Archil', { size: 20, fw: 'b', color: C.ink, ls: -0.2 });
  var hc = chip(d, 20 + Math.round(dn.width) + 12, 37, 'Healthy', C.success, 'check-circle', { h: 24, size: 10.5 });
  tagP(d, 20 + Math.round(dn.width) + 12 + hc.width + 8, 37, 'Default', 74, 24, { icon: 'check', color: C.ink2 });
  T(d, 20, 72, 'US East · 50.0 GiB used · 206 files', { size: 12, color: C.ink2 });
  T(d, 20, 96, 'New files go to Archil US East unless a routing rule sends them elsewhere.', { size: 11.5, color: C.muted });
  btnC(d, 1176 - 20 - 142, 50, 142, 30, 'Test connection', { size: 11.5 });
  btnC(d, 1176 - 20 - 142 - 8 - 96, 50, 96, 30, 'Configure', { size: 11.5 });

  /* Connected providers table */
  var lc = card(root, 236, 306, 1176, 396, { fill: C.card, border: C.hair, r: 10 });
  T(lc, 20, 15, 'CONNECTED PROVIDERS', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
  T(lc, 0, 15, '5 providers · 1 needs attention', { size: 10.5, color: C.muted, w: 1156, align: 'RIGHT' });
  rect(lc, 0, 44, 1176, 28, C.sunken);
  hline(lc, 0, 44, 1176, C.hair);
  hline(lc, 0, 72, 1176, C.hair);
  var heads = [['PROVIDER', 20], ['STATUS', 300], ['REGION', 446], ['USED', 586], ['FILES', 676]];
  for (var h = 0; h < heads.length; h++) T(lc, heads[h][1], 52, heads[h][0], { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6 });
  T(lc, 0, 52, 'ACTIONS', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6, w: 1156, align: 'RIGHT' });

  var rows = [
    { name: 'Archil', sub: 'Added Sep 12', icon: 'hard-drive', status: 'Healthy', tone: C.success, sicon: 'check-circle', region: 'US East', used: '50.0 GiB', files: '206', isDefault: true },
    { name: 'Amazon S3', sub: 'Added Oct 4', icon: 'database', status: 'Healthy', tone: C.success, sicon: 'check-circle', region: 'US East', used: '12.4 GiB', files: '84' },
    { name: 'Cloudflare R2', sub: 'Added Nov 12', icon: 'cloud', status: 'Healthy', tone: C.success, sicon: 'check-circle', region: 'EU West', used: '4.8 GiB', files: '41' },
    { name: 'Google Cloud Storage', sub: 'Added Nov 20', icon: 'box', status: 'Healthy', tone: C.success, sicon: 'check-circle', region: 'US Central', used: '2.1 GiB', files: '18' },
    { name: 'MinIO', sub: 'Connection failed 2h ago', icon: 'server', status: 'Needs attention', tone: C.retry, sicon: 'alert-triangle', region: 'Frankfurt', used: '1.2 GiB', files: '12' }
  ];
  for (var r = 0; r < rows.length; r++) {
    var d2 = rows[r], ry = 72 + r * 56;
    if (r > 0) hline(lc, 0, ry, 1176, C.hair);
    pTile(lc, 20, ry + 16, 24, d2.icon);
    T(lc, 54, ry + 12, d2.name, { size: 12.5, fw: 'sb', color: C.ink });
    T(lc, 54, ry + 30, d2.sub, { size: 10.5, color: C.muted });
    chip(lc, 300, ry + 17, d2.status, d2.tone, d2.sicon, { h: 22, size: 10.5 });
    T(lc, 446, ry + 21, d2.region, { size: 11.5, color: C.ink2 });
    T(lc, 586, ry + 21, d2.used, { size: 11.5, color: C.ink2 });
    T(lc, 676, ry + 21, d2.files, { size: 11.5, color: C.ink2 });
    btnC(lc, 1084, ry + 15, 72, 26, 'Configure', { size: 10.5 });
    btnC(lc, 969, ry + 15, 107, 26, 'Test connection', { size: 10.5 });
    if (d2.isDefault) tagP(lc, 860, ry + 15, 'Default', 101, 26, { icon: 'check', color: C.ink2 });
    else btnC(lc, 860, ry + 15, 101, 26, 'Set as default', { size: 10.5 });
  }
  T(lc, 20, 368, 'Changing the default only affects new files. Existing files stay where they are. Storage is $0.50 per GiB-month · egress $0.15 per GB.', { size: 10.5, color: C.muted });

  /* Routing summary card */
  var rc = card(root, 236, 718, 580, 150, { fill: C.card, border: C.hair, r: 10 });
  var rt = T(rc, 20, 16, 'Routing rules', { size: 13, fw: 'sb', color: C.ink });
  chip(rc, 20 + Math.round(rt.width) + 10, 13, '3 active', C.cancelled, null, { h: 20, size: 10 });
  T(rc, 20, 42, 'Send files to different providers by region, customer, or file type.', { size: 11.5, color: C.ink2, w: 520 });
  T(rc, 20, 62, '3 rules · 1 migration copying existing files', { size: 10.5, color: C.muted });
  btnC(rc, 20, 98, 150, 30, 'View routing rules', { size: 11.5 });

  /* Private connection details card */
  var cc = card(root, 832, 718, 580, 150, { fill: C.card, border: C.hair, r: 10 });
  var lt = card(cc, 20, 18, 30, 30, { fill: '#141414', border: C.hair, r: 8 });
  svgIcon(lt, 'lock', 8, 8, 14, C.ink2);
  T(cc, 62, 18, 'Connection details stay private', { size: 13, fw: 'sb', color: C.ink });
  T(cc, 62, 42, 'Keys and account details are stored securely and only shown inside Configure.', { size: 11.5, color: C.ink2, w: 490, lh: 16 });
  T(cc, 62, 84, 'Cadelora never shows keys or storage addresses on this page.', { size: 10.5, color: C.muted });
})();

/* ============================ CD-175 · Storage routing rules ============================ */
(function build175() {
  var root = newScreen(page, 'CD-175 · Storage routing rules', 1500);
  shellSidebar(root, 'Settings');
  shellTopbar(root, ['Acme Production', 'Settings', 'Storage providers', 'Routing rules']);
  pageTitleP(root, 'Storage routing rules', 'Choose which provider stores each file. Rules are checked from top to bottom.', [
    { label: 'Back to providers', w: 158, v: 'secondary', icon: 'arrow-left' },
    { label: 'Add rule', w: 110, v: 'primary', icon: 'plus' }
  ]);
  settingsTabsP(root, 'Storage providers');

  /* Rules table */
  var tc = card(root, 236, 162, 1176, 328, { fill: C.card, border: C.hair, r: 10 });
  T(tc, 20, 15, 'ROUTING RULES', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
  T(tc, 0, 15, 'First match wins · 4 rules', { size: 10.5, color: C.muted, w: 1156, align: 'RIGHT' });
  rect(tc, 0, 44, 1176, 28, C.sunken);
  hline(tc, 0, 44, 1176, C.hair);
  hline(tc, 0, 72, 1176, C.hair);
  var heads = [['WHEN', 52], ['USE PROVIDER', 378], ['FALLBACK PROVIDER', 640]];
  for (var h = 0; h < heads.length; h++) T(tc, heads[h][1], 52, heads[h][0], { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6 });
  T(tc, 0, 52, 'ACTIONS', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6, w: 1156, align: 'RIGHT' });

  var rules = [
    { cond: 'File type is CSV', use: 'Cloudflare R2', useSub: 'EU West', icon: 'cloud', fb: 'Archil US', fbSub: 'US East' },
    { cond: 'Customer region is EU', use: 'Archil EU', useSub: 'EU West', icon: 'hard-drive', fb: 'Amazon S3 EU', fbSub: 'EU West' },
    { cond: 'Customer region is US', use: 'Amazon S3 US', useSub: 'US East', icon: 'database', fb: 'Archil US', fbSub: 'US East' },
    { cond: 'Everything else', use: 'Archil US', useSub: 'US East', icon: 'hard-drive', fb: 'Amazon S3 US', fbSub: 'US East' }
  ];
  for (var r = 0; r < rules.length; r++) {
    var d = rules[r], ry = 72 + r * 54;
    if (r > 0) hline(tc, 0, ry, 1176, C.hair);
    circle(tc, 20, ry + 17, 20, C.sunken, C.hair, 1);
    T(tc, 20, ry + 21, String(r + 1), { size: 10, fw: 'm', color: C.muted, w: 20, align: 'CENTER' });
    T(tc, 52, ry + 20, d.cond, { size: 11.5, color: C.ink });
    pTile(tc, 344, ry + 15, 24, d.icon);
    T(tc, 378, ry + 11, d.use, { size: 11.5, fw: 'sb', color: C.ink });
    T(tc, 378, ry + 29, d.useSub, { size: 10, color: C.muted });
    T(tc, 640, ry + 11, d.fb, { size: 11.5, color: C.ink2 });
    T(tc, 640, ry + 29, d.fbSub, { size: 10, color: C.muted });
    btnC(tc, 1092, ry + 14, 64, 26, 'Edit', { size: 10.5 });
  }
  T(tc, 20, 303, 'Files that match no rule use the default provider. Changes apply to new files.', { size: 10.5, color: C.muted });

  /* Migration card */
  var mc = card(root, 236, 506, 1176, 148, { fill: C.card, border: C.hair, r: 10 });
  T(mc, 20, 16, 'MIGRATION', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
  var mt = T(mc, 20, 36, 'Copying existing files', { size: 15, fw: 'sb', color: C.ink });
  chip(mc, 20 + Math.round(mt.width) + 12, 34, '62% done', C.running, 'loader', { h: 22, size: 10 });
  T(mc, 20, 62, 'Files that match the new rules are being copied to their new provider. Existing files stay available while they copy.', { size: 11.5, color: C.ink2 });
  rect(mc, 20, 92, 1136, 6, C.hair, { r: 3 });
  rect(mc, 20, 92, Math.round(1136 * 0.62), 6, C.running, { r: 3 });
  T(mc, 20, 108, '38.0 GiB of 61.3 GiB copied · about 18 min left', { size: 10.5, color: C.muted });
  T(mc, 0, 108, 'Started 2h ago', { size: 10.5, color: C.muted, w: 1156, align: 'RIGHT' });
  btnC(mc, 1176 - 20 - 96, 36, 96, 30, 'Resume', { v: 'disabled', icon: 'play', size: 11.5 });
  btnC(mc, 1176 - 20 - 96 - 8 - 88, 36, 88, 30, 'Pause', { icon: 'pause', size: 11.5 });

  /* Preview card */
  var pc = card(root, 236, 670, 720, 194, { fill: C.card, border: C.hair, r: 10 });
  T(pc, 20, 16, 'Preview a file', { size: 13, fw: 'sb', color: C.ink });
  T(pc, 20, 36, 'See which provider a file would use. Nothing is uploaded or changed.', { size: 11, color: C.muted });
  selectP(pc, 20, 84, 226, 'Customer', 'Nordwind GmbH · EU');
  selectP(pc, 258, 84, 138, 'File type', 'CSV');
  btnC(pc, 408, 84, 92, 32, 'Preview', { size: 11.5 });
  var rb = card(pc, 20, 130, 680, 48, { fill: C.sunken, border: C.hair, r: 8 });
  pTile(rb, 12, 12, 24, 'file-text');
  T(rb, 46, 8, 'export-q3.csv', { size: 11.5, fw: 'sb', color: C.ink });
  T(rb, 46, 26, 'Nordwind GmbH · EU customer · CSV file', { size: 10, color: C.muted });
  T(rb, 0, 8, 'Cloudflare R2', { size: 11.5, fw: 'sb', color: C.ink, w: 668, align: 'RIGHT' });
  T(rb, 0, 26, 'Matched rule: File type is CSV', { size: 10, color: C.muted, w: 668, align: 'RIGHT' });

  /* How routing works */
  var hc = card(root, 972, 670, 440, 194, { fill: C.card, border: C.hair, r: 10 });
  T(hc, 20, 16, 'How routing works', { size: 13, fw: 'sb', color: C.ink });
  var tips = [
    'Rules run from top to bottom. The first match wins.',
    'If the chosen provider is unavailable, files use the fallback.',
    'Existing files keep their provider until they are copied.'
  ];
  for (var k = 0; k < tips.length; k++) {
    var ty = 52 + k * 46;
    circle(hc, 20, ty + 1, 18, C.sunken, C.hair, 1);
    T(hc, 20, ty + 4, String(k + 1), { size: 9.5, fw: 'm', color: C.muted, w: 18, align: 'CENTER' });
    T(hc, 48, ty, tips[k], { size: 11.5, color: C.ink2, w: 372, lh: 16 });
  }
})();

