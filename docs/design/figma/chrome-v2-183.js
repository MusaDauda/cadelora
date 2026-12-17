/* CD-183 · Account settings — Profile (v2 alignment) */
var page = figma.root.children.find(function (p) { return p.name === '20 - App Chrome'; });
await figma.setCurrentPageAsync(page);
await loadFonts();
var root = newScreen(page, 'CD-183 · Account settings — Profile', 7500);
sidebar20v2(root, 'Settings');
topbar20v2(root, {
  crumbs: [{ label: 'Settings', icon: 'sliders' }, { label: 'Profile' }],
  bell: { count: 3 }
});
pageTitle20v2(root, 'Profile', 'How you appear in Acme Production and how we reach you.', [
  { label: 'View activity', w: 122, icon: 'pulse' }
]);
tabRow20v2(root, ['Profile', 'Notifications', 'Security', 'Sessions', 'Appearance'], 'Profile', 134);

/* Card A: Photo & identity */
var a = card(root, 236, 176, 732, 200, { fill: C.card, border: C.hair, r: 10 });
T(a, 20, 18, 'Photo & identity', { size: 13, fw: 'sb', color: C.ink, lh: 16 });
T(a, 20, 38, 'Shown next to your runs, approvals, and comments.', { size: 11, color: C.muted, lh: 14 });
avatar2(a, 20, 68, 72, 'MO', '#5B7CFA', '#A855F7', { presence: C.success, fs: 24 });
btn2(a, 112, 72, 'Upload photo', { w: 122, h: 32, icon: 'upload' });
btn2(a, 112, 112, 'Remove photo', { w: 112, h: 32, v: 'ghost' });
T(a, 20, 154, 'JPG, PNG, or WebP. Up to 2 MB.', { size: 10.5, color: C.muted, lh: 13 });
vline(a, 292, 64, 104, '#1F1F1F');
T(a, 316, 64, 'Or choose a background', { size: 11.5, fw: 'm', color: C.ink2, lh: 15 });
var sw = [['#5B7CFA', '#A855F7'], ['#0E9F8E', '#4CC38A'], ['#D97706', '#E8B84A'], ['#E5484D', '#F472B6'], ['#475569', '#94A3B8'], ['#7C3AED', '#C084FC']];
for (var i = 0; i < sw.length; i++) {
  var sx = 316 + i * 42;
  if (i === 0) circle(a, sx - 4, 88, 40, null, C.ink, 1.5);
  var c = circle(a, sx, 92, 32, null, null, 0);
  gradFill(c, sw[i][0], sw[i][1]);
  c.strokes = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1, a: 0.16 } }]; c.strokeWeight = 1; c.strokeAlign = 'INSIDE';
  if (i === 0) svgIcon(a, 'check', sx + 9, 101, 14, '#FFFFFF');
}
T(a, 316, 138, "Used when you don't have a photo.", { size: 10.5, color: C.muted, lh: 13 });

/* Card B: Account details */
var b = card(root, 236, 392, 732, 252, { fill: C.card, border: C.hair, r: 10 });
T(b, 20, 18, 'Account details', { size: 13, fw: 'sb', color: C.ink, lh: 16 });
T(b, 20, 38, 'Used for sign-in and notifications.', { size: 11, color: C.muted, lh: 14 });
T(b, 20, 74.5, 'Display name', { size: 11.5, fw: 'm', color: C.ink2, lh: 15 });
input2(b, 200, 64, 320, 'Musa Okafor', { h: 36 });
T(b, 544, 75, 'Shown across Acme Production.', { size: 10.5, color: C.muted, w: 170, lh: 14 });
hline(b, 20, 118, 692, '#161616');
T(b, 20, 130.5, 'Email address', { size: 11.5, fw: 'm', color: C.ink2, lh: 15 });
input2(b, 200, 120, 250, 'musa@acme.io', { h: 36 });
var vf = chip2(b, 462, 127, 'Verified', C.success, 'check-circle', { h: 22, size: 11, lh: 14 });
T(b, 462 + vf.width + 12, 131, 'Used for sign-in and run alerts.', { size: 10.5, color: C.muted, w: 152, lh: 14 });
hline(b, 20, 174, 692, '#161616');
T(b, 20, 186.5, 'Role', { size: 11.5, fw: 'm', color: C.ink2, lh: 15 });
var roleChip = chip2(b, 200, 183, 'Owner', C.ink2, null, { h: 22, size: 11, lh: 14, padX: 10 });
T(b, 200 + roleChip.width + 12, 186.5, 'Only organization owners can change roles.', { size: 10.5, color: C.muted, lh: 14 });
rtext2(b, 692, 218, 'Manage roles in organization settings →', { size: 10.5, color: C.muted, lh: 14 });

/* Card C: Regional preferences */
var c = card(root, 236, 660, 732, 160, { fill: C.card, border: C.hair, r: 10 });
T(c, 20, 18, 'Regional preferences', { size: 13, fw: 'sb', color: C.ink, lh: 16 });
T(c, 20, 38, 'Used for timestamps, reports, and email digests.', { size: 11, color: C.muted, lh: 14 });
T(c, 20, 70, 'Language', { size: 11, fw: 'm', color: C.ink2, lh: 14 });
select2(c, 20, 88, 330, 36, 'English (United Kingdom)', { icon: 'globe' });
T(c, 20, 132, 'Dates use day month year.', { size: 10.5, color: C.muted, lh: 13 });
T(c, 382, 70, 'Timezone', { size: 11, fw: 'm', color: C.ink2, lh: 14 });
select2(c, 382, 88, 330, 36, 'UTC+01:00 · Lagos', { icon: 'clock' });
T(c, 382, 132, 'Run times and approvals follow this zone.', { size: 10.5, color: C.muted, lh: 13 });

