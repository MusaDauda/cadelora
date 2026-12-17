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


/* ============================ CD-176 · Settings — Sandbox providers ============================ */
(function build176() {
  var root = newScreen(page, 'CD-176 · Settings — Sandbox providers', 3000);
  shellSidebar(root, 'Settings');
  shellTopbar(root, ['Acme Production', 'Settings', 'Sandbox providers']);
  pageTitleP(root, 'Sandbox providers', 'Run sandboxes on one provider or spread across several. If one is unavailable, Cadelora can fall back to another.', [
    { label: 'View sandboxes', w: 138, v: 'secondary', icon: 'box' },
    { label: 'Add provider', w: 132, v: 'primary', icon: 'plus' }
  ], 880);
  settingsTabsP(root, 'Sandbox providers');

  /* Default sandbox provider */
  var d = card(root, 236, 162, 1176, 136, { fill: C.card, border: C.strong, r: 10 });
  T(d, 20, 16, 'DEFAULT SANDBOX PROVIDER', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
  var dn = T(d, 20, 36, 'Archil', { size: 20, fw: 'b', color: C.ink, ls: -0.2 });
  var hc = chip(d, 20 + Math.round(dn.width) + 12, 37, 'Healthy', C.success, 'check-circle', { h: 24, size: 10.5 });
  tagP(d, 20 + Math.round(dn.width) + 12 + hc.width + 8, 37, 'Default', 74, 24, { icon: 'check', color: C.ink2 });
  T(d, 20, 72, 'US East · Short commands and full sandbox · $0.24/hour (1 CPU / 2 GB)', { size: 12, color: C.ink2 });
  T(d, 20, 96, 'New sandboxes run on Archil unless you pick another provider.', { size: 11.5, color: C.muted });
  T(d, 20, 114, 'Same price on every provider. Storage is $0.50 per GiB-month · egress $0.15 per GB.', { size: 10.5, color: C.muted });
  btnC(d, 1176 - 20 - 142, 46, 142, 30, 'Test connection', { size: 11.5 });
  btnC(d, 1176 - 20 - 142 - 8 - 96, 46, 96, 30, 'Configure', { size: 11.5 });

  /* Sandbox providers table */
  var lc = card(root, 236, 314, 1176, 344, { fill: C.card, border: C.hair, r: 10 });
  T(lc, 20, 15, 'SANDBOX PROVIDERS', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
  T(lc, 0, 15, '4 connected · 1 needs attention', { size: 10.5, color: C.muted, w: 1156, align: 'RIGHT' });
  rect(lc, 0, 44, 1176, 28, C.sunken);
  hline(lc, 0, 44, 1176, C.hair);
  hline(lc, 0, 72, 1176, C.hair);
  var heads = [['PROVIDER', 20], ['CAPABILITIES', 196], ['YOUR PRICE', 470], ['STATUS', 590], ['REGION', 742], ['ENABLED', 830]];
  for (var h = 0; h < heads.length; h++) T(lc, heads[h][1], 52, heads[h][0], { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6 });
  T(lc, 0, 52, 'ACTIONS', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6, w: 1156, align: 'RIGHT' });

  var rows = [
    { name: 'Archil', icon: 'box', caps: ['Short commands', 'Full sandbox'], price: '$0.24/hr', status: 'Healthy', tone: C.success, sicon: 'check-circle', region: 'US East', on: true, isDefault: true },
    { name: 'Modal', icon: 'zap', caps: ['Full sandbox', 'GPU'], price: '$0.24/hr', status: 'Healthy', tone: C.success, sicon: 'check-circle', region: 'US East', on: true },
    { name: 'Fly.io', icon: 'globe', caps: ['Full sandbox'], price: '$0.24/hr', status: 'Healthy', tone: C.success, sicon: 'check-circle', region: 'EU West', on: false },
    { name: 'E2B', icon: 'terminal', caps: ['Short commands', 'Full sandbox'], price: '$0.24/hr', status: 'Needs attention', tone: C.retry, sicon: 'alert-triangle', region: 'US East', on: true }
  ];
  for (var r = 0; r < rows.length; r++) {
    var d2 = rows[r], ry = 72 + r * 56;
    if (r > 0) hline(lc, 0, ry, 1176, C.hair);
    pTile(lc, 20, ry + 16, 24, d2.icon);
    T(lc, 54, ry + 20, d2.name, { size: 12.5, fw: 'sb', color: C.ink });
    var cx = 196;
    for (var c = 0; c < d2.caps.length; c++) {
      var cw = Math.round(d2.caps[c].length * 9.5 * 0.58 + 16);
      chip(lc, cx, ry + 18, d2.caps[c], C.ink2, null, { h: 20, size: 9.5 });
      cx += cw + 6;
    }
    T(lc, 470, ry + 21, d2.price, { size: 11.5, color: C.ink2 });
    chip(lc, 590, ry + 17, d2.status, d2.tone, d2.sicon, { h: 22, size: 10.5 });
    T(lc, 742, ry + 21, d2.region, { size: 11.5, color: C.ink2 });
    toggle(lc, 830, ry + 18, d2.on);
    T(lc, 874, ry + 21, d2.on ? 'On' : 'Off', { size: 10.5, color: d2.on ? C.ink2 : C.muted });
    btnC(lc, 1084, ry + 15, 72, 26, 'Configure', { size: 10.5 });
    if (d2.isDefault) tagP(lc, 975, ry + 15, 'Default', 101, 26, { icon: 'check', color: C.ink2 });
    else if (!d2.on) btnC(lc, 975, ry + 15, 101, 26, 'Set as default', { v: 'disabled', size: 10.5 });
    else btnC(lc, 975, ry + 15, 101, 26, 'Set as default', { size: 10.5 });
  }
  T(lc, 20, 314, 'Turn a provider off to stop new sandboxes from using it. Running sandboxes keep going.', { size: 10.5, color: C.muted });

  /* Recent provider health */
  var hh = card(root, 236, 674, 1176, 202, { fill: C.card, border: C.hair, r: 10 });
  T(hh, 20, 15, 'RECENT PROVIDER HEALTH', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9 });
  T(hh, 0, 15, 'Last 24 hours', { size: 10.5, color: C.muted, w: 1156, align: 'RIGHT' });
  hline(hh, 0, 44, 1176, C.hair);
  var health = [
    { name: 'Archil', tone: C.success, sicon: 'check-circle', status: 'Healthy', l1: '98 sandboxes started', l2: '0 failed to start', l3: '95% start under 20s' },
    { name: 'Modal', tone: C.success, sicon: 'check-circle', status: 'Healthy', l1: '41 sandboxes started', l2: '1 failed to start', l3: '95% start under 25s' },
    { name: 'Fly.io', tone: C.success, sicon: 'check-circle', status: 'Healthy', l1: '17 sandboxes started', l2: '0 failed to start', l3: '95% start under 18s' },
    { name: 'E2B', tone: C.retry, sicon: 'alert-triangle', status: 'Needs attention', l1: '6 sandboxes started', l2: '3 failed to start', l3: 'Starts take about 2 min', warn: true }
  ];
  for (var i = 0; i < health.length; i++) {
    var col = health[i], hx = 20 + i * 288;
    if (i > 0) vline(hh, hx - 14, 58, 84, C.hair);
    var nt = T(hh, hx, 58, col.name, { size: 12, fw: 'sb', color: C.ink });
    chip(hh, hx + Math.round(nt.width) + 8, 54, col.status, col.tone, col.sicon, { h: 22, size: 10.5 });
    T(hh, hx, 92, col.l1, { size: 11.5, color: C.ink2 });
    T(hh, hx, 112, col.l2, { size: 11.5, color: col.warn ? C.retry : C.ink2 });
    T(hh, hx, 132, col.l3, { size: 10.5, color: C.muted });
  }
  T(hh, 20, 166, 'Health is checked every minute. A provider is marked Needs attention after 3 failed checks in a row.', { size: 10.5, color: C.muted });
})();

