/* CD-182..CD-185 — Page 20 App Chrome (part 2) */
await loadFonts();

var PAGE_NAME = '20 - App Chrome';
var page = figma.root.children.find(function (p) { return p.name === PAGE_NAME; });
if (!page) { page = figma.createPage(); page.name = PAGE_NAME; }
await figma.setCurrentPageAsync(page);

function baseScreen2(root, opts) {
  sidebar20(root, opts.active || 'Runs');
  topbar20(root, opts);
  if (opts.content) opts.content(root);
}

function selectField(parent, x, y, w, h, value, o) {
  o = o || {};
  var f = card(parent, x, y, w, h, { fill: o.fill || '#050505', border: o.border || '#2C2C2C', r: 7 });
  var tx = 12;
  if (o.icon) { svgIcon(f, o.icon, 11, Math.round((h - 15) / 2), 15, C.ink2); tx = 34; }
  T(f, tx, Math.round((h - 12 * 1.36) / 2) - 0.5, value, { size: o.size || 12, fw: o.fw || 'r', color: o.color || C.ink });
  svgIcon(f, 'chevron-down', w - 25, Math.round((h - 14) / 2), 14, C.muted);
  return f;
}

/* ============================ CD-182 · Profile menu — open ============================ */
(function build182() {
  var root = newScreen(page, 'CD-182 · Profile menu — open', 4);
  baseScreen2(root, {
    active: 'Runs',
    crumbs: [{ label: 'Runs', icon: 'play-circle' }, { label: 'run_9f3k2a', mono: true }],
    avatar: { active: true },
    bell: { count: 3 },
    content: function (r) {
      /* Compact representative Runs view under the menu */
      pageTitle20(r, 'Runs', 'Every run in Acme Production, newest first.', [
        { label: 'Export', w: 94, icon: 'download' },
        { label: 'Run task', w: 112, v: 'primary', icon: 'play' }
      ]);
      var rows = [
        ['run_9f3k2a', 'Generate invoice PDF', 'billing', 'Running', 'running'],
        ['run_8c1d04', 'Sync Stripe payouts', 'payments', 'Failed', 'failed'],
        ['run_7b22e1', 'Export usage report', 'reports', 'Succeeded', 'success'],
        ['run_6a90cc', 'Send dunning email', 'billing', 'Retry in 2m', 'retry'],
        ['run_5f18b7', 'Reconcile ledger', 'payments', 'Succeeded', 'success']
      ];
      var tc = card(r, 236, 150, 1176, 470, { fill: C.card, border: C.hair, r: 10, clip: true });
      rect(tc, 0, 0, 1176, 36, C.sunken);
      hline(tc, 0, 36, 1176, C.hair);
      var heads = [['RUN', 20], ['TASK', 280], ['QUEUE', 520], ['STATUS', 650], ['DURATION', 820], ['STARTED', 950]];
      for (var h = 0; h < heads.length; h++) sectionLabel(tc, heads[h][1], 12, heads[h][0], { size: 9.5 });
      for (var i = 0; i < rows.length; i++) {
        var d = rows[i], ry = 36 + i * 76;
        if (i > 0) hline(tc, 0, ry, 1176, '#141414');
        var t = ROW_TONE[d[4]];
        var tile = card(tc, 20, ry + 22, 28, 28, { fill: t[0], border: t[1], r: 8 });
        svgIcon(tile, d[4] === 'failed' ? 'alert-triangle' : d[4] === 'success' ? 'check' : d[4] === 'retry' ? 'refresh' : 'play', 7, 7, 14, t[2]);
        T(tc, 60, ry + 18, d[0], { size: 11.5, mono: true, fw: 'm', color: C.ink });
        T(tc, 60, ry + 38, 'Started 2m ago', { size: 10, color: C.muted });
        T(tc, 280, ry + 27, d[1], { size: 12, fw: 'm', color: C.ink });
        T(tc, 520, ry + 28, d[2], { size: 11.5, color: C.ink2 });
        chip(tc, 650, ry + 24, d[3], t[2], d[4] === 'failed' ? 'alert-triangle' : d[4] === 'success' ? 'check-circle' : d[4] === 'retry' ? 'clock' : 'loader', { h: 24, size: 10.5, w: 92 });
        T(tc, 820, ry + 28, '1.2s', { size: 11, mono: true, color: C.ink2 });
        T(tc, 950, ry + 28, '14:32:08', { size: 11, mono: true, color: C.ink2 });
        svgIcon(tc, 'more', 1136, ry + 29, 16, C.muted);
      }
    }
  });
  fadeBelowTopbar(root);
  dimContent(root, 0.55);

  var W = 304, H = 452;
  var p = popover(root, 1412 - W, 64, W, H);
  /* Identity */
  avatarGrad(p, 16, 16, 44, 'MO', '#5B7CFA', '#A855F7', { presence: C.success, fs: 15 });
  T(p, 72, 14, 'Musa Okafor', { size: 13.5, fw: 'sb', color: C.ink });
  T(p, 72, 33, 'musa@acme.io', { size: 11, color: C.muted });
  T(p, 72, 51, 'Owner · Acme Production', { size: 10.5, color: C.ink2 });
  hline(p, 0, 80, W, '#1F1F1F');

  /* Account links */
  sectionLabel(p, 16, 94, 'ACCOUNT');
  var links = [
    { label: 'Profile settings', icon: 'user', y: 114 },
    { label: 'Organization settings', icon: 'building', y: 152 },
    { label: 'Keyboard shortcuts', icon: 'command', y: 190, kbd: '⌘/' },
    { label: 'Help & docs', icon: 'book', y: 228, ext: true }
  ];
  for (var i = 0; i < links.length; i++) {
    var l = links[i];
    var rf = card(p, 8, l.y, W - 16, 36, { fill: null, border: false, r: 8 });
    svgIcon(rf, l.icon, 10, 10, 16, C.ink2);
    T(rf, 38, 10, l.label, { size: 12, fw: 'm', color: C.ink });
    if (l.kbd) kb(rf, W - 16 - 10 - 28, 8, l.kbd, { w: 28 });
    if (l.ext) svgIcon(rf, 'external-link', W - 16 - 10 - 14, 11, 14, '#5E5E5E');
  }
  hline(p, 0, 276, W, '#1F1F1F');

  /* Appearance */
  sectionLabel(p, 16, 290, 'APPEARANCE');
  var seg = card(p, 16, 310, W - 32, 36, { fill: '#111111', border: '#242424', r: 9 });
  var opts = [['System', 'monitor'], ['Dark', 'moon'], ['Light', 'sun']];
  var sw = (W - 32 - 4) / 3;
  for (var s = 0; s < opts.length; s++) {
    var on = s === 1;
    var sf = card(seg, 2 + s * sw, 2, sw, 32, { fill: on ? '#242424' : null, border: on ? '#3A3A3A' : false, r: 7 });
    var tw = opts[s][0].length * 6.2;
    var tot = 13 + 5 + tw;
    var sx = Math.round((sw - tot) / 2);
    svgIcon(sf, opts[s][1], sx, 9, 13, on ? C.ink : C.muted);
    T(sf, sx + 18, 9, opts[s][0], { size: 11, fw: on ? 'm' : 'r', color: on ? C.ink : C.muted });
  }
  hline(p, 0, 362, W, '#1F1F1F');

  /* Sign out */
  var so = card(p, 8, 370, W - 16, 40, { fill: null, border: false, r: 8 });
  svgIcon(so, 'log-out', 10, 12, 16, C.ink2);
  T(so, 38, 12, 'Sign out', { size: 12, fw: 'm', color: C.ink });
  kb(so, W - 16 - 10 - 44, 10, '⌘⇧Q', { w: 44 });

  /* Footer */
  hline(p, 0, 414, W, '#1F1F1F');
  circle(p, 16, 430, 6, C.success);
  T(p, 28, 424, 'All systems normal', { size: 10.5, color: C.muted });
  rtext(p, W - 16, 424, 'v2.14.0', { size: 10, mono: true, color: C.muted });
})();

