/* Flow 01 auth — screens CD-001 … CD-005 (split + centered utility screens) */
var authPage = figma.root.children.find(function (p) { return p.name === "03 - Flow 01: Auth, SSO, MFA & Onboarding"; });
await figma.setCurrentPageAsync(authPage);
var REMOVE_1 = ["CD-001", "CD-002", "CD-003", "CD-004", "CD-005", "PROBE"];
for (var ri = authPage.children.length - 1; ri >= 0; ri--) {
  for (var rj = 0; rj < REMOVE_1.length; rj++) {
    if (authPage.children[ri].name.indexOf(REMOVE_1[rj]) === 0) { authPage.children[ri].remove(); break; }
  }
}

/* ============================ CD-001 · Sign up =========================== */
function build001() {
  var root = makeScreen(authPage, "CD-001 · Sign up", 0);
  brandLockup(root, 56, 40);
  var p = splitPanel(root);
  helperTop(root, "Already have an account?", "Sign in");

  eyebrow(root, 160, 104, "GET STARTED · FREE FOR 14 DAYS");
  h1(root, 160, 124, "Create your account");
  sub(root, 160, 176, "Run background work, schedules, and queues on infrastructure you control.", 400, 44);

  button(root, 160, 244, 400, 48, "Continue with Google", "secondary", { glyph: "google" });
  button(root, 160, 300, 400, 48, "Continue with Microsoft", "secondary", { glyph: "microsoft" });
  button(root, 160, 356, 400, 48, "Continue with GitHub", "secondary", { glyph: "github" });
  dividerLabel(root, 360, 420, 400, "or continue with email");

  fieldLabel(root, 160, 456, 400, "Work email");
  inputField(root, 160, 478, 400, "alex@northwind.dev", { name: "Input · Work email" });
  fieldLabel(root, 160, 546, 400, "Password");
  inputField(root, 160, 568, 400, "••••••••••••••", { name: "Input · Password (focused)", focus: true, trailingIcon: "eye" });

  var rules = [
    ["12+ characters", 160, 628],
    ["Upper & lowercase", 360, 628],
    ["Number or symbol", 160, 654],
    ["Not a common password", 360, 654]
  ];
  for (var i = 0; i < rules.length; i++) {
    icon(root, "check", rules[i][1], rules[i][2] + 1, 14, A.success);
    txt(root, rules[i][0], rules[i][1] + 20, rules[i][2], { size: 12, color: A.ink2 });
  }

  button(root, 160, 696, 400, 48, "Create account", "primary");
  richLine(root, 360, 764, [
    { t: "By creating an account, you agree to our ", color: A.muted },
    { t: "Terms of Service", color: A.ink2, underline: true },
    { t: " and ", color: A.muted },
    { t: "Privacy Policy", color: A.ink2, underline: true },
    { t: ".", color: A.muted }
  ], 12);
  footerSplit(root);

  /* Right proof panel */
  panelEyebrow(p, "BACKGROUND RUNS · BUILT FOR PRODUCTION", 104);
  panelTitle(p, "Run background work without babysitting it.", 124, 580);
  panelBody(p, "Reliable queues, retries, and replays with fair-share scheduling.", 176, 520);
  miniRunsConsole(p, 64, 252, 592, 330);
  statCol(p, 64, 612, "99.99%", "Delivery SLA");
  statCol(p, 264, 612, "38ms", "Median queue latency");
  statCol(p, 464, 612, "12M+", "Runs every day");
  frame(p, "hairline", 64, 692, 592, 1, { fill: A.hair });
  avatar(p, 64, 716, 36, "MC");
  txt(p, "Maya Chen", 112, 716, { size: 13, style: "Semi Bold", color: A.ink });
  txt(p, "Staff Engineer, Northwind Labs", 112, 734, { size: 12, color: A.muted });
  txt(p, "“We moved 40 cron jobs to Cadelora in an afternoon. Replay from the original input alone paid for the migration.”", 64, 776, { size: 15, color: A.ink2, lh: 22, w: 560, h: 44 });
  return root;
}

