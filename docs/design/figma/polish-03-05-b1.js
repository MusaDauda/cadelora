/* Batch 1 — Page 03: CD-001..CD-008 auth, SSO, MFA */
var page = figma.root.children.find(function (p) { return p.name === '03 - Flow 01: Auth, SSO, MFA & Onboarding'; });
await figma.setCurrentPageAsync(page);
clearPage(page);
await loadFonts();

/* ============================ CD-001 · Sign up ============================ */
(function () {
  var root = newScreen(page, 'CD-001 · Sign up', 0);
  authBrand(root, 56, 40);
  authHelperTop(root, 'Already have an account?', 'Sign in');
  authEyebrow(root, 140, 112, 'GET STARTED · FREE FOR 14 DAYS');
  T(root, 140, 134, 'Create your account', { size: 32, fw: 'sb', color: C.ink, ls: -0.6, lh: 40 });
  T(root, 140, 184, 'Run background jobs, schedules, and queues on infrastructure you control.', { size: 13, color: C.ink2, lh: 20, w: 420 });
  authSocial(root, 140, 240, 420, 'Continue with Google', 'google');
  authSocial(root, 140, 298, 420, 'Continue with Microsoft', 'microsoft');
  authSocial(root, 140, 356, 420, 'Continue with GitHub', 'github');
  dividerLabel(root, 350, 422, 420, 'or continue with email');
  authField(root, 140, 456, 420, 'Work email', 'alex@northwind.dev', { name: 'Input · Work email' });
  authField(root, 140, 544, 420, 'Password', '••••••••••••••', { name: 'Input · Password (focused)', focus: true, trailing: 'eye', labelRight: 'Good' });
  var rules = [
    ['12+ characters', 140, 624, true],
    ['Upper & lowercase', 360, 624, true],
    ['Number or symbol', 140, 652, true],
    ['Not a common password', 360, 652, false]
  ];
  for (var i = 0; i < rules.length; i++) {
    var r = rules[i];
    if (r[3]) svgIcon(root, 'check-circle', r[1], r[2], 14, C.success);
    else svgIcon(root, 'circle', r[1], r[2], 14, C.muted);
    T(root, r[1] + 20, r[2] - 1, r[0], { size: 12, color: r[3] ? C.ink2 : C.muted, lh: 16 });
  }
  btn(root, 140, 696, 'Create account', { h: 48, v: 'primary', w: 420, size: 14, lh: 20, r: 10 });
  T(root, 140, 760, 'Already have an account?  Sign in', { size: 12, color: C.muted, w: 420, align: 'CENTER', lh: 16 });
  T(root, 140, 792, 'By creating an account, you agree to our Terms of Service and Privacy Policy.', { size: 11, color: C.muted, w: 420, align: 'CENTER', lh: 16 });
  authFooter(root, { right: 'SOC 2 Type II · Status' });

  var p = authSplit(root);
  authEyebrow(p, 64, 104, 'BACKGROUND RUNS · BUILT FOR PRODUCTION');
  T(p, 64, 126, 'Queues, retries, and replays for background work.', { size: 30, fw: 'sb', color: C.ink, ls: -0.5, lh: 36, w: 580 });
  T(p, 64, 210, 'Every run is recorded with its input, attempts, and output, so you can replay it or confirm what happened.', { size: 14, color: C.ink2, lh: 22, w: 540 });
  var mc = card(p, 64, 270, 592, 348, { fill: C.card, border: '#242424', r: 14 });
  T(mc, 20, 18, 'Runs', { size: 13, fw: 'sb', color: C.ink, lh: 20 });
  T(mc, 68, 19, 'Acme Production', { size: 11, color: C.muted, lh: 16 });
  var live = chip(mc, 0, 16, 'Live', 'running', { icon: 'loader', h: 24 });
  live.x = 592 - 20 - live.width;
  hline(mc, 0, 56, 592, C.hair);
  var mrows = [
    ['running', 'Send invoice PDF', 'run_9f3k2a', 'Running'],
    ['success', 'Export usage report', 'run_7b22e1', 'Succeeded'],
    ['failed', 'Sync Stripe payouts', 'run_8c1d04', 'Failed']
  ];
  for (var m = 0; m < mrows.length; m++) {
    var d = mrows[m], ry = 56 + m * 68;
    if (m > 0) hline(mc, 0, ry, 592, C.hair);
    var tile = card(mc, 20, ry + 18, 30, 30, { fill: mix(STATUS[d[0]], C.card, 0.12), border: mix(STATUS[d[0]], C.card, 0.30), r: 8 });
    svgIcon(tile, CHIP_ICONS[d[0]], 7, 7, 16, STATUS[d[0]]);
    T(mc, 62, ry + 14, d[1], { size: 13, fw: 'sb', color: C.ink, lh: 20 });
    T(mc, 62, ry + 36, d[2], { size: 11, mono: true, color: C.muted, lh: 16 });
    runChip(mc, 592 - 20 - 112, ry + 22, d[0], d[3], { w: 112 });
  }
  hline(mc, 0, 260, 592, C.hair);
  svgIcon(mc, 'rotate-ccw', 20, 282, 16, C.ink2);
  T(mc, 46, 281, 'Replay from the original input', { size: 12, color: C.ink2, lh: 16 });
  T(mc, 0, 281, '12.4s average', { size: 11, color: C.muted, w: 572, align: 'RIGHT', lh: 16 });
  hline(mc, 0, 316, 592, C.hair);
  svgIcon(mc, 'clock', 20, 324, 14, C.muted);
  T(mc, 42, 323, 'Last run finished 2m ago', { size: 11, color: C.muted, lh: 16 });
  var stats = [
    ['99.99%', 'Delivery SLA · 90 days'],
    ['38ms', 'Median queue wait · 24h'],
    ['12M+', 'Runs every day']
  ];
  for (var s = 0; s < stats.length; s++) {
    T(p, 64 + s * 200, 648, stats[s][0], { size: 22, fw: 'sb', color: C.ink, ls: -0.2, lh: 28 });
    T(p, 64 + s * 200, 678, stats[s][1], { size: 12, color: C.muted, lh: 16 });
  }
  hline(p, 64, 724, 592, C.hair);
  T(p, 64, 744, 'Works with the tools you already use', { size: 11, fw: 'sb', color: C.muted, ls: 0.6, lh: 16 });
  var logos = ['claude', 'openai', 'cursor', 'googlegemini'];
  for (var l = 0; l < logos.length; l++) logoTile(p, logos[l], 64 + l * 38, 770, 30, { glyphSize: 17 });
  T(p, 64 + 4 * 38 + 6, 778, 'Claude, ChatGPT, Cursor, Gemini, and 25+ integrations', { size: 12, color: C.ink2, lh: 16 });
})();