/* ============================ CD-183 · Account settings — Profile ============================ */
(function build183() {
  var root = newScreen(page, 'CD-183 · Account settings — Profile', 5);
  sidebar20(root, 'Settings');
  topbar20(root, {
    crumbs: [{ label: 'Settings', icon: 'sliders' }, { label: 'Profile' }],
    bell: { count: 3 }
  });
  pageTitle20(root, 'Profile', 'How you appear in Acme Production and how we reach you.', [
    { label: 'View activity', w: 122, icon: 'pulse' }
  ]);
  tabRow20(root, ['Profile', 'Notifications', 'Security', 'Sessions', 'Appearance'], 'Profile', 134);

  /* ---- Card A: Photo & identity ---- */
  var a = card(root, 236, 176, 732, 200, { fill: C.card, border: C.hair, r: 10 });
  T(a, 20, 18, 'Photo & identity', { size: 13, fw: 'sb', color: C.ink });
  T(a, 20, 38, 'Shown next to your runs, approvals, and comments.', { size: 11, color: C.muted });
  avatarGrad(a, 20, 68, 72, 'MO', '#5B7CFA', '#A855F7', { presence: C.success, fs: 24 });
  btn(a, 112, 72, 'Upload photo', { w: 122, h: 32, icon: 'upload', size: 11.5 });
  btn(a, 112, 112, 'Remove photo', { w: 112, h: 30, v: 'ghost', size: 11.5 });
  T(a, 20, 154, 'JPG, PNG, or WebP. Up to 2 MB.', { size: 10.5, color: C.muted });
  vline(a, 292, 64, 104, '#1F1F1F');
  T(a, 316, 64, 'Or choose a background', { size: 11.5, fw: 'm', color: C.ink2 });
  var sw = [['#5B7CFA', '#A855F7'], ['#0E9F8E', '#4CC38A'], ['#D97706', '#E8B84A'], ['#E5484D', '#F472B6'], ['#475569', '#94A3B8'], ['#7C3AED', '#C084FC']];
  for (var i = 0; i < sw.length; i++) {
    var sx = 316 + i * 42;
    if (i === 0) circle(a, sx - 4, 88, 40, null, C.ink, 1.5);
    var c = circle(a, sx, 92, 32, null, null, 0);
    gradFill(c, sw[i][0], sw[i][1]);
    c.strokes = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1, a: 0.16 } }]; c.strokeWeight = 1; c.strokeAlign = 'INSIDE';
    if (i === 0) svgIcon(a, 'check', sx + 9, 101, 14, '#FFFFFF');
  }
  T(a, 316, 138, "Used when you don't have a photo.", { size: 10.5, color: C.muted });

  /* ---- Card B: Account details ---- */
  var b = card(root, 236, 392, 732, 252, { fill: C.card, border: C.hair, r: 10 });
  T(b, 20, 18, 'Account details', { size: 13, fw: 'sb', color: C.ink });
  T(b, 20, 38, 'Used for sign-in and notifications.', { size: 11, color: C.muted });
  T(b, 20, 74, 'Display name', { size: 11.5, fw: 'm', color: C.ink2 });
  input(b, 200, 64, 320, 'Musa Okafor', { h: 36, fill: C.sunken, border: C.strong });
  T(b, 544, 76, 'Shown across Acme Production.', { size: 10.5, color: C.muted, w: 170, lh: 14 });
  hline(b, 20, 118, 692, '#161616');
  T(b, 20, 130, 'Email address', { size: 11.5, fw: 'm', color: C.ink2 });
  input(b, 200, 120, 250, 'musa@acme.io', { h: 36, fill: C.sunken, border: C.strong });
  var vf = chip(b, 462, 127, 'Verified', C.success, 'check-circle', { h: 22, size: 10, w: 84 });
  T(b, 558, 132, 'Used for sign-in and run alerts.', { size: 10.5, color: C.muted, w: 152, lh: 14 });
  hline(b, 20, 174, 692, '#161616');
  T(b, 20, 186, 'Role', { size: 11.5, fw: 'm', color: C.ink2 });
  chip(b, 200, 180, 'Owner', C.ink2, null, { h: 24, size: 10.5, w: 70 });
  T(b, 282, 186, 'Only organization owners can change roles.', { size: 10.5, color: C.muted });
  T(b, 0, 218, 'Manage roles in organization settings →', { size: 10.5, color: C.muted, w: 692, align: 'RIGHT' });

  /* ---- Card C: Regional preferences ---- */
  var c = card(root, 236, 660, 732, 160, { fill: C.card, border: C.hair, r: 10 });
  T(c, 20, 18, 'Regional preferences', { size: 13, fw: 'sb', color: C.ink });
  T(c, 20, 38, 'Used for timestamps, reports, and email digests.', { size: 11, color: C.muted });
  T(c, 20, 70, 'Language', { size: 11, fw: 'm', color: C.ink2 });
  selectField(c, 20, 88, 330, 36, 'English (United Kingdom)', { icon: 'globe' });
  T(c, 20, 132, 'Dates use day month year.', { size: 10.5, color: C.muted });
  T(c, 382, 70, 'Timezone', { size: 11, fw: 'm', color: C.ink2 });
  selectField(c, 382, 88, 330, 36, 'UTC+01:00 · Lagos', { icon: 'clock' });
  T(c, 382, 132, 'Run times and approvals follow this zone.', { size: 10.5, color: C.muted });

  /* ---- Right rail ---- */
  var d = card(root, 992, 176, 420, 196, { fill: C.card, border: C.hair, r: 10 });
  T(d, 20, 18, 'Profile preview', { size: 13, fw: 'sb', color: C.ink });
  T(d, 20, 38, 'How teammates see you on runs and approvals.', { size: 11, color: C.muted });
  var dp = card(d, 16, 64, 388, 112, { fill: C.sunken, border: C.hair, r: 10 });
  avatarGrad(dp, 16, 18, 44, 'MO', '#5B7CFA', '#A855F7', { presence: C.success, fs: 15 });
  T(dp, 72, 16, 'Musa Okafor', { size: 13, fw: 'sb', color: C.ink });
  T(dp, 72, 35, 'musa@acme.io', { size: 11, color: C.muted });
  circle(dp, 72, 62, 6, C.success);
  T(dp, 84, 56, 'Online', { size: 10.5, color: C.ink2 });
  T(dp, 126, 56, '· Owner', { size: 10.5, color: C.muted });
  chip(dp, 388 - 16 - 64, 18, 'Owner', C.ink2, null, { h: 22, size: 10, w: 64 });

  var e = card(root, 992, 388, 420, 228, { fill: C.card, border: C.hair, r: 10 });
  T(e, 20, 18, 'Security', { size: 13, fw: 'sb', color: C.ink });
  T(e, 20, 38, 'Passkeys, two-step verification, and your password.', { size: 11, color: C.muted });
  var sec = [
    ['Passkeys', '2 registered · MacBook Pro, iPhone 15', 'Manage'],
    ['Two-step verification', 'Authenticator app · added Nov 12', 'Manage'],
    ['Password', 'Last changed 3 months ago', 'Change']
  ];
  for (var s2 = 0; s2 < sec.length; s2++) {
    var sy = 68 + s2 * 52;
    if (s2 > 0) hline(e, 20, sy - 2, 380, '#161616');
    T(e, 20, sy + 8, sec[s2][0], { size: 12, fw: 'm', color: C.ink });
    T(e, 20, sy + 26, sec[s2][1], { size: 10.5, color: C.muted });
    btn(e, 420 - 16 - 76, sy + 10, sec[s2][2], { w: 76, h: 28, size: 11 });
  }

  var f = card(root, 992, 632, 420, 200, { fill: C.card, border: C.hair, r: 10 });
  T(f, 20, 18, 'Active sessions', { size: 13, fw: 'sb', color: C.ink });
  rtext(f, 400, 21, 'Sign out others', { size: 10.5, color: C.muted });
  T(f, 20, 38, 'Devices signed in to your account.', { size: 11, color: C.muted });
  var sessions = [
    ['monitor', 'MacBook Pro · Lagos', 'Chrome · Current session', true],
    ['smartphone', 'iPhone 15 · Lagos', 'Safari · Active 2 days ago', false]
  ];
  for (var s3 = 0; s3 < sessions.length; s3++) {
    var ssy = 66 + s3 * 52;
    if (s3 > 0) hline(f, 20, ssy - 2, 380, '#161616');
    var st = card(f, 20, ssy + 6, 30, 30, { fill: '#111111', border: '#242424', r: 8 });
    svgIcon(st, sessions[s3][0], 7, 7, 16, C.ink2);
    T(f, 62, ssy + 6, sessions[s3][1], { size: 12, fw: 'm', color: C.ink });
    T(f, 62, ssy + 24, sessions[s3][2], { size: 10.5, color: C.muted });
    if (sessions[s3][3]) chip(f, 420 - 16 - 70, ssy + 12, 'Current', C.success, null, { h: 22, size: 10, w: 70 });
    else svgIcon(f, 'more', 420 - 16 - 16, ssy + 15, 16, C.muted);
  }
  T(f, 20, 172, 'See all sessions →', { size: 11, fw: 'm', color: C.ink2 });

  /* Save bar */
  rect(root, 212, 844, 1228, 56, '#000000');
  hline(root, 212, 844, 1228, C.hair);
  circle(root, 236, 867, 6, C.retry);
  T(root, 250, 861, 'You have unsaved changes', { size: 11.5, color: C.ink2 });
  btn(root, 1288, 856, 'Save changes', { w: 124, h: 32, v: 'primary', size: 11.5 });
  btn(root, 1194, 856, 'Discard', { w: 86, h: 32, size: 11.5 });
  fadeBelowTopbar(root);
})();

