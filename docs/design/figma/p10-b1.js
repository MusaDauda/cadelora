/* Page 10 — Settings: CD-081..CD-085 */
var page = figma.root.children.find(function (p) { return p.name === '10 - Flow 08: Settings'; });
await figma.setCurrentPageAsync(page);
await loadFonts();

/* CD-081 · Members */
var f81 = settingsScreen(page, 'CD-081 · Members', 0, 'Members', {
  title: 'Members',
  sub: 'People with access to Acme Production. Roles decide what they can view and change.',
  actions: [{ label: 'Roles & permissions', v: 'secondary' }, { label: 'Invite member', v: 'primary', icon: 'user-plus' }]
});
membersBase(f81);

/* CD-082 · Invite member */
var f82 = settingsScreen(page, 'CD-082 · Invite member', 1500, 'Members', {
  title: 'Members',
  sub: 'People with access to Acme Production. Roles decide what they can view and change.',
  actions: [{ label: 'Roles & permissions', v: 'secondary' }, { label: 'Invite member', v: 'primary', icon: 'user-plus' }]
});
membersBase(f82);
pScrim(f82, 0.66);
var d82 = pDrawer(f82, 480, { name: 'Invite members drawer' });
pTxt(d82, 24, 22, 'Invite members', { size: 18, lh: 24, fw: 'sb', color: C.ink, ls: -0.2 });
pTxt(d82, 24, 52, "They'll receive an email link to join Acme Production.", { size: 12, lh: 16, color: C.muted });
pIcon(d82, 'x', 438, 26, 18, C.muted);
hline(d82, 0, 84, 480, C.hair);
pTxt(d82, 24, 102, 'Email addresses', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
var box82 = card(d82, 24, 122, 432, 94, { fill: C.sunken, border: C.strong, r: 10 });
function emailChip(parent, x, y, label) {
  var t = pTxt(parent, 0, 0, label, { size: 12, lh: 16, color: C.ink });
  var w = Math.ceil(t.width) + 12 + 20 + 8;
  var f = card(parent, x, y, w, 28, { fill: C.raised, border: C.strong, r: 6 });
  pIcon(f, 'mail', 8, 7, 14, C.muted);
  var tt = pTxt(f, 26, 6, label, { size: 12, lh: 16, color: C.ink });
  pIcon(f, 'x', w - 20, 8, 12, C.muted);
  t.remove();
  return w;
}
var w1 = emailChip(box82, 12, 10, 'jordan@acme.dev');
emailChip(box82, 12 + w1 + 8, 10, 'sam@acme.dev');
pTxt(box82, 12, 54, 'Add another email...', { size: 12, lh: 16, color: C.muted });
pTxt(d82, 24, 226, 'Separate multiple emails with commas. Up to 10 at a time.', { size: 11, lh: 16, color: C.muted });
pTxt(d82, 24, 256, 'Role', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pField(d82, 24, 276, 204, 'Developer', { h: 36, chevron: true });
pTxt(d82, 24, 320, 'Can view runs, trigger tasks, and manage schedules.', { size: 11, lh: 16, color: C.muted, w: 200 });
pTxt(d82, 252, 256, 'Queue access', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pField(d82, 252, 276, 204, 'All queues (6)', { h: 36, chevron: true });
pTxt(d82, 252, 320, 'Applies to future queues too.', { size: 11, lh: 16, color: C.muted, w: 200 });
var tr82 = card(d82, 24, 356, 432, 56, { fill: C.sunken, border: C.hair, r: 10 });
pTxt(tr82, 14, 9, 'Require two-factor authentication', { size: 12, lh: 16, fw: 'sb', color: C.ink });
pTxt(tr82, 14, 29, 'Before they can open the workspace.', { size: 11, lh: 16, color: C.muted });
pToggle(tr82, 380, 18, true);
pTxt(d82, 24, 432, 'Personal message (optional)', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
var ta82 = card(d82, 24, 452, 432, 80, { fill: C.sunken, border: C.strong, r: 10 });
pTxt(ta82, 12, 12, 'Welcome to Acme Production — your workspace is ready.', { size: 12, lh: 16, color: C.ink2, w: 400 });
pTxt(ta82, 0, 54, '52 / 280', { size: 11, lh: 16, color: C.muted, w: 408, align: 'RIGHT' });
hline(d82, 0, 784, 480, C.hair);
pTxt(d82, 24, 820, '2 invitations · 8 seats remaining', { size: 11, lh: 16, color: C.muted });
var send82 = pBtn(d82, 0, 812, 'Send 2 invitations', { v: 'primary', icon: 'mail', h: 36 });
send82.x = 456 - send82.width;
var can82 = pBtn(d82, 0, 812, 'Cancel', { h: 36 });
can82.x = send82.x - 8 - can82.width;

/* CD-083 · Roles & permissions matrix */
var f83 = settingsScreen(page, 'CD-083 · Roles & permissions matrix', 3000, 'Roles & permissions', {
  title: 'Roles & permissions',
  sub: "What each role can see and do in Acme Production. Built-in roles can't be edited, but you can add a custom role.",
  actions: [{ label: 'Export CSV', v: 'secondary', icon: 'download' }, { label: 'New custom role', v: 'primary', icon: 'plus' }]
});
var mx = card(f83, 236, 182, 1176, 556, { fill: C.card, border: C.hair, r: 10, clip: true });
rect(mx, 0, 0, 1176, 46, C.sunken, { r: 0 });
hline(mx, 0, 46, 1176, C.hair);
pTxt(mx, 24, 6, 'Permission', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pIcon(mx, 'check', 24, 28, 13, C.ink);
pTxt(mx, 42, 26, 'Allowed', { size: 11, lh: 16, color: C.muted });
pTxt(mx, 100, 26, '—', { size: 11, lh: 16, color: C.muted });
pTxt(mx, 118, 26, 'Not allowed', { size: 11, lh: 16, color: C.muted });
var centers = [490, 610, 730, 850, 970, 1090];
var roleNames = ['Owner', 'Admin', 'Developer', 'Operator', 'Billing', 'Release manager'];
var roleSubs = ['Built-in', 'Built-in', 'Built-in', 'Built-in', 'Built-in', 'Custom'];
for (var ci = 0; ci < centers.length; ci++) {
  pTxt(mx, centers[ci] - 62, 4, roleNames[ci], { size: 12, lh: 16, fw: 'sb', color: C.ink, w: 124, align: 'CENTER' });
  pTxt(mx, centers[ci] - 62, 24, roleSubs[ci], { size: 11, lh: 16, color: ci === 5 ? C.ink2 : C.muted, w: 124, align: 'CENTER' });
}
var groups = [
  { name: 'Runs & queues', rows: [['View runs, logs & payloads', [1, 1, 1, 1, 1, 1]], ['Trigger a run', [1, 1, 1, 1, 0, 1]], ['Replay or cancel runs', [1, 1, 1, 1, 0, 1]], ['Pause queues & edit fair share', [1, 1, 0, 1, 0, 1]]] },
  { name: 'Schedules & batches', rows: [['Create & edit schedules', [1, 1, 1, 0, 0, 1]], ['Run a batch', [1, 1, 1, 0, 0, 1]], ['Delete schedules & batches', [1, 1, 0, 0, 0, 0]]] },
  { name: 'Workspace & billing', rows: [['View members', [1, 1, 1, 1, 1, 1]], ['Invite & remove members', [1, 1, 0, 0, 0, 0]], ['Change roles', [1, 1, 0, 0, 0, 0]], ['Manage API keys', [1, 1, 1, 0, 0, 0]], ['Manage webhooks', [1, 1, 1, 0, 0, 0]], ['View usage & invoices', [1, 1, 1, 1, 1, 1]], ['Change spend limit', [1, 1, 0, 0, 1, 0]], ['Manage SSO & data privacy', [1, 0, 0, 0, 0, 0]]] }
];
var my = 46;
groups.forEach(function (g) {
  rect(mx, 0, my, 1176, 26, C.sunken, { r: 0 });
  pTxt(mx, 24, my + 5, g.name, { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
  my += 26;
  g.rows.forEach(function (row) {
    pTxt(mx, 24, my + 6, row[0], { size: 12, lh: 16, color: C.ink2 });
    for (var k = 0; k < 6; k++) {
      if (row[1][k]) pIcon(mx, 'check', centers[k] - 7, my + 7, 15, C.ink);
      else pTxt(mx, centers[k] - 20, my + 6, '—', { size: 12, lh: 16, color: C.muted, w: 40, align: 'CENTER' });
    }
    hline(mx, 0, my + 28, 1176, '#141414');
    my += 28;
  });
});
var rc1 = card(f83, 236, 754, 576, 112, { fill: C.card, border: C.hair, r: 10 });
pTxt(rc1, 20, 16, 'Custom roles', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pTxt(rc1, 20, 42, 'Build a role from the same permission list, then assign it to people or map it from your SSO groups.', { size: 12, lh: 18, color: C.ink2, w: 536 });
pTxt(rc1, 20, 82, 'Create a custom role →', { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
var rc2 = card(f83, 812, 754, 600, 112, { fill: C.card, border: C.hair, r: 10 });
pTxt(rc2, 20, 16, 'Every change is audited', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pTxt(rc2, 20, 42, "Role and permission changes record who changed what, with before and after values. Entries can't be edited or deleted.", { size: 12, lh: 18, color: C.ink2, w: 560 });
pTxt(rc2, 20, 82, 'Open audit log →', { size: 12, lh: 16, fw: 'sb', color: C.ink2 });

/* CD-084 · API keys */
var f84 = settingsScreen(page, 'CD-084 · API keys', 4500, 'API keys', {
  title: 'API keys',
  sub: 'Keys authenticate workers, SDKs, and CI pipelines against Acme Production.',
  actions: [{ label: 'Docs', v: 'secondary', icon: 'external-link' }, { label: 'Create API key', v: 'primary', icon: 'plus' }]
});
apiKeysBase(f84);

/* CD-085 · API key one-time reveal */
var f85 = settingsScreen(page, 'CD-085 · API key one-time reveal', 6000, 'API keys', {
  title: 'API keys',
  sub: 'Keys authenticate workers, SDKs, and CI pipelines against Acme Production.',
  actions: [{ label: 'Docs', v: 'secondary', icon: 'external-link' }, { label: 'Create API key', v: 'primary', icon: 'plus' }]
});
apiKeysBase(f85);
pScrim(f85, 0.72);
var m85 = pModal(f85, 400, 150, 640, 616, { name: 'Key created dialog' });
var ic85 = card(m85, 24, 24, 40, 40, { fill: ST.success.bg, border: ST.success.bd, r: 10 });
pIcon(ic85, 'key', 10, 10, 20, C.success);
pTxt(m85, 78, 24, 'API key created', { size: 18, lh: 24, fw: 'sb', color: C.ink, ls: -0.2 });
pTxt(m85, 78, 52, "Copy it now — for security, it won't be shown again.", { size: 12, lh: 16, color: C.muted });
pIcon(m85, 'x', 598, 26, 18, C.muted);
pTxt(m85, 24, 92, 'Key name', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pTxt(m85, 24, 112, 'Production workers', { size: 13, lh: 18, fw: 'sb', color: C.ink });
var sb85 = card(m85, 24, 144, 592, 72, { fill: C.sunken, border: C.strong, r: 10 });
pTxt(sb85, 16, 12, 'cdlr_live_7f3k9m2p8q4r6t0v8w1x3y5z7c21a', { size: 12, lh: 18, mono: true, color: C.ink, w: 448 });
pTxt(sb85, 16, 40, 'Full key · shown once', { size: 11, lh: 16, color: C.muted });
var cp85 = pBtn(sb85, 0, 20, 'Copy key', { icon: 'copy', h: 32 });
cp85.x = 576 - cp85.width;
var ws85 = card(m85, 24, 228, 592, 44, { fill: ST.retry.bg, border: ST.retry.bd, r: 8 });
pIcon(ws85, 'alert-triangle', 12, 14, 15, C.retry);
pTxt(ws85, 36, 13, "Store it in your secret manager as CADELORA_API_KEY. You can't recover it later.", { size: 12, lh: 16, color: C.ink2 });
var dc85 = card(m85, 24, 286, 592, 116, { fill: C.card, border: C.hair, r: 8 });
[['Prefix', 'cdlr_live_7f3k', 16, 12, true], ['Permissions', 'Runs: read & write · Workers: register', 300, 12, false], ['Expires', 'Feb 14, 2027 · 90 days', 16, 64, false], ['Created by', 'Musa Adeyemi', 300, 64, false]].forEach(function (r) {
  pTxt(dc85, r[2], r[3], r[0], { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
  pTxt(dc85, r[2], r[3] + 20, r[1], { size: r[4] ? 11 : 12, lh: 16, mono: r[4], color: C.ink });
});
var sc85 = card(m85, 24, 416, 592, 112, { fill: C.sunken, border: C.hair, r: 8 });
pTxt(sc85, 16, 12, 'Quick start', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pIcon(sc85, 'copy', 562, 14, 14, C.muted);
pTxt(sc85, 16, 36, 'export CADELORA_API_KEY="cdlr_live_7f3k…c21a"', { size: 11, lh: 16, mono: true, color: C.ink2 });
pTxt(sc85, 16, 56, 'npx cadelora worker start --key $CADELORA_API_KEY', { size: 11, lh: 16, mono: true, color: C.ink2 });
pTxt(sc85, 16, 76, '# workers authenticate and begin polling', { size: 11, lh: 16, mono: true, color: C.muted });
hline(m85, 0, 544, 640, C.hair);
pCheck(m85, 24, 566, true);
pTxt(m85, 48, 565, "I've copied and stored this key", { size: 12, lh: 16, color: C.ink2 });
var done85 = pBtn(m85, 0, 556, 'Done', { v: 'primary', h: 36 });
done85.x = 616 - done85.width;
var another85 = pBtn(m85, 0, 556, 'Create another key', { h: 36 });
another85.x = done85.x - 8 - another85.width;

return 'built CD-081..085';
