/* Flow 01 auth — screens CD-006 … CD-010 */
var authPage = figma.root.children.find(function (p) { return p.name === "03 - Flow 01: Auth, SSO, MFA & Onboarding"; });
await figma.setCurrentPageAsync(authPage);
var REMOVE_2 = ["CD-006", "CD-007", "CD-008", "CD-009", "CD-010"];
for (var ri = authPage.children.length - 1; ri >= 0; ri--) {
  for (var rj = 0; rj < REMOVE_2.length; rj++) {
    if (authPage.children[ri].name.indexOf(REMOVE_2[rj]) === 0) { authPage.children[ri].remove(); break; }
  }
}

function roleSelect(parent, x, y, w, label) {
  var f = frame(parent, "Select · Role", x, y, w, 48, { fill: A.panel, stroke: A.inputBorder, r: 10 });
  var t = txt(f, label, 12, 0, { size: 13, style: "Medium", color: A.ink });
  t.y = Math.round((48 - t.height) / 2);
  icon(f, "chevronDown", w - 12 - 14, 17, 14, A.muted);
  return f;
}

/* ============================ CD-006 · Two-factor authentication =========================== */
function build006() {
  var root = makeScreen(authPage, "CD-006 · Two-factor authentication", 5);
  brandLockup(root, 56, 40);
  helperTop(root, "Signing in as alex@northwind.dev", "Sign out");
  centeredBackdrop(root);

  tileIcon(root, 692, 150, 56, "shield", { fill: A.card, stroke: A.strong, iconSize: 26, color: A.ink, r: 16 });
  txt(root, "Two-factor authentication", 360, 232, { size: 32, style: "Semi Bold", color: A.ink, ls: -0.6, w: 720, align: "CENTER" });
  txt(root, "Enter the 6-digit code from your authenticator app for alex@northwind.dev.", 500, 284, { size: 14, color: A.ink2, lh: 22, w: 440, h: 44, align: "CENTER" });

  otpRow(root, 720, 352, ["6", "4", "9", "2", "0", "8"], 5, {});
  txt(root, "Codes refresh every 30 seconds.", 500, 436, { size: 12, color: A.muted, w: 440, align: "CENTER" });
  button(root, 500, 476, 440, 48, "Verify and sign in", "primary");
  button(root, 500, 536, 440, 48, "Use a passkey instead", "secondary", { leftIcon: "key" });
  richLine(root, 720, 606, [
    { t: "Use a recovery code instead", color: A.ink2, style: "Medium", underline: true },
    { t: "   ·   ", color: A.muted },
    { t: "Lost your device?", color: A.ink2, style: "Medium", underline: true }
  ], 13);
  trustLine(root, 720, 654, "shield", "Two-factor authentication protects your workspace.");
  footerCentered(root);
  return root;
}

