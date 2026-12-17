// ================= BATCH 3B: CD-136, CD-137 =================
var BATCH3B = [
  'CD-136 · Settings → Agent access',
  'CD-137 · Agent proposal card'
];

function build136(page) {
  var f = screen(page, BATCH3B[0], 10);
  sidebar(f, 'settings');
  topbar(f, ['Acme Production', 'Settings', 'Agent access']);
  header(f, 'Agent access', 'Let AI agents look, and propose changes. A human approves every change before it runs.', [
    { label: 'Revoke all sessions', variant: 'danger', w: 168 },
    { label: 'Add agent identity', variant: 'primary', w: 158 }
  ]);
  settingsTabsB(f, 'Agent access', 124);

  // Banner
  var bn = cardBox(f, 'Guardrail banner', 236, 176, 1176, 56);
  icon(bn, 'shield', 18, 19, 18, C.ink, 2);
  T(bn, 'Agents can look. Changes need a signed grant and a human.', 48, 12, 12.5, 'Semi Bold', C.ink);
  T(bn, 'Mutations are propose-only: an agent proposes an action, a person approves it, and Cadelora mints a single-use grant for that exact command.', 48, 32, 11, 'Regular', C.muted);
  T(bn, 'How agent access works ↗', 0, 0, 11, 'Semi Bold', C.ink, { w: 1176 - 18, h: 56, align: 'RIGHT' });

  // Identities
  var id = cardBox(f, 'Agent identities', 236, 248, 740, 310);
  T(id, 'Agent identities', 18, 14, 13, 'Semi Bold', C.ink);
  T(id, 'Each agent has its own name, owner, allowed actions and scope.', 18, 33, 10.5, 'Regular', C.muted);
  T(id, 'Audit filter: actor_kind=agent →', 0, 15, 10, 'Mono', C.muted, { w: 740 - 18, h: 14, align: 'RIGHT' });
  tableHeaderRow(id, 0, 56, 740, [[18, 'AGENT'], [188, 'OWNER'], [262, 'ALLOWED'], [402, 'SCOPE'], [512, 'BLAST RADIUS'], [612, 'STATUS']]);
  var agents = [
    { n: 'claude-code', t: 'MCP · session ags_71c2', o: '@maya', a: 'read, propose replay', s: 'Tenant acme', b: '25 runs / 1h', st: 'Active', k: 'success', ic: 'check-circle' },
    { n: 'ci-triage-bot', t: 'MCP service', o: '@diego', a: 'read, propose cancel', s: 'Queue reports', b: '10 runs / 30m', st: 'Active', k: 'success', ic: 'check-circle' },
    { n: 'incident-copilot', t: 'Slack app', o: '@lena', a: 'read only', s: 'Org (read-only)', b: '0 mutations', st: 'Read-only', k: 'cancelled', ic: 'eye' },
    { n: 'old-codex-agent', t: 'MCP · revoked Nov 12', o: '@tom', a: 'read, propose replay', s: 'Org', b: '50 runs / 1h', st: 'Revoked', k: 'cancelled', ic: 'ban', dim: true }
  ];
  for (var i = 0; i < agents.length; i++) {
    var g = agents[i];
    var y = 88 + i * 48;
    T(id, g.n, 18, y + 7, 11.5, 'Mono', g.dim ? C.ink2 : C.ink, { h: 16 });
    T(id, g.t, 18, y + 24, 10, 'Regular', C.muted, { h: 14 });
    T(id, g.o, 188, y, 11, 'Regular', C.ink2, { h: 48 });
    T(id, g.a, 262, y, 10.5, 'Regular', C.ink2, { h: 48 });
    T(id, g.s, 402, y, 10.5, 'Regular', C.ink2, { h: 48 });
    T(id, g.b, 512, y, 10, 'Mono', C.ink2, { h: 48 });
    chip(id, 612, y + 13, g.st, g.k, g.ic, { h: 22, size: 10.5 });
    icon(id, 'more', 716, y + 17, 14, C.muted, 2);
    if (i < agents.length - 1) hline(id, 0, y + 48, 740);
  }
  hline(id, 0, 280, 740);
  T(id, '4 identities · 3 active · 1 revoked · sessions end after 12h of inactivity', 18, 280, 10.5, 'Regular', C.muted, { h: 30 });

  // Blast radius policy
  var bp = cardBox(f, 'Blast-radius policy', 992, 248, 420, 310);
  T(bp, 'Blast-radius policy', 18, 14, 13, 'Semi Bold', C.ink);
  P(bp, 'Caps how much one approval can affect, and when a human must approve.', 18, 34, 384, 10.5, 'Regular', C.muted, 145);
  var prs = [
    ['Max affected runs per proposal', '25 runs'],
    ['Time window', '1 hour'],
    ['Approval threshold', 'Any mutation'],
    ['Auto-approve read-only tools', 'On'],
    ['Session grant lifetime', '2 minutes']
  ];
  for (var p = 0; p < prs.length; p++) {
    T(bp, prs[p][0], 18, 74 + p * 32, 11, 'Regular', C.muted, { h: 22 });
    T(bp, prs[p][1], 0, 74 + p * 32, 11, 'Mono', C.ink, { w: 420 - 18, h: 22, align: 'RIGHT' });
    if (p < prs.length - 1) hline(bp, 18, 74 + p * 32 + 27, 384, '141414');
  }
  hline(bp, 0, 238, 420);
  T(bp, 'Grants are signed, single-use and bound to the canonical command hash.', 18, 248, 10.5, 'Regular', C.muted);
  T(bp, 'Edit policy →', 18, 274, 11, 'Semi Bold', C.ink);

  // Recent sessions
  var ss = cardBox(f, 'Recent agent sessions', 236, 574, 740, 278);
  T(ss, 'Recent agent sessions', 18, 12, 13, 'Semi Bold', C.ink);
  T(ss, 'Last 24 hours · 18 sessions · 3 proposals · 2 approved', 18, 31, 10.5, 'Regular', C.muted);
  T(ss, 'Kill switch: revoke all sessions', 0, 14, 10.5, 'Semi Bold', C.retry, { w: 740 - 18, h: 14, align: 'RIGHT' });
  tableHeaderRow(ss, 0, 50, 740, [[18, 'TIME'], [86, 'AGENT'], [196, 'SESSION'], [296, 'ACTIVITY'], [560, 'OUTCOME']]);
  var sess = [
    ['10:38:12', 'claude-code', 'ags_71c2', 'Proposed replay 12 runs in queue invoices', 'Waiting for approval', 'retry', 'clock', true],
    ['10:31:44', 'claude-code', 'ags_71c2', 'Read runs and usage (14 tool calls)', 'Allowed', 'success', 'check-circle', false],
    ['10:21:44', 'claude-code', 'ags_5e09', 'Replay 3 runs in invoices · approved by @maya', 'Executed', 'success', 'check-circle', false],
    ['09:52:03', 'ci-triage-bot', 'ags_3a71', 'Proposed cancel queue reports · rejected by @diego', 'Rejected', 'cancelled', 'ban', false],
    ['09:40:18', 'incident-copilot', 'ags_2d88', 'Read schedule occurrences (8 tool calls)', 'Allowed', 'success', 'check-circle', false]
  ];
  for (var s = 0; s < sess.length; s++) {
    var y2 = 78 + s * 40;
    if (sess[s][7]) rect(ss, 0, y2, 740, 40, mix(C.card, C.retry, 0.05), 0);
    T(ss, sess[s][0], 18, y2, 10, 'Mono', C.muted, { h: 40 });
    T(ss, sess[s][1], 86, y2, 10.5, 'Mono', sess[s][7] ? C.ink : C.ink2, { h: 40 });
    T(ss, sess[s][2], 196, y2, 10, 'Mono', C.muted, { h: 40 });
    T(ss, sess[s][3], 296, y2, 10.5, 'Regular', sess[s][7] ? C.ink : C.ink2, { w: 256, h: 40 });
    chip(ss, 560, y2 + 9, sess[s][4], sess[s][5], sess[s][6], { h: 22, size: 10 });
    if (s < sess.length - 1) hline(ss, 0, y2 + 40, 740);
  }

  // MCP card
  var mc = cardBox(f, 'Connected via MCP', 992, 574, 420, 278);
  T(mc, 'Connected via MCP', 18, 14, 13, 'Semi Bold', C.ink);
  P(mc, 'Agents connect with the Cadelora MCP server. Read tools are always safe; mutations only create proposals.', 18, 36, 384, 11, 'Regular', C.ink2, 145);
  fieldLbl(mc, 'READ TOOLS', 18, 86);
  var readTools = ['list_runs', 'get_run', 'get_attempts', 'get_effect', 'get_usage', 'list_schedules', 'get_occurrences'];
  var tx = 18, ty = 104;
  for (var t = 0; t < readTools.length; t++) {
    var tg = tag(mc, tx, ty, readTools[t], { mono: true, size: 10, h: 22 });
    tx += tg.width + 6;
    if (tx > 360) { tx = 18; ty += 28; }
  }
  fieldLbl(mc, 'PROPOSE-ONLY MUTATIONS', 18, 170);
  var propTools = ['propose_replay', 'propose_cancel', 'propose_redrive_failed'];
  var px = 18, py = 188;
  for (var q = 0; q < propTools.length; q++) {
    var pt = tag(mc, px, py, propTools[q], { mono: true, size: 10, h: 22, color: C.ink });
    px += pt.width + 6;
    if (px > 402) { px = 18; py += 28; }
  }
  T(mc, 'No direct destructive tools by default.', 18, 222, 10.5, 'Regular', C.ink2);
  hline(mc, 0, 248, 420);
  T(mc, 'Read-only MCP is included on Pro and above.', 18, 258, 10, 'Regular', C.muted);
}

