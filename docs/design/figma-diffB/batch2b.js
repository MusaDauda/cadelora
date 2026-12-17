// ================= BATCH 2B: CD-132, CD-133 =================
var BATCH2B = [
  'CD-132 · Replay wizard',
  'CD-133 · Replay lineage'
];

function paintRunDetailFailed(f) {
  sidebar(f, 'runs');
  topbar(f, ['Acme Production', 'Runs', 'run_66e2…1b4d']);
  icon(f, 'arrow-left', 236, 67, 13, C.ink2, 2);
  T(f, 'Runs', 256, 64, 12, 'Medium', C.ink2);
  T(f, '/', 294, 64, 12, 'Regular', C.strong);
  T(f, 'run_66e2…1b4d', 306, 64, 12, 'Regular', C.muted);
  chip(f, 236, 88, 'Failed', 'failed', 'x-circle');
  T(f, 'run_66e2…1b4d', 322, 92, 14, 'Mono', C.ink);
  chip(f, 476, 88, 'Final state — live watch ended', 'cancelled', 'minus-circle', { h: 24 });
  btnI(f, 1412 - 110, 86, 110, 32, 'Export logs', 'default', 'download');
  btn(f, 1412 - 110 - 10 - 76, 86, 76, 32, 'Replay', 'primary');
  T(f, 'Task generate_report  ·  Queue reports  ·  Attempt 5 of 5  ·  Failed 31m ago  ·  Worker w-05  ·  Trigger API', 236, 126, 11.5, 'Regular', C.muted);

  var stats = [
    ['CREATED', '10:09:02 UTC'], ['STARTED', '10:09:02 UTC'], ['FINISHED', '10:12:47 UTC'],
    ['DURATION', '3m 45s'], ['ATTEMPTS', '5 of 5'], ['FENCE EPOCH', '4']
  ];
  for (var i = 0; i < stats.length; i++) {
    var c = frame(f, 'Stat ' + stats[i][0], 236 + i * 138, 152, 130, 52, C.card, 8, C.hair, 1, true);
    T(c, stats[i][0], 12, 9, 9.5, 'Semi Bold', C.muted, { ls: 5 });
    T(c, stats[i][1], 12, 25, 12.5, 'Semi Bold', C.ink);
  }

  var ac = cardBox(f, 'Attempts', 236, 220, 820, 208);
  T(ac, 'Attempts', 16, 14, 12, 'Semi Bold', C.ink);
  T(ac, '5 attempts · 1.2k worker-min', 0, 15, 10.5, 'Regular', C.muted, { w: 820 - 16, h: 14, align: 'RIGHT' });
  var ats = [
    ['Attempt 5', 'Failed — renderer timed out', 'Timed out calling renderer after 38s · started 10:12:09 UTC'],
    ['Attempt 4', 'Failed — upstream 503', 'Renderer API returned 503 after 18.4s · retried with 30s backoff']
  ];
  for (var a = 0; a < ats.length; a++) {
    var row = frame(ac, 'Attempt row', 12, 44 + a * 70, 796, 64, C.sunken, 9, C.hair, 1, true);
    T(row, ats[a][0], 14, 14, 10.5, 'Semi Bold', C.muted, { ls: 3 });
    T(row, ats[a][1], 84, 10, 12, 'Semi Bold', C.ink);
    T(row, ats[a][2], 84, 30, 11, 'Regular', C.muted);
    chip(row, 0, 20, 'Failed', 'failed', 'x-circle', { h: 22 }).x = 796 - 12 - 84;
  }
  T(ac, '3 earlier attempts (1–3) failed with the same timeout.   Fence: epoch 4 accepted ✓   Stale epoch 3 rejected ✕', 16, 182, 10, 'Mono', C.muted);

  tabsRow(f, 236, 444, 820, ['Summary', 'Logs', 'Payload', 'Events', 'Artifacts', 'Lineage', 'Advanced'], 'Summary');
  var lc = cardBox(f, 'Output log', 236, 494, 820, 344);
  T(lc, 'Output log', 16, 12, 11.5, 'Semi Bold', C.ink);
  T(lc, 'final', 0, 13, 10, 'Mono', C.muted, { w: 820 - 16, h: 14, align: 'RIGHT' });
  var logs = [
    ['10:12:09', 'attempt 5 claimed by worker w-05 (fence epoch 4)', C.ink2],
    ['10:12:10', 'generate_report started · template invoice_summary', C.ink2],
    ['10:12:11', 'loading data for period 2026-11', C.ink2],
    ['10:12:12', 'calling renderer /v2/render …', C.ink2],
    ['10:12:20', 'retry 1/3 after 2.1s', C.muted],
    ['10:12:28', 'retry 2/3 after 4.0s', C.muted],
    ['10:12:39', 'retry 3/3 after 8.0s', C.muted],
    ['10:12:47', 'ERROR UpstreamTimeout — renderer did not respond in 38s', C.failed],
    ['10:12:47', 'attempts exhausted (5/5) · run failed', C.failed],
    ['10:12:47', 'live watch ended — final state recorded', C.muted]
  ];
  for (var l = 0; l < logs.length; l++) {
    T(lc, logs[l][0], 16, 42 + l * 21, 10.5, 'Mono', C.muted);
    T(lc, logs[l][1], 84, 42 + l * 21, 10.5, 'Mono', logs[l][2]);
  }

  // Right column
  var pr = cardBox(f, 'Provenance', 1076, 152, 336, 176);
  T(pr, 'PROVENANCE', 14, 14, 9.5, 'Semi Bold', C.muted, { ls: 8 });
  var prs = [['Idempotency key', 'idem_7f3c19a2', true], ['Trigger', 'API · POST /v1/runs'], ['Requested by', 'ada@acme.dev'], ['Handler', 'generate_report · v9']];
  for (var p = 0; p < prs.length; p++) {
    T(pr, prs[p][0], 14, 40 + p * 32, 10, 'Regular', C.muted);
    T(pr, prs[p][1], 14, 54 + p * 32, 10.5, prs[p][2] ? 'Mono' : 'Regular', C.ink2);
  }
  var qg = cardBox(f, 'QuotaGuard', 1076, 340, 336, 140);
  T(qg, 'QUOTAGUARD', 14, 14, 9.5, 'Semi Bold', C.muted, { ls: 8 });
  T(qg, 'Quota impact', 14, 38, 10, 'Regular', C.muted);
  T(qg, '1.2k worker-min used · 3 attempts charged', 14, 54, 10.5, 'Regular', C.ink2);
  T(qg, 'Spend limit', 14, 82, 10, 'Regular', C.muted);
  T(qg, '$239.98 of $500 used this month', 14, 98, 10.5, 'Regular', C.ink2);
  bar(qg, 14, 120, 308, 4, 48, C.ink2, '1A1A1A');
  var act = cardBox(f, 'Activity', 1076, 492, 336, 346);
  T(act, 'ACTIVITY', 14, 14, 9.5, 'Semi Bold', C.muted, { ls: 8 });
  var acts = [
    [C.running, 'Created via API', '10:09:02 · ada@acme.dev'],
    [C.failed, 'Attempt 1 failed', '10:09:05 · renderer timeout'],
    [C.failed, 'Attempt 4 failed', '10:11:52 · upstream 503'],
    [C.failed, 'Attempt 5 failed', '10:12:47 · attempts exhausted'],
    [C.cancelled, 'Live watch ended', '10:12:47 · final state recorded']
  ];
  for (var k = 0; k < acts.length; k++) {
    statusDotRow(act, 14, 44 + k * 56, acts[k][0], acts[k][1], acts[k][2], 308);
  }
}