/* ============================ CD-007 · Add a passkey =========================== */
function build007() {
  var root = makeScreen(authPage, "CD-007 · Add a passkey", 6);
  brandLockup(root, 56, 40);
  var p = splitPanel(root);
  helperTop(root, "Signed in as alex@northwind.dev", "Skip for now");

  eyebrow(root, 160, 104, "SECURITY · OPTIONAL");
  h1(root, 160, 124, "Add a passkey");
  sub(root, 160, 176, "Sign in with Face ID, Touch ID, Windows Hello, or your device PIN instead of a password.", 400, 44);

  var dc = frame(root, "Device options", 160, 244, 400, 168, { fill: A.card, stroke: A.hair, r: 12 });
  var devs = [
    ["faceId", "Face ID", "This device"],
    ["fingerprint", "Touch ID", ""],
    ["key", "Security key", ""]
  ];
  for (var d = 0; d < devs.length; d++) {
    var ry = d * 56;
    tileIcon(dc, 12, ry + 12, 32, devs[d][0], { fill: "#141414", stroke: A.strong, iconSize: 17, color: A.ink2, r: 9 });
    txt(dc, devs[d][1], 56, ry + 18, { size: 13, style: "Medium", color: A.ink });
    if (devs[d][2]) {
      var c = chip(dc, 0, ry + 17, devs[d][2], "neutral", { h: 22, size: 10.5 });
      c.x = 400 - 12 - c.width;
    } else {
      icon(dc, "chevronRight", 400 - 12 - 16, ry + 20, 16, A.muted);
    }
    if (d < devs.length - 1) { frame(dc, "divider", 0, ry + 56, 400, 1, { fill: A.hair }); }
  }

  button(root, 160, 436, 400, 48, "Create a passkey", "primary", { leftIcon: "key" });
  button(root, 160, 492, 400, 48, "Not now", "secondary");
  richLine(root, 360, 554, [
    { t: "Don't ask again on this device", color: A.muted, underline: true }
  ], 12);
  icon(root, "lock", 160, 600, 14, A.muted);
  txt(root, "Cadelora stores only your public key. You can remove passkeys anytime in Settings → Security.", 180, 596, { size: 12, color: A.muted, lh: 18, w: 380, h: 36 });
  footerSplit(root);

  /* Right panel */
  panelEyebrow(p, "PASSKEYS", 104);
  panelTitle(p, "Sign in with your device.", 124, 560);
  panelBody(p, "Use Face ID, Touch ID, or Windows Hello instead of a password. Your private key stays on your device.", 176, 500);

  ellipse(p, "Ring outer", 360 - 132, 320 - 132, 264, 264, { stroke: "#161616", sw: 1 });
  ellipse(p, "Ring mid", 360 - 92, 320 - 92, 184, 184, { stroke: "#1E1E1E", sw: 1 });
  ellipse(p, "Ring core", 360 - 48, 320 - 48, 96, 96, { fill: A.card, stroke: A.strong, sw: 1 });
  icon(p, "key", 360 - 18, 320 - 18, 36, A.ink);
  ellipse(p, "Orbit dot 1", 360 + 90, 320 - 96, 9, 9, { fill: A.ink });
  ellipse(p, "Orbit dot 2", 360 - 132, 320 - 3, 7, 7, { fill: "#3A3A3A" });
  ellipse(p, "Orbit dot 3", 360 + 62, 320 + 62, 8, 8, { fill: A.success });

  panelEyebrow(p, "HOW IT WORKS", 492);
  var steps = [
    ["Your device creates a key pair", "One public key for Cadelora, one private key that stays on your device."],
    ["You approve with Face ID or Touch ID", "No password to remember or type."],
    ["Cadelora verifies the signature", "Sign-in finishes in under a second."]
  ];
  for (var s = 0; s < steps.length; s++) {
    var sy = 520 + s * 64;
    var sc = frame(p, "Step " + (s + 1), 64, sy, 24, 24, { fill: A.card, stroke: A.strong, r: 99 });
    ctxt(sc, String(s + 1), 0, 0, 24, 24, { size: 11, style: "Semi Bold", color: A.ink2 });
    txt(p, steps[s][0], 100, sy - 3, { size: 13.5, style: "Semi Bold", color: A.ink });
    txt(p, steps[s][1], 100, sy + 16, { size: 12.5, color: A.ink2, lh: 18, w: 500, h: 36 });
  }

  panelEyebrow(p, "WORKS WITH", 726);
  var px = 64;
  var items = ["iCloud Keychain", "Google Password Manager", "1Password", "YubiKey"];
  for (var i = 0; i < items.length; i++) {
    var pf = pill(p, px, 752, items[i], { h: 32, fill: A.card, stroke: A.strong });
    px += pf.width + 8;
  }
  return root;
}