/* ============================ CD-177 · Create sandbox — Provider & runtime ============================ */
(function build177() {
  var root = newScreen(page, 'CD-177 · Create sandbox — Provider & runtime', 4500);
  shellSidebar(root, 'Sandboxes');
  shellTopbar(root, ['Acme Production', 'Sandboxes', 'Create sandbox']);
  pageTitleP(root, 'Create sandbox', 'Choose what to run and where. You can change the provider before you start.', [
    { label: 'Cancel', w: 84, v: 'secondary' }
  ]);

  /* Runtime */
  var rc = card(root, 236, 126, 752, 158, { fill: C.card, border: C.hair, r: 10 });
  T(rc, 20, 16, 'Runtime', { size: 13, fw: 'sb', color: C.ink });
  T(rc, 20, 36, 'Pick the language for this sandbox.', { size: 11, color: C.muted });
  var runtimes = [
    { name: 'Node 22', sub: 'JavaScript', code: 'JS', on: true },
    { name: 'Python 3.12', sub: 'Python', code: 'PY' },
    { name: 'Go 1.24', sub: 'Go', code: 'GO' },
    { name: 'Ubuntu', sub: 'Linux', code: 'UB' }
  ];
  for (var i = 0; i < runtimes.length; i++) {
    var rt = runtimes[i], ox = 20 + i * 180;
    var oc = card(rc, ox, 62, 170, 82, { fill: rt.on ? '#111111' : C.card, border: rt.on ? C.ink : C.hair, r: 8 });
    var tile = card(oc, 12, 10, 26, 26, { fill: '#1A1A1A', border: rt.on ? C.strong : C.hair, r: 6 });
    T(tile, 0, 7, rt.code, { size: 9.5, mono: true, fw: 'm', color: rt.on ? C.ink : C.ink2, w: 26, align: 'CENTER' });
    T(oc, 12, 43, rt.name, { size: 12, fw: 'sb', color: C.ink });
    T(oc, 12, 61, rt.sub, { size: 10, color: C.muted });
    if (rt.on) svgIcon(oc, 'check-circle', 170 - 24, 10, 14, C.ink);
  }

  /* Size */
  var sc = card(root, 236, 296, 752, 132, { fill: C.card, border: C.hair, r: 10 });
  T(sc, 20, 16, 'Size', { size: 13, fw: 'sb', color: C.ink });
  T(sc, 20, 36, 'Pick the CPU and memory.', { size: 11, color: C.muted });
  var sizes = [
    { name: 'Small', spec: '1 CPU · 2 GB · $0.24/hr' },
    { name: 'Medium', spec: '2 CPU · 4 GB · $0.48/hr', on: true },
    { name: 'Large', spec: '4 CPU · 8 GB · $0.96/hr' },
    { name: 'GPU', spec: '1 GPU · 8 GB' }
  ];
  for (var j = 0; j < sizes.length; j++) {
    var sz = sizes[j], sx = 20 + j * 180;
    var so = card(sc, sx, 60, 170, 56, { fill: sz.on ? '#111111' : C.card, border: sz.on ? C.ink : C.hair, r: 8 });
    T(so, 12, 10, sz.name, { size: 12, fw: 'sb', color: C.ink });
    T(so, 12, 30, sz.spec, { size: 10.5, color: C.muted });
    if (sz.on) svgIcon(so, 'check-circle', 170 - 24, 10, 13, C.ink);
  }

  /* Provider */
  var pc = card(root, 236, 440, 752, 260, { fill: C.card, border: C.hair, r: 10 });
  T(pc, 20, 16, 'Provider', { size: 13, fw: 'sb', color: C.ink });
  T(pc, 20, 36, 'Use the automatic choice or pick a provider for this sandbox.', { size: 11, color: C.muted });
  var auto = card(pc, 20, 62, 712, 52, { fill: '#111111', border: C.ink, r: 8 });
  radioP(auto, 14, 18, true, 16);
  T(auto, 40, 9, 'Automatic (recommended)', { size: 12, fw: 'sb', color: C.ink });
  T(auto, 40, 27, 'Uses Archil US East and falls back if it is unavailable.', { size: 10.5, color: C.muted });
  T(auto, 0, 18, '$0.48 / hr', { size: 11.5, color: C.ink2, w: 684, align: 'RIGHT' });

  var provs = [
    { name: 'Archil', region: 'US East', price: '$0.48/hr', status: 'Healthy', tone: C.success, sicon: 'check-circle' },
    { name: 'Modal', region: 'US East', price: '$0.48/hr', status: 'Healthy', tone: C.success, sicon: 'check-circle' },
    { name: 'Fly.io', region: 'EU West', price: '$0.48/hr', status: 'Healthy', tone: C.success, sicon: 'check-circle' },
    { name: 'E2B', region: 'US East', price: '$0.48/hr', status: 'Needs attention', tone: C.retry, sicon: 'alert-triangle' }
  ];
  for (var k = 0; k < provs.length; k++) {
    var pv = provs[k];
    var px = k % 2 === 0 ? 20 : 381;
    var py = k < 2 ? 122 : 186;
    var po = card(pc, px, py, 351, 56, { fill: C.card, border: C.hair, r: 8 });
    radioP(po, 12, 20, false, 14);
    T(po, 36, 9, pv.name, { size: 12, fw: 'sb', color: C.ink });
    T(po, 36, 28, pv.region + ' · ' + pv.price, { size: 10.5, color: C.muted });
    var chipW = Math.round(pv.status.length * 10 * 0.58 + 16 + 16);
    chip(po, 351 - 12 - chipW, 9, pv.status, pv.tone, pv.sicon, { h: 20, size: 10 });
  }

  /* Duration */
  var dc = card(root, 236, 712, 752, 132, { fill: C.card, border: C.hair, r: 10 });
  T(dc, 20, 16, 'Duration', { size: 13, fw: 'sb', color: C.ink });
  T(dc, 20, 36, 'Choose how long the sandbox can run.', { size: 11, color: C.muted });
  var durs = [
    { name: 'Short command', sub: 'Up to 5 min · $0.25 per 1,000 commands' },
    { name: 'Full sandbox', sub: 'Up to 24h · keeps files and state', on: true }
  ];
  for (var m = 0; m < durs.length; m++) {
    var du = durs[m], dx = m === 0 ? 20 : 381;
    var dobj = card(dc, dx, 60, 351, 56, { fill: du.on ? '#111111' : C.card, border: du.on ? C.ink : C.hair, r: 8 });
    T(dobj, 14, 10, du.name, { size: 12, fw: 'sb', color: C.ink });
    T(dobj, 14, 30, du.sub, { size: 10.5, color: C.muted });
    if (du.on) svgIcon(dobj, 'check-circle', 351 - 24, 10, 13, C.ink);
  }

  /* Summary */
  var sm = card(root, 1004, 126, 408, 446, { fill: C.card, border: C.hair, r: 10 });
  T(sm, 20, 18, 'Summary', { size: 13, fw: 'sb', color: C.ink });
  kvRight(sm, 20, 48, 368, 'Runtime', 'Node 22');
  kvRight(sm, 20, 72, 368, 'Size', 'Medium · 2 CPU, 4 GB');
  kvRight(sm, 20, 96, 368, 'Duration', 'Full sandbox · up to 24h');
  kvRight(sm, 20, 120, 368, 'Provider', 'Automatic · Archil US East');
  hline(sm, 20, 148, 368, C.hair);
  T(sm, 20, 164, 'Estimated cost', { size: 10.5, fw: 'm', color: C.muted });
  var big = T(sm, 20, 180, '$0.48', { size: 30, fw: 'b', color: C.ink, ls: -0.5 });
  T(sm, 20 + Math.round(big.width) + 8, 199, 'per hour', { size: 11.5, color: C.muted });
  T(sm, 0, 199, 'Up to $11.52 for 24 hours', { size: 10.5, color: C.muted, w: 388, align: 'RIGHT' });
  T(sm, 20, 226, 'Billed per second while running. Paused sandboxes cost nothing. Your plan\u2019s 2 included hours are used first.', { size: 10.5, color: C.muted, w: 368, lh: 15 });
  hline(sm, 20, 272, 368, C.hair);
  toggle(sm, 20, 288, true);
  T(sm, 66, 286, 'Use another provider if unavailable', { size: 11.5, color: C.ink });
  T(sm, 66, 306, 'If Archil is unavailable, Cadelora uses the next healthy provider.', { size: 10.5, color: C.muted, w: 310, lh: 15 });
  hline(sm, 20, 352, 368, C.hair);
  btnC(sm, 20, 366, 368, 38, 'Start sandbox', { v: 'primary', icon: 'play', size: 12.5 });
  T(sm, 0, 414, 'You can stop the sandbox at any time.', { size: 10.5, color: C.muted, w: 408, align: 'CENTER' });

  /* Good to know */
  var gk = card(root, 1004, 584, 408, 274, { fill: C.card, border: C.hair, r: 10 });
  T(gk, 20, 18, 'Good to know', { size: 13, fw: 'sb', color: C.ink });
  var notes = [
    { icon: 'hard-drive', text: 'Files stay in storage after the sandbox ends.' },
    { icon: 'shield', text: "Sandboxes can't reach private networks, other sandboxes, or cloud metadata." },
    { icon: 'clock', text: 'Short commands stop after 5 minutes. Full sandboxes pause after 30 minutes idle.' },
    { icon: 'lock', text: 'Only people in your workspace can see or connect to a sandbox.' },
    { icon: 'credit-card', text: 'Same price on every provider. Included hours from your plan are used first.' }
  ];
  for (var n = 0; n < notes.length; n++) {
    var ny = 56 + n * 46;
    svgIcon(gk, notes[n].icon, 20, ny + 2, 16, C.muted);
    T(gk, 48, ny, notes[n].text, { size: 11.5, color: C.ink2, w: 336, lh: 16 });
  }
})();
