// ================= BATCH 2: CD-160, CD-161 =================
var BATCH2 = [
  'CD-160 · Batch — Replay failed only',
  'CD-161 · Settings — AI access'
];

function build160(page) {
  var f = newScreen(page, BATCH2[0], 3000);

  // Background: batch detail
  sidebar(f, 'Batches');
  topbar(f, ['Acme Production', 'Batches', 'November invoices']);
  svgIcon(f, 'arrow-left', 236, 67, 13, C.ink2);
  var bt = T(f, 256, 64, 'Batches', { size: 12, fw: 'm', color: C.ink2 });
  T(f, 256 + bt.width + 10, 64, '/', { size: 12, color: C.hair });
  T(f, 256 + bt.width + 20, 64, 'November invoices', { size: 12, color: C.muted });
  var title = T(f, 236, 88, 'November invoices', { size: 20, fw: 'b', color: C.ink, ls: -0.3 });
  chip(f, 236 + Math.round(title.width) + 12, 91, 'Complete with failures', C.retry, 'alert-triangle', { h: 24, size: 11 });
  T(f, 236, 116, '1,000 runs · Task invoice.render · Queue invoices · Finished 42m ago', { size: 11.5, color: C.muted });
  rightActions(f, [
    { label: 'Export results', v: 'secondary', icon: 'download', w: 132 },
    { label: 'Replay 5 failed runs', v: 'primary', icon: 'replay', w: 180 }
  ], 88);

  var metrics = [
    ['TOTAL RUNS', '1,000', 'Started Nov 28, 08:12 UTC'],
    ['SUCCEEDED', '988', 'Results are kept'],
    ['FAILED', '5', 'Listed separately below'],
    ['CANCELLED', '7', 'Stopped by a person'],
    ['DURATION', '2h 14m', '08:12 to 10:26 UTC']
  ];
  for (var i = 0; i < metrics.length; i++) {
    statTile(f, 236 + i * 236, 160, 224, 72, metrics[i][0], metrics[i][1], metrics[i][2], metrics[i][0] === 'FAILED' ? C.failed : C.ink);
  }

  // Failed items table
  var tc = cardBox(f, 'Failed items', 236, 248, 760, 368);
  T(tc, 20, 14, 'Failed items', { size: 13, fw: 'sb', color: C.ink });
  T(tc, 20, 33, '5 runs didn\'t finish. Succeeded runs are not shown here.', { size: 10.5, color: C.muted });
  rect(tc, 0, 56, 760, 34, C.sunken);
  eyebrow(tc, 'RUN', 20, 67);
  eyebrow(tc, 'CUSTOMER', 160, 67);
  eyebrow(tc, 'WHY IT FAILED', 340, 67);
  eyebrow(tc, 'ATTEMPTS', 650, 67);
  var rows = [
    ['run_9c4a…2f18', 'Acme Production', 'Input was missing a billing email', '3 of 3'],
    ['run_7b2e…8d41', 'Northwind Labs', 'Customer record was not found', '3 of 3'],
    ['run_4f6a…1c93', 'Globex GmbH', 'Invoice total didn\'t match the line items', '3 of 3'],
    ['run_2d8c…6e57', 'Initech', 'Renderer timed out after 38s', '3 of 3'],
    ['run_5a1b…9f02', 'Acme Staging', 'Input file was not a valid PDF', '3 of 3']
  ];
  for (var r = 0; r < rows.length; r++) {
    var y = 90 + r * 48;
    T(tc, 20, y, rows[r][0], { size: 11, mono: true, color: C.ink, h: 48 });
    T(tc, 160, y, rows[r][1], { size: 11.5, color: C.ink2, h: 48 });
    T(tc, 340, y, rows[r][2], { size: 11, color: C.ink2, w: 300, h: 48 });
    T(tc, 650, y, rows[r][3], { size: 10.5, mono: true, color: C.muted, h: 48 });
    if (r < rows.length - 1) hline(tc, 0, y + 48, 760);
  }
  hline(tc, 0, 330, 760);
  T(tc, 20, 330, '5 failed runs · Showing 1–5 of 5', { size: 10.5, color: C.muted, h: 38 });
  T(tc, 236, 330, 'Succeeded runs: 988', { size: 10.5, color: C.muted, w: 760 - 20, h: 38, align: 'RIGHT' });

  // Right: what happens next
  var nx = cardBox(f, 'Replay failed only', 1020, 248, 392, 196);
  T(nx, 16, 14, 'Replay failed only', { size: 12.5, fw: 'sb', color: C.ink });
  T(nx, 16, 38, 'Replaying creates 5 new runs from the original inputs. The 988 succeeded runs are kept and won\'t run again.', { size: 11, color: C.ink2, w: 360, lh: 16 });
  hline(nx, 16, 120, 360);
  svgIcon(nx, 'alert-triangle', 16, 134, 14, C.retry);
  T(nx, 38, 132, '4 of 5 failures came from bad input. Fix those inputs first, or the replay will fail again.', { size: 10.5, color: C.ink2, w: 338, lh: 15 });

  // Right: export results
  var ex = cardBox(f, 'Export results', 1020, 460, 392, 156);
  T(ex, 16, 14, 'Export results', { size: 12.5, fw: 'sb', color: C.ink });
  T(ex, 16, 38, 'Download one row per run, with status, attempts, and the error message.', { size: 11, color: C.ink2, w: 360, lh: 16 });
  btn(ex, 16, 84, 'Export results (CSV)', { v: 'secondary', icon: 'download', w: 164, h: 32 });
  T(ex, 16, 128, 'Ready now · 1,000 rows · 184 KB', { size: 10, color: C.muted });

  T(f, 236, 846, 'Failed items stay available for export after the batch finishes.', { size: 10.5, color: C.muted });
  T(f, 236, 846, 'View batch history →', { size: 10.5, fw: 'm', color: C.ink, w: 1176, align: 'RIGHT' });

  // Modal
  scrim(f, 0.72);
  var m = modalBox(f, 330, 90, 780, 720, 'Modal — Replay 5 failed runs');
  eyebrow(m, 'REPLAY · 5 FAILED RUNS', 28, 22);
  iconBtn(m, 780 - 24 - 28, 18, 28, 'x', C.ink2);
  T(m, 28, 40, 'Replay 5 failed runs', { size: 19, fw: 'b', color: C.ink, ls: -0.2 });
  T(m, 28, 70, 'Creates 5 new runs from the original inputs. The 988 succeeded runs won\'t run again.', { size: 11.5, color: C.muted, w: 700, lh: 16 });
  hline(m, 0, 102, 780);

  // Warning
  var wc = card(m, 28, 118, 724, 56, { fill: mix(C.retry, C.card, 0.08), border: mix(C.retry, C.card, 0.28), r: 9 });
  svgIcon(wc, 'alert-triangle', 14, 19, 16, C.retry);
  T(wc, 40, 10, 'Fix bad inputs before replaying', { size: 11.5, fw: 'sb', color: C.ink });
  T(wc, 40, 28, '4 of 5 failures came from bad input. Replaying without fixing them will fail again.', { size: 10.5, color: C.ink2, w: 520, lh: 15 });
  T(wc, 0, 0, 'View failed inputs →', { size: 10.5, fw: 'm', color: C.ink, w: 724 - 14, h: 56, align: 'RIGHT' });

  // List
  eyebrow(m, '5 FAILED RUNS', 28, 190);
  T(m, 0, 190, '5 selected', { size: 10.5, color: C.muted, w: 780 - 28, align: 'RIGHT' });
  var lc = card(m, 28, 208, 724, 270, { fill: C.sunken, border: C.hair, r: 9 });
  var items = [
    ['run_9c4a…2f18', 'Acme Production', 'Missing billing email', '3 attempts'],
    ['run_7b2e…8d41', 'Northwind Labs', 'Customer record not found', '3 attempts'],
    ['run_4f6a…1c93', 'Globex GmbH', 'Invoice total didn\'t match', '3 attempts'],
    ['run_2d8c…6e57', 'Initech', 'Renderer timed out after 38s', '3 attempts'],
    ['run_5a1b…9f02', 'Acme Staging', 'Input file was not a valid PDF', '3 attempts']
  ];
  for (var k = 0; k < items.length; k++) {
    var iy = k * 54;
    checkbox(lc, 14, iy + 18, true);
    T(lc, 44, iy + 10, items[k][0], { size: 11, mono: true, color: C.ink, lh: 15 });
    T(lc, 44, iy + 27, items[k][1], { size: 10.5, color: C.muted, lh: 14 });
    T(lc, 250, iy + 19, items[k][2], { size: 11, color: C.ink2, w: 320, lh: 15 });
    T(lc, 0, iy + 19, items[k][3], { size: 10, color: C.muted, w: 724 - 16, align: 'RIGHT' });
    if (k < items.length - 1) hline(lc, 0, iy + 54, 724);
  }

  // Options
  eyebrow(m, 'OPTIONS', 28, 494);
  var oc = card(m, 28, 512, 724, 76, { fill: C.sunken, border: C.hair, r: 9 });
  T(oc, 14, 10, 'Task version', { size: 10, color: C.muted });
  segmented(oc, 14, 28, 210, 28, ['Current · v12', 'Batch · v11'], 0, { size: 10 });
  T(oc, 250, 10, 'Queue', { size: 10, color: C.muted });
  T(oc, 250, 30, 'invoices (same queue)', { size: 11, fw: 'm', color: C.ink });
  T(oc, 490, 10, 'Max attempts', { size: 10, color: C.muted });
  T(oc, 490, 30, '3 attempts', { size: 11, fw: 'm', color: C.ink });

  // Info line
  svgIcon(m, 'check-circle', 28, 606, 14, C.success);
  T(m, 50, 604, 'Succeeded runs are kept. Their results and files won\'t change.', { size: 10.5, color: C.ink2 });

  // Footer
  hline(m, 0, 636, 780);
  T(m, 28, 654, '5 runs selected · 988 succeeded runs skipped', { size: 10.5, color: C.muted, h: 36 });
  btn(m, 780 - 28 - 190 - 8 - 84, 650, 'Cancel', { v: 'secondary', w: 84, h: 36 });
  btn(m, 780 - 28 - 190, 650, 'Replay 5 failed runs', { v: 'primary', w: 190, h: 36 });
}