/* ============================ CD-008 · Recovery codes =========================== */
function build008() {
  var root = makeScreen(authPage, "CD-008 · Recovery codes", 7);
  brandLockup(root, 56, 40);
  var p = splitPanel(root);
  helperTop(root, "2FA setup · Step 2 of 2", "Sign out");

  eyebrow(root, 160, 104, "RECOVERY CODES");
  h1(root, 160, 124, "Save your recovery codes");
  sub(root, 160, 176, "If you lose your authenticator, each code lets you sign in once. This is the only time they're shown.", 400, 44);

  var cc = frame(root, "Recovery codes", 160, 240, 400, 232, { fill: A.panel, stroke: A.strong, r: 12 });
  txt(cc, "Cadelora · alex@northwind.dev", 20, 16, { size: 11, color: A.muted, mono: true });
  var dt = txt(cc, "Dec 16, 2026", 0, 16, { size: 11, color: A.muted, mono: true });
  dt.x = 380 - dt.width;
  frame(cc, "hairline", 20, 44, 360, 1, { fill: A.hair });
  var codes = [
    ["4F7K-92QD", "8M2X-71LP"],
    ["Q3R9-64VT", "J7N2-85HZ"],
    ["W6P4-39CK", "B9T5-27XR"],
    ["M2V8-63DF", "Z4H7-51NQ"],
    ["C8L3-96GY", "K5S2-74WP"]
  ];
  for (var r = 0; r < codes.length; r++) {
    txt(cc, codes[r][0], 24, 58 + r * 32, { size: 15, style: "Medium", color: A.ink, mono: true, ls: 0.4 });
    txt(cc, codes[r][1], 208, 58 + r * 32, { size: 15, style: "Medium", color: A.ink, mono: true, ls: 0.4 });
  }

  button(root, 160, 484, 128, 44, "Copy", "secondary", { leftIcon: "copy", size: 13 });
  button(root, 296, 484, 128, 44, "Download", "secondary", { leftIcon: "download", size: 13 });
  button(root, 432, 484, 128, 44, "Print", "secondary", { leftIcon: "printer", size: 13 });

  var warn = frame(root, "Warning", 160, 540, 400, 68, { fill: "#14110A", stroke: "#3A2F14", r: 10 });
  icon(warn, "alert", 12, 15, 16, A.retry);
  txt(warn, "Each code works once. If you run out, generate new codes in Settings → Security.", 38, 12, { size: 12, color: A.ink2, lh: 18, w: 348, h: 44 });

  button(root, 160, 628, 400, 48, "I've saved my codes", "primary", { leftIcon: "check" });
  richLine(root, 360, 694, [{ t: "Generate new codes", color: A.ink2, style: "Medium", underline: true }], 12);
  footerSplit(root);

  /* Right panel */
  panelEyebrow(p, "KEEP THEM SAFE", 104);
  panelTitle(p, "Save your recovery codes.", 124, 560);
  panelBody(p, "Each code works once if you lose your authenticator. Store them offline and private.", 176, 520);

  var stores = [
    ["lock", "Password manager", "Save them in 1Password, Bitwarden, or your browser's built-in vault."],
    ["printer", "Printed copy", "Keep a printout in a locked drawer or a home safe."],
    ["device", "Offline backup", "An encrypted drive that isn't connected to the internet."]
  ];
  for (var s = 0; s < stores.length; s++) {
    var sy = 252 + s * 78;
    tileIcon(p, 64, sy, 40, stores[s][0], { fill: A.card, stroke: A.strong, iconSize: 18, color: A.ink2, r: 11 });
    txt(p, stores[s][1], 120, sy - 1, { size: 14, style: "Semi Bold", color: A.ink });
    txt(p, stores[s][2], 120, sy + 21, { size: 13, color: A.ink2, lh: 20, w: 470, h: 40 });
  }

  var wc = frame(p, "Never share", 64, 512, 592, 112, { fill: "#14110A", stroke: "#3A2F14", r: 14 });
  icon(wc, "shield", 24, 24, 20, A.retry);
  txt(wc, "Cadelora will never ask for a code", 56, 22, { size: 14, style: "Semi Bold", color: A.ink });
  txt(wc, "Support can't see or reset your codes. If someone asks you for one, it's a phishing attempt.", 56, 46, { size: 13, color: A.ink2, lh: 20, w: 500, h: 44 });

  var done = chip(p, 64, 660, "2FA setup · 2 of 2 complete", "success", { h: 28, size: 11 });
  txt(p, "Your authenticator is now protecting alex@northwind.dev.", 64, 702, { size: 12, color: A.muted });
  return root;
}

