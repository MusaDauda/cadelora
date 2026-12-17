/* Page 10 — Settings shared bases & helpers */
function settingsScreen(page, name, x, active, o) {
  o = o || {};
  var root = newScreen(page, name, x);
  var crumbs = [{ label: 'Settings', icon: 'sliders' }];
  if (o.crumb || active) crumbs.push({ label: o.crumb || active });
  pShell(root, 'Settings', crumbs);
  pHeader(root, { title: o.title || active, sub: o.sub, actions: o.actions, back: o.back, y: o.back ? 88 : 72 });
  var ty = o.back ? 152 : 136;
  pTabs(root, SETTINGS_TABS, active, ty);
  return root;
}
function settingsContentY(back) { return back ? 198 : 182; }

function membersBase(root) {
  var y0 = 182;
  pField(root, 236, y0, 260, 'Search by name or email...', { icon: 'search', h: 32, placeholder: true });
  pField(root, 508, y0, 120, 'All roles', { h: 32, chevron: true, color: C.ink2 });
  pField(root, 640, y0, 132, 'All statuses', { h: 32, chevron: true, color: C.ink2 });
  pTxt(root, 0, y0 + 8, '12 of 20 seats used · 2 invitations pending', { size: 11, lh: 16, color: C.muted, w: 1160, align: 'RIGHT' }).x = 252;
  var tc = card(root, 236, 226, 1176, 488, { fill: C.card, border: C.hair, r: 10, clip: true });
  pTableHead(tc, [{ x: 20, label: 'Member' }, { x: 470, label: 'Role' }, { x: 590, label: 'Status' }, { x: 730, label: 'Two-factor' }, { x: 890, label: 'Last active' }], 38);
  var rows = [
    { name: 'Musa Adeyemi', email: 'musa@acme.dev', ini: 'MA', role: 'Owner', status: 'Active', twofa: 'Passkey', icon: 'key', last: '2 min ago' },
    { name: 'Lena Kowalski', email: 'lena@acme.dev', ini: 'LK', role: 'Admin', status: 'Active', twofa: 'Authenticator', icon: 'phone', last: '18 min ago' },
    { name: 'Diego Ferreira', email: 'diego@acme.dev', ini: 'DF', role: 'Developer', status: 'Active', twofa: 'Authenticator', icon: 'phone', last: '1h ago' },
    { name: 'Priya Raman', email: 'priya@acme.dev', ini: 'PR', role: 'Developer', status: 'Active', twofa: 'Passkey', icon: 'key', last: '3h ago' },
    { name: 'Tom Becker', email: 'tom@acme.dev', ini: 'TB', role: 'Operator', status: 'Active', twofa: 'Authenticator', icon: 'phone', last: 'Yesterday' },
    { name: 'Sofia Marchetti', email: 'sofia@acme.dev', ini: 'SM', role: 'Billing', status: 'Active', twofa: 'Authenticator', icon: 'phone', last: '2 days ago' },
    { name: 'Noah Williams', email: 'noah@acme.dev', ini: 'NW', role: 'Developer', status: 'Invited', twofa: 'Not set up', last: 'Invite sent 1d ago', invited: true },
    { name: 'Grace Liu', email: 'grace@acme.dev', ini: 'GL', role: 'Admin', status: 'Invited', twofa: 'Not set up', last: 'Invite sent 4h ago', invited: true }
  ];
  rows.forEach(function (r, i) {
    var yy = 38 + i * 50;
    if (i) hline(tc, 0, yy, 1176, '#141414');
    pAvatar(tc, 20, yy + 11, 28, r.ini, { bg: r.invited ? '#141414' : '#1F1F1F', fs: 11, color: r.invited ? C.ink2 : C.ink });
    pTxt(tc, 60, yy + 8, r.name, { size: 13, lh: 18, fw: 'sb', color: r.invited ? C.ink2 : C.ink });
    pTxt(tc, 60, yy + 27, r.email, { size: 11, lh: 16, color: C.muted });
    pTag(tc, 470, yy + 13, r.role, { h: 24, r: 6, color: C.ink2, fill: C.sunken, border: C.hair });
    pChip(tc, 590, yy + 12, r.status, r.invited ? 'retry' : 'success', r.invited ? 'mail' : 'check-circle');
    if (r.invited) {
      pTxt(tc, 730, yy + 16, r.twofa, { size: 12, lh: 16, color: C.muted });
    } else {
      pIcon(tc, r.icon, 730, yy + 16, 14, C.muted);
      pTxt(tc, 750, yy + 16, r.twofa, { size: 12, lh: 16, color: C.ink2 });
    }
    pTxt(tc, 890, yy + 16, r.last, { size: 12, lh: 16, color: r.invited ? C.muted : C.ink2 });
    if (r.invited) pTxt(tc, 1004, yy + 16, 'Resend', { size: 12, lh: 16, fw: 'sb', color: C.ink });
    pIcon(tc, 'more', 1138, yy + 17, 16, C.muted);
  });
  rect(tc, 0, 438, 1176, 50, C.sunken, { r: 0 });
  hline(tc, 0, 438, 1176, C.hair);
  pTxt(tc, 20, 455, 'Showing 1–8 of 12 members · 2 invitations pending', { size: 11, lh: 16, color: C.muted });
  pTxt(tc, 0, 455, 'Invitations expire after 7 days', { size: 11, lh: 16, color: C.muted, w: 300, align: 'RIGHT' }).x = 620;
  pIcon(tc, 'chevron-left', 1008, 455, 14, C.muted);
  pTxt(tc, 1030, 455, 'Page 1 of 2', { size: 11, lh: 16, color: C.ink2 });
  pIcon(tc, 'chevron-right', 1128, 455, 14, C.ink2);
  var a = card(root, 236, 730, 576, 124, { fill: C.card, border: C.hair, r: 10 });
  pTxt(a, 20, 18, 'Two-factor authentication', { size: 14, lh: 20, fw: 'sb', color: C.ink });
  pTxt(a, 20, 44, '11 of 12 members use a passkey or authenticator. Require 2FA for everyone in Security settings.', { size: 12, lh: 18, color: C.ink2, w: 536 });
  pTxt(a, 20, 92, 'Security settings →', { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
  var b = card(root, 812, 730, 600, 124, { fill: C.card, border: C.hair, r: 10 });
  pTxt(b, 20, 18, 'Changing roles', { size: 14, lh: 20, fw: 'sb', color: C.ink });
  pTxt(b, 20, 44, 'Only Owners and Admins can change roles. Every change is recorded in the audit log with before and after values.', { size: 12, lh: 18, color: C.ink2, w: 560 });
  pTxt(b, 20, 92, 'View audit log →', { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
  return tc;
}

function apiKeysBase(root) {
  var y0 = 182;
  var n = card(root, 236, y0, 1176, 44, { fill: ST.retry.bg, border: ST.retry.bd, r: 10 });
  pIcon(n, 'clock', 14, 13, 16, C.retry);
  pTxt(n, 40, 14, '1 key expires within 30 days · 1 key expired', { size: 12, lh: 16, color: C.ink2 });
  pTxt(n, 0, 14, 'Review expiry dates →', { size: 12, lh: 16, fw: 'sb', color: C.ink, w: 160, align: 'RIGHT' }).x = 1004;
  var tc = card(root, 236, 240, 1176, 418, { fill: C.card, border: C.hair, r: 10, clip: true });
  pTableHead(tc, [{ x: 20, label: 'Key' }, { x: 390, label: 'Permissions' }, { x: 610, label: 'Status' }, { x: 750, label: 'Last used' }, { x: 890, label: 'Expires' }], 38);
  var rows = [
    { name: 'Production workers', prefix: 'cdlr_live_7f3k••••••••c21a', s1: 'Runs: read & write', s2: 'Workers: register', status: 'Active', tone: 'success', icon: 'check-circle', last: '12s ago', exp: 'Feb 14, 2027', sub: 'in 60 days', subColor: C.muted },
    { name: 'CI deploy pipeline', prefix: 'cdlr_live_a91d••••••••77be', s1: 'Runs: trigger', s2: 'Schedules: read', status: 'Expiring soon', tone: 'retry', icon: 'clock', last: '2h ago', exp: 'Jan 2, 2027', sub: 'in 17 days', subColor: C.retry },
    { name: 'Local development', prefix: 'cdlr_test_4c8e••••••••e903', s1: 'All permissions (test mode)', s2: 'No worker registration', status: 'Active', tone: 'success', icon: 'check-circle', last: '3 days ago', exp: 'Never', sub: 'no expiry', subColor: C.muted },
    { name: 'Billing exporter', prefix: 'cdlr_live_2b6f••••••••1b4d', s1: 'Usage: read', s2: 'Invoices: read', status: 'Active', tone: 'success', icon: 'check-circle', last: '6h ago', exp: 'Mar 19, 2027', sub: 'in 93 days', subColor: C.muted },
    { name: 'Deprecated staging', prefix: 'cdlr_test_9d1a••••••••40aa', s1: 'Runs: read', s2: '—', status: 'Expired', tone: 'failed', icon: 'clock', last: '41 days ago', exp: 'Dec 13, 2026', sub: 'expired 3 days ago', subColor: C.failed },
    { name: 'Old webhook worker', prefix: 'cdlr_live_5e2c••••••••8f10', s1: 'Runs: read & write', s2: '—', status: 'Revoked', tone: 'cancelled', icon: 'ban', last: '3 days ago', exp: '—', sub: 'revoked by Musa', subColor: C.muted }
  ];
  rows.forEach(function (r, i) {
    var yy = 38 + i * 54;
    if (i) hline(tc, 0, yy, 1176, '#141414');
    pTxt(tc, 20, yy + 9, r.name, { size: 13, lh: 18, fw: 'sb', color: C.ink });
    pTxt(tc, 20, yy + 29, r.prefix, { size: 11, lh: 16, mono: true, color: C.muted });
    pTxt(tc, 390, yy + 10, r.s1, { size: 12, lh: 16, color: C.ink2 });
    pTxt(tc, 390, yy + 28, r.s2, { size: 11, lh: 16, color: C.muted });
    pChip(tc, 610, yy + 15, r.status, r.tone, r.icon);
    pTxt(tc, 750, yy + 19, r.last, { size: 12, lh: 16, color: C.ink2 });
    pTxt(tc, 890, yy + 10, r.exp, { size: 12, lh: 16, color: C.ink2 });
    pTxt(tc, 890, yy + 28, r.sub, { size: 11, lh: 16, color: r.subColor });
    pIcon(tc, 'more', 1138, yy + 19, 16, C.muted);
  });
  rect(tc, 0, 362, 1176, 56, C.sunken, { r: 0 });
  hline(tc, 0, 362, 1176, C.hair);
  pTxt(tc, 20, 382, 'Showing 6 of 6 keys · 1 expires soon', { size: 11, lh: 16, color: C.muted });
  pTxt(tc, 0, 382, 'Last rotated Nov 16, 2026 by Musa Adeyemi', { size: 11, lh: 16, color: C.muted, w: 360, align: 'RIGHT' }).x = 760;
  var a = card(root, 236, 674, 576, 170, { fill: C.card, border: C.hair, r: 10 });
  pTxt(a, 20, 18, 'Recommended rotation', { size: 14, lh: 20, fw: 'sb', color: C.ink });
  var tag = pTag(a, 0, 16, '90-day policy', { h: 22 }); tag.x = 556 - tag.width;
  pTxt(a, 20, 46, 'Rotate production keys at least every 90 days. Create the new key, deploy it, then revoke the old one. No downtime for connected workers.', { size: 12, lh: 18, color: C.ink2, w: 536 });
  pTxt(a, 20, 106, 'Next recommended rotation for Production workers: Jan 16, 2027.', { size: 11, lh: 16, color: C.muted });
  pTxt(a, 20, 136, 'Create replacement key →', { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
  var b = card(root, 812, 674, 600, 170, { fill: C.card, border: C.hair, r: 10 });
  pTxt(b, 20, 18, 'Key permissions', { size: 14, lh: 20, fw: 'sb', color: C.ink });
  pTxt(b, 20, 44, 'Selected key: Production workers. Give each key only the permissions it needs.', { size: 12, lh: 18, color: C.ink2, w: 560 });
  pTag(b, 20, 92, 'Runs: read & write', { h: 24 });
  pTag(b, 152, 92, 'Workers: register', { h: 24 });
  pTxt(b, 20, 136, 'Read the scope reference ↗', { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
}

function webhooksBase(root) {
  var y0 = 182;
  pMetric(root, 236, y0, 285, 'Delivered · last 7 days', '98.7%', '3,912 of 3,964 deliveries', { h: 86 });
  pMetric(root, 533, y0, 285, 'Deliveries · last hour', '41', '0 waiting to retry', { h: 86 });
  pMetric(root, 830, y0, 285, 'Endpoints needing attention', '2', '1 failing · 1 disabled', { h: 86, color: C.failed });
  pMetric(root, 1127, y0, 285, '95th percentile response', '1.8s', 'Target under 3s', { h: 86 });
  pField(root, 236, 282, 260, 'Search endpoints...', { icon: 'search', h: 32, placeholder: true });
  pField(root, 508, 282, 136, 'All statuses', { h: 32, chevron: true, color: C.ink2 });
  pTxt(root, 0, 290, '5 endpoints · 3 healthy · 1 failing · 1 disabled', { size: 11, lh: 16, color: C.muted, w: 1160, align: 'RIGHT' }).x = 252;
  var tc = card(root, 236, 326, 1176, 344, { fill: C.card, border: C.hair, r: 10, clip: true });
  pTableHead(tc, [{ x: 20, label: 'Endpoint' }, { x: 470, label: 'Events' }, { x: 750, label: 'Status' }, { x: 880, label: 'Last delivery' }], 36);
  var rows = [
    { logo: 'stripe', name: 'Billing events', url: 'https://api.acme.dev/hooks/cadelora/billing', events: ['run.succeeded', 'run.failed', '+1'], status: 'Enabled', tone: 'success', icon: 'check-circle', last: '14s ago', sub: '200 OK · 184 ms' },
    { logo: 'slack', name: 'Slack alerts', url: 'https://hooks.acme.dev/cadelora/ops', events: ['run.failed', 'worker.lost'], status: 'Enabled', tone: 'success', icon: 'check-circle', last: '2m ago', sub: '200 OK · 96 ms' },
    { logo: null, name: 'Data warehouse sync', url: 'https://ingest.acme.dev/v1/cadelora', events: ['run.succeeded', 'run.cancelled'], status: 'Enabled', tone: 'success', icon: 'check-circle', last: '5m ago', sub: '200 OK · 212 ms' },
    { logo: 'pagerduty', name: 'PagerDuty bridge', url: 'https://events.acme.dev/pagerduty/cadelora', events: ['run.failed', 'worker.lost', '+1'], status: 'Failing', tone: 'failed', icon: 'alert-triangle', last: '11m ago', sub: '502 · retry 5 of 8', subColor: C.retry, warn: true },
    { logo: null, name: 'Legacy CRM', url: 'https://crm.acme.dev/webhooks/old', events: ['run.succeeded'], status: 'Disabled', tone: 'cancelled', icon: 'minus-circle', last: '41 days ago', sub: 'auto-disabled after 12 failures', dim: true }
  ];
  rows.forEach(function (r, i) {
    var yy = 36 + i * 56;
    if (r.warn) rect(tc, 0, yy, 1176, 56, mix(C.failed, C.card, 0.05), { r: 0 });
    if (r.logo) pLogoBox(tc, r.logo, 20, yy + 14, 28, { color: r.logo === 'slack' ? '#FAFAFA' : undefined });
    else pMonoBox(tc, r.name.slice(0, 2).toUpperCase(), 20, yy + 14, 28, { color: C.ink2 });
    pTxt(tc, 60, yy + 10, r.name, { size: 13, lh: 18, fw: 'sb', color: r.dim ? C.ink2 : C.ink });
    pTxt(tc, 60, yy + 30, r.url, { size: 11, lh: 16, mono: true, color: C.muted });
    var ex = 470;
    r.events.forEach(function (ev) { var tg = pTag(tc, ex, yy + 18, ev, { h: 22, mono: true, color: ev === '+1' ? C.muted : C.ink2 }); ex += tg.width + 6; });
    pChip(tc, 750, yy + 16, r.status, r.tone, r.icon);
    pTxt(tc, 880, yy + 10, r.last, { size: 12, lh: 16, color: r.dim ? C.muted : C.ink2 });
    pTxt(tc, 880, yy + 29, r.sub, { size: 11, lh: 16, color: r.subColor || C.muted });
    pIcon(tc, 'more', 1138, yy + 20, 16, C.muted);
    if (i < rows.length - 1) hline(tc, 0, yy + 56, 1176, '#141414');
  });
  rect(tc, 0, 316, 1176, 28, C.sunken, { r: 0 });
  hline(tc, 0, 316, 1176, C.hair);
  pTxt(tc, 20, 322, 'Showing 5 of 5 endpoints · Delivery history is kept for 30 days', { size: 11, lh: 16, color: C.muted });
  pTxt(tc, 0, 322, 'View all deliveries →', { size: 12, lh: 16, fw: 'sb', color: C.ink2, w: 140, align: 'RIGHT' }).x = 1016;
  var a = card(root, 236, 686, 576, 174, { fill: C.card, border: C.hair, r: 10 });
  pTxt(a, 20, 18, 'Delivery health · last 24 hours', { size: 14, lh: 20, fw: 'sb', color: C.ink });
  pTxt(a, 0, 20, '38 succeeded · 3 failed', { size: 11, lh: 16, color: C.muted, w: 140, align: 'RIGHT' }).x = 416;
  var heights = [22, 30, 26, 38, 42, 34, 28, 44, 36, 30, 24, 40, 46, 38, 32, 28, 42, 36, 30, 26, 22, 40, 36, 30, 28, 44, 34, 26, 30, 38];
  var barW = 11, step = (536 - barW) / 29, baseY = 110;
  for (var b = 0; b < heights.length; b++) { var failedBar = b === 21 || b === 26 || b === 28; rect(a, 20 + b * step, baseY - heights[b], barW, heights[b], failedBar ? C.failed : mix(C.card, C.success, 0.5), { r: 2 }); }
  rect(a, 20, baseY, 536, 1, C.hair, { r: 0 });
  pTxt(a, 20, 120, '24h ago', { size: 11, lh: 16, color: C.muted });
  pTxt(a, 0, 120, 'now', { size: 11, lh: 16, color: C.muted, w: 556, align: 'RIGHT' }).x = 0;
  pIcon(a, 'dot', 380, 124, 8, C.success); pTxt(a, 392, 120, 'Succeeded', { size: 11, lh: 16, color: C.muted });
  pIcon(a, 'dot', 472, 124, 8, C.failed); pTxt(a, 484, 120, 'Failed', { size: 11, lh: 16, color: C.muted });
  var d = card(root, 812, 686, 600, 174, { fill: C.card, border: C.hair, r: 10 });
  pTxt(d, 20, 18, 'Signing secrets', { size: 14, lh: 20, fw: 'sb', color: C.ink });
  pTxt(d, 20, 44, 'Each request is signed. Verify the signature using your signing secret.', { size: 12, lh: 18, color: C.ink2, w: 560 });
  pTxt(d, 20, 82, 'Rotate a signing secret →', { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
  var sbox = card(d, 20, 116, 560, 38, { fill: C.sunken, border: C.hair, r: 8 });
  pTxt(sbox, 12, 11, 'cadelora-signature: t=1734429180,v1=8f2a91c4…', { size: 11, lh: 16, mono: true, color: C.muted });
}

function drawProviderBase(root) {
  var y0 = 198;
  pStepper(root, ['Verify domain', 'Choose provider', 'Configure', 'Test sign-in', 'Enforce'], 2, 182);
  var lc = card(root, 236, 224, 760, 636, { fill: C.card, border: C.hair, r: 10 });
  pLogoBox(lc, 'microsoft', 24, 20, 38, { color: '#FAFAFA' });
  pTxt(lc, 74, 18, 'Microsoft Entra ID', { size: 16, lh: 24, fw: 'sb', color: C.ink });
  pTxt(lc, 74, 44, 'SAML 2.0 · acme.onmicrosoft.com', { size: 11, lh: 16, color: C.muted });
  pBtn(lc, 0, 24, 'Change provider', { h: 32 }).x = 736 - 120;
  hline(lc, 0, 78, 760, C.hair);
  pTxt(lc, 24, 92, 'Service provider details', { size: 14, lh: 20, fw: 'sb', color: C.ink });
  pTxt(lc, 24, 116, "Copy these values into your identity provider's SAML configuration.", { size: 12, lh: 16, color: C.muted });
  var sp = card(lc, 24, 144, 712, 166, { fill: C.sunken, border: C.hair, r: 8 });
  var sprows = [['ACS URL', 'https://console.cadelora.dev/auth/sso/acme/saml/acs'], ['Entity ID / audience URI', 'https://console.cadelora.dev/auth/sso/acme/metadata'], ['Sign-on URL (IdP-initiated)', 'https://console.cadelora.dev/auth/sso/acme/saml/sso']];
  sprows.forEach(function (r, i) {
    var yy = 12 + i * 52;
    pTxt(sp, 16, yy, r[0], { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
    pTxt(sp, 16, yy + 20, r[1], { size: 11, lh: 16, mono: true, color: C.ink });
    pIcon(sp, 'copy', 676, yy + 18, 15, C.ink2);
    if (i < 2) hline(sp, 0, yy + 46, 712, '#141414');
  });
  pIcon(lc, 'download', 24, 322, 14, C.ink2);
  pTxt(lc, 44, 320, 'Download SP metadata XML', { size: 12, lh: 16, color: C.ink2 });
  pTxt(lc, 0, 320, 'Updated 2 minutes ago', { size: 11, lh: 16, color: C.muted, w: 160, align: 'RIGHT' }).x = 576;
  pTxt(lc, 24, 356, 'Identity provider details', { size: 14, lh: 20, fw: 'sb', color: C.ink });
  pTxt(lc, 24, 380, 'Paste the metadata URL from Microsoft Entra ID, or enter the values manually.', { size: 12, lh: 16, color: C.muted });
  pTxt(lc, 24, 408, 'Metadata URL', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
  pField(lc, 24, 426, 480, 'https://login.microsoftonline.com/acme/federationmetadata.xml', { h: 36, size: 11, mono: true });
  pBtn(lc, 516, 428, 'Fetch', { h: 32 });
  pIcon(lc, 'check-circle', 598, 436, 14, C.success);
  pTxt(lc, 618, 434, 'Fetched 14:30 UTC', { size: 11, lh: 16, color: C.muted });
  [['Email attribute', 'email', 24, 220], ['Display name attribute', 'displayName', 264, 220], ['Groups attribute (optional)', 'groups', 504, 232]].forEach(function (r) {
    pTxt(lc, r[2], 480, r[0], { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
    pField(lc, r[2], 498, r[3], r[1], { h: 36, size: 11, mono: true });
  });
  hline(lc, 24, 552, 712, C.hair);
  pIcon(lc, 'shield-check', 24, 568, 16, C.success);
  pTxt(lc, 48, 568, 'Signing certificate', { size: 12, lh: 16, fw: 'm', color: C.ink });
  pTxt(lc, 180, 568, 'SHA256 4f:9a:2c:71:…:e1 · expires Oct 14, 2027', { size: 11, lh: 16, mono: true, color: C.muted });
  pTxt(lc, 0, 568, 'Download .pem', { size: 12, lh: 16, color: C.ink2, w: 176, align: 'RIGHT' }).x = 560;
  hline(lc, 0, 600, 760, C.hair);
  pTxt(lc, 24, 620, 'Saved as draft · 14:32 UTC', { size: 11, lh: 16, color: C.muted });
  var cancel = pBtn(lc, 0, 612, 'Cancel', { v: 'ghost', h: 36 });
  var save = pBtn(lc, 0, 612, 'Save & continue', { v: 'primary', h: 36 });
  var test = pBtn(lc, 0, 612, 'Test connection', { h: 36 });
  save.x = 736 - save.width; test.x = save.x - 8 - test.width; cancel.x = test.x - 8 - cancel.width;
  var ra = card(root, 1024, 224, 392, 226, { fill: C.card, border: C.hair, r: 10 });
  pTxt(ra, 16, 16, 'Attribute mapping', { size: 14, lh: 20, fw: 'sb', color: C.ink });
  pTxt(ra, 16, 40, 'Read from the signed SAML response.', { size: 11, lh: 16, color: C.muted });
  [['Email', 'email'], ['Display name', 'displayName'], ['Groups', 'groups'], ['Role', 'groups']].forEach(function (r, i) {
    var my = 68 + i * 34;
    if (i) hline(ra, 16, my - 6, 360, '#141414');
    pTxt(ra, 16, my, r[0], { size: 12, lh: 16, color: C.ink2 });
    pTxt(ra, 0, my, r[1], { size: 11, lh: 16, mono: true, color: C.ink, w: 196, align: 'RIGHT' }).x = 164;
  });
  pTxt(ra, 16, 202, "Email must match the member's Cadelora email exactly.", { size: 11, lh: 16, color: C.muted });
  var rb = card(root, 1024, 466, 392, 184, { fill: C.card, border: C.hair, r: 10 });
  pTxt(rb, 16, 16, 'Role mapping', { size: 14, lh: 20, fw: 'sb', color: C.ink });
  pTxt(rb, 16, 40, 'Members are assigned the highest matching role.', { size: 11, lh: 16, color: C.muted });
  [['cadelora-owners', 'Owner'], ['cadelora-admins', 'Admin'], ['cadelora-members', 'Member']].forEach(function (r, i) {
    var ry = 68 + i * 32;
    pTag(rb, 16, ry, r[0], { h: 24, mono: true, w: 132, fill: C.sunken, border: C.hair });
    pIcon(rb, 'arrow-right', 156, ry + 5, 13, C.muted);
    pTxt(rb, 176, ry + 4, r[1], { size: 12, lh: 16, fw: 'm', color: C.ink });
  });
  pTxt(rb, 16, 168, 'Everyone else → Member (default)', { size: 11, lh: 16, color: C.muted });
  var rc = card(root, 1024, 666, 392, 194, { fill: C.card, border: C.hair, r: 10 });
  pTxt(rc, 16, 16, 'Require SSO for acme.dev', { size: 13, lh: 18, fw: 'sb', color: C.ink });
  pToggle(rc, 340, 14, false);
  pTxt(rc, 16, 42, 'Available after a successful test sign-in. Members will no longer be able to use password or passkey.', { size: 11, lh: 16, color: C.muted, w: 320 });
  hline(rc, 16, 96, 360, C.hair);
  pTxt(rc, 16, 110, 'Emergency owners', { size: 12, lh: 16, fw: 'm', color: C.ink });
  pAvatar(rc, 16, 136, 24, 'AC', { bg: '#1F1F1F', fs: 11 });
  pAvatar(rc, 34, 136, 24, 'MO', { bg: '#2A2A2A', fs: 11 });
  pAvatar(rc, 52, 136, 24, '+2', { bg: '#141414', fs: 11, fg: C.ink2 });
  pTxt(rc, 88, 136, 'Ada Chen, Musa Okafor, +2', { size: 11, lh: 16, color: C.ink2 });
  pTxt(rc, 88, 154, 'Can always sign in with password or passkey.', { size: 11, lh: 16, color: C.muted });
}

function drawPrivacyBase(root) {
  var y0 = 182;
  pMetric(root, 236, y0, 381, 'Run history retained', '30 days', '1,284 runs older than 30 days purged at 12:00 UTC', { h: 88 });
  pMetric(root, 633, y0, 381, 'Files stored', '42.6 GB', '18,204 files · 2 files pending purge', { h: 88 });
  pMetric(root, 1030, y0, 382, 'Last retention purge', 'Today · 12:00 UTC', 'Succeeded in 42s · 1,284 runs, 3.1 GB removed', { h: 88, vs: 18 });
  var lc = card(root, 236, 286, 760, 340, { fill: C.card, border: C.hair, r: 10 });
  pTxt(lc, 24, 20, 'Data retention', { size: 16, lh: 24, fw: 'sb', color: C.ink });
  pTxt(lc, 24, 48, 'New runs use these settings. Changes apply at the next scheduled purge, daily at 12:00 UTC.', { size: 12, lh: 16, color: C.muted });
  pTxt(lc, 24, 90, 'Run history', { size: 13, lh: 18, fw: 'm', color: C.ink });
  pTxt(lc, 24, 110, 'Runs, attempts, logs, and payloads are deleted after this period.', { size: 11, lh: 16, color: C.muted });
  pSeg(lc, 508, 86, ['7d', '14d', '30d', '90d', '365d'], '30d', 44, { h: 32 });
  hline(lc, 24, 140, 712, '#141414');
  pTxt(lc, 24, 154, 'Files', { size: 13, lh: 18, fw: 'm', color: C.ink });
  pTxt(lc, 24, 174, 'Outputs and files attached to runs are deleted after this period.', { size: 11, lh: 16, color: C.muted });
  pSeg(lc, 552, 150, ['7d', '30d', '90d', '365d'], '90d', 44, { h: 32 });
  hline(lc, 24, 206, 712, '#141414');
  pTxt(lc, 24, 220, 'Audit log', { size: 13, lh: 18, fw: 'm', color: C.ink });
  pTxt(lc, 24, 240, 'Security and admin events. Fixed by compliance policy and cannot be shortened.', { size: 11, lh: 16, color: C.muted });
  var lockc = card(lc, 580, 218, 156, 30, { fill: C.sunken, border: C.hair, r: 8 });
  pIcon(lockc, 'lock', 10, 8, 14, C.muted);
  pTxt(lockc, 30, 7, '1 year · locked', { size: 11, lh: 16, color: C.ink2 });
  hline(lc, 0, 288, 760, C.hair);
  pTxt(lc, 24, 306, 'Saved 2 hours ago by Ada Chen · no unsaved changes', { size: 11, lh: 16, color: C.muted });
  pBtn(lc, 0, 298, 'Discard', { v: 'ghost', h: 32, padX: 10 }).x = 478;
  pBtn(lc, 0, 298, 'Save changes', { v: 'disabled', h: 32 }).x = 590;
  var rc = card(root, 1024, 286, 392, 340, { fill: C.card, border: C.hair, r: 10 });
  pTxt(rc, 16, 20, 'Erasure requests', { size: 14, lh: 20, fw: 'sb', color: C.ink });
  pTxt(rc, 0, 22, 'View all', { size: 11, lh: 16, color: C.muted, w: 376, align: 'RIGHT' }).x = 0;
  pTxt(rc, 16, 48, 'Completed requests are kept in the audit log for 1 year.', { size: 11, lh: 16, color: C.muted });
  [['customer@example.com', 'ER-2041 · Nov 12, 2026', 'Removed 812 runs and 4 files'], ['user@acme.dev', 'ER-2038 · Oct 28, 2026', 'Removed 2,104 runs and 19 files']].forEach(function (er, i) {
    var ey = 84 + i * 106;
    if (i) hline(rc, 16, ey - 14, 360, '#141414');
    pTxt(rc, 16, ey, er[0], { size: 12, lh: 16, mono: true, color: C.ink });
    var ch = pChip(rc, 0, ey - 3, 'Completed', 'success', 'check-circle'); ch.x = 376 - ch.width;
    pTxt(rc, 16, ey + 24, er[1], { size: 11, lh: 16, color: C.muted });
    pTxt(rc, 16, ey + 44, er[2], { size: 11, lh: 16, color: C.ink2 });
    pIcon(rc, 'arrow-up-right', 16, ey + 68, 11, C.muted);
    pTxt(rc, 32, ey + 66, 'View receipt', { size: 11, lh: 16, color: C.ink2 });
  });
  pTxt(rc, 16, 308, 'Each request anonymizes data, schedules deletion, then deletes it.', { size: 11, lh: 16, color: C.muted });
  var bc = card(root, 236, 642, 1176, 212, { fill: C.card, border: C.hair, r: 10 });
  pTxt(bc, 20, 18, 'Exports', { size: 16, lh: 24, fw: 'sb', color: C.ink });
  pTxt(bc, 20, 46, 'Download a copy of workspace data. Files expire after 7 days.', { size: 12, lh: 16, color: C.muted });
  pBtn(bc, 0, 16, 'Request export', { icon: 'download', h: 32 }).x = 1156 - 138;
  pTableHead(bc, [{ x: 20, label: 'Export' }, { x: 360, label: 'Scope' }, { x: 600, label: 'Size' }, { x: 730, label: 'Requested' }, { x: 900, label: 'Status' }], 32, 76);
  var ex = [['Full workspace export', 'Runs, schedules, queues, members, settings', '2.4 GB', 'Dec 15, 2026, 09:12 UTC', 'Ready'], ['Run history export', 'Runs and logs · last 90 days', '864 MB', 'Dec 16, 2026, 14:18 UTC', 'Preparing 64%'], ['Audit log export', 'All audit events · CSV', '248 events', 'Dec 16, 2026, 14:32 UTC', 'Ready']];
  ex.forEach(function (r, i) {
    var xy = 108 + i * 34;
    if (i) hline(bc, 0, xy - 4, 1176, '#141414');
    pTxt(bc, 20, xy + 8, r[0], { size: 12, lh: 16, fw: 'm', color: C.ink });
    pTxt(bc, 360, xy + 8, r[1], { size: 11, lh: 16, color: C.ink2 });
    pTxt(bc, 600, xy + 8, r[2], { size: 11, lh: 16, mono: true, color: C.ink2 });
    pTxt(bc, 730, xy + 8, r[3], { size: 11, lh: 16, color: C.muted });
    if (r[4] === 'Ready') {
      pChip(bc, 900, xy + 2, 'Ready', 'success', 'check-circle');
      pIcon(bc, 'download', 1084, xy + 8, 14, C.ink2);
      pTxt(bc, 1104, xy + 7, 'Download', { size: 12, lh: 16, fw: 'm', color: C.ink });
    } else {
      pChip(bc, 900, xy + 2, 'Preparing 64%', 'running', 'loader');
      var pb = card(bc, 900, xy + 24, 160, 4, { fill: '#1A1A1A', border: false, r: 2 });
      rect(pb, 0, 0, 102, 4, C.running, { r: 2 });
      pTxt(bc, 1042, xy + 8, '~40s left', { size: 11, lh: 16, color: C.muted, w: 64 });
      pTxt(bc, 1112, xy + 7, 'Cancel', { size: 12, lh: 16, fw: 'm', color: C.ink2, w: 44, align: 'RIGHT' });
    }
  });
}

function drawGeneralBase(root) {
  var y0 = 182;
  var lc = card(root, 236, y0, 760, 400, { fill: C.card, border: C.hair, r: 10 });
  pTxt(lc, 24, 20, 'Workspace profile', { size: 16, lh: 24, fw: 'sb', color: C.ink });
  pTxt(lc, 24, 48, 'This name appears in the sidebar, audit log, and invoices.', { size: 12, lh: 16, color: C.muted });
  var logo = pWsTile(lc, 24, 82, 56, 'AP', '#4F6BED', '#8B5CF6', { fs: 20 });
  pBtn(lc, 96, 82, 'Upload logo', { icon: 'upload', h: 32 });
  pBtn(lc, 214, 82, 'Remove', { v: 'ghost', h: 32 });
  pTxt(lc, 96, 122, 'PNG or SVG. At least 256 × 256 px.', { size: 11, lh: 16, color: C.muted });
  pTxt(lc, 24, 166, 'Workspace name', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
  pField(lc, 24, 184, 340, 'Acme Production', { h: 36 });
  pTxt(lc, 388, 166, 'Workspace slug', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
  pField(lc, 388, 184, 348, 'acme-production', { h: 36, mono: true, size: 12 });
  pTxt(lc, 24, 234, 'Region', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
  pField(lc, 24, 252, 340, 'US East (us-east-1)', { h: 36, chevron: true });
  pTxt(lc, 388, 234, 'Workspace ID', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
  pField(lc, 388, 252, 348, 'ws_4d9e2c71', { h: 36, mono: true, size: 12, right: 'Copy' });
  pTxt(lc, 24, 304, 'Region is fixed at creation and cannot be changed.', { size: 11, lh: 16, color: C.muted });
  hline(lc, 0, 334, 760, C.hair);
  pTxt(lc, 24, 350, 'Owner', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
  pAvatar(lc, 24, 368, 24, 'AC', { bg: '#1F1F1F', fs: 11 });
  pTxt(lc, 58, 368, 'Ada Chen', { size: 12, lh: 16, fw: 'm', color: C.ink });
  pTxt(lc, 58, 386, 'ada@acme.dev · Owner', { size: 11, lh: 16, color: C.muted });
  pBtn(lc, 0, 360, 'Save changes', { v: 'disabled', h: 32 }).x = 736 - 110;
  var rc = card(root, 1024, y0, 392, 208, { fill: C.card, border: C.hair, r: 10 });
  pTxt(rc, 16, 20, 'Plan & billing', { size: 14, lh: 20, fw: 'sb', color: C.ink });
  var act = pChip(rc, 0, 18, 'Pro · Active', 'success', 'check-circle'); act.x = 376 - act.width;
  pTxt(rc, 16, 58, '12 of 20 seats used', { size: 12, lh: 16, color: C.ink2 });
  pTxt(rc, 16, 80, '$240/month · renews Jan 1, 2027', { size: 12, lh: 16, color: C.ink2 });
  hline(rc, 16, 112, 360, C.hair);
  pBtn(rc, 16, 128, 'Manage plan', { h: 32 });
  pBtn(rc, 120, 128, 'View invoices', { h: 32 });
  pTxt(rc, 16, 178, 'Workspace created Mar 4, 2026', { size: 11, lh: 16, color: C.muted });
  var dc = card(root, 236, 606, 1176, 200, { fill: '#0B0707', border: mix(C.failed, C.card, 0.34), r: 10 });
  pTxt(dc, 24, 20, 'Danger zone', { size: 14, lh: 20, fw: 'sb', color: C.failed });
  pTxt(dc, 24, 58, 'Transfer ownership', { size: 13, lh: 18, fw: 'm', color: C.ink });
  pTxt(dc, 24, 80, 'Make another owner the primary billing and security contact.', { size: 12, lh: 16, color: C.muted });
  pBtn(dc, 0, 58, 'Transfer ownership', { h: 32 }).x = 1152 - 146;
  hline(dc, 24, 116, 1128, mix(C.failed, C.card, 0.2));
  pTxt(dc, 24, 136, 'Delete workspace', { size: 13, lh: 18, fw: 'm', color: C.ink });
  pTxt(dc, 24, 158, 'Permanently delete Acme Production, its runs, schedules, queues, and workers.', { size: 12, lh: 16, color: C.muted });
  var del = pBtn(dc, 0, 134, 'Delete workspace', { v: 'danger', icon: 'trash', h: 36 });
  del.x = 1152 - del.width;
}