/* ============================ CD-002 · Sign in =========================== */
function build002() {
  var root = makeScreen(authPage, "CD-002 · Sign in", 1);
  brandLockup(root, 56, 40);
  var p = splitPanel(root);
  helperTop(root, "New to Cadelora?", "Create an account");

  eyebrow(root, 160, 104, "WELCOME BACK");
  h1(root, 160, 124, "Welcome back");
  sub(root, 160, 176, "Sign in to your workspace to pick up where you left off.", 400, 44);

  button(root, 160, 244, 128, 48, "Google", "secondary", { glyph: "google", size: 13 });
  button(root, 296, 244, 128, 48, "GitHub", "secondary", { glyph: "github", size: 13 });
  button(root, 432, 244, 128, 48, "Microsoft", "secondary", { glyph: "microsoft", size: 13 });
  dividerLabel(root, 360, 304, 400, "or sign in with email");

  fieldLabel(root, 160, 340, 400, "Work email");
  inputField(root, 160, 362, 400, "alex@northwind.dev", { name: "Input · Work email" });
  fieldLabel(root, 160, 430, 400, "Password", "Forgot password?", true);
  inputField(root, 160, 452, 400, "••••••••••••••", { name: "Input · Password (focused)", focus: true, trailingIcon: "eye" });
  checkbox(root, 160, 518, true, "Keep me signed in for 30 days");

  button(root, 160, 556, 400, 48, "Sign in", "primary");
  dividerLabel(root, 360, 612, 400, "or continue with");
  button(root, 160, 644, 400, 48, "Sign in with a passkey", "secondary", { leftIcon: "key" });
  button(root, 160, 700, 400, 48, "Continue with SAML SSO", "secondary", { leftIcon: "building" });
  trustLine(root, 360, 770, "lock", "Device verification keeps your account secure · SOC 2 Type II");
  footerSplit(root);

  /* Right pulse panel */
  panelEyebrow(p, "WORKSPACE PULSE", 104);
  panelTitle(p, "Your runs kept moving while you were away.", 124, 540);
  panelBody(p, "Sign in to see live throughput, retries, and items that need attention.", 208, 500);

  var card = frame(p, "Pulse card", 64, 284, 592, 250, { fill: A.card, stroke: "#1F1F1F", r: 14 });
  txt(card, "TODAY", 24, 22, { size: 11, style: "Semi Bold", color: A.muted, ls: 1.2 });
  txt(card, "12,480", 24, 42, { size: 36, style: "Bold", color: A.ink, ls: -1 });
  txt(card, "runs", 150, 62, { size: 14, color: A.muted });
  var ch = chip(card, 0, 24, "99.98% succeeded", "success", { h: 24, size: 10.5 });
  ch.x = 592 - 24 - ch.width;
  var heights = [22, 34, 28, 46, 38, 54, 44, 62, 50, 70, 58, 78, 64, 86];
  for (var b = 0; b < heights.length; b++) {
    frame(card, "bar", 300 + b * 19, 150 - heights[b], 12, heights[b], { fill: b === 13 ? A.ink : "#242424", r: 3 });
  }
  frame(card, "baseline", 300, 150, 268, 1, { fill: A.hair });
  frame(card, "hairline", 24, 168, 544, 1, { fill: A.hair });
  icon(card, "clock", 24, 184, 16, A.retry);
  txt(card, "3 runs need attention", 48, 184, { size: 12.5, color: A.ink });
  var r1 = txt(card, "Review runs →", 0, 184, { size: 12, style: "Medium", color: A.ink2 });
  r1.x = 568 - r1.width;
  icon(card, "info", 24, 212, 16, A.muted);
  txt(card, "Queue payments is using 72% of its share", 48, 212, { size: 12.5, color: A.ink2 });
  var r2 = txt(card, "View queue →", 0, 212, { size: 12, style: "Medium", color: A.ink2 });
  r2.x = 568 - r2.width;

  var x = 64;
  var pills = [["key", "Passkey ready"], ["shield", "2FA enabled"], ["building", "SSO available"]];
  for (var pi = 0; pi < pills.length; pi++) {
    var pf = pill(p, x, 566, pills[pi][1], { icon: pills[pi][0], h: 32 });
    x += pf.width + 8;
  }
  ellipse(p, "live dot", 64, 622, 7, 7, { fill: A.success });
  txt(p, "Last synced 2 minutes ago · 14 workers online", 79, 617, { size: 12, color: A.muted });

  frame(p, "hairline", 64, 672, 592, 1, { fill: A.hair });
  panelEyebrow(p, "TRUSTED BY TEAMS RUNNING MILLIONS OF JOBS", 700);
  var names = ["Northwind", "Lumen", "Arcadia", "Kestrel"];
  var nx = 64;
  for (var ni = 0; ni < names.length; ni++) {
    var nt = txt(p, names[ni], nx, 730, { size: 15, style: "Bold", color: A.ink2, opacity: 0.8, ls: -0.2 });
    nx += nt.width + 34;
  }
  txt(p, "SOC 2 Type II · GDPR · 99.99% uptime SLA · EU & US data residency", 64, 780, { size: 12, color: A.muted });
  return root;
}