function build137(page) {
  var f = screen(page, BATCH3B[1], 11);
  sidebar(f, 'runs');
  topbar(f, ['Acme Production', 'Approvals']);
  header(f, 'Approvals', 'High-risk actions wait here for a person. Approvals are tied to this exact command.', [
    { label: 'Audit log', variant: 'secondary', w: 88 },
    { label: 'Approval policies', variant: 'secondary', w: 140 }
  ]);
  tabsRow(f, 236, 124, 1176, ['Waiting on me (2)', 'All open (3)', 'Resolved'], 'Waiting on me (2)');

  // Selected proposal card
  var c1 = frame(f, 'Agent proposal card', 236, 176, 704, 400, C.card, 10, C.focus, 1.5, true);
  var ib = frame(c1, 'Agent icon', 18, 18, 36, 36, C.sunken, 8, C.hair, 1, true);
  icon(ib, 'terminal', 9, 9, 18, C.ink, 2);
  T(c1, 'Agent claude-code wants to replay 12 runs', 66, 14, 15, 'Semi Bold', C.ink);
  T(c1, 'claude-code · MCP · owned by @maya · session ags_71c2', 66, 37, 10.5, 'Regular', C.muted);
  chip(c1, 0, 18, 'Waiting for approval', 'retry', 'clock', { h: 24 }).x = 704 - 18 - 158;
  hline(c1, 0, 68, 704);

  T(c1, 'Replay 12 failed runs in queue invoices from batch batch_4f2a…9c10. Succeeded runs are not affected.', 18, 82, 12, 'Regular', C.ink2);
  var hb = frame(c1, 'Canonical command', 18, 114, 668, 56, C.sunken, 8, C.hair, 1, true);
  fieldLbl(hb, 'CANONICAL COMMAND', 12, 8);
  T(hb, 'sha256 3a7b91c4d0e2f6a8…e8f2', 12, 25, 11.5, 'Mono', C.ink);
  iconButton(hb, 668 - 40, 14, 28, 'copy', C.muted);
  T(c1, 'Bound to this exact command. If the agent changes the scope, this proposal expires.', 18, 180, 10.5, 'Regular', C.muted);

  var stx = 18;
  var scope = ['Tenant acme', 'Queue invoices', '12 runs', 'Est. 60 worker-min'];
  for (var sc = 0; sc < scope.length; sc++) {
    var st = tag(c1, stx, 206, scope[sc], { mono: false, color: C.ink2, h: 24, size: 10.5 });
    stx += st.width + 8;
  }
  hline(c1, 0, 248, 704);
  fieldLbl(c1, 'AFFECTED RUNS · 12', 18, 260);
  var rtx = 18;
  var rids = ['run_5a2c…e01', 'run_6b3d…f12', 'run_7c4e…a23', '+9 more'];
  for (var r = 0; r < rids.length; r++) {
    var rt = tag(c1, rtx, 280, rids[r], { mono: r < 3, color: r < 3 ? C.ink2 : C.muted, h: 24, size: 10.5 });
    rtx += rt.width + 8;
  }
  T(c1, 'All 12 failed with upstream 429 in the last hour · business keys unique · 2 effects already confirmed', 18, 316, 10.5, 'Regular', C.muted);
  hline(c1, 0, 352, 704);
  btn(c1, 18, 360, 84, 32, 'Reject', 'danger');
  btnI(c1, 112, 360, 130, 32, 'Approve & run', 'primary', 'check');
  T(c1, 'Approving asks for your passkey (step-up) and mints a 2-minute grant.', 254, 360, 10.5, 'Regular', C.muted, { w: 432, h: 32 });

  // Second approval (human)
  var c2 = cardBox(f, 'Refund approval', 236, 592, 704, 136);
  var ib2 = frame(c2, 'Icon', 16, 16, 32, 32, C.sunken, 8, C.hair, 1, true);
  icon(ib2, 'credit-card', 8, 8, 16, C.ink2, 2);
  T(c2, 'Refund $420.00 to Acme', 60, 13, 13, 'Semi Bold', C.ink);
  T(c2, 'Requested by worker w-07 · invoice.render · expires in 3h 12m', 60, 33, 10.5, 'Regular', C.muted);
  chip(c2, 0, 14, 'Waiting on me', 'retry', 'clock', { h: 22 }).x = 704 - 16 - 124;
  T(c2, 'Refund to acct_4421 for invoice inv_8821 · policy: amount over $200 needs a person', 60, 56, 10.5, 'Regular', C.ink2);
  T(c2, '2 prior attempts failed · refund was never sent', 60, 76, 10.5, 'Regular', C.muted);
  btn(c2, 60, 94, 90, 30, 'Review', 'default', { size: 11.5 });
  btn(c2, 160, 94, 84, 30, 'Reject', 'ghost', { size: 11.5 });

  // Expired proposal
  var c3 = frame(f, 'Expired proposal', 236, 740, 704, 106, mix(C.card, C.ink, 0.02), 10, C.hair, 1, true);
  icon(c3, 'clock', 18, 16, 16, C.muted, 2);
  T(c3, 'Agent ci-triage-bot proposed cancelling 4 runs in queue reports', 44, 12, 12, 'Semi Bold', C.ink2);
  T(c3, 'Expired 10:02 UTC · nothing ran · the agent must propose again', 44, 32, 10.5, 'Regular', C.muted);
  chip(c3, 0, 13, 'Expired', 'cancelled', 'clock', { h: 22 }).x = 704 - 16 - 96;
  T(c3, 'Queue reports · 4 runs · canonical hash 9d1e…4b02', 44, 58, 10, 'Mono', C.muted);
  T(c3, 'View session →', 44, 78, 10.5, 'Semi Bold', C.ink2);

  // Right: What will happen
  var wa = cardBox(f, 'What will happen', 960, 176, 452, 236);
  T(wa, 'What will happen', 16, 14, 13, 'Semi Bold', C.ink);
  var steps = [
    ['key', 'A signed grant is minted', 'Single-use, 2-minute lifetime, bound to the canonical hash.'],
    ['refresh', '12 failed runs are replayed', 'Queue invoices; succeeded members are skipped.'],
    ['layers', 'Confirmed effects are reused', "2 side effects won't fire again."],
    ['list', 'Everything is recorded', 'Audit actor_kind=agent, approver @musa, outcome.']
  ];
  for (var s = 0; s < steps.length; s++) {
    var sy = 44 + s * 46;
    icon(wa, steps[s][0], 16, sy + 2, 15, C.ink2, 2);
    T(wa, steps[s][1], 40, sy, 11.5, 'Semi Bold', C.ink);
    T(wa, steps[s][2], 40, sy + 16, 10.5, 'Regular', C.muted, { w: 392, h: 14 });
  }

  // Right: Blast radius
  var br = cardBox(f, 'Blast radius', 960, 424, 452, 168);
  T(br, 'Blast radius', 16, 14, 13, 'Semi Bold', C.ink);
  bar(br, 16, 42, 420, 8, 48, C.ink2, '1A1A1A');
  T(br, '12 of 25 runs allowed', 16, 56, 11, 'Medium', C.ink2);
  T(br, '48% of per-proposal limit', 0, 56, 10, 'Mono', C.muted, { w: 452 - 16, h: 16, align: 'RIGHT' });
  hline(br, 16, 80, 420);
  T(br, 'Scope', 16, 90, 10.5, 'Regular', C.muted);
  T(br, '1 queue · 1 tenant', 0, 90, 10.5, 'Regular', C.ink2, { w: 452 - 16, h: 16, align: 'RIGHT' });
  T(br, 'Window', 16, 108, 10.5, 'Regular', C.muted);
  T(br, 'expires in 3h 56m', 0, 108, 10.5, 'Mono', C.ink2, { w: 452 - 16, h: 16, align: 'RIGHT' });
  chip(br, 16, 132, 'Within policy limits', 'success', 'check-circle', { h: 22, size: 10.5 });

  // Right: Agent session
  var ag = cardBox(f, 'Agent session', 960, 606, 452, 150);
  T(ag, 'Agent session', 16, 14, 13, 'Semi Bold', C.ink);
  var ars = [
    ['Session', 'ags_71c2 · claude-code'],
    ['Started', '10:31:44 UTC · 14 read calls · 1 proposal'],
    ['Owner', '@maya · maya@acme.dev']
  ];
  for (var a = 0; a < ars.length; a++) {
    T(ag, ars[a][0], 16, 38 + a * 20, 10.5, 'Regular', C.muted);
    T(ag, ars[a][1], 0, 38 + a * 20, 10.5, 'Regular', C.ink2, { w: 452 - 16, h: 14, align: 'RIGHT' });
  }
  btnI(ag, 16, 106, 122, 30, 'Revoke session', 'danger', 'ban', { size: 11 });
  btnI(ag, 148, 106, 132, 30, 'View session log', 'default', 'external', { size: 11 });

  // Bottom note
  var nt = cardBox(f, 'Approval note', 960, 770, 452, 76);
  icon(nt, 'info', 14, 14, 15, C.muted, 2);
  P(nt, 'Approvals never expire silently — if the run changes or the grant expires, the card says why. Hash mismatches show as a conflict and nothing runs.', 38, 12, 400, 10.5, 'Regular', C.ink2, 145);
}