/* ============================ CD-009 · Create your workspace =========================== */
function build009() {
  var root = makeScreen(authPage, "CD-009 · Create your workspace", 8);
  brandLockup(root, 56, 40);
  var p = splitPanel(root);
  helperTop(root, "Signed in as alex@northwind.dev", "Switch account");

  eyebrow(root, 160, 104, "STEP 3 OF 5 · WORKSPACE");
  h1(root, 160, 124, "Create your workspace");
  sub(root, 160, 176, "Workspaces hold your runs, queues, API keys, and team. You can rename it or add more later.", 400, 44);

  fieldLabel(root, 160, 236, 400, "Workspace name");
  inputField(root, 160, 258, 400, "Northwind Labs", { name: "Input · Workspace name", leadingTile: "N" });
  fieldLabel(root, 160, 326, 400, "Workspace URL");
  inputField(root, 160, 348, 400, "northwind-labs", { name: "Input · Workspace URL", prefix: "cadelora.dev/", suffix: { text: "Available", color: A.success, icon: "check" } });
  txt(root, "Only lowercase letters, numbers, and hyphens.", 160, 404, { size: 12, color: A.muted });

  fieldLabel(root, 160, 440, 400, "Data region");
  var us = frame(root, "Region · United States (selected)", 160, 462, 196, 80, { fill: A.card, stroke: A.ink, sw: 1.5, r: 12 });
  ellipse(us, "Radio", 16, 17, 18, 18, { fill: A.card, stroke: A.ink, sw: 1.5 });
  ellipse(us, "Radio dot", 21, 22, 8, 8, { fill: A.ink });
  txt(us, "United States", 42, 14, { size: 13, style: "Semi Bold", color: A.ink });
  txt(us, "us-east · Virginia", 42, 36, { size: 12, color: A.muted });

  var eu = frame(root, "Region · European Union", 364, 462, 196, 80, { fill: A.card, stroke: A.strong, r: 12 });
  ellipse(eu, "Radio", 16, 17, 18, 18, { fill: A.card, stroke: A.inputBorder, sw: 1.5 });
  txt(eu, "European Union", 42, 14, { size: 13, style: "Semi Bold", color: A.ink });
  txt(eu, "eu-central · Frankfurt", 42, 36, { size: 12, color: A.muted });

  icon(root, "lock", 160, 558, 14, A.muted);
  txt(root, "Your runs, logs, and payloads stay in this region. It can't be changed later.", 180, 554, { size: 12, color: A.muted, lh: 18, w: 380, h: 36 });

  button(root, 160, 614, 400, 48, "Create workspace", "primary", { rightIcon: "arrowRight" });
  richLine(root, 360, 678, [
    { t: "Signed in as alex@northwind.dev  ·  ", color: A.muted },
    { t: "Switch account", color: A.ink2, style: "Medium", underline: true }
  ], 12);
  footerSplit(root);

  /* Right panel */
  panelEyebrow(p, "WORKSPACE PREVIEW", 104);
  panelTitle(p, "Your workspace at a glance.", 124, 560);
  panelBody(p, "Runs, schedules, queues, and team settings live here.", 176, 500);

  var wc = frame(p, "Workspace preview", 64, 252, 592, 300, { fill: A.card, stroke: "#1F1F1F", r: 14 });
  var mono = frame(wc, "Monogram", 24, 24, 56, 56, { fill: "#141414", stroke: A.strong, r: 14 });
  ctxt(mono, "N", 0, 0, 56, 56, { size: 22, style: "Semi Bold", color: A.ink });
  txt(wc, "Northwind Labs", 96, 28, { size: 20, style: "Semi Bold", color: A.ink, ls: -0.3 });
  txt(wc, "cadelora.dev/northwind-labs", 96, 58, { size: 13, color: A.muted, mono: true });
  var rp = pill(wc, 24, 106, "US East · us-east-1", { icon: "server", h: 30, fill: "#111111", stroke: A.strong });
  pill(wc, 24 + rp.width + 8, 106, "14-day trial", { h: 30, fill: "#111111", stroke: A.strong });
  frame(wc, "hairline", 24, 152, 544, 1, { fill: A.hair });
  var rows = [
    ["runs", "Runs", "1,284 this month"],
    ["schedules", "Schedules", "9 active"],
    ["workers", "Workers", "14 connected"]
  ];
  for (var r = 0; r < rows.length; r++) {
    var ry = 170 + r * 42;
    icon(wc, rows[r][0], 24, ry, 18, A.muted);
    txt(wc, rows[r][1], 54, ry - 1, { size: 13, style: "Medium", color: A.ink });
    var rv = txt(wc, rows[r][2], 0, ry, { size: 12.5, color: A.muted });
    rv.x = 568 - rv.width;
  }

  txt(p, "Included on every workspace", 64, 588, { size: 13, style: "Semi Bold", color: A.ink });
  var inc = [
    "Unlimited projects and environments",
    "Fair-share queues, retries, and replays",
    "Replay any run from its original input",
    "14-day Scale trial — no card required"
  ];
  for (var i = 0; i < inc.length; i++) {
    icon(p, "check", 64, 624 + i * 32, 16, A.success);
    txt(p, inc[i], 90, 621 + i * 32, { size: 13, color: A.ink2 });
  }
  return root;
}

