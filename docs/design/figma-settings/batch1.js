// ---- Batch 1: CD-081 .. CD-085 ----
var page = figma.root.children.find(function (p) { return p.name === '10 - Flow 08: Settings'; });
await figma.setCurrentPageAsync(page);
await Promise.all([
  figma.loadFontAsync({ family: 'Inter', style: 'Regular' }),
  figma.loadFontAsync({ family: 'Inter', style: 'Medium' }),
  figma.loadFontAsync({ family: 'Inter', style: 'Semi Bold' }),
  figma.loadFontAsync({ family: 'Inter', style: 'Bold' }),
  figma.loadFontAsync({ family: 'JetBrains Mono', style: 'Regular' }),
  figma.loadFontAsync({ family: 'JetBrains Mono', style: 'Medium' })
]);
var names = [
  'CD-081 · Members',
  'CD-082 · Invite member',
  'CD-083 · Roles & permissions matrix',
  'CD-084 · API keys',
  'CD-085 · API key one-time reveal'
];
page.children.slice().forEach(function (c) {
  if (names.indexOf(c.name) !== -1) c.remove();
});

// ===== CD-081 · Members =====
var f81 = screen(page, names[0], 0);
membersBase(f81);

// ===== CD-082 · Invite member =====
var f82 = screen(page, names[1], 1);
membersBase(f82);
scrim(f82);
var m82 = frame(f82, 'Invite member dialog', 548, 150, 560, 600, C.card, 12, C.strong, 1);
shadow(m82);
T(m82, 'Invite members', 24, 20, 16, 'Bold', C.ink);
T(m82, 'They’ll receive an email link to join Acme Production.', 24, 46, 12, 'Regular', C.muted);
icon(m82, 'x', 520, 22, 16, C.muted);
label(m82, 'Email addresses', 24, 84);
var box = frame(m82, 'Email input', 24, 104, 512, 92, C.sunken, 8, C.strong, 1);
var ec1 = emailChip(box, 12, 10, 'jordan@acme.dev');
emailChip(box, 12 + ec1.width + 8, 10, 'sam@acme.dev');
T(box, 'Add another email…', 12, 52, 12, 'Regular', C.muted);
T(m82, 'Separate multiple emails with commas. Up to 10 at a time.', 24, 204, 11, 'Regular', C.muted);
label(m82, 'Role', 24, 234);
select(m82, 24, 254, 244, 36, 'Developer', { bg: C.sunken });
P(m82, 'Can view runs, trigger tasks and manage schedules.', 24, 298, 236, 11, 'Regular', C.muted, 150);
label(m82, 'Queue access', 292, 234);
select(m82, 292, 254, 244, 36, 'All queues (6)', { bg: C.sunken });
P(m82, 'Applies to future queues too.', 292, 298, 236, 11, 'Regular', C.muted, 150);
var tr82 = frame(m82, '2FA requirement', 24, 342, 512, 56, C.sunken, 8, C.hair, 1);
T(tr82, 'Require two-factor authentication', 14, 10, 12.5, 'Semi Bold', C.ink);
T(tr82, 'Before they can open the workspace.', 14, 30, 11, 'Regular', C.muted);
toggle(tr82, 462, 18, true);
label(m82, 'Personal message (optional)', 24, 416);
var ta = frame(m82, 'Personal message', 24, 436, 512, 68, C.sunken, 8, C.strong, 1);
T(ta, 'Welcome to Acme Production — your workspace is ready.', 12, 12, 12, 'Regular', C.ink2, { w: 480 });
T(ta, '52 / 280', 0, 46, 10.5, 'Regular', C.muted, { w: 488, align: 'RIGHT' });
divider(m82, 24, 524, 512);
T(m82, '2 invitations · 10 seats remaining', 24, 545, 11.5, 'Regular', C.muted);
btn(m82, 386, 536, 150, 32, 'Send 2 invitations', 'primary');
btn(m82, 298, 536, 78, 32, 'Cancel', 'secondary');