function build132(page) {
  var f = screen(page, BATCH2B[0], 6);
  paintRunDetailFailed(f);
  fullScrim(f, 0.78);

  var m = modalShell(f, 280, 52, 880, 796, 'Modal — Replay wizard');
  T(m, 'REPLAY · run_66e2…1b4d', 28, 22, 10, 'Mono', C.muted, { ls: 2 });
  iconButton(m, 880 - 24 - 28, 18, 28, 'x', C.ink2);
  T(m, 'Replay run', 28, 40, 18, 'Bold', C.ink);
  P(m, 'Creates a new run from the original input. The original run and its logs stay unchanged.', 28, 70, 620, 11.5, 'Regular', C.muted, 150);
  hline(m, 0, 100, 880);
  stepper(m, 28, 114, 824, ['Mode', 'Options', 'Preview', 'Confirm'], 2);

  // MODE cards
  fieldLbl(m, 'MODE', 28, 150);
  var modes = [
    { t: 'Dry run', d: 'Check what would happen. Nothing runs.', ic: 'shield', on: false },
    { t: 'Shadow', d: 'Run with external effects blocked, then compare.', ic: 'layers', on: true },
    { t: 'Live', d: 'Create a new live run with real effects.', ic: 'zap', on: false }
  ];
  for (var i = 0; i < modes.length; i++) {
    var md = modes[i];
    var mc = frame(m, 'Mode/' + md.t, 28 + i * 177, 168, 166, 84, md.on ? mix(C.card, C.ink, 0.045) : C.sunken, 9, md.on ? C.focus : C.hair, md.on ? 1.5 : 1, true);
    icon(mc, md.ic, 12, 12, 16, md.on ? C.focus : C.ink2, 2);
    if (md.on) icon(mc, 'check-circle', 166 - 26, 12, 14, C.focus, 2);
    T(mc, md.t, 12, 34, 11.5, 'Semi Bold', C.ink);
    P(mc, md.d, 12, 52, 142, 9.5, 'Regular', C.muted, 140);
  }

  // OPTIONS
  fieldLbl(m, 'OPTIONS', 28, 268);
  var oc = frame(m, 'Options', 28, 286, 520, 172, C.sunken, 9, C.hair, 1, true);
  T(oc, 'Handler version', 14, 14, 11, 'Regular', C.muted, { h: 28 });
  seg(oc, 300, 12, 206, 28, ['Original · v9', 'Latest · v12'], 1);
  T(oc, 'Target queue', 14, 54, 11, 'Regular', C.muted, { h: 28 });
  select(oc, 300, 52, 206, 28, 'reports (same queue)', { bg: C.card });
  T(oc, 'Reuse confirmed effects', 14, 94, 11, 'Semi Bold', C.ink);
  T(oc, 'Skips 2 side effects already confirmed for this run.', 14, 110, 10, 'Regular', C.muted);
  toggle(oc, 470, 94, true);
  T(oc, 'Max attempts', 14, 138, 11, 'Regular', C.muted, { h: 28 });
  select(oc, 300, 136, 206, 28, '3 attempts', { bg: C.card });

  // PREVIEW
  fieldLbl(m, 'PREVIEW', 28, 472);
  var pv = frame(m, 'Preview', 28, 490, 520, 170, C.sunken, 9, C.hair, 1, true);
  var prs = [
    ['check-circle', C.success, 'Confirmed effects reused', '2 · no new side effects'],
    ['plus', C.ink2, 'New effects that will execute', '1'],
    ['clock', C.ink2, 'Estimated duration & worker time', '45s · 12 worker-min'],
    ['pulse', C.ink2, 'Quota after replay', '68% · 17,000 / 25,000 min']
  ];
  for (var p = 0; p < prs.length; p++) {
    icon(pv, prs[p][0], 14, 14 + p * 28 + 1, 14, prs[p][1], 2);
    T(pv, prs[p][2], 36, 14 + p * 28, 11, 'Regular', C.ink);
    T(pv, prs[p][3], 0, 14 + p * 28, 10.5, 'Mono', C.ink2, { w: 520 - 14, h: 16, align: 'RIGHT' });
  }
  bar(pv, 14, 126, 492, 6, 68, C.running, '1A1A1A');
  icon(pv, 'check-circle', 14, 142, 12, C.success, 2);
  T(pv, 'Handler v12 accepts the original input · no schema conflicts', 32, 140, 10, 'Regular', C.muted);

  icon(m, 'info', 28, 672, 14, C.muted, 2);
  T(m, 'Original run stays untouched. Shadow output appears in Lineage for comparison.', 48, 670, 10.5, 'Regular', C.muted);

  // Right rail
  var rail = frame(m, 'Shadow rail', 572, 150, 280, 520, C.sunken, 10, C.hair, 1, true);
  T(rail, 'Shadow replay', 16, 16, 12.5, 'Semi Bold', C.ink);
  P(rail, 'Runs in a shadow queue with external effects blocked, then diffs output and logs against the original.', 16, 40, 248, 11, 'Regular', C.ink2, 145);
  hline(rail, 16, 138, 248);
  fieldLbl(rail, "WHAT'S BLOCKED", 16, 150);
  var blk = ['External HTTP effects', 'Outbound email & payments', 'Webhooks'];
  for (var b = 0; b < blk.length; b++) {
    icon(rail, 'ban', 16, 171 + b * 22, 13, C.muted, 2);
    T(rail, blk[b], 34, 169 + b * 22, 10.5, 'Regular', C.ink2);
  }
  P(rail, 'SDK effect client refuses external calls. For a hard guarantee, route egress through your proxy.', 16, 238, 248, 10, 'Regular', C.muted, 140);
  hline(rail, 16, 292, 248);
  fieldLbl(rail, 'GUARDRAILS', 16, 304);
  var grd = ['Uses worker-minutes like a normal run', 'Nothing is sent to customers', 'Original run and logs stay unchanged'];
  for (var g = 0; g < grd.length; g++) {
    icon(rail, 'check', 16, 325 + g * 22, 12, C.ink2, 2.2);
    T(rail, grd[g], 32, 323 + g * 22, 10.5, 'Regular', C.ink2);
  }
  hline(rail, 16, 394, 248);
  tag(rail, 16, 406, 'Team', { mono: false, color: C.muted });
  P(rail, 'Shadow and bulk replay are included on Team and above. Dry run is on every plan.', 70, 404, 194, 10, 'Regular', C.muted, 140);
  chip(rail, 16, 466, 'Preview updated 10:42:18', 'cancelled', 'clock', { h: 22, size: 10.5 });

  hline(m, 0, 712, 880);
  T(m, 'Step 3 of 4 · Preview', 28, 730, 11, 'Regular', C.muted, { h: 36 });
  btn(m, 880 - 28 - 176 - 10 - 72, 730, 72, 36, 'Back', 'default');
  btn(m, 880 - 28 - 176, 730, 176, 36, 'Continue to confirm', 'primary');
}