/* ============================ CD-003 · Enterprise SSO =========================== */
function build003() {
  var root = makeScreen(authPage, "CD-003 · Enterprise SSO", 2);
  brandLockup(root, 56, 40);
  var p = splitPanel(root);
  helperTop(root, "Prefer email and password?", "Sign in instead");

  eyebrow(root, 160, 104, "ENTERPRISE ACCESS");
  h1(root, 160, 124, "Sign in with SSO");
  sub(root, 160, 176, "Use your work email and we'll route you to your company's identity provider.", 400, 44);

  fieldLabel(root, 160, 240, 400, "Work email");
  inputField(root, 160, 262, 400, "alex@northwind.dev", { name: "Input · Work email (focused)", focus: true });

  var disc = frame(root, "SSO discovery card", 160, 326, 400, 84, { fill: A.card, stroke: A.strong, r: 12 });
  tileIcon(disc, 16, 22, 40, "building", { fill: "#111111", stroke: A.strong, iconSize: 20, color: A.ink2 });
  txt(disc, "Northwind Labs", 68, 20, { size: 14, style: "Semi Bold", color: A.ink });
  txt(disc, "Okta · northwind.dev", 68, 42, { size: 12, color: A.muted });
  var vc = chip(disc, 0, 30, "Domain verified", "success", { h: 24, size: 10.5 });
  vc.x = 400 - 14 - vc.width;

  txt(root, "We found your workspace. Continue to sign in with Okta.", 160, 422, { size: 12, color: A.muted });
  button(root, 160, 450, 400, 48, "Continue with Okta", "primary", { rightIcon: "arrowRight" });
  dividerLabel(root, 360, 514, 400, "or");
  button(root, 160, 546, 400, 48, "Sign in with email instead", "secondary", { leftIcon: "mail" });
  var c = callout(root, 160, 614, 400, 96, {
    icon: "info",
    title: "Don't see your company?",
    text: "Ask your workspace admin to verify your domain in Settings. You can still sign in with email and password.",
    textH: 40
  });
  footerSplit(root);

  /* Right enterprise panel */
  panelEyebrow(p, "ENTERPRISE READY", 104);
  panelTitle(p, "Single sign-on for your whole team.", 124, 560);
  panelBody(p, "Connect Okta, Entra ID, or Google Workspace. SCIM keeps members in sync.", 176, 500);

  var fc = frame(p, "Enterprise features", 64, 252, 592, 244, { fill: A.card, stroke: "#1F1F1F", r: 14 });
  var feats = [
    "Works with Okta, Entra ID, and Google Workspace",
    "SCIM user provisioning",
    "Domain verification & auto-enrollment",
    "Audit log export to your SIEM",
    "EU or US data residency"
  ];
  for (var f = 0; f < feats.length; f++) {
    icon(fc, "checkCircle", 22, 24 + f * 44, 18, A.success);
    txt(fc, feats[f], 50, 24 + f * 44, { size: 13.5, color: A.ink });
  }

  panelEyebrow(p, "WORKS WITH YOUR IDENTITY PROVIDER", 528);
  var px = 64;
  var idps = ["Okta", "Microsoft Entra ID", "Google Workspace", "OneLogin"];
  for (var d = 0; d < idps.length; d++) {
    var ip = pill(p, px, 554, idps[d], { h: 34, fill: A.card, stroke: A.strong });
    px += ip.width + 8;
  }

  var comp = callout(p, 64, 620, 592, 108, {
    icon: "shield",
    iconColor: A.ink2,
    title: "Security & compliance",
    text: "SOC 2 Type II · ISO 27001 · GDPR. HIPAA BAA and custom DPAs are available on the Scale plan.",
    textH: 36
  });
  txt(p, "Average SSO setup time: 12 minutes. Test sign-in before enforcing for everyone.", 64, 760, { size: 12, color: A.muted, w: 540, h: 36, lh: 18 });
  return root;
}

/* ============================ CD-004 · Verify your email =========================== */
function build004() {
  var root = makeScreen(authPage, "CD-004 · Verify your email", 3);
  brandLockup(root, 56, 40);
  helperTop(root, "Wrong email?", "Use a different one");
  centeredBackdrop(root);

  tileIcon(root, 692, 166, 56, "mail", { fill: A.card, stroke: A.strong, iconSize: 24, color: A.ink, r: 16 });
  txt(root, "Check your inbox", 500, 248, { size: 32, style: "Semi Bold", color: A.ink, ls: -0.6, w: 440, align: "CENTER" });
  txt(root, "Enter the 6-digit code we sent to", 500, 302, { size: 14, color: A.ink2, w: 440, align: "CENTER" });
  txt(root, "alex@northwind.dev", 500, 324, { size: 15, style: "Semi Bold", color: A.ink, w: 440, align: "CENTER" });
  txt(root, "It expires in 10 minutes.", 500, 352, { size: 14, color: A.ink2, w: 440, align: "CENTER" });

  otpRow(root, 720, 402, ["4", "8", "2", "9", "1", "7"], 5, {});
  richLine(root, 720, 488, [
    { t: "Didn't get it?  ", color: A.muted },
    { t: "Resend code in 0:24", color: A.ink2, style: "Medium" }
  ], 13);
  button(root, 500, 530, 440, 48, "Verify email", "primary");
  richLine(root, 720, 596, [
    { t: "Remembered your password?  ", color: A.muted },
    { t: "Sign in", color: A.ink2, style: "Medium", underline: true }
  ], 13);
  callout(root, 500, 642, 440, 76, {
    icon: "info",
    text: "Codes can take up to 60 seconds. Check spam before resending.",
    textH: 36
  });
  footerCentered(root);
  return root;
}