// ===== CD-083 · Roles & permissions matrix =====
var f83 = screen(page, names[2], 2);
sidebar(f83, 'settings');
topbar(f83, ['Acme Production', 'Settings', 'Roles & permissions']);
header(f83, 'Roles & permissions', 'What each role can see and do in Acme Production. Built-in roles can’t be edited, but you can add a custom role.', [
  { label: 'Export CSV', variant: 'secondary', w: 100 },
  { label: 'New custom role', variant: 'primary', w: 138 }
]);
settingsTabs(f83, 'roles', 124);
var mx = frame(f83, 'Permission matrix', 236, 176, 1176, 554, C.card, 10, C.hair, 1);
rect(mx, 0, 0, 1176, 44, C.sunken, 0);
eyebrow(mx, 'PERMISSION', 24, 17);
var centers = [486, 612, 737, 862, 988, 1113];
var roleNames = ['Owner', 'Admin', 'Developer', 'Operator', 'Billing', 'Release mgr'];
var roleSubs = ['Built-in', 'Built-in', 'Built-in', 'Built-in', 'Built-in', 'Custom'];
for (var ci = 0; ci < centers.length; ci++) {
  T(mx, roleNames[ci], centers[ci] - 60, 7, 12, 'Semi Bold', C.ink, { w: 120, align: 'CENTER' });
  T(mx, roleSubs[ci], centers[ci] - 60, 25, 9.5, 'Regular', ci === 5 ? C.ink2 : C.muted, { w: 120, align: 'CENTER' });
}
var groups = [
  { name: 'RUNS & QUEUES', rows: [
    ['View runs, logs & payloads', [1, 1, 1, 1, 1, 1]],
    ['Trigger a run', [1, 1, 1, 1, 0, 1]],
    ['Replay or cancel runs', [1, 1, 1, 1, 0, 1]],
    ['Pause queues & edit fair share', [1, 1, 0, 1, 0, 1]]
  ] },
  { name: 'SCHEDULES & BATCHES', rows: [
    ['Create & edit schedules', [1, 1, 1, 0, 0, 1]],
    ['Run a batch', [1, 1, 1, 0, 0, 1]],
    ['Delete schedules & batches', [1, 1, 0, 0, 0, 0]]
  ] },
  { name: 'WORKSPACE & BILLING', rows: [
    ['View members', [1, 1, 1, 1, 1, 1]],
    ['Invite & remove members', [1, 1, 0, 0, 0, 0]],
    ['Change roles', [1, 1, 0, 0, 0, 0]],
    ['Manage API keys', [1, 1, 1, 0, 0, 0]],
    ['Manage webhooks', [1, 1, 1, 0, 0, 0]],
    ['View usage & invoices', [1, 1, 1, 1, 1, 1]],
    ['Change spend limit', [1, 1, 0, 0, 1, 0]],
    ['Manage SSO & data privacy', [1, 0, 0, 0, 0, 0]]
  ] }
];
var my = 44;
for (var gi = 0; gi < groups.length; gi++) {
  var g = groups[gi];
  rect(mx, 0, my, 1176, 30, C.sunken, 0);
  eyebrow(mx, g.name, 24, my + 10);
  my += 30;
  for (var ri = 0; ri < g.rows.length; ri++) {
    var row = g.rows[ri];
    T(mx, row[0], 24, my + 7, 12, 'Regular', C.ink2);
    for (var k = 0; k < 6; k++) {
      if (row[1][k]) icon(mx, 'check', centers[k] - 7, my + 7, 14, C.success, 2.2);
      else T(mx, '—', centers[k] - 20, my + 7, 12, 'Regular', C.muted, { w: 40, align: 'CENTER' });
    }
    rect(mx, 0, my + 28, 1176, 1, '141414', 0);
    my += 28;
  }
}
var rc1 = frame(f83, 'Custom roles', 236, 748, 576, 128, C.card, 10, C.hair, 1);
T(rc1, 'Custom roles', 18, 16, 12.5, 'Semi Bold', C.ink);
P(rc1, 'Build a role from the same permission list, then assign it to people or map it from your SSO groups.', 18, 40, 536, 12, 'Regular', C.ink2, 150);
linkText(rc1, 'Create a custom role →', 18, 96, 11.5, C.ink);
var rc2 = frame(f83, 'Audit note', 812, 748, 600, 128, C.card, 10, C.hair, 1);
T(rc2, 'Every change is audited', 18, 16, 12.5, 'Semi Bold', C.ink);
P(rc2, 'Role and permission changes record who changed what, with before and after values. Entries can’t be edited or deleted.', 18, 40, 560, 12, 'Regular', C.ink2, 150);
linkText(rc2, 'Open audit log →', 18, 96, 11.5, C.ink);