function build161(page) {
  var f = newScreen(page, BATCH2[1], 4500);
  sidebar(f, 'Settings');
  topbar(f, ['Acme Production', 'Settings', 'AI access']);
  screenHeader(f, 'AI access', 'Apps and agents that can act in Acme Production. Each connection has its own permissions.', [
    { label: 'View audit log', v: 'secondary', icon: 'file-text', w: 136 },
    { label: 'Add connection', v: 'primary', icon: 'plus', w: 152 }
  ]);
  settingsTabs(f, 'AI access', 120);

  // Connected apps table
  var tc = cardBox(f, 'Connected AI apps', 236, 168, 1176, 416);
  T(tc, 20, 14, 'Connected apps', { size: 13, fw: 'sb', color: C.ink });
  T(tc, 20, 33, 'Each app has its own permissions. Revoking access takes effect immediately.', { size: 10.5, color: C.muted });
  var pc = chip(tc, 0, 17, '1 waiting for approval', C.retry, 'clock', { h: 22, size: 10 });
  pc.x = 1176 - 20 - pc.width;
  T(tc, 0, 20, '5 connected · 2 read only', { size: 10.5, color: C.muted, w: 1176 - 20 - pc.width - 18, align: 'RIGHT' });
  rect(tc, 0, 56, 1176, 34, C.sunken);
  eyebrow(tc, 'APP', 20, 67);
  eyebrow(tc, 'PERMISSIONS', 210, 67);
  eyebrow(tc, 'POLICY', 640, 67);
  eyebrow(tc, 'LAST USED', 840, 67);
  eyebrow(tc, 'ACCESS', 1080, 67);

  var apps = [
    ['CL', 'Claude', 'Claude Desktop · claude.ai', 'Can view runs, logs, and queues. Can replay runs with approval. Can\'t change billing or delete data.', 'Ask before changes', C.running, 'shield', '2 min ago'],
    ['GP', 'ChatGPT', 'ChatGPT · chatgpt.com', 'Can view runs and usage. Can\'t make changes.', 'Read only', C.ink2, 'eye', '1h ago'],
    ['CX', 'Codex', 'Codex CLI · acme-macbook', 'Can view runs, logs, and queues. Can start runs and replay runs. Can\'t change billing or delete data.', 'Trusted', C.success, 'check-circle', '18m ago'],
    ['CU', 'Cursor', 'Cursor · acme-macbook', 'Can view runs and logs. Can replay runs with approval.', 'Strict approvals', C.retry, 'lock', 'Yesterday'],
    ['GM', 'Gemini', 'Gemini · gemini.google.com', 'Can view runs and usage. Can\'t make changes.', 'Read only', C.ink2, 'eye', '3 days ago']
  ];
  for (var i = 0; i < apps.length; i++) {
    var a = apps[i];
    var y = 90 + i * 58;
    avatar(tc, 20, y + 15, a[0], 28, { size: 9.5 });
    T(tc, 64, y + 10, a[1], { size: 12, fw: 'sb', color: C.ink, lh: 16 });
    T(tc, 64, y + 28, a[2], { size: 10, color: C.muted, lh: 14 });
    T(tc, 210, y + 10, a[3], { size: 10.5, color: C.ink2, w: 410, lh: 15 });
    chip(tc, 640, y + 18, a[4], a[5], a[6], { h: 22, size: 10 });
    T(tc, 840, y, a[7], { size: 10.5, color: C.muted, h: 58 });
    btn(tc, 1080, y + 15, 'Revoke', { v: 'secondary', w: 72, h: 28, size: 11 });
    if (i < apps.length - 1) hline(tc, 0, y + 58, 1176);
  }
  hline(tc, 0, 380, 1176);
  T(tc, 20, 380, 'Every action is recorded in the audit log, including denied and expired requests.', { size: 10.5, color: C.muted, h: 36 });
  T(tc, 236, 380, 'View recent actions →', { size: 10.5, fw: 'm', color: C.ink, w: 1176 - 20, h: 36, align: 'RIGHT' });

  // Policy modes
  var pm = cardBox(f, 'Policy modes', 236, 600, 700, 228);
  T(pm, 16, 14, 'Policy modes', { size: 12.5, fw: 'sb', color: C.ink });
  T(pm, 16, 33, 'Choose how much each app can do without asking.', { size: 10.5, color: C.muted });
  var modes = [
    ['Read only', C.ink2, 'eye', 'Can view runs and usage. Can\'t make changes.'],
    ['Ask before changes', C.running, 'shield', 'Safe actions run automatically. Changes that affect customers need approval.'],
    ['Strict approvals', C.retry, 'lock', 'Every action that changes data needs approval.'],
    ['Trusted', C.success, 'check-circle', 'Approved actions run without asking. Everything else still needs approval.']
  ];
  for (var m = 0; m < modes.length; m++) {
    var my = 64 + m * 40;
    chip(pm, 16, my + 6, modes[m][0], modes[m][1], modes[m][2], { h: 24, size: 10.5 });
    T(pm, 190, my + 9, modes[m][3], { size: 10.5, color: C.ink2, w: 490, lh: 15 });
  }

  // Advanced
  var ad = cardBox(f, 'Advanced connection details', 952, 600, 460, 228);
  eyebrow(ad, 'ADVANCED', 16, 16);
  T(ad, 16, 40, 'Connection endpoint', { size: 10.5, color: C.muted });
  var ep = card(ad, 16, 58, 428, 32, { fill: C.sunken, border: C.hair, r: 7 });
  T(ep, 10, 0, 'https://mcp.cadelora.dev/mcp', { size: 10.5, mono: true, color: C.ink2, h: 32 });
  svgIcon(ep, 'copy', 428 - 26, 9, 14, C.muted);
  T(ad, 16, 100, 'Apps connect through this endpoint. Each connection has its own permissions, and you can revoke it at any time.', { size: 10.5, color: C.muted, w: 428, lh: 15 });
  hline(ad, 16, 144, 428);
  T(ad, 16, 156, 'Pending request', { size: 10.5, fw: 'sb', color: C.ink });
  T(ad, 16, 174, 'Claude wants to replay run_66e2…1b4d. Expires in 4 min.', { size: 10.5, color: C.ink2, w: 330, lh: 15 });
  T(ad, 0, 170, 'Review →', { size: 10.5, fw: 'm', color: C.ink, w: 460 - 16, align: 'RIGHT' });

  // Footer
  T(f, 236, 846, 'Connections can only do what their policy allows. Revoking access takes effect immediately.', { size: 10.5, color: C.muted });
  T(f, 236, 846, 'View audit log →', { size: 10.5, fw: 'm', color: C.ink, w: 1176, align: 'RIGHT' });
}