function lineageNode(card, x, y, w, d) {
  var n = frame(card, 'Replay/' + d.run, x, y, w, 80, C.sunken, 8, C.hair, 1, true);
  rect(n, 0, 10, 3, 60, d.accent, 2);
  chip(n, 16, 10, d.chip, d.key, d.icon, { h: 22, size: 10.5 });
  T(n, d.run, 118, 12, 11.5, 'Mono', C.ink, { h: 22 });
  var rc = chip(n, 0, 10, d.right, d.rkey, d.ric, { h: 22, size: 10.5 });
  rc.x = w - 14 - rc.width;
  T(n, d.line2, 16, 42, 10.5, 'Regular', C.muted, { w: w - 140, h: 14 });
  T(n, d.line3, 16, 58, 10.5, 'Regular', C.ink2, { w: w - 140, h: 14 });
  T(n, d.link, 0, 44, 10.5, 'Semi Bold', C.ink, { w: w - 14, h: 16, align: 'RIGHT' });
  return n;
}

function build133(page) {
  var f = screen(page, BATCH2B[1], 7);
  sidebar(f, 'runs');
  topbar(f, ['Acme Production', 'Runs', 'run_66e2…1b4d']);
  icon(f, 'arrow-left', 236, 67, 13, C.ink2, 2);
  T(f, 'Runs', 256, 64, 12, 'Medium', C.ink2);
  T(f, '/', 294, 64, 12, 'Regular', C.strong);
  T(f, 'run_66e2…1b4d', 306, 64, 12, 'Regular', C.muted);
  chip(f, 236, 88, 'Failed', 'failed', 'x-circle');
  T(f, 'run_66e2…1b4d', 322, 92, 14, 'Mono', C.ink);
  chip(f, 476, 88, 'Final state — live watch ended', 'cancelled', 'minus-circle', { h: 24 });
  btnI(f, 1412 - 116, 86, 116, 32, 'Export lineage', 'default', 'download');
  btn(f, 1412 - 116 - 10 - 76, 86, 76, 32, 'Replay', 'primary');
  T(f, 'Task generate_report  ·  Queue reports  ·  Attempt 5 of 5  ·  Failed 31m ago  ·  Worker w-05  ·  Trigger API', 236, 126, 11.5, 'Regular', C.muted);
  tabsRow(f, 236, 148, 1176, ['Summary', 'Logs', 'Payload', 'Events', 'Artifacts', 'Lineage', 'Advanced'], 'Lineage');

  var card = cardBox(f, 'Replay lineage', 236, 196, 744, 556);
  T(card, 'Replay lineage', 18, 14, 13, 'Semi Bold', C.ink);
  T(card, 'Every replay points back to the run it came from — mode, actor, reason, outcome.', 18, 33, 10.5, 'Regular', C.muted);
  dot(card, 486, 38, 6, C.unknown); T(card, 'Dry run', 497, 30, 9.5, 'Regular', C.muted);
  dot(card, 552, 38, 6, C.running); T(card, 'Shadow', 563, 30, 9.5, 'Regular', C.muted);
  dot(card, 618, 38, 6, C.success); T(card, 'Live', 629, 30, 9.5, 'Regular', C.muted);

  // connectors
  rect(card, 37, 144, 1, 340, C.strong, 0);
  rect(card, 37, 208, 18, 1, C.strong, 0);
  rect(card, 37, 300, 18, 1, C.strong, 0);
  rect(card, 37, 484, 18, 1, C.strong, 0);
  rect(card, 87, 340, 1, 52, C.strong, 0);
  rect(card, 87, 392, 20, 1, C.strong, 0);

  lineageNode(card, 18, 64, 708, {
    accent: C.ink, chip: 'Original', key: 'cancelled', icon: 'play-circle', run: 'run_66e2…1b4d',
    right: 'Failed', rkey: 'failed', ric: 'x-circle',
    line2: 'Trigger API · v9 · Attempt 5 of 5 · Nov 28 10:09:02 UTC · 1.2k worker-min',
    line3: 'Handler generate_report · Queue reports · output: renderer timed out', link: 'Open run →'
  });
  lineageNode(card, 56, 168, 670, {
    accent: C.unknown, chip: 'Dry run', key: 'unknown', icon: 'shield', run: 'run_a41c…9e02',
    right: 'Valid', rkey: 'success', ric: 'check-circle',
    line2: 'by @maya · 10:14:22 UTC · validated v12 · 2 effects reused, 1 new',
    line3: 'Outcome: valid — nothing ran. Est. 45s / 12 worker-min.', link: 'View report →'
  });
  lineageNode(card, 56, 260, 670, {
    accent: C.running, chip: 'Shadow', key: 'running', icon: 'layers', run: 'run_b72f…3d18',
    right: 'Completed', rkey: 'success', ric: 'check-circle',
    line2: 'by @maya · 10:16:05 UTC · v12 · external effects blocked (1) · 12 worker-min',
    line3: 'Outcome: completed in 44.8s · 1 output field differs from original.', link: 'Compare →'
  });
  lineageNode(card, 108, 352, 618, {
    accent: C.success, chip: 'Live', key: 'success', icon: 'zap', run: 'run_c93a…7f41',
    right: 'Succeeded', rkey: 'success', ric: 'check-circle',
    line2: 'by agent claude-code · approved by @musa (proposal p-204) · 10:21:44 UTC',
    line3: 'Outcome: succeeded in 42.1s · 12 worker-min · 2 effects reused', link: 'Open run →'
  });
  lineageNode(card, 56, 444, 670, {
    accent: C.failed, chip: 'Shadow', key: 'running', icon: 'layers', run: 'run_d14e…2b66',
    right: 'Failed', rkey: 'failed', ric: 'x-circle',
    line2: 'by @diego · 10:31:10 UTC · v12 · max attempts 1',
    line3: 'Outcome: schema mismatch — missing field `period`. Nothing executed.', link: 'View logs →'
  });
  hline(card, 0, 524, 744);
  T(card, '4 replays · 1 live · 2 shadow · 1 dry run · lineage kept for the life of the workspace', 18, 524, 10.5, 'Regular', C.muted, { h: 32 });
  T(card, 'Export lineage →', 0, 524, 10.5, 'Semi Bold', C.ink, { w: 744 - 18, h: 32, align: 'RIGHT' });

  // Right column
  var a = cardBox(f, 'Why lineage matters', 996, 196, 416, 164);
  T(a, 'Why lineage matters', 16, 14, 12.5, 'Semi Bold', C.ink);
  P(a, 'Every replay points back to the run it came from, so you can see who replayed what, with which version, and whether side effects were reused.', 16, 38, 384, 11, 'Regular', C.ink2, 145);
  chip(a, 16, 112, 'Dry run', 'unknown', 'shield', { h: 22, size: 10.5 });
  chip(a, 106, 112, 'Shadow', 'running', 'layers', { h: 22, size: 10.5 });
  chip(a, 186, 112, 'Live', 'success', 'zap', { h: 22, size: 10.5 });
  T(a, 'Dry run is on every plan; shadow and bulk replay are Team and above.', 16, 142, 10, 'Regular', C.muted);

  var b = cardBox(f, 'Shadow compare', 996, 372, 416, 206);
  T(b, 'Original vs shadow output', 16, 14, 12.5, 'Semi Bold', C.ink);
  T(b, 'run_b72f…3d18 compared with run_66e2…1b4d', 16, 33, 10, 'Mono', C.muted);
  var dp = frame(b, 'Diff', 16, 54, 384, 110, C.sunken, 8, C.hair, 1, true);
  var dl = [
    ['- "status": "open"', C.failed, mix(C.card, C.failed, 0.08)],
    ['+ "status": "paid"', C.success, mix(C.card, C.success, 0.08)],
    ['  "total": 1240.00', C.ink2, null],
    ['  "lines": 14', C.ink2, null]
  ];
  for (var d = 0; d < dl.length; d++) {
    if (dl[d][2]) rect(dp, 0, 8 + d * 24, 384, 22, dl[d][2], 0);
    T(dp, dl[d][0], 12, 10 + d * 24, 10.5, 'Mono', dl[d][1], { h: 20 });
  }
  T(b, '1 field differs · 18 identical', 16, 174, 10.5, 'Regular', C.muted);
  T(b, 'Open full compare →', 0, 174, 10.5, 'Semi Bold', C.ink, { w: 416 - 16, h: 14, align: 'RIGHT' });

  var c = cardBox(f, 'Compare summary', 996, 590, 416, 162);
  T(c, 'Compare summary', 16, 14, 12.5, 'Semi Bold', C.ink);
  var cs = [
    ['Output fields', '1 of 19 differs', C.retry],
    ['Logs', '98% identical', C.ink2],
    ['External effects', '1 blocked · 0 sent', C.success],
    ['Worker-min used', '12 of 12 estimated', C.ink2]
  ];
  for (var s = 0; s < cs.length; s++) {
    T(c, cs[s][0], 16, 40 + s * 20, 10.5, 'Regular', C.muted);
    T(c, cs[s][1], 0, 40 + s * 20, 10.5, 'Mono', cs[s][2], { w: 416 - 16, h: 14, align: 'RIGHT' });
  }
  btn(c, 16, 124, 186, 30, 'Replay from shadow (live)', 'primary', { size: 11.5 });
  btnI(c, 210, 124, 120, 30, 'Export', 'default', 'download', { size: 11.5 });

  var note = cardBox(f, 'Retention note', 236, 770, 1176, 82);
  icon(note, 'info', 18, 16, 16, C.muted, 2);
  T(note, 'Retention note', 44, 14, 11.5, 'Semi Bold', C.ink);
  chip(note, 152, 11, 'Partial — 1 older log outside retention', 'unknown', 'help-circle', { h: 22, size: 10.5 });
  P(note, 'Runs older than 30 days may show lineage without payload or logs. Lineage links, modes, actors and outcomes are kept for the life of the workspace.', 44, 38, 940, 11, 'Regular', C.ink2, 145);
  T(note, 'View audit log →', 0, 0, 11, 'Semi Bold', C.ink, { w: 1176 - 20, h: 82, align: 'RIGHT' });
}