// ===== CD-084 · API keys =====
var f84 = screen(page, names[3], 3);
apiKeysBase(f84);

// ===== CD-085 · API key one-time reveal =====
var f85 = screen(page, names[4], 4);
apiKeysBase(f85);
scrim(f85);
var m85 = frame(f85, 'Key created dialog', 506, 150, 640, 600, C.card, 12, C.strong, 1);
shadow(m85);
var ic85 = frame(m85, 'Success icon', 24, 24, 40, 40, mix(C.card, C.success, 0.14), 99, mix(C.card, C.success, 0.35), 1);
icon(ic85, 'key', 10, 10, 20, C.success);
T(m85, 'API key created', 78, 24, 17, 'Bold', C.ink);
T(m85, 'Copy it now — for security, it won’t be shown again.', 78, 50, 12, 'Regular', C.muted);
icon(m85, 'x', 600, 26, 16, C.muted);
label(m85, 'Key name', 24, 92);
T(m85, 'Production workers', 24, 110, 13, 'Semi Bold', C.ink);
var sb85 = frame(m85, 'Secret', 24, 140, 592, 64, C.sunken, 8, C.strong, 1);
T(sb85, 'cdlr_live_7f3k9m2p8q4r6t0v8w1x3y5z7c21a', 16, 10, 12.5, 'Mono', C.ink, { w: 470 });
T(sb85, 'Full key · shown once', 16, 36, 10.5, 'Regular', C.muted);
btn(sb85, 494, 16, 86, 32, 'Copy key', 'secondary');
var ws85 = frame(m85, 'Warning', 24, 216, 592, 40, mix(C.card, C.retry, 0.07), 8, mix(C.card, C.retry, 0.25), 1);
icon(ws85, 'alert-triangle', 12, 13, 14, C.retry);
T(ws85, 'Store it in your secret manager as CADELORA_API_KEY. You can’t recover it later.', 34, 0, 11.5, 'Regular', C.ink2, { h: 40 });
var dc85 = frame(m85, 'Key details', 24, 272, 592, 112, C.card, 8, C.hair, 1);
eyebrow(dc85, 'PREFIX', 16, 14);
T(dc85, 'cdlr_live_7f3k', 16, 30, 11.5, 'Mono', C.ink);
eyebrow(dc85, 'PERMISSIONS', 296, 14);
T(dc85, 'Runs: read & write · Workers: register', 296, 30, 11.5, 'Regular', C.ink);
eyebrow(dc85, 'EXPIRES', 16, 62);
T(dc85, '14 Feb 2027 · 90 days', 16, 78, 11.5, 'Regular', C.ink);
eyebrow(dc85, 'CREATED BY', 296, 62);
T(dc85, 'Musa Adeyemi', 296, 78, 11.5, 'Regular', C.ink);
var sc85 = frame(m85, 'Quick start', 24, 400, 592, 108, C.sunken, 8, C.hair, 1);
eyebrow(sc85, 'QUICK START', 16, 12);
icon(sc85, 'copy', 562, 12, 14, C.muted);
T(sc85, 'export CADELORA_API_KEY="cdlr_live_7f3k…c21a"', 16, 34, 11.5, 'Mono', C.ink2);
T(sc85, 'npx cadelora worker start --key $CADELORA_API_KEY', 16, 54, 11.5, 'Mono', C.ink2);
T(sc85, '# workers authenticate and begin polling', 16, 74, 11, 'Mono', C.muted);
divider(m85, 24, 528, 592);
checkbox(m85, 24, 548, true);
T(m85, 'I’ve copied and stored this key', 48, 546, 12, 'Regular', C.ink2);
btn(m85, 378, 540, 140, 32, 'Create another key', 'secondary');
btn(m85, 528, 540, 88, 32, 'Done', 'primary');

return 'Built CD-081..CD-085. Page children: ' + page.children.map(function (c) { return c.name + '@' + Math.round(c.x); }).join(' | ');
