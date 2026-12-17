// ---- Base pages (reused behind dialogs) ----

function membersBase(f) {
  sidebar(f, 'settings');
  topbar(f, ['Acme Production', 'Settings', 'Members']);
  header(f, 'Members', 'People with access to Acme Production. Roles decide what they can view and change.', [
    { label: 'Roles & permissions', variant: 'secondary', w: 154 },
    { label: 'Invite member', variant: 'primary', w: 112 }
  ]);
  settingsTabs(f, 'members', 124);
  // toolbar
  input(f, 236, 176, 280, 32, 'Search by name or email…', { placeholder: true, icon: 'search', bg: C.card });
  select(f, 528, 176, 124, 32, 'All roles');
  select(f, 664, 176, 136, 32, 'All statuses');
  T(f, '15 of 25 seats used · 3 invitations pending', 236, 176, 11.5, 'Regular', C.muted, { w: 1176, h: 32, align: 'RIGHT' });
  // table
  var card = frame(f, 'Members table', 236, 224, 1176, 498, C.card, 10, C.hair, 1);
  tableHeaderRow(card, 0, 0, 1176, [[20, 'MEMBER'], [508, 'ROLE'], [644, 'STATUS'], [780, '2FA'], [904, 'LAST ACTIVE']]);
  var rows = [
    { name: 'Musa Adeyemi', email: 'musa@acme.dev', ini: 'MA', role: 'Owner', roleW: 66, status: 'Active', key: 'success', icon: 'check-circle', twofa: 'Passkey', last: '2 min ago' },
    { name: 'Lena Kowalski', email: 'lena@acme.dev', ini: 'LK', role: 'Admin', roleW: 66, status: 'Active', key: 'success', icon: 'check-circle', twofa: 'Authenticator', last: '18 min ago' },
    { name: 'Diego Ferreira', email: 'diego@acme.dev', ini: 'DF', role: 'Developer', roleW: 86, status: 'Active', key: 'success', icon: 'check-circle', twofa: 'Authenticator', last: '1h ago' },
    { name: 'Priya Raman', email: 'priya@acme.dev', ini: 'PR', role: 'Developer', roleW: 86, status: 'Active', key: 'success', icon: 'check-circle', twofa: 'Passkey', last: '3h ago' },
    { name: 'Tom Becker', email: 'tom@acme.dev', ini: 'TB', role: 'Operator', roleW: 80, status: 'Active', key: 'success', icon: 'check-circle', twofa: 'Authenticator', last: 'Yesterday' },
    { name: 'Sofia Marchetti', email: 'sofia@acme.dev', ini: 'SM', role: 'Billing', roleW: 70, status: 'Active', key: 'success', icon: 'check-circle', twofa: 'Authenticator', last: '2 days ago' },
    { name: 'Noah Williams', email: 'noah@acme.dev', ini: 'NW', role: 'Developer', roleW: 86, status: 'Invited', key: 'retry', icon: 'mail', twofa: 'Not set up', last: 'Invite sent 1d ago', invited: true },
    { name: 'Grace Liu', email: 'grace@acme.dev', ini: 'GL', role: 'Admin', roleW: 66, status: 'Invited', key: 'retry', icon: 'mail', twofa: 'Not set up', last: 'Invite sent 4h ago', invited: true }
  ];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var y = 38 + i * 52;
    avatar(card, 20, y + 12, r.ini, 28);
    T(card, r.name, 60, y + 8, 12.5, 'Semi Bold', C.ink);
    T(card, r.email, 60, y + 26, 11, 'Regular', C.muted);
    var rp = frame(card, 'Role/' + r.role, 508, y + 15, r.roleW, 22, C.sunken, 5, C.hair, 1);
    T(rp, r.role, 0, 0, 11, 'Medium', C.ink2, { w: r.roleW, h: 22, align: 'CENTER' });
    chip(card, 644, y + 14, r.status, r.key, r.icon);
    T(card, r.twofa, 780, y + 18, 12, 'Regular', r.invited ? C.muted : C.ink2);
    T(card, r.last, 904, y + 18, 12, 'Regular', r.invited ? C.muted : C.ink2);
    if (r.invited) linkText(card, 'Resend', 1060, y + 17, 11.5, C.ink);
    icon(card, 'more', 1140, y + 18, 16, C.muted);
    if (i < rows.length - 1) rect(card, 0, y + 52, 1176, 1, C.hair, 0);
  }
  rect(card, 0, 454, 1176, 44, C.sunken, 0);
  T(card, 'Invitations expire after 7 days. You can resend or revoke them at any time.', 20, 454, 11.5, 'Regular', C.muted, { h: 44 });
  T(card, 'Manage seats & billing →', 0, 454, 11.5, 'Semi Bold', C.ink, { w: 1156, h: 44, align: 'RIGHT' });
  // bottom cards
  var a = frame(f, '2FA summary', 236, 742, 576, 110, C.card, 10, C.hair, 1);
  T(a, 'Two-factor authentication', 18, 16, 12.5, 'Semi Bold', C.ink);
  P(a, '11 of 12 members use a passkey or authenticator. Require 2FA for everyone in Security settings.', 18, 40, 536, 12, 'Regular', C.ink2, 150);
  linkText(a, 'Security settings →', 18, 82, 11.5, C.ink);
  var b = frame(f, 'Roles help', 812, 742, 600, 110, C.card, 10, C.hair, 1);
  T(b, 'Changing roles', 18, 16, 12.5, 'Semi Bold', C.ink);
  P(b, 'Only Owners and Admins can change roles. Every change is recorded in the audit log with before and after values.', 18, 40, 560, 12, 'Regular', C.ink2, 150);
  linkText(b, 'View audit log →', 18, 82, 11.5, C.ink);
}