/* ============================ CD-002 · Sign in ============================ */
(function () {
  var root = newScreen(page, 'CD-002 · Sign in', 1);
  authBrand(root, 56, 40);
  authHelperTop(root, 'New to Cadelora?', 'Create an account');
  authEyebrow(root, 140, 112, 'WELCOME BACK');
  T(root, 140, 134, 'Sign in to Cadelora', { size: 32, fw: 'sb', color: C.ink, ls: -0.6, lh: 40 });
  T(root, 140, 184, 'Pick up where you left off. Your runs keep moving while you are away.', { size: 13, color: C.ink2, lh: 20, w: 420 });
  authSocial(root, 140, 236, 134, 'Google', 'google', { h: 44, size: 12 });
  authSocial(root, 286, 236, 134, 'Microsoft', 'microsoft', { h: 44, size: 12 });
  authSocial(root, 432, 236, 134, 'GitHub', 'github', { h: 44, size: 12 });
  dividerLabel(root, 350, 306, 420, 'or sign in with email');
  authField(root, 140, 340, 420, 'Work email', 'musa@acme.io', { name: 'Input · Work email' });
  authField(root, 140, 428, 420, 'Password', '••••••••••••••', { name: 'Input · Password (focused)', focus: true, trailing: 'eye', labelRight: 'Forgot password?' });
  checkbox(root, 140, 522, true, 'Keep me signed in for 30 days');
  btn(root, 140, 558, 'Sign in', { h: 48, v: 'primary', w: 420, size: 14, lh: 20, r: 10 });
  btn(root, 140, 626, 'Sign in with a passkey', { h: 44, icon: 'key', w: 206, size: 12 });
  btn(root, 354, 626, 'Continue with SSO', { h: 44, icon: 'building', w: 206, size: 12 });
  svgIcon(root, 'lock', 140, 700, 14, C.muted);
  T(root, 160, 699, 'Device verification keeps your account secure · SOC 2 Type II', { size: 12, color: C.muted, lh: 16 });
  authFooter(root, { right: 'Status · Docs' });

  var p = authSplit(root);
  authEyebrow(p, 64, 104, 'WORKSPACE PULSE');
  T(p, 64, 126, 'Your runs kept moving.', { size: 30, fw: 'sb', color: C.ink, ls: -0.5, lh: 36 });
  T(p, 64, 172, 'Sign in to see live throughput, retries, and anything that needs attention.', { size: 14, color: C.ink2, lh: 22, w: 540 });
  var pc = card(p, 64, 250, 592, 310, { fill: C.card, border: '#242424', r: 14 });
  T(pc, 24, 20, 'Today', { size: 12, fw: 'sb', color: C.muted, lh: 16 });
  T(pc, 24, 40, '12,480', { size: 32, fw: 'sb', color: C.ink, ls: -0.6, lh: 40 });
  T(pc, 160, 58, 'runs', { size: 14, color: C.muted, lh: 20 });
  var sc = chip(pc, 0, 22, '99.98% succeeded', 'success', { h: 24 });
  sc.x = 592 - 24 - sc.width;
  var heights = [22, 34, 28, 46, 38, 54, 44, 62, 50, 70, 58, 78, 64, 86];
  for (var b = 0; b < heights.length; b++) rect(pc, 24 + b * 39, 210 - heights[b], 26, heights[b], b === 13 ? C.ink : '#262626', { r: 4 });
  hline(pc, 24, 210, 544, '#2C2C2C');
  T(pc, 24, 220, '00:00', { size: 11, color: C.muted, lh: 16 });
  T(pc, 0, 220, 'Now · 10:42 UTC', { size: 11, color: C.muted, w: 544, align: 'RIGHT', lh: 16 });
  hline(pc, 24, 248, 544, C.hair);
  svgIcon(pc, 'alert-triangle', 24, 264, 16, C.retry);
  T(pc, 48, 263, '3 runs need attention', { size: 12, fw: 'm', color: C.ink, lh: 16 });
  T(pc, 0, 263, 'Review runs', { size: 12, fw: 'sb', color: C.ink2, w: 544, align: 'RIGHT', lh: 16 });
  var sec = card(p, 64, 592, 592, 104, { fill: C.card, border: C.hair, r: 12 });
  var st = card(sec, 20, 22, 36, 36, { fill: '#141414', border: '#242424', r: 10 });
  svgIcon(st, 'shield-check', 9, 9, 18, C.ink2);
  T(sec, 70, 20, 'Security by default', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(sec, 70, 46, 'SOC 2 Type II · SSO and passkeys · Audit log on every action.', { size: 12, color: C.ink2, lh: 16 });
  T(sec, 70, 68, 'No credit card required for the 14-day trial.', { size: 11, color: C.muted, lh: 16 });
  var stats = [['99.99%', 'Delivery SLA · 90 days'], ['38ms', 'Median queue wait · 24h'], ['12M+', 'Runs every day']];
  for (var s = 0; s < stats.length; s++) {
    T(p, 64 + s * 200, 740, stats[s][0], { size: 22, fw: 'sb', color: C.ink, ls: -0.2, lh: 28 });
    T(p, 64 + s * 200, 770, stats[s][1], { size: 12, color: C.muted, lh: 16 });
  }
})();

/* ============================ CD-003 · Enterprise SSO ============================ */
(function () {
  var root = newScreen(page, 'CD-003 · Enterprise SSO', 2);
  authBrand(root, 56, 40);
  authHelperTop(root, 'Need an account?', 'Sign up');
  authEyebrow(root, 140, 112, 'ENTERPRISE');
  T(root, 140, 134, 'Sign in with SSO', { size: 32, fw: 'sb', color: C.ink, ls: -0.6, lh: 40 });
  T(root, 140, 184, 'Enter your work email and we will route you to your identity provider.', { size: 13, color: C.ink2, lh: 20, w: 420 });
  authField(root, 140, 232, 420, 'Work email', 'alex@northwind.dev', { name: 'Input · Work email' });
  T(root, 140, 304, 'We find your workspace by email domain.', { size: 11, color: C.muted, lh: 16 });
  btn(root, 140, 336, 'Continue with SSO', { h: 48, v: 'primary', w: 420, size: 14, lh: 20, icon: 'building', r: 10 });
  dividerLabel(root, 350, 412, 420, 'or use a provider directly');
  var providers = [
    { logo: 'microsoft', name: 'Microsoft Entra ID', sub: 'SAML 2.0 · SCIM provisioning' },
    { logo: 'google', name: 'Google Workspace', sub: 'OIDC · domain-wide delegation' },
    { logo: null, name: 'Other identity provider', sub: 'Okta, OneLogin, SAML 2.0, or OIDC' }
  ];
  for (var i = 0; i < providers.length; i++) {
    var pr = providers[i], y = 444 + i * 72;
    var c = card(root, 140, y, 420, 64, { fill: C.card, border: C.strong, r: 10 });
    if (pr.logo) logoTile(c, pr.logo, 14, 16, 32, { glyphSize: 18 });
    else { var t = card(c, 14, 16, 32, 32, { fill: '#141414', border: '#242424', r: 8 }); svgIcon(t, 'key', 8, 8, 16, C.ink2); }
    T(c, 58, 12, pr.name, { size: 13, fw: 'sb', color: C.ink, lh: 20 });
    T(c, 58, 34, pr.sub, { size: 11, color: C.muted, lh: 16 });
    svgIcon(c, 'chevron-right', 392, 24, 16, C.muted);
  }
  svgIcon(root, 'shield', 140, 684, 14, C.muted);
  T(root, 160, 683, 'SSO sessions expire after 8 hours unless your admin changes the policy.', { size: 12, color: C.muted, lh: 16 });
  btn(root, 140, 716, 'Back to sign in', { h: 32, v: 'ghost', icon: 'arrow-left', size: 12 });
  authFooter(root, { right: 'SOC 2 Type II · Status' });

  var p = authSplit(root);
  authEyebrow(p, 64, 104, 'IDENTITY PROVIDERS');
  T(p, 64, 126, 'Bring your identity provider.', { size: 30, fw: 'sb', color: C.ink, ls: -0.5, lh: 36 });
  T(p, 64, 172, 'Members sign in with the accounts they already use. Connect Okta, Microsoft Entra ID, Google Workspace, or any SAML 2.0 and OIDC provider.', { size: 14, color: C.ink2, lh: 22, w: 560 });
  var idps = [
    { logo: 'microsoft', name: 'Microsoft Entra ID', sub: 'SAML 2.0 · SCIM' },
    { logo: 'google', name: 'Google Workspace', sub: 'OIDC · SCIM' },
    { logo: null, icon: 'key', name: 'SAML 2.0 / OIDC', sub: 'Okta, OneLogin, and others' },
    { logo: null, icon: 'shield-check', name: 'SCIM provisioning', sub: 'Sync members and groups' }
  ];
  for (var j = 0; j < idps.length; j++) {
    var idp = idps[j], x = 64 + (j % 2) * 304, y = 286 + Math.floor(j / 2) * 116;
    var c = card(p, x, y, 288, 100, { fill: C.card, border: '#242424', r: 12 });
    if (idp.logo) logoTile(c, idp.logo, 18, 18, 32, { glyphSize: 18 });
    else { var t2 = card(c, 18, 18, 32, 32, { fill: '#141414', border: '#242424', r: 8 }); svgIcon(t2, idp.icon, 8, 8, 16, C.ink2); }
    T(c, 18, 60, idp.name, { size: 13, fw: 'sb', color: C.ink, lh: 20 });
    T(c, 18, 80, idp.sub, { size: 11, color: C.muted, lh: 16 });
  }
  var inc = card(p, 64, 548, 592, 148, { fill: C.card, border: C.hair, r: 12 });
  T(inc, 20, 16, 'Included with SSO', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  var feats = ['SAML 2.0 and OIDC', 'SCIM provisioning', 'Domain verification', 'Audit log export'];
  for (var f = 0; f < feats.length; f++) {
    var fx = 20 + (f % 2) * 290, fy = 54 + Math.floor(f / 2) * 32;
    svgIcon(inc, 'check', fx, fy, 14, C.success);
    T(inc, fx + 22, fy - 1, feats[f], { size: 12, color: C.ink2, lh: 16 });
  }
  T(p, 64, 724, 'HIPAA BAA and custom session policies are available on Enterprise.', { size: 12, color: C.muted, lh: 16 });
})();

/* ============================ CD-004 · Verify your email ============================ */
(function () {
  var root = newScreen(page, 'CD-004 · Verify your email', 3);
  authBrand(root, 56, 40);
  authHelperTop(root, 'Wrong email?', 'Use another address');
  var c = card(root, 500, 132, 440, 548, { fill: C.card, border: C.hair, r: 14 });
  var t = card(c, 32, 32, 40, 40, { fill: '#141414', border: '#242424', r: 10 });
  svgIcon(t, 'mail', 10, 10, 20, C.ink2);
  T(c, 32, 92, 'Check your email', { size: 28, fw: 'sb', color: C.ink, ls: -0.5, lh: 34 });
  T(c, 32, 136, 'We sent a 6-digit code to alex@northwind.dev. It expires in 10 minutes.', { size: 13, color: C.ink2, lh: 20, w: 376 });
  var digits = ['4', '8', '2', '1', '', ''];
  for (var i = 0; i < 6; i++) {
    var bx = 68 + i * 52;
    var focused = i === 4;
    var b = card(c, bx, 196, 44, 52, { fill: C.inset, border: focused ? C.focus : C.inputBorder, r: 8, bw: focused ? 2 : 1 });
    if (digits[i]) T(b, 0, 14, digits[i], { size: 20, fw: 'sb', color: C.ink, w: 44, align: 'CENTER', lh: 24 });
    else if (focused) rect(b, 21, 14, 2, 24, C.focus);
  }
  T(c, 0, 270, 'Didn\'t get it? Resend code in 0:24', { size: 12, color: C.muted, w: 440, align: 'CENTER', lh: 16 });
  btn(c, 32, 306, 'Verify email', { h: 44, v: 'disabled', w: 376, size: 13, lh: 20, r: 10 });
  T(c, 32, 358, 'Enter all 6 digits to continue.', { size: 11, color: C.muted, lh: 16 });
  btn(c, 32, 392, 'Open Gmail', { h: 40, icon: 'mail', w: 184, size: 12 });
  btn(c, 224, 392, 'Open Outlook', { h: 40, icon: 'mail', w: 184, size: 12 });
  T(c, 0, 452, 'Use a different email', { size: 12, fw: 'sb', color: C.ink2, w: 440, align: 'CENTER', lh: 16 });
  T(c, 0, 484, 'Check your spam folder if it doesn\'t arrive within a minute.', { size: 11, color: C.muted, w: 440, align: 'CENTER', lh: 16 });
  authFooter(root, { right: 'SOC 2 Type II · Status' });
})();

/* ============================ CD-005 · Reset password ============================ */
(function () {
  var root = newScreen(page, 'CD-005 · Reset password', 4);
  authBrand(root, 56, 40);
  authHelperTop(root, 'Remembered it?', 'Sign in');
  authEyebrow(root, 140, 112, 'PASSWORD RESET');
  T(root, 140, 134, 'Reset your password', { size: 32, fw: 'sb', color: C.ink, ls: -0.6, lh: 40 });
  T(root, 140, 184, 'Enter the email you use for Cadelora. We will send a link to choose a new password.', { size: 13, color: C.ink2, lh: 20, w: 420 });
  authField(root, 140, 240, 420, 'Work email', 'musa@acme.io', { name: 'Input · Work email' });
  btn(root, 140, 336, 'Send reset link', { h: 48, v: 'primary', w: 420, size: 14, lh: 20, r: 10 });
  btn(root, 140, 400, 'Back to sign in', { h: 32, v: 'ghost', icon: 'arrow-left', size: 12 });
  svgIcon(root, 'clock', 140, 454, 14, C.muted);
  T(root, 160, 453, 'The link expires after 30 minutes and works once.', { size: 12, color: C.muted, lh: 16 });
  authFooter(root, { right: 'SOC 2 Type II · Status' });

  var p = authSplit(root);
  authEyebrow(p, 64, 104, 'WHAT HAPPENS NEXT');
  T(p, 64, 126, 'Choose a new password in a few clicks.', { size: 30, fw: 'sb', color: C.ink, ls: -0.5, lh: 36, w: 580 });
  T(p, 64, 176, 'We will email a single-use link. Your current password stays active until you finish.', { size: 14, color: C.ink2, lh: 22, w: 540 });
  var mail = card(p, 64, 250, 592, 236, { fill: C.card, border: '#242424', r: 14 });
  var mh = card(mail, 20, 18, 30, 30, { fill: '#141414', border: '#242424', r: 8 });
  svgIcon(mh, 'mail', 7, 7, 16, C.ink2);
  T(mail, 60, 16, 'Cadelora <no-reply@cadelora.dev>', { size: 12, fw: 'm', color: C.ink2, lh: 16 });
  T(mail, 60, 36, 'to musa@acme.io', { size: 11, color: C.muted, lh: 16 });
  T(mail, 0, 24, '10:42', { size: 11, color: C.muted, w: 572, align: 'RIGHT', lh: 16 });
  hline(mail, 0, 64, 592, C.hair);
  T(mail, 20, 82, 'Reset your Cadelora password', { size: 15, fw: 'sb', color: C.ink, lh: 20 });
  T(mail, 20, 112, 'Hi Musa,', { size: 13, color: C.ink2, lh: 20 });
  T(mail, 20, 138, 'Use the button below to choose a new password. This link expires in 30 minutes.', { size: 13, color: C.ink2, lh: 20, w: 540 });
  btn(mail, 20, 182, 'Reset password', { h: 36, v: 'primary', icon: 'key', size: 13, w: 160 });
  var steps = [
    ['1', 'Open the email', 'It arrives within a minute.'],
    ['2', 'Choose a new password', 'Use at least 12 characters.'],
    ['3', 'Sign in again', 'Other devices stay signed in.']
  ];
  for (var i = 0; i < steps.length; i++) {
    var sy = 534 + i * 68;
    var num = card(p, 64, sy, 28, 28, { fill: '#141414', border: '#242424', r: 14 });
    T(num, 0, 5, steps[i][0], { size: 12, fw: 'sb', color: C.ink, w: 28, align: 'CENTER', lh: 16 });
    T(p, 108, sy - 2, steps[i][1], { size: 13, fw: 'sb', color: C.ink, lh: 20 });
    T(p, 108, sy + 22, steps[i][2], { size: 12, color: C.muted, lh: 16 });
  }
  T(p, 64, 760, 'Didn\'t get the email? Check spam or contact your workspace owner.', { size: 12, color: C.muted, lh: 16 });
})();

/* ============================ CD-006 · Two-factor authentication ============================ */
(function () {
  var root = newScreen(page, 'CD-006 · Two-factor authentication', 5);
  authBrand(root, 56, 40);
  authHelperTop(root, 'Signing in as musa@acme.io', 'Use another account');
  var c = card(root, 480, 120, 480, 632, { fill: C.card, border: C.hair, r: 14 });
  var t = card(c, 32, 32, 40, 40, { fill: '#141414', border: '#242424', r: 10 });
  svgIcon(t, 'shield-check', 10, 10, 20, C.ink2);
  T(c, 32, 92, 'Two-factor authentication', { size: 28, fw: 'sb', color: C.ink, ls: -0.5, lh: 34 });
  T(c, 32, 136, 'Enter the 6-digit code from your authenticator app for Acme Production.', { size: 13, color: C.ink2, lh: 20, w: 416 });
  fieldLabel(c, 32, 190, 'Verification code', { color: C.ink2 });
  var digits = ['1', '9', '4', '2', '8', '6'];
  for (var i = 0; i < 6; i++) {
    var bx = 100 + i * 48;
    var focused = i === 5;
    var b = card(c, bx, 214, 40, 48, { fill: C.inset, border: focused ? C.focus : C.inputBorder, r: 8, bw: focused ? 2 : 1 });
    T(b, 0, 12, digits[i], { size: 18, fw: 'sb', color: C.ink, w: 40, align: 'CENTER', lh: 24 });
  }
  checkbox(c, 32, 284, true, 'Trust this device for 30 days');
  btn(c, 32, 322, 'Verify and sign in', { h: 44, v: 'primary', w: 416, size: 13, lh: 20, r: 10 });
  dividerLabel(c, 240, 388, 416, 'or use another method');
  btn(c, 32, 422, 'Use a passkey instead', { h: 40, icon: 'fingerprint', w: 416, size: 12 });
  T(c, 32, 484, 'Use a recovery code', { size: 12, fw: 'sb', color: C.ink2, lh: 16 });
  T(c, 0, 484, 'Lost your device?', { size: 12, fw: 'sb', color: C.ink2, w: 448, align: 'RIGHT', lh: 16 });
  T(c, 0, 516, 'Codes refresh every 30 seconds.', { size: 11, color: C.muted, w: 480, align: 'CENTER', lh: 16 });
  var back = btn(root, 0, 776, 'Back to sign in', { h: 32, v: 'ghost', icon: 'arrow-left', size: 12 });
  back.x = 720 - Math.round(back.width / 2);
  authFooter(root, { right: 'SOC 2 Type II · Status' });
})();

/* ============================ CD-007 · Add a passkey ============================ */
(function () {
  var root = newScreen(page, 'CD-007 · Add a passkey', 6);
  authBrand(root, 56, 40);
  authHelperTop(root, 'Signed in as musa@acme.io', 'Sign out');
  var c = card(root, 470, 112, 500, 680, { fill: C.card, border: C.hair, r: 14 });
  var t = card(c, 32, 32, 40, 40, { fill: '#141414', border: '#242424', r: 10 });
  svgIcon(t, 'fingerprint', 10, 10, 20, C.ink2);
  T(c, 32, 92, 'Add a passkey', { size: 28, fw: 'sb', color: C.ink, ls: -0.5, lh: 34 });
  T(c, 32, 136, 'Sign in faster with your fingerprint, face, or screen lock. Passkeys stay on your device.', { size: 13, color: C.ink2, lh: 20, w: 436 });
  var dev = card(c, 32, 192, 436, 68, { fill: C.sunken, border: '#242424', r: 10 });
  svgIcon(dev, 'device', 16, 24, 20, C.ink2);
  T(dev, 48, 14, 'MacBook Pro · Chrome', { size: 13, fw: 'sb', color: C.ink, lh: 20 });
  T(dev, 48, 36, 'This device · last active 2 minutes ago', { size: 11, color: C.muted, lh: 16 });
  var tag1 = tag(dev, 0, 24, 'This device', { icon: 'check' });
  tag1.x = 436 - 16 - tag1.width;
  var feats = ['Phishing-resistant sign-in', 'No password to remember', 'Works across your devices'];
  for (var i = 0; i < feats.length; i++) {
    svgIcon(c, 'check-circle', 32, 286 + i * 30, 16, C.success);
    T(c, 56, 286 + i * 30, feats[i], { size: 12, color: C.ink2, lh: 16 });
  }
  btn(c, 32, 392, 'Create passkey', { h: 44, v: 'primary', w: 436, size: 13, lh: 20, icon: 'fingerprint', r: 10 });
  checkbox(c, 32, 456, false, 'Don\'t ask again on this device');
  btn(c, 32, 494, 'Not now', { h: 40, v: 'secondary', w: 436, size: 12 });
  T(c, 32, 552, 'You can add or remove passkeys later in Settings, under Security.', { size: 11, color: C.muted, w: 436, align: 'CENTER', lh: 16 });
  authFooter(root, { right: 'SOC 2 Type II · Status' });
})();

/* ============================ CD-008 · Recovery codes ============================ */
(function () {
  var root = newScreen(page, 'CD-008 · Recovery codes', 7);
  authBrand(root, 56, 40);
  authHelperTop(root, 'Need help?', 'Contact support');
  var c = card(root, 440, 108, 560, 612, { fill: C.card, border: C.hair, r: 14 });
  var t = card(c, 32, 28, 40, 40, { fill: '#141414', border: '#242424', r: 10 });
  svgIcon(t, 'key', 10, 10, 20, C.ink2);
  T(c, 32, 84, 'Save your recovery codes', { size: 28, fw: 'sb', color: C.ink, ls: -0.5, lh: 34 });
  T(c, 32, 128, 'Use a code if you lose access to your authenticator app or passkey. Each code works once.', { size: 13, color: C.ink2, lh: 20, w: 496 });
  var warn = card(c, 32, 180, 496, 56, { fill: mix(C.retry, C.card, 0.08), border: mix(C.retry, C.card, 0.30), r: 10 });
  svgIcon(warn, 'alert-triangle', 14, 18, 16, C.retry);
  T(warn, 40, 8, 'These codes won\'t be shown again.', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  T(warn, 40, 28, 'Store them somewhere safe, like a password manager.', { size: 11, color: C.ink2, lh: 16 });
  var cc = card(c, 32, 252, 496, 176, { fill: C.sunken, border: '#242424', r: 10 });
  var codes = ['k7f2-9qdx', 'm3v8-2plt', 'r9c4-8xwn', 't2h6-4jzb', 'p8w1-6yrk', 'd4n9-3fqa', 'x6b2-7mse', 'h5j8-1vcu', 'q3z7-5atn', 'w9g4-2kdr'];
  for (var i = 0; i < codes.length; i++) {
    var col = i < 5 ? 0 : 1, row = i % 5;
    T(cc, 24 + col * 244, 20 + row * 30, codes[i], { size: 13, mono: true, color: C.ink2, lh: 20 });
  }
  btn(c, 32, 448, 'I\'ve saved my codes', { h: 44, v: 'primary', w: 496, size: 13, lh: 20, icon: 'check', r: 10 });
  btn(c, 32, 504, 'Download .txt', { h: 36, icon: 'download', w: 172, size: 12 });
  btn(c, 212, 504, 'Copy codes', { h: 36, icon: 'copy', w: 152, size: 12 });
  btn(c, 372, 504, 'Print', { h: 36, icon: 'printer', w: 156, size: 12 });
  T(c, 32, 560, 'Keep them somewhere safe. You can generate new codes in Settings, under Security.', { size: 11, color: C.muted, w: 496, align: 'CENTER', lh: 16 });
  authFooter(root, { right: 'SOC 2 Type II · Status' });
})();
