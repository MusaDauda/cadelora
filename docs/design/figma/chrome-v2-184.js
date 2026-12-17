/* CD-184 · Organization settings — Overview (v2 alignment) */
var page = figma.root.children.find(function (p) { return p.name === '20 - App Chrome'; });
await figma.setCurrentPageAsync(page);
await loadFonts();
var root = newScreen(page, 'CD-184 · Organization settings — Overview', 9000);
sidebar20v2(root, 'Settings');
topbar20v2(root, {
  crumbs: [{ label: 'Settings', icon: 'sliders' }, { label: 'Organization' }],
  bell: { count: 3 }
});
pageTitle20v2(root, 'Organization', 'Manage Acme Production, its plan, and who can access it.', [
  { label: 'Audit log', w: 98, icon: 'file-text' },
  { label: 'Invite members', w: 142, v: 'primary', icon: 'user-plus' }
]);
tabRow20v2(root, ['Overview', 'Members', 'Authentication', 'Billing', 'Audit log'], 'Overview', 134);

/* Organization profile */
var a = card(root, 236, 176, 768, 320, { fill: C.card, border: C.hair, r: 10 });
T(a, 20, 18, 'Organization profile', { size: 13, fw: 'sb', color: C.ink, lh: 16 });
T(a, 20, 38, 'Shown in the workspace switcher, invoices, and member emails.', { size: 11, color: C.muted, lh: 14 });
wsTile2(a, 20, 60, 56, 'AP', '#4F6BED', '#8B5CF6', { fs: 19 });
var cam = card(a, 60, 100, 22, 22, { fill: '#0A0A0A', border: '#2C2C2C', r: 11 });
svgIcon(cam, 'camera', 5, 5, 12, C.ink2);
btn2(a, 92, 58, 'Upload logo', { w: 112, h: 32, icon: 'upload', size: 11.5 });
btn2(a, 92, 96, 'Remove', { w: 84, h: 32, size: 11.5 });
T(a, 20, 136, 'PNG or SVG. At least 256×256px.', { size: 10.5, color: C.muted, lh: 13 });
hline(a, 20, 156, 728, '#161616');

T(a, 20, 170.5, 'Organization name', { size: 11.5, fw: 'm', color: C.ink2, lh: 15 });
input2(a, 200, 160, 430, 'Acme Production', { h: 36 });
T(a, 20, 214.5, 'Workspace URL', { size: 11.5, fw: 'm', color: C.ink2, lh: 15 });
input2(a, 200, 204, 430, 'cadelora.app/acme-production', { h: 36 });
T(a, 640, 215.5, 'Used in links you share.', { size: 10, color: C.muted, w: 116, lh: 13 });
T(a, 20, 258.5, 'Region', { size: 11.5, fw: 'm', color: C.ink2, lh: 15 });
select2(a, 200, 248, 430, 36, 'US East (us-east-1)', { icon: 'map-pin', fw: 'm' });
T(a, 640, 253, 'Runs and files stay in this region.', { size: 10, color: C.muted, w: 112, lh: 13 });

/* Plan & usage */
var b = card(root, 236, 512, 768, 188, { fill: C.card, border: C.hair, r: 10 });
T(b, 20, 16, 'Plan & usage', { size: 13, fw: 'sb', color: C.ink, lh: 16 });
rtext2(b, 748, 17.5, 'Compare plans →', { size: 10.5, color: C.muted, lh: 13 });
var pt = T(b, 20, 42, 'Pro plan', { size: 16, fw: 'b', color: C.ink, ls: -0.2, lh: 20 });
chip2(b, 20 + Math.round(pt.width) + 10, 41, 'Active', C.success, 'check', { h: 22, size: 11, lh: 14 });
T(b, 20, 72, 'Renews Jan 1, 2027 · $240/month · 12 of 20 seats used', { size: 11, color: C.muted, lh: 14 });
hline(b, 20, 96, 728, '#161616');
var meters = [
  ['Runs this month', '34,120 / 50,000', 68],
  ['Storage', '50 GiB / 100 GiB', 50],
  ['Seats', '12 / 20', 60]
];
for (var m = 0; m < meters.length; m++) {
  var mx = 20 + m * 246;
  T(b, mx, 110, meters[m][0], { size: 10.5, color: C.muted, lh: 13 });
  T(b, mx, 127, meters[m][1], { size: 11.5, fw: 'm', color: C.ink, lh: 15 });
  var bar = card(b, mx, 149, 226, 4, { fill: '#1E1E1E', border: false, r: 2 });
  card(bar, 0, 0, Math.round(226 * meters[m][2] / 100), 4, { fill: C.ink, border: false, r: 2 });
  T(b, mx, 160, meters[m][2] + '% used', { size: 10, color: C.muted, lh: 13 });
}

/* Danger zone */
var c = card(root, 236, 716, 768, 128, { fill: C.card, border: '#2A1A1A', r: 10 });
T(c, 20, 14, 'Danger zone', { size: 12.5, fw: 'sb', color: C.ink, lh: 16 });
T(c, 20, 44, 'Transfer ownership', { size: 11.5, fw: 'm', color: C.ink, lh: 15 });
T(c, 20, 61, 'Move this organization to another owner.', { size: 10.5, color: C.muted, lh: 13 });
btn2(c, 768 - 20 - 84, 43, 'Transfer', { w: 84, h: 32, size: 11.5 });
hline(c, 20, 82, 728, '#161616');
T(c, 20, 88, 'Delete organization', { size: 11.5, fw: 'm', color: C.failed, lh: 15 });
T(c, 20, 105, 'Permanently delete Acme Production, 1,284 runs, and 12 members.', { size: 10.5, color: C.muted, lh: 13 });
btn2(c, 768 - 20 - 76, 87, 'Delete', { w: 76, h: 32, v: 'danger', size: 11.5 });

