/* Page 10 — Settings: CD-091..CD-095 */
var page = figma.root.children.find(function (p) { return p.name === '10 - Flow 08: Settings'; });
await figma.setCurrentPageAsync(page);
await loadFonts();

/* CD-091 · Audit log */
var f91 = settingsScreen(page, 'CD-091 · Audit log', 15000, 'Audit log', {
  title: 'Audit log',
  sub: 'Every change in Acme Production, who made it, and what changed. Entries are immutable and retained for 1 year.',
  actions: [{ label: 'Export CSV', v: 'secondary', icon: 'download' }]
});
pField(f91, 236, 182, 260, 'Search actor, action, or target...', { icon: 'search', h: 32, placeholder: true });
pField(f91, 508, 182, 130, 'All event types', { h: 32, chevron: true, color: C.ink2 });
pField(f91, 650, 182, 118, 'All actors', { h: 32, chevron: true, color: C.ink2 });
pField(f91, 780, 182, 124, 'All outcomes', { h: 32, chevron: true, color: C.ink2 });
pField(f91, 916, 182, 118, 'Last 7 days', { h: 32, chevron: true, color: C.ink2 });
pBtn(f91, 1046, 182, 'More filters', { icon: 'filter', h: 32 });
pTxt(f91, 0, 190, '248 events', { size: 11, lh: 16, color: C.muted, w: 120, align: 'RIGHT' }).x = 1292;
var tc91 = card(f91, 236, 230, 1176, 620, { fill: C.card, border: C.hair, r: 10, clip: true });
pTableHead(tc91, [{ x: 16, label: 'Time' }, { x: 124, label: 'Actor' }, { x: 316, label: 'Action' }, { x: 540, label: 'Target & change' }, { x: 900, label: 'Interface' }], 36);
var days = [
  ['Today · 16 Dec 2026', '4 events', [
    ['14:32:08 UTC', 'AC', 'Ada Chen', 'Owner', 'Updated spend limit', 'workspace.spend_limit.updated', 'Workspace · Acme Production', '850,000 → 1,200,000 units', 'UI', C.ink2],
    ['13:18:44 UTC', 'MO', 'Musa Okafor', 'Admin', 'Created API key', 'api_key.created', 'key_7f2c…9a1d · ci-deploy', '— → read + write', 'UI', C.ink2],
    ['11:05:12 UTC', 'GL', 'Grace Liu', 'Member', 'Replayed run', 'run.replayed', 'run_9f3k…c21a', 'Failed → Queued', 'UI', C.ink2],
    ['09:41:57 UTC', 'SY', 'System', 'Automation', 'Erasure preview completed', 'privacy.erasure.preview', 'Workspace · Acme Production', '3,412 runs · 2 files', 'System', C.muted]
  ]],
  ['Yesterday · 15 Dec 2026', '4 events', [
    ['22:14:03 UTC', 'MO', 'Musa Okafor', 'Admin', 'Revoked API key', 'api_key.revoked', 'key_41b8…0c7e · legacy-worker', 'Active → Revoked', 'UI', C.ink2],
    ['18:02:36 UTC', 'AC', 'Ada Chen', 'Owner', 'Invited member', 'member.invited', 'daniel@acme.dev', '— → Admin', 'UI', C.ink2],
    ['16:47:19 UTC', 'SY', 'Webhook worker', 'Automation', 'Disabled webhook', 'webhook.disabled', 'wh_2d9e…44b1 · billing-events', 'Active → Disabled (12 failures)', 'System', C.muted],
    ['10:12:51 UTC', 'DR', 'Daniel Reyes', 'Admin', 'Updated queue fair share', 'queue.fair_share.updated', 'Queue · payments', '40% → 55%', 'API', C.running]
  ]],
  ['Monday · 14 Dec 2026', '2 events', [
    ['17:26:40 UTC', 'AC', 'Ada Chen', 'Owner', 'Enabled SSO enforcement', 'sso.enforcement_enabled', 'Domain · acme.dev', 'Off → On (4 emergency owners)', 'UI', C.ink2],
    ['08:33:05 UTC', 'SY', 'System', 'Automation', 'Purged run history', 'retention.purged', '1,284 runs older than 30 days', '1,284 → 0 retained', 'System', C.muted]
  ]]
];
var y91 = 36;
days.forEach(function (d) {
  rect(tc91, 0, y91, 1176, 26, '#070707', { r: 0 });
  hline(tc91, 0, y91, 1176, C.hair);
  pTxt(tc91, 16, y91 + 5, d[0], { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
  pTxt(tc91, 0, y91 + 5, d[1], { size: 11, lh: 16, color: C.muted, w: 1160, align: 'RIGHT' });
  y91 += 26;
  d[2].forEach(function (row) {
    pTxt(tc91, 16, y91 + 15, row[0], { size: 11, lh: 16, mono: true, color: C.ink2 });
    pAvatar(tc91, 124, y91 + 11, 24, row[1], { bg: row[1] === 'SY' ? '#141414' : '#1F1F1F', fs: 11, color: row[1] === 'SY' ? C.muted : C.ink });
    pTxt(tc91, 156, y91 + 6, row[2], { size: 12, lh: 16, fw: 'm', color: C.ink });
    pTxt(tc91, 156, y91 + 24, row[3], { size: 11, lh: 16, color: C.muted });
    pTxt(tc91, 316, y91 + 6, row[4], { size: 12, lh: 16, color: C.ink });
    pTxt(tc91, 316, y91 + 24, row[5], { size: 11, lh: 16, mono: true, color: C.muted });
    pTxt(tc91, 540, y91 + 6, row[6], { size: 12, lh: 16, color: C.ink2, w: 340 });
    pTxt(tc91, 540, y91 + 24, row[7], { size: 11, lh: 16, color: C.muted, w: 340 });
    pTag(tc91, 900, y91 + 12, row[8], { h: 22, color: row[9] });
    pIcon(tc91, 'more', 1138, y91 + 15, 16, C.muted);
    hline(tc91, 0, y91 + 46, 1176, '#141414');
    y91 += 46;
  });
});
hline(tc91, 0, y91, 1176, C.hair);
pTxt(tc91, 16, y91 + 15, 'Showing 10 of 248 events', { size: 11, lh: 16, color: C.muted });
pIcon(tc91, 'chevron-left', 1016, y91 + 16, 14, C.muted);
pTxt(tc91, 1040, y91 + 15, '1', { size: 12, lh: 16, fw: 'sb', color: C.ink });
pTxt(tc91, 1064, y91 + 15, '2', { size: 12, lh: 16, color: C.muted });
pTxt(tc91, 1088, y91 + 15, '3', { size: 12, lh: 16, color: C.muted });
pTxt(tc91, 1112, y91 + 15, '…', { size: 12, lh: 16, color: C.muted });
pTxt(tc91, 1136, y91 + 15, '25', { size: 12, lh: 16, color: C.muted });
pIcon(tc91, 'chevron-right', 1168, y91 + 16, 14, C.ink2);
pIcon(f91, 'lock', 236, 865, 14, C.muted);
pTxt(f91, 256, 864, 'Audit log is append-only. Entries cannot be edited or deleted. Exports include all filtered events.', { size: 11, lh: 16, color: C.muted });
pTxt(f91, 0, 864, 'Last entry 14:32:08 UTC · Fresh', { size: 11, lh: 16, color: C.muted, w: 316, align: 'RIGHT' }).x = 1096;

/* CD-092 · SSO domain verify */
var f92 = settingsScreen(page, 'CD-092 · SSO — domain verify', 16500, 'SSO', {
  title: 'Single sign-on',
  sub: 'Require your team to sign in through your identity provider. Owned by Ada Chen.',
  actions: [{ label: 'View setup guide', v: 'secondary', icon: 'book' }]
});
pStepper(f92, ['Verify domain', 'Choose provider', 'Configure', 'Test sign-in', 'Enforce'], 0, 182);
var lc92 = card(f92, 236, 224, 760, 540, { fill: C.card, border: C.hair, r: 10 });
var t92 = card(lc92, 24, 24, 38, 38, { fill: ST.running.bg, border: ST.running.bd, r: 9 });
pIcon(t92, 'globe', 9, 9, 20, C.running);
pTxt(lc92, 74, 20, 'Verify ownership of acme.dev', { size: 16, lh: 24, fw: 'sb', color: C.ink });
pTxt(lc92, 74, 48, 'Add a TXT record to your DNS provider. We check every 60 seconds. Most domains verify within a few minutes.', { size: 12, lh: 18, color: C.muted, w: 640 });
pTxt(lc92, 24, 96, 'Domain', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pField(lc92, 24, 114, 420, 'acme.dev', { icon: 'globe', h: 40, size: 13 });
pChip(lc92, 458, 122, 'Pending check', 'retry', 'clock');
pBtn(lc92, 606, 118, 'Check now', { v: 'primary', icon: 'refresh', h: 36 });
var dns = card(lc92, 24, 172, 712, 124, { fill: C.sunken, border: C.hair, r: 8 });
pTxt(dns, 16, 14, 'Hostname', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pTxt(dns, 16, 34, '_cadelora-challenge.acme.dev', { size: 12, lh: 18, mono: true, color: C.ink });
pTag(dns, 648, 10, 'TXT', { h: 22, mono: true, w: 44 });
pIcon(dns, 'copy', 678, 32, 15, C.ink2);
hline(dns, 0, 62, 712, C.hair);
pTxt(dns, 16, 74, 'Value', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pTxt(dns, 16, 94, 'cadelora-verify=8f2c1d9a4b7e6f03a5c8d1e2', { size: 12, lh: 18, mono: true, color: C.ink });
pIcon(dns, 'copy', 678, 92, 15, C.ink2);
pBtn(lc92, 24, 314, 'Copy record', { icon: 'copy', h: 36 });
pIcon(lc92, 'arrow-up-right', 158, 324, 13, C.muted);
pTxt(lc92, 178, 323, 'Open DNS instructions', { size: 12, lh: 16, color: C.ink2 });
pTxt(lc92, 0, 323, 'Last checked 14:31:52 UTC · attempt 4', { size: 11, lh: 16, color: C.muted, w: 360, align: 'RIGHT' }).x = 376;
pCallout(lc92, 24, 370, 712, 76, 'retry', 'alert-triangle', 'TXT record not found yet', 'DNS changes can take up to 48 hours to propagate. We will keep checking every 60 seconds and email ada@acme.dev when the record verifies.');
hline(lc92, 24, 466, 712, C.hair);
pTxt(lc92, 24, 480, 'Recent checks', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
[['14:31:52 UTC', 'No TXT record found at _cadelora-challenge.acme.dev', '1.2s'], ['14:30:52 UTC', 'No TXT record found at _cadelora-challenge.acme.dev', '1.1s']].forEach(function (r, i) {
  var yy = 502 + i * 20;
  pTxt(lc92, 24, yy, r[0], { size: 11, lh: 16, mono: true, color: C.muted });
  pTxt(lc92, 140, yy, r[1], { size: 11, lh: 16, color: C.ink2 });
  pTxt(lc92, 0, yy, r[2], { size: 11, lh: 16, mono: true, color: C.muted, w: 100, align: 'RIGHT' }).x = 636;
});
var ra92 = card(f92, 1024, 224, 392, 318, { fill: C.card, border: C.hair, r: 10 });
pTxt(ra92, 16, 16, 'What happens next', { size: 14, lh: 20, fw: 'sb', color: C.ink });
[['Verify domain', 'Proves you control acme.dev. Nothing changes for members yet.'], ['Connect your identity provider', 'Okta, Microsoft Entra ID, Google Workspace, or any SAML 2.0 / OIDC provider.'], ['Test sign-in, then enforce', 'Only @acme.dev members route to SSO. Emergency owners keep access.']].forEach(function (s, i) {
  var sy = 50 + i * 58;
  var n = card(ra92, 16, sy, 24, 24, { fill: C.sunken, border: C.strong, r: 12 });
  pTxt(n, 0, 4, String(i + 1), { size: 11, lh: 16, fw: 'sb', color: C.ink2, w: 24, align: 'CENTER' });
  pTxt(ra92, 50, sy - 2, s[0], { size: 12, lh: 16, fw: 'm', color: C.ink });
  pTxt(ra92, 50, sy + 16, s[1], { size: 11, lh: 16, color: C.muted, w: 322 });
});
hline(ra92, 16, 232, 360, C.hair);
pTxt(ra92, 16, 246, 'Works with', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pLogoBox(ra92, 'microsoft', 16, 270, 28);
pLogoBox(ra92, 'google', 52, 270, 28);
pMonoBox(ra92, 'OK', 88, 270, 28, { fs: 11, color: C.ink2 });
pTxt(ra92, 126, 276, 'Microsoft Entra ID, Google Workspace, Okta', { size: 11, lh: 16, color: C.muted, w: 250 });
var rb92 = card(f92, 1024, 558, 392, 272, { fill: C.card, border: C.hair, r: 10 });
pTxt(rb92, 16, 16, 'Before you start', { size: 14, lh: 20, fw: 'sb', color: C.ink });
[['You can edit DNS records for acme.dev', 'Cloudflare, Route 53, or your DNS admin'], ['You are an admin in your identity provider', 'Microsoft Entra ID admin access'], ['Two emergency owners exist', 'Ada Chen and Musa Okafor']].forEach(function (c, i) {
  var cy = 52 + i * 48;
  var nc = card(rb92, 16, cy, 20, 20, { fill: C.sunken, border: C.strong, r: 10 });
  pIcon(nc, 'check', 4, 4, 12, C.ink2);
  pTxt(rb92, 44, cy - 1, c[0], { size: 12, lh: 16, color: C.ink });
  pTxt(rb92, 44, cy + 17, c[1], { size: 11, lh: 16, color: C.muted });
});
hline(rb92, 16, 206, 360, C.hair);
pIcon(rb92, 'book', 16, 224, 15, C.ink2);
pTxt(rb92, 40, 223, 'Read the SSO setup guide', { size: 12, lh: 16, color: C.ink2 });
pIcon(rb92, 'arrow-up-right', 196, 228, 11, C.muted);
pIcon(rb92, 'message', 16, 250, 15, C.ink2);
pTxt(rb92, 40, 249, 'Talk to support', { size: 12, lh: 16, color: C.ink2 });

/* CD-093 · SSO provider config */
var f93 = settingsScreen(page, 'CD-093 · SSO — provider config', 18000, 'SSO', {
  title: 'Single sign-on',
  sub: 'Require your team to sign in through your identity provider. Owned by Ada Chen.',
  actions: [{ label: 'View setup guide', v: 'secondary', icon: 'book' }]
});
drawProviderBase(f93);

/* CD-094 · SSO test sign-in */
var f94 = settingsScreen(page, 'CD-094 · SSO — test sign-in', 19500, 'SSO', {
  title: 'Single sign-on',
  sub: 'Require your team to sign in through your identity provider. Owned by Ada Chen.',
  actions: [{ label: 'View setup guide', v: 'secondary', icon: 'book' }]
});
drawProviderBase(f94);
pScrim(f94, 0.74);
var m94 = pModal(f94, 430, 170, 580, 520, { name: 'Test sign-in dialog' });
var mt94 = card(m94, 28, 26, 42, 42, { fill: ST.success.bg, border: ST.success.bd, r: 10 });
pIcon(mt94, 'shield-check', 10, 10, 22, C.success);
pTxt(m94, 84, 24, 'Test sign-in passed', { size: 18, lh: 24, fw: 'sb', color: C.ink, ls: -0.2 });
pTxt(m94, 84, 50, 'Microsoft Entra ID · SAML 2.0 · acme.onmicrosoft.com', { size: 11, lh: 16, color: C.muted });
pIcon(m94, 'x', 534, 28, 18, C.muted);
pTxt(m94, 28, 92, 'We sent a test sign-in through Microsoft Entra ID and mapped it to ada@acme.dev. No production session was created.', { size: 12, lh: 18, color: C.ink2, w: 524 });
var rb94 = card(m94, 28, 140, 524, 196, { fill: C.sunken, border: C.hair, r: 8 });
var rows94 = [['Identity provider', 'Microsoft Entra ID'], ['Email', 'ada@acme.dev'], ['Display name', 'Ada Chen'], ['Groups', 'owners, engineering'], ['Mapped role', 'Owner'], ['Response time', '1.42s']];
rows94.forEach(function (r, i) {
  var yy = 14 + i * 29;
  pTxt(rb94, 16, yy, r[0], { size: 11, lh: 16, color: C.muted });
  if (r[0] === 'Mapped role') { pIcon(rb94, 'shield-check', 180, yy + 1, 14, C.success); pTxt(rb94, 200, yy, r[1], { size: 12, lh: 16, fw: 'm', color: C.ink }); }
  else pTxt(rb94, 180, yy, r[1], { size: 12, lh: 16, mono: r[0] === 'Email' || r[0] === 'Groups', color: C.ink });
});
var vc94 = pChip(m94, 0, 148, 'Verified', 'success', 'check-circle'); vc94.x = 552 - 16 - vc94.width;
var td94 = card(m94, 28, 350, 524, 40, { fill: C.card, border: C.hair, r: 8 });
pIcon(td94, 'chevron-right', 12, 13, 14, C.muted);
pTxt(td94, 34, 12, 'Technical details', { size: 12, lh: 16, fw: 'm', color: C.ink2 });
pTxt(td94, 0, 12, 'Issuer and assertion ID', { size: 11, lh: 16, color: C.muted, w: 220, align: 'RIGHT' }).x = 292;
pIcon(m94, 'info', 28, 404, 14, C.muted);
pTxt(m94, 48, 403, 'Recorded in the audit log as sso.test_sign_in.', { size: 11, lh: 16, color: C.muted });
hline(m94, 0, 436, 580, C.hair);
var done94 = pBtn(m94, 0, 452, 'Done', { v: 'primary', h: 36 });
done94.x = 552 - done94.width;
var again94 = pBtn(m94, 0, 452, 'Run again', { icon: 'refresh', h: 36 });
again94.x = done94.x - 8 - again94.width;
pIcon(m94, 'arrow-up-right', 28, 500, 12, C.muted);
pTxt(m94, 46, 498, 'View audit entry', { size: 12, lh: 16, color: C.ink2 });

/* CD-095 · Data & privacy */
var f95 = settingsScreen(page, 'CD-095 · Data & privacy', 21000, 'Data & privacy', {
  title: 'Data & privacy',
  sub: 'Control what Acme Production keeps, export workspace data, and handle erasure requests.',
  actions: [{ label: 'Privacy policy', v: 'secondary', icon: 'external-link' }, { label: 'Start erasure request', v: 'danger', icon: 'trash' }]
});
drawPrivacyBase(f95);

return 'built CD-091..095';