function apiKeysBase(f) {
  sidebar(f, 'settings');
  topbar(f, ['Acme Production', 'Settings', 'API keys']);
  header(f, 'API keys', 'Keys authenticate workers, SDKs, and CI pipelines against Acme Production.', [
    { label: 'Docs ↗', variant: 'secondary', w: 82 },
    { label: 'Create API key', variant: 'primary', w: 124 }
  ]);
  settingsTabs(f, 'api-keys', 124);
  // notice
  var n = frame(f, 'Expiry notice', 236, 176, 1176, 36, mix(C.card, C.retry, 0.06), 8, mix(C.card, C.retry, 0.25), 1);
  icon(n, 'clock', 12, 11, 14, C.retry);
  T(n, '2 keys expire within 30 days — rotate them before they stop authenticating.', 34, 0, 11.5, 'Regular', C.ink2, { h: 36 });
  T(n, 'Review expiry dates →', 0, 0, 11.5, 'Semi Bold', C.ink, { w: 1146, h: 36, align: 'RIGHT' });
  // table
  var card = frame(f, 'API keys table', 236, 228, 1176, 402, C.card, 10, C.hair, 1);
  tableHeaderRow(card, 0, 0, 1176, [[20, 'KEY'], [384, 'PERMISSIONS'], [632, 'STATUS'], [754, 'LAST USED'], [884, 'EXPIRES']]);
  var rows = [
    { name: 'Production workers', prefix: 'cdlr_live_7f3k••••••••c21a', s1: 'Runs: read & write', s2: 'Workers: register', status: 'Active', key: 'success', icon: 'check-circle', last: '12s ago', exp: '14 Feb 2027', sub: 'in 60 days', subColor: C.muted },
    { name: 'CI deploy pipeline', prefix: 'cdlr_live_a91d••••••••77be', s1: 'Runs: trigger', s2: 'Schedules: read', status: 'Expiring', key: 'retry', icon: 'clock', last: '2h ago', exp: '02 Jan 2027', sub: 'in 17 days', subColor: C.retry },
    { name: 'Local development', prefix: 'cdlr_test_4c8e••••••••e903', s1: 'All permissions (test mode)', s2: 'No worker registration', status: 'Active', key: 'success', icon: 'check-circle', last: '3 days ago', exp: 'Never', sub: 'no expiry', subColor: C.muted },
    { name: 'Billing exporter', prefix: 'cdlr_live_2b6f••••••••1b4d', s1: 'Usage: read', s2: 'Invoices: read', status: 'Active', key: 'success', icon: 'check-circle', last: '6h ago', exp: '19 Mar 2027', sub: 'in 124 days', subColor: C.muted },
    { name: 'Deprecated staging', prefix: 'cdlr_test_9d1a••••••••40aa', s1: 'Runs: read', s2: '—', status: 'Expired', key: 'failed', icon: 'clock', last: '41 days ago', exp: '03 Dec 2026', sub: 'expired 3d ago', subColor: C.failed },
    { name: 'Old webhook worker', prefix: 'cdlr_live_5e2c••••••••8f10', s1: 'Runs: read & write', s2: '—', status: 'Revoked', key: 'cancelled', icon: 'ban', last: '3 days ago', exp: '—', sub: 'revoked by Musa', subColor: C.muted }
  ];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var y = 38 + i * 54;
    T(card, r.name, 20, y + 9, 12.5, 'Semi Bold', C.ink);
    T(card, r.prefix, 20, y + 27, 11, 'Mono', C.muted);
    T(card, r.s1, 384, y + 12, 11.5, 'Regular', C.ink2);
    T(card, r.s2, 384, y + 28, 11, 'Regular', C.muted);
    chip(card, 632, y + 15, r.status, r.key, r.icon);
    T(card, r.last, 754, y + 19, 12, 'Regular', C.ink2);
    T(card, r.exp, 884, y + 11, 12, 'Regular', C.ink2);
    T(card, r.sub, 884, y + 28, 10.5, 'Regular', r.subColor);
    icon(card, 'more', 1140, y + 19, 16, C.muted);
    if (i < rows.length - 1) rect(card, 0, y + 54, 1176, 1, C.hair, 0);
  }
  rect(card, 0, 362, 1176, 40, C.sunken, 0);
  T(card, 'Keys are scoped to Acme Production. Last rotated 14 Nov 2026 by Musa Adeyemi.', 20, 362, 11.5, 'Regular', C.muted, { h: 40 });
  T(card, 'View key usage in audit log →', 0, 362, 11.5, 'Semi Bold', C.ink, { w: 1156, h: 40, align: 'RIGHT' });
  // bottom cards
  var a = frame(f, 'Rotation card', 236, 654, 576, 170, C.card, 10, C.hair, 1);
  T(a, 'Recommended rotation', 18, 18, 12.5, 'Semi Bold', C.ink);
  tag(a, 466, 15, '90-day policy', { mono: false, color: C.muted });
  P(a, 'Rotate production keys every 90 days. Create the new key, deploy it, then revoke the old one — no downtime for connected workers.', 18, 44, 536, 12, 'Regular', C.ink2, 150);
  linkText(a, 'Create replacement key →', 18, 130, 11.5, C.ink);
  var b = frame(f, 'Scopes card', 812, 654, 600, 170, C.card, 10, C.hair, 1);
  T(b, 'Key permissions', 18, 18, 12.5, 'Semi Bold', C.ink);
  P(b, 'Give each key only the permissions it needs.', 18, 44, 560, 12, 'Regular', C.ink2, 150);
  var tx = 18;
  var scopes = ['Runs: read', 'Runs: write', 'Workers: register'];
  for (var j = 0; j < scopes.length; j++) {
    var tg = tag(b, tx, 98, scopes[j], { mono: false });
    tx += tg.width + 6;
  }
  linkText(b, 'Read the scope reference ↗', 18, 130, 11.5, C.ink);
}