/* Members */
var d = card(root, 1020, 176, 392, 276, { fill: C.card, border: C.hair, r: 10 });
T(d, 16, 16, 'Members', { size: 13, fw: 'sb', color: C.ink, lh: 16 });
rtext2(d, 376, 17.5, '12 of 20 seats', { size: 10.5, color: C.muted, lh: 13 });
var members = [
  ['MO', '#5B7CFA', '#A855F7', 'Musa Okafor (you)', 'musa@acme.io', 'Owner', C.ink2],
  ['DW', '#0E9F8E', '#4CC38A', 'Dana Whitfield', 'dana@acme.io', 'Admin', C.running],
  ['PR', '#D97706', '#E8B84A', 'Priya Raman', 'priya@acme.io', 'Member', C.muted],
  ['TF', '#E5484D', '#F472B6', 'Tomás Ferreira', 'tomas@acme.io', 'Member', C.muted]
];
for (var i = 0; i < members.length; i++) {
  var mm = members[i], my = 46 + i * 46;
  if (i > 0) hline(d, 16, my - 1, 360, '#161616');
  avatar2(d, 16, my + 7, 30, mm[0], mm[1], mm[2], { fs: 10 });
  T(d, 56, my + 6.5, mm[3], { size: 11.5, fw: 'm', color: C.ink, lh: 14 });
  T(d, 56, my + 22, mm[4], { size: 10.5, color: C.muted, lh: 13 });
  var rc = chip2(d, 0, my + 11, mm[5], mm[6], null, { h: 22, size: 11, lh: 14, padX: 10 });
  rc.x = 392 - 16 - rc.width;
}
hline(d, 16, 230, 360, '#161616');
T(d, 16, 243, 'Manage members →', { size: 11, fw: 'm', color: C.ink2, lh: 14 });
rtext2(d, 376, 243, '+ Invite member', { size: 11, fw: 'm', color: C.ink, lh: 14 });

/* Authentication */
var e = card(root, 1020, 468, 392, 216, { fill: C.card, border: C.hair, r: 10 });
T(e, 16, 16, 'Authentication', { size: 13, fw: 'sb', color: C.ink, lh: 16 });
T(e, 16, 54, 'Single sign-on (SSO)', { size: 11.5, fw: 'm', color: C.ink, lh: 15 });
T(e, 16, 72, 'Require your identity provider to sign in.', { size: 10.5, color: C.muted, lh: 13 });
var sso = chip2(e, 0, 51.5, 'Not set up', C.muted, null, { h: 22, size: 11, lh: 14, padX: 10 });
sso.x = 392 - 16 - sso.width;
hline(e, 16, 98, 360, '#161616');
T(e, 16, 108, 'Two-step verification', { size: 11.5, fw: 'm', color: C.ink, lh: 15 });
T(e, 16, 126, 'Required for owners and admins.', { size: 10.5, color: C.muted, lh: 13 });
var req = chip2(e, 0, 105.5, 'Required', C.success, 'check', { h: 22, size: 11, lh: 14 });
req.x = 392 - 16 - req.width;
hline(e, 16, 152, 360, '#161616');
logoTile(e, 'google', 16, 166, 28);
T(e, 54, 164, 'Google Workspace', { size: 11.5, fw: 'm', color: C.ink, lh: 15 });
T(e, 54, 182, 'acme.io · Domain verified', { size: 10.5, color: C.muted, lh: 13 });
svgIcon(e, 'check-circle', 392 - 16 - 16, 172, 16, C.success);

/* Billing */
var f = card(root, 1020, 700, 392, 144, { fill: C.card, border: C.hair, r: 10 });
T(f, 16, 16, 'Billing', { size: 13, fw: 'sb', color: C.ink, lh: 16 });
rtext2(f, 376, 17.5, 'Manage billing →', { size: 10.5, color: C.muted, lh: 13 });
var bt = card(f, 16, 50, 30, 30, { fill: '#111111', border: '#242424', r: 8 });
svgIcon(bt, 'credit-card', 7, 7, 16, C.ink2);
T(f, 56, 48, 'Visa ending 4242', { size: 11.5, fw: 'm', color: C.ink, lh: 15 });
T(f, 56, 66, 'Expires 08/28 · billing@acme.io', { size: 10.5, color: C.muted, lh: 13 });
var ap = chip2(f, 0, 54, 'Auto-pay on', C.success, null, { h: 22, size: 11, lh: 14, padX: 10 });
ap.x = 392 - 16 - ap.width;
hline(f, 16, 98, 360, '#161616');
T(f, 16, 110, 'Next invoice $240.00 on Jan 1, 2027', { size: 10.5, color: C.muted, lh: 13 });
rtext2(f, 376, 110, 'View invoices', { size: 10.5, fw: 'm', color: C.ink2, lh: 13 });
fadeBelowTopbar(root);