/* ============================ CD-184 · Organization settings — Overview ============================ */
(function build184() {
  var root = newScreen(page, 'CD-184 · Organization settings — Overview', 6);
  sidebar20(root, 'Settings');
  topbar20(root, {
    crumbs: [{ label: 'Settings', icon: 'sliders' }, { label: 'Organization' }],
    bell: { count: 3 }
  });
  pageTitle20(root, 'Organization', 'Manage Acme Production, its plan, and who can access it.', [
    { label: 'Audit log', w: 98, icon: 'file-text' },
    { label: 'Invite members', w: 142, v: 'primary', icon: 'user-plus' }
  ]);
  tabRow20(root, ['Overview', 'Members', 'Authentication', 'Billing', 'Audit log'], 'Overview', 134);

  /* ---- Organization profile ---- */
  var a = card(root, 236, 176, 768, 320, { fill: C.card, border: C.hair, r: 10 });
  T(a, 20, 18, 'Organization profile', { size: 13, fw: 'sb', color: C.ink });
  T(a, 20, 38, 'Shown in the workspace switcher, invoices, and member emails.', { size: 11, color: C.muted });
  wsTile(a, 20, 64, 56, 'AP', '#4F6BED', '#8B5CF6', { fs: 19 });
  var cam = card(a, 60, 104, 22, 22, { fill: '#0A0A0A', border: '#2C2C2C', r: 11 });
  svgIcon(cam, 'camera', 5, 5, 12, C.ink2);
  btn(a, 92, 66, 'Upload logo', { w: 112, h: 28, icon: 'upload', size: 11 });
  btn(a, 92, 100, 'Remove', { w: 84, h: 28, size: 11 });
  T(a, 20, 130, 'PNG or SVG. At least 256×256px.', { size: 10.5, color: C.muted });
  hline(a, 20, 152, 728, '#161616');

  T(a, 20, 170, 'Organization name', { size: 11.5, fw: 'm', color: C.ink2 });
  input(a, 200, 160, 430, 'Acme Production', { h: 34, fill: C.sunken, border: C.strong });
  T(a, 20, 214, 'Workspace URL', { size: 11.5, fw: 'm', color: C.ink2 });
  input(a, 200, 204, 430, 'cadelora.app/acme-production', { h: 34, fill: C.sunken, border: C.strong });
  T(a, 640, 211, 'Used in links you share.', { size: 10, color: C.muted, w: 112, lh: 13 });
  T(a, 20, 258, 'Region', { size: 11.5, fw: 'm', color: C.ink2 });
  selectField(a, 200, 248, 430, 34, 'US East (us-east-1)', { icon: 'map-pin', fw: 'm' });
  T(a, 640, 255, 'Runs and files stay in this region.', { size: 10, color: C.muted, w: 112, lh: 13 });

  /* ---- Plan & usage ---- */
  var b = card(root, 236, 512, 768, 188, { fill: C.card, border: C.hair, r: 10 });
  T(b, 20, 16, 'Plan & usage', { size: 13, fw: 'sb', color: C.ink });
  rtext(b, 748, 19, 'Compare plans →', { size: 10.5, color: C.muted });
  var pt = T(b, 20, 44, 'Pro plan', { size: 16, fw: 'b', color: C.ink, ls: -0.2 });
  chip(b, 20 + Math.round(pt.width) + 10, 45, 'Active', C.success, 'check', { h: 22, size: 10, w: 68 });
  T(b, 20, 72, 'Renews Jan 1, 2027 · $240/month · 12 of 20 seats used', { size: 11, color: C.muted });
  hline(b, 20, 96, 728, '#161616');
  var meters = [
    ['Runs this month', '34,120 / 50,000', 68],
    ['Storage', '50 GiB / 100 GiB', 50],
    ['Seats', '12 / 20', 60]
  ];
  for (var m = 0; m < meters.length; m++) {
    var mx = 20 + m * 246;
    T(b, mx, 110, meters[m][0], { size: 10.5, color: C.muted });
    T(b, mx, 127, meters[m][1], { size: 11.5, fw: 'm', color: C.ink });
    frameBar(b, mx, 149, 226, 4, meters[m][2], C.ink, '#1E1E1E');
    T(b, mx, 160, meters[m][2] + '% used', { size: 10, color: C.muted });
  }

  /* ---- Danger zone ---- */
  var c = card(root, 236, 716, 768, 128, { fill: C.card, border: '#2A1A1A', r: 10 });
  T(c, 20, 14, 'Danger zone', { size: 12.5, fw: 'sb', color: C.ink });
  T(c, 20, 44, 'Transfer ownership', { size: 11.5, fw: 'm', color: C.ink });
  T(c, 20, 61, 'Move this organization to another owner.', { size: 10.5, color: C.muted });
  btn(c, 768 - 20 - 84, 44, 'Transfer', { w: 84, h: 28, size: 11 });
  hline(c, 20, 82, 728, '#161616');
  T(c, 20, 90, 'Delete organization', { size: 11.5, fw: 'm', color: C.failed });
  T(c, 20, 107, 'Permanently delete Acme Production, 1,284 runs, and 12 members.', { size: 10.5, color: C.muted });
  btn(c, 768 - 20 - 76, 90, 'Delete', { w: 76, h: 28, v: 'danger', size: 11 });

  /* ---- Members ---- */
  var d = card(root, 1020, 176, 392, 276, { fill: C.card, border: C.hair, r: 10 });
  T(d, 16, 16, 'Members', { size: 13, fw: 'sb', color: C.ink });
  rtext(d, 376, 19, '12 of 20 seats', { size: 10.5, color: C.muted });
  var members = [
    ['MO', '#5B7CFA', '#A855F7', 'Musa Okafor (you)', 'musa@acme.io', 'Owner', C.ink2, 58],
    ['DW', '#0E9F8E', '#4CC38A', 'Dana Whitfield', 'dana@acme.io', 'Admin', C.running, 58],
    ['PR', '#D97706', '#E8B84A', 'Priya Raman', 'priya@acme.io', 'Member', C.muted, 66],
    ['TF', '#E5484D', '#F472B6', 'Tomás Ferreira', 'tomas@acme.io', 'Member', C.muted, 66]
  ];
  for (var i = 0; i < members.length; i++) {
    var mm = members[i], my = 46 + i * 46;
    if (i > 0) hline(d, 16, my - 1, 360, '#161616');
    avatarGrad(d, 16, my + 8, 30, mm[0], mm[1], mm[2], { fs: 10 });
    T(d, 56, my + 6, mm[3], { size: 11.5, fw: 'm', color: C.ink });
    T(d, 56, my + 23, mm[4], { size: 10.5, color: C.muted });
    chip(d, 392 - 16 - mm[7], my + 12, mm[5], mm[6], null, { h: 22, size: 10, w: mm[7] });
  }
  hline(d, 16, 230, 360, '#161616');
  T(d, 16, 243, 'Manage members →', { size: 11, fw: 'm', color: C.ink2 });
  rtext(d, 376, 243, '+ Invite member', { size: 11, fw: 'm', color: C.ink });

  /* ---- Authentication ---- */
  var e = card(root, 1020, 468, 392, 216, { fill: C.card, border: C.hair, r: 10 });
  T(e, 16, 16, 'Authentication', { size: 13, fw: 'sb', color: C.ink });
  T(e, 16, 54, 'Single sign-on (SSO)', { size: 11.5, fw: 'm', color: C.ink });
  T(e, 16, 72, 'Require your identity provider to sign in.', { size: 10.5, color: C.muted });
  chip(e, 392 - 16 - 84, 56, 'Not set up', C.muted, null, { h: 22, size: 10, w: 84 });
  hline(e, 16, 98, 360, '#161616');
  T(e, 16, 108, 'Two-step verification', { size: 11.5, fw: 'm', color: C.ink });
  T(e, 16, 126, 'Required for owners and admins.', { size: 10.5, color: C.muted });
  chip(e, 392 - 16 - 82, 110, 'Required', C.success, 'check', { h: 22, size: 10, w: 82 });
  hline(e, 16, 152, 360, '#161616');
  logoTile(e, 'google', 16, 166, 28);
  T(e, 54, 164, 'Google Workspace', { size: 11.5, fw: 'm', color: C.ink });
  T(e, 54, 182, 'acme.io · Domain verified', { size: 10.5, color: C.muted });
  svgIcon(e, 'check-circle', 392 - 16 - 16, 173, 16, C.success);

  /* ---- Billing ---- */
  var f = card(root, 1020, 700, 392, 144, { fill: C.card, border: C.hair, r: 10 });
  T(f, 16, 16, 'Billing', { size: 13, fw: 'sb', color: C.ink });
  rtext(f, 376, 19, 'Manage billing →', { size: 10.5, color: C.muted });
  var bt = card(f, 16, 50, 30, 30, { fill: '#111111', border: '#242424', r: 8 });
  svgIcon(bt, 'credit-card', 7, 7, 16, C.ink2);
  T(f, 56, 48, 'Visa ending 4242', { size: 11.5, fw: 'm', color: C.ink });
  T(f, 56, 66, 'Expires 08/28 · billing@acme.io', { size: 10.5, color: C.muted });
  chip(f, 392 - 16 - 88, 54, 'Auto-pay on', C.success, null, { h: 22, size: 10, w: 88 });
  hline(f, 16, 98, 360, '#161616');
  T(f, 16, 110, 'Next invoice $240.00 on Jan 1, 2027', { size: 10.5, color: C.muted });
  rtext(f, 376, 110, 'View invoices', { size: 10.5, fw: 'm', color: C.ink2 });
  fadeBelowTopbar(root);
})();