/* Right rail */
var d = card(root, 992, 176, 420, 196, { fill: C.card, border: C.hair, r: 10 });
T(d, 20, 18, 'Profile preview', { size: 13, fw: 'sb', color: C.ink, lh: 16 });
T(d, 20, 38, 'How teammates see you on runs and approvals.', { size: 11, color: C.muted, lh: 14 });
var dp = card(d, 16, 64, 388, 112, { fill: C.sunken, border: C.hair, r: 10 });
avatar2(dp, 16, 18, 44, 'MO', '#5B7CFA', '#A855F7', { presence: C.success, fs: 15 });
T(dp, 72, 16, 'Musa Okafor', { size: 13, fw: 'sb', color: C.ink, lh: 16 });
T(dp, 72, 35, 'musa@acme.io', { size: 11, color: C.muted, lh: 14 });
circle(dp, 72, 62, 6, C.success);
var onT = T(dp, 84, 58.5, 'Online', { size: 10.5, color: C.ink2, lh: 13 });
T(dp, 84 + onT.width + 6, 58.5, '· Owner', { size: 10.5, color: C.muted, lh: 13 });
var oc = chip2(dp, 0, 18, 'Owner', C.ink2, null, { h: 22, size: 11, lh: 14, padX: 10 });
oc.x = 388 - 16 - oc.width;

var e = card(root, 992, 388, 420, 228, { fill: C.card, border: C.hair, r: 10 });
T(e, 20, 18, 'Security', { size: 13, fw: 'sb', color: C.ink, lh: 16 });
T(e, 20, 38, 'Passkeys, two-step verification, and your password.', { size: 11, color: C.muted, lh: 14 });
var sec = [
  ['Passkeys', '2 registered · MacBook Pro, iPhone 15', 'Manage'],
  ['Two-step verification', 'Authenticator app · added Nov 12', 'Manage'],
  ['Password', 'Last changed 3 months ago', 'Change']
];
for (var s2 = 0; s2 < sec.length; s2++) {
  var sy = 68 + s2 * 52;
  if (s2 > 0) hline(e, 20, sy - 2, 380, '#161616');
  T(e, 20, sy + 8, sec[s2][0], { size: 12, fw: 'm', color: C.ink, lh: 15 });
  T(e, 20, sy + 26, sec[s2][1], { size: 10.5, color: C.muted, lh: 13 });
  btn2(e, 420 - 16 - 76, sy + 7, sec[s2][2], { w: 76, h: 32, size: 11.5 });
}

var f = card(root, 992, 632, 420, 200, { fill: C.card, border: C.hair, r: 10 });
T(f, 20, 18, 'Active sessions', { size: 13, fw: 'sb', color: C.ink, lh: 16 });
rtext2(f, 400, 19.5, 'Sign out others', { size: 10.5, color: C.muted, lh: 13 });
T(f, 20, 38, 'Devices signed in to your account.', { size: 11, color: C.muted, lh: 14 });
var sessions = [
  ['monitor', 'MacBook Pro · Lagos', 'Chrome · Current session', true],
  ['smartphone', 'iPhone 15 · Lagos', 'Safari · Active 2 days ago', false]
];
for (var s3 = 0; s3 < sessions.length; s3++) {
  var ssy = 66 + s3 * 52;
  if (s3 > 0) hline(f, 20, ssy - 2, 380, '#161616');
  var st = card(f, 20, ssy + 6, 30, 30, { fill: '#111111', border: '#242424', r: 8 });
  svgIcon(st, sessions[s3][0], 7, 7, 16, C.ink2);
  T(f, 62, ssy + 6, sessions[s3][1], { size: 12, fw: 'm', color: C.ink, lh: 15 });
  T(f, 62, ssy + 24, sessions[s3][2], { size: 10.5, color: C.muted, lh: 13 });
  if (sessions[s3][3]) {
    var cc = chip2(f, 0, ssy + 11, 'Current', C.success, null, { h: 22, size: 11, lh: 14, padX: 10 });
    cc.x = 420 - 16 - cc.width;
  } else svgIcon(f, 'more', 420 - 16 - 16, ssy + 13, 16, C.muted);
}
T(f, 20, 172, 'See all sessions →', { size: 11, fw: 'm', color: C.ink2, lh: 14 });

/* Save bar */
rect(root, 212, 844, 1228, 56, '#000000');
hline(root, 212, 844, 1228, C.hair);
circle(root, 236, 869, 6, C.retry);
T(root, 250, 864.5, 'You have unsaved changes', { size: 11.5, color: C.ink2, lh: 15 });
btn2(root, 1288, 856, 'Save changes', { w: 124, h: 32, v: 'primary' });
btn2(root, 1194, 856, 'Discard', { w: 86, h: 32 });
fadeBelowTopbar(root);