/* ============================ CD-010 · Invite teammates =========================== */
function build010() {
  var root = makeScreen(authPage, "CD-010 · Invite teammates", 9);
  brandLockup(root, 56, 40);
  var p = splitPanel(root);
  helperTop(root, "Workspace ready", "Go to dashboard");

  eyebrow(root, 160, 104, "STEP 4 OF 5 · TEAM");
  h1(root, 160, 124, "Invite your teammates");
  sub(root, 160, 176, "Share runs, schedules, and alerts with your team. They'll get an email with a link to join Northwind Labs.", 400, 44);

  txt(root, "EMAIL", 160, 240, { size: 11, style: "Semi Bold", color: A.muted, ls: 0.9 });
  txt(root, "ROLE", 436, 240, { size: 11, style: "Semi Bold", color: A.muted, ls: 0.9 });
  var invites = [
    ["maya@northwind.dev", "Admin"],
    ["jordan@northwind.dev", "Developer"],
    ["priya@northwind.dev", "Viewer"]
  ];
  for (var i = 0; i < invites.length; i++) {
    var ry = 262 + i * 56;
    inputField(root, 160, ry, 268, invites[i][0], { name: "Input · Invite email " + (i + 1), trailingIcon: "x" });
    roleSelect(root, 436, ry, 124, invites[i][1]);
  }
  icon(root, "plus", 160, 437, 14, A.ink2);
  txt(root, "Add another", 182, 434, { size: 13, style: "Medium", color: A.ink2 });

  button(root, 160, 478, 400, 48, "Send 3 invites", "primary", { rightIcon: "arrowRight" });
  button(root, 160, 538, 400, 40, "Skip for now", "ghost", { size: 13 });

  var lc = frame(root, "Invite link", 160, 596, 400, 64, { fill: A.card, stroke: A.hair, r: 12 });
  tileIcon(lc, 12, 16, 32, "link", { fill: "#141414", stroke: A.strong, iconSize: 16, color: A.ink2, r: 9 });
  txt(lc, "Share an invite link", 54, 12, { size: 13, style: "Semi Bold", color: A.ink });
  txt(lc, "Anyone with the link can request to join.", 54, 31, { size: 12, color: A.muted });
  button(lc, 400 - 12 - 62, 16, 62, 32, "Copy", "secondary", { size: 12 });

  txt(root, "Invites expire after 7 days. Manage them in Settings → Members.", 160, 676, { size: 12, color: A.muted });
  footerSplit(root);

  /* Right panel */
  panelEyebrow(p, "YOUR TEAM", 104);
  panelTitle(p, "Invite your team.", 124, 560);
  panelBody(p, "Teammates share runs, schedules, queues, and alerts. Roles decide who can deploy, replay, and manage billing.", 176, 500);

  var tc = frame(p, "Team roster", 64, 252, 592, 332, { fill: A.card, stroke: "#1F1F1F", r: 14 });
  txt(tc, "Northwind Labs", 24, 20, { size: 15, style: "Semi Bold", color: A.ink });
  var cnt = txt(tc, "4 members · 3 invited", 0, 22, { size: 12, color: A.muted });
  cnt.x = 568 - cnt.width;
  frame(tc, "hairline", 0, 56, 592, 1, { fill: A.hair });
  var team = [
    ["MC", "Maya Chen", "maya@northwind.dev", "Admin", "Active", "success"],
    ["AS", "Alex Smith", "alex@northwind.dev", "Owner", "You", "neutral"],
    ["JD", "Jordan Diaz", "jordan@northwind.dev", "Developer", "Invited", "retry"],
    ["PR", "Priya Raman", "priya@northwind.dev", "Viewer", "Invited", "retry"]
  ];
  for (var t = 0; t < team.length; t++) {
    var ty = 66 + t * 62;
    avatar(tc, 24, ty + 12, 36, team[t][0]);
    txt(tc, team[t][1], 74, ty + 10, { size: 14, style: "Medium", color: A.ink });
    txt(tc, team[t][2], 74, ty + 30, { size: 12, color: A.muted });
    var role = txt(tc, team[t][3], 0, ty + 21, { size: 12, color: A.ink2 });
    role.x = 468 - role.width;
    var st = chip(tc, 0, ty + 19, team[t][4], team[t][5], { h: 24, size: 10.5 });
    st.x = 568 - st.width;
    if (t < team.length - 1) { frame(tc, "divider", 24, ty + 62, 544, 1, { fill: A.hair }); }
  }

  var il = frame(p, "Invite link card", 64, 608, 592, 96, { fill: A.card, stroke: "#1F1F1F", r: 14 });
  txt(il, "Invite link", 24, 16, { size: 13, style: "Semi Bold", color: A.ink });
  txt(il, "cadelora.dev/join/northwind-8fk2", 24, 42, { size: 13, color: A.ink2, mono: true });
  var ex = chip(il, 0, 14, "Expires in 7 days", "retry", { h: 24, size: 10.5 });
  ex.x = 568 - ex.width;
  button(il, 568 - 92, 48, 92, 32, "Copy link", "secondary", { size: 12 });

  icon(p, "info", 64, 736, 14, A.muted);
  txt(p, "Seats are unlimited during your 14-day trial. Roles can be changed anytime in Settings → Members.", 86, 732, { size: 12, color: A.muted, lh: 18, w: 540, h: 36 });
  return root;
}

build006(); build007(); build008(); build009(); build010();
return "Built CD-006..CD-010 on page '" + authPage.name + "', children=" + authPage.children.length;