/* ============================ CD-185 · Notification center — full page ============================ */
(function build185() {
  var root = newScreen(page, 'CD-185 · Notification center — full page', 7);
  sidebar20(root, 'Notifications');
  topbar20(root, {
    crumbs: [{ label: 'Notifications', icon: 'bell' }],
    bell: { count: 3 }
  });
  pageTitle20(root, 'Notifications', 'Approvals, failed runs, usage, and team activity in Acme Production.', [
    { label: 'Notification settings', w: 166, icon: 'sliders' },
    { label: 'Mark all read', w: 126, icon: 'check-check' }
  ]);
  tabRow20(root, [
    { label: 'All', count: 12 }, { label: 'Unread', count: 3 }, { label: 'Approvals', count: 2 },
    { label: 'Failures', count: 4 }, { label: 'Usage', count: 1 }, { label: 'Team', count: 2 }
  ], 'All', 134);

  /* Bulk action bar */
  var bar = card(root, 236, 172, 800, 42, { fill: '#0D0D0D', border: '#262626', r: 9 });
  checkbox(bar, 14, 13, true);
  T(bar, 40, 13, '2 selected', { size: 11.5, fw: 'm', color: C.ink });
  vline(bar, 116, 10, 22, '#262626');
  svgIcon(bar, 'check', 130, 14, 14, C.ink2); T(bar, 150, 13, 'Mark as read', { size: 11.5, color: C.ink2 });
  svgIcon(bar, 'archive', 252, 14, 14, C.ink2); T(bar, 272, 13, 'Archive', { size: 11.5, color: C.ink2 });
  svgIcon(bar, 'clock', 346, 14, 14, C.ink2); T(bar, 366, 13, 'Snooze', { size: 11.5, color: C.ink2 });
  rtext(bar, 800 - 14, 13, 'Clear selection', { size: 11, color: C.muted });

  /* Main list */
  var list = card(root, 236, 228, 800, 616, { fill: C.card, border: C.hair, r: 10, clip: true });
  var rows = [
    { grp: 'TODAY', logo: null, tone: 'failed', icon: 'alert-triangle', checked: true, unread: true, selected: true, title: 'Run run_9f3k2a failed after 3 attempts', body: 'Generate invoice PDF in billing. 2 attempts remain. Review the failure before replaying.', time: '2 min ago', action: 'Review run →', btn: 'Replay' },
    { tone: 'retry', icon: 'shield-check', checked: true, unread: true, title: 'Refund $420.00 is waiting for approval', body: 'Requested by Dana Whitfield. Expires in 22 hours.', time: '31 min ago', action: 'Review approval →' },
    { tone: 'failed', icon: 'server', unread: true, title: 'Worker worker-eu-03 stopped reporting', body: '2 runs are waiting in eu-west. Last heartbeat 14 minutes ago.', time: '14 min ago', action: 'View worker →' },
    { grp: 'EARLIER THIS WEEK', logo: 'claude', title: 'Claude finished a summary of 12 failed runs', body: 'Shared by Priya Raman in billing.', time: '2 hr ago', action: 'Open summary →' },
    { tone: 'running', icon: 'pulse', title: "You've used 68% of this month's runs", body: '34,120 of 50,000 runs. Resets on Jan 1.', time: 'Yesterday', action: 'View usage →' },
    { logo: 'github', title: 'GitHub issue #482 was assigned to you', body: 'Worker reconnects in eu-west · infra.', time: 'Yesterday', action: 'Open issue →' },
    { tone: 'neutral', icon: 'users', title: 'Dana Whitfield joined Acme Production', body: 'Accepted your invite as an Admin.', time: 'Mon', action: 'View members →' }
  ];
  var y = 0;
  for (var i = 0; i < rows.length; i++) {
    var d = rows[i];
    if (d.grp) {
      rect(list, 0, y, 800, 30, C.sunken);
      hline(list, 0, y + 30, 800, C.hair);
      sectionLabel(list, 16, y + 10, d.grp, { size: 9.5 });
      y += 30;
    }
    if (d.selected) rect(list, 0, y, 800, 75, '#0E0E0E');
    if (i > 0 && !d.grp) hline(list, 0, y, 800, '#141414');
    checkbox(list, 16, y + 16, !!d.checked);
    if (d.logo) {
      logoTile(list, d.logo, 48, y + 13, 30);
    } else {
      var tone = ROW_TONE[d.tone] || ROW_TONE.queued;
      var tile = card(list, 48, y + 13, 30, 30, { fill: tone[0], border: tone[1], r: 8 });
      svgIcon(tile, d.icon, 7, 7, 16, tone[2]);
    }
    T(list, 92, y + 10, d.title, { size: 12.5, fw: 'sb', color: C.ink });
    T(list, 92, y + 28, d.body, { size: 11, color: C.ink2, w: 600 });
    T(list, 92, y + 51, d.time, { size: 9.5, mono: true, color: C.muted });
    var act = T(list, 92 + 76, y + 49, d.action, { size: 11, fw: 'sb', color: C.ink });
    if (d.unread) circle(list, 800 - 22, y + 17, 6, C.ink);
    if (d.btn) btn(list, 800 - 16 - 62, y + 42, d.btn, { w: 62, h: 26, size: 11 });
    y += 75;
  }
  /* Load earlier */
  hline(list, 0, y, 800, C.hair);
  ctext(list, 400, y + 12, 'Load earlier notifications', { size: 11, fw: 'm', color: C.ink2 });

  /* Right rail */
  var pref = card(root, 1052, 228, 360, 312, { fill: C.card, border: C.hair, r: 10 });
  T(pref, 16, 16, 'Preferences', { size: 13, fw: 'sb', color: C.ink });
  T(pref, 16, 36, 'Choose what reaches you.', { size: 11, color: C.muted });
  var prefs = [
    ['Failed runs', 'When a run fails after all retries.', true],
    ['Approvals', 'When someone requests your approval.', true],
    ['Usage limits', 'At 80% and 100% of monthly limits.', true],
    ['Team activity', 'Invites, role changes, and new members.', false]
  ];
  for (var p2 = 0; p2 < prefs.length; p2++) {
    var py = 66 + p2 * 46;
    if (p2 > 0) hline(pref, 16, py - 4, 328, '#161616');
    T(pref, 16, py + 2, prefs[p2][0], { size: 11.5, fw: 'm', color: C.ink });
    T(pref, 16, py + 19, prefs[p2][1], { size: 10.5, color: C.muted });
    toggle(pref, 360 - 16 - 36, py + 6, prefs[p2][2]);
  }
  hline(pref, 16, 260, 328, '#161616');
  T(pref, 16, 274, 'Notification settings →', { size: 11, fw: 'm', color: C.ink2 });

  var ch = card(root, 1052, 556, 360, 148, { fill: C.card, border: C.hair, r: 10 });
  T(ch, 16, 16, 'Channels', { size: 13, fw: 'sb', color: C.ink });
  svgIcon(ch, 'mail', 16, 52, 15, C.ink2);
  T(ch, 42, 50, 'Email', { size: 11.5, color: C.ink2 });
  rtext(ch, 344, 50, 'musa@acme.io', { size: 11, color: C.muted });
  hline(ch, 16, 78, 328, '#161616');
  logoTile(ch, 'slack', 16, 86, 22, { r: 6 });
  T(ch, 46, 88, 'Slack', { size: 11.5, color: C.ink2 });
  rtext(ch, 344, 88, '#billing-alerts', { size: 11, color: C.muted });
  hline(ch, 16, 116, 328, '#161616');
  svgIcon(ch, 'webhook', 16, 122, 15, C.ink2);
  T(ch, 42, 122, 'Webhooks', { size: 11.5, color: C.ink2 });
  rtext(ch, 344, 122, '2 endpoints', { size: 11, color: C.muted });

  var q = card(root, 1052, 720, 360, 124, { fill: C.card, border: C.hair, r: 10 });
  T(q, 16, 16, 'Quiet hours', { size: 13, fw: 'sb', color: C.ink });
  toggle(q, 360 - 16 - 36, 14, true);
  T(q, 16, 46, '22:00 – 07:00 · UTC+01:00', { size: 11.5, fw: 'm', color: C.ink });
  T(q, 16, 66, 'Approvals still notify you during quiet hours.', { size: 10.5, color: C.muted, w: 320 });
  T(q, 16, 96, 'Change schedule →', { size: 11, fw: 'm', color: C.ink2 });
  fadeBelowTopbar(root);
})();