/* ============================ CD-005 · Reset password =========================== */
function build005() {
  var root = makeScreen(authPage, "CD-005 · Reset password", 4);
  brandLockup(root, 56, 40);
  var p = splitPanel(root);
  helperTop(root, "Remembered your password?", "Back to sign in");

  eyebrow(root, 160, 104, "ACCOUNT RECOVERY");
  h1(root, 160, 124, "Reset your password");
  sub(root, 160, 176, "Enter the email you use for Cadelora and we'll send you a link to choose a new password.", 400, 44);

  fieldLabel(root, 160, 240, 400, "Work email");
  inputField(root, 160, 262, 400, "alex@northwind.dev", { name: "Input · Work email (focused)", focus: true });
  txt(root, "We'll send the link to this address. It expires in 30 minutes.", 160, 320, { size: 12, color: A.muted });
  button(root, 160, 360, 400, 48, "Send reset link", "primary", { leftIcon: "mail" });
  richLine(root, 360, 430, [
    { t: "Remembered your password?  ", color: A.muted },
    { t: "Sign in", color: A.ink2, style: "Medium", underline: true }
  ], 13);

  var c = callout(root, 160, 478, 400, 122, {
    icon: "shield",
    title: "Does your team use SSO?",
    text: "If northwind.dev is managed by an identity provider, passwords are handled there. Contact your admin or sign in with SSO.",
    textH: 54
  });
  var cl = txt(c, "Go to SSO sign in →", 42, 94, { size: 12, style: "Medium", color: A.ink2 });
  cl.textDecoration = "UNDERLINE";
  footerSplit(root);

  /* Right panel */
  panelEyebrow(p, "WHAT TO EXPECT", 104);
  panelTitle(p, "We'll email you a one-time link.", 124, 560);
  panelBody(p, "For your security, the link works once and signs out every other session.", 176, 500);

  var steps = [
    ["Open the email", "We'll send it from security@cadelora.com within a few seconds."],
    ["Choose a new password", "Use at least 12 characters with a mix of letters, numbers, and symbols."],
    ["Sign back in", "Every other session is signed out automatically."]
  ];
  for (var s = 0; s < steps.length; s++) {
    var sy = 296 + s * 70;
    var sc = frame(p, "Step " + (s + 1), 64, sy, 28, 28, { fill: A.card, stroke: A.strong, r: 99 });
    ctxt(sc, String(s + 1), 0, 0, 28, 28, { size: 12, style: "Semi Bold", color: A.ink2 });
    txt(p, steps[s][0], 108, sy - 2, { size: 14, style: "Semi Bold", color: A.ink });
    txt(p, steps[s][1], 108, sy + 20, { size: 13, color: A.ink2, lh: 20, w: 480, h: 40 });
  }

  var mailCard = frame(p, "Email preview", 64, 532, 592, 232, { fill: A.card, stroke: "#1F1F1F", r: 14 });
  tileIcon(mailCard, 20, 16, 30, "mail", { fill: "#141414", stroke: A.strong, iconSize: 16, color: A.ink2, r: 8 });
  txt(mailCard, "Cadelora", 60, 14, { size: 12, style: "Semi Bold", color: A.ink });
  txt(mailCard, "security@cadelora.com", 60, 30, { size: 11, color: A.muted, mono: true });
  frame(mailCard, "hairline", 0, 62, 592, 1, { fill: A.hair });
  txt(mailCard, "Reset your Cadelora password", 24, 80, { size: 16, style: "Semi Bold", color: A.ink });
  txt(mailCard, "Hi Alex — we received a request to reset your password. Click below to choose a new one.", 24, 110, { size: 13, color: A.ink2, lh: 20, w: 500, h: 44 });
  var mb = frame(mailCard, "Email CTA", 24, 166, 190, 40, { fill: A.ink, r: 8 });
  ctxt(mb, "Choose new password", 0, 0, 190, 40, { size: 13, style: "Semi Bold", color: "#0A0A0A" });
  txt(mailCard, "This link expires in 30 minutes.", 232, 178, { size: 12, color: A.muted });
  txt(mailCard, "If you didn't request this, you can safely ignore this email.", 24, 216, { size: 11.5, color: A.muted });
  return root;
}

build001(); build002(); build003(); build004(); build005();
return "Built CD-001..CD-005 on page '" + authPage.name + "', children=" + authPage.children.length;