function webhooksBase(f) {
  sidebar(f, 'settings');
  topbar(f, ['Acme Production', 'Settings', 'Webhooks']);
  header(f, 'Webhooks', 'Send run events to your own services. Failed deliveries retry automatically for up to 24 hours.', [
    { label: 'Docs ↗', variant: 'secondary', w: 82 },
    { label: 'Create webhook', variant: 'primary', w: 132 }
  ]);
  settingsTabs(f, 'webhooks', 124);
  kpi(f, 236, 176, 285, 62, '98.7%', 'Delivered · last 7 days');
  kpi(f, 533, 176, 285, 62, '41', 'Deliveries · last hour');
  kpi(f, 830, 176, 285, 62, '2', 'Endpoints needing attention', C.failed);
  kpi(f, 1127, 176, 285, 62, '1.8s', '95th percentile response time');
  input(f, 236, 254, 280, 32, 'Search endpoints…', { placeholder: true, icon: 'search', bg: C.card });
  select(f, 528, 254, 136, 32, 'All statuses');
  T(f, '5 endpoints · 3 healthy · 1 failing · 1 disabled', 236, 254, 11.5, 'Regular', C.muted, { w: 1176, h: 32, align: 'RIGHT' });
  var card = frame(f, 'Endpoints table', 236, 300, 1176, 358, C.card, 10, C.hair, 1);
  tableHeaderRow(card, 0, 0, 1176, [[20, 'ENDPOINT'], [484, 'EVENTS'], [764, 'STATUS'], [884, 'LAST DELIVERY']]);
  var rows = [
    { name: 'Billing events', url: 'https://api.acme.dev/hooks/cadelora/billing', events: ['run.succeeded', 'run.failed', '+1'], status: 'Enabled', key: 'success', icon: 'check-circle', last: '14s ago', sub: '200 OK · 184ms' },
    { name: 'Slack alerts', url: 'https://hooks.acme.dev/cadelora/ops', events: ['run.failed', 'worker.lost'], status: 'Enabled', key: 'success', icon: 'check-circle', last: '2m ago', sub: '200 OK · 96ms' },
    { name: 'Data warehouse sync', url: 'https://ingest.acme.dev/v1/cadelora', events: ['run.succeeded', 'run.cancelled'], status: 'Enabled', key: 'success', icon: 'check-circle', last: '5m ago', sub: '200 OK · 212ms' },
    { name: 'PagerDuty bridge', url: 'https://events.acme.dev/pagerduty/cadelora', events: ['run.failed', 'worker.lost', '+1'], status: 'Failing', key: 'failed', icon: 'alert-triangle', last: '11m ago', sub: '502 · retry 5/8', subColor: C.retry, warn: true },
    { name: 'Legacy CRM', url: 'https://crm.acme.dev/webhooks/old', events: ['run.succeeded'], status: 'Disabled', key: 'cancelled', icon: 'minus-circle', last: '41 days ago', sub: 'auto-disabled after 12 failures', dim: true }
  ];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var y = 38 + i * 56;
    if (r.warn) rect(card, 0, y, 1176, 56, mix(C.card, C.failed, 0.05), 0);
    T(card, r.name, 20, y + 10, 12.5, 'Semi Bold', r.dim ? C.ink2 : C.ink);
    T(card, r.url, 20, y + 29, 11, 'Mono', C.muted);
    var ex = 484;
    for (var j = 0; j < r.events.length; j++) {
      var tg = tag(card, ex, y + 18, r.events[j], { mono: true, color: r.events[j] === '+1' ? C.muted : C.ink2 });
      ex += tg.width + 6;
    }
    chip(card, 764, y + 16, r.status, r.key, r.icon);
    T(card, r.last, 884, y + 11, 12, 'Regular', r.dim ? C.muted : C.ink2);
    T(card, r.sub, 884, y + 28, 10.5, 'Regular', r.subColor || C.muted);
    icon(card, 'more', 1140, y + 20, 16, C.muted);
    if (i < rows.length - 1) rect(card, 0, y + 56, 1176, 1, C.hair, 0);
  }
  rect(card, 0, 318, 1176, 40, C.sunken, 0);
  T(card, 'Showing 5 of 5 endpoints · Delivery history is kept for 30 days.', 20, 318, 11.5, 'Regular', C.muted, { h: 40 });
  T(card, 'View all deliveries →', 0, 318, 11.5, 'Semi Bold', C.ink, { w: 1156, h: 40, align: 'RIGHT' });
  // bottom cards
  var a = frame(f, 'Delivery health', 236, 682, 576, 178, C.card, 10, C.hair, 1);
  T(a, 'Delivery health · last 24 hours', 18, 16, 12.5, 'Semi Bold', C.ink);
  T(a, '38 succeeded · 3 failed', 0, 16, 11, 'Regular', C.muted, { w: 558, align: 'RIGHT' });
  var heights = [22, 30, 26, 38, 42, 34, 28, 44, 36, 30, 24, 40, 46, 38, 32, 28, 42, 36, 30, 26, 22, 40, 36, 30, 28, 44, 34, 26, 30, 38];
  var barW = 11, step = (540 - barW) / 29, baseY = 116;
  for (var b = 0; b < heights.length; b++) {
    var failedBar = b === 21 || b === 26 || b === 28;
    var col = failedBar ? C.failed : mix(C.card, C.success, 0.5);
    rect(a, 18 + b * step, baseY - heights[b], barW, heights[b], col, 2);
  }
  rect(a, 18, baseY, 540, 1, C.hair, 0);
  T(a, '24h ago', 18, 128, 10, 'Regular', C.muted);
  T(a, 'now', 0, 128, 10, 'Regular', C.muted, { w: 558, align: 'RIGHT' });
  var d = frame(f, 'Signing secrets', 812, 682, 600, 178, C.card, 10, C.hair, 1);
  T(d, 'Signing secrets', 18, 16, 12.5, 'Semi Bold', C.ink);
  P(d, 'Each request is signed. Verify the signature using your signing secret.', 18, 42, 564, 12, 'Regular', C.ink2, 150);
  linkText(d, 'Rotate a signing secret →', 18, 100, 11.5, C.ink);
  var sbox = frame(d, 'Header sample', 18, 130, 564, 28, C.sunken, 6, C.hair, 1);
  T(sbox, 'cadelora-signature: t=1734429180,v1=8f2a91c4…', 12, 0, 10.5, 'Mono', C.muted, { h: 28 });
}
