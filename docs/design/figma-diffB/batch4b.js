// ================= BATCH 4B: CD-140, CD-141 =================
var BATCH4B = [
  'CD-140 · Compliance — Evidence packs',
  'CD-141 · Freshness states set'
];

function ctrlCard(parent, x, y, ic, title, sub, chipLabel, key, chipIcon, linkLabel) {
  var c = cardBox(parent, 'Control/' + title, x, y, 384, 92);
  var ib = frame(c, 'Icon', 12, 14, 30, 30, C.sunken, 7, C.hair, 1, true);
  icon(ib, ic, 8, 8, 15, C.ink2, 2);
  T(c, title, 52, 11, 12.5, 'Semi Bold', C.ink);
  var ch = chip(c, 0, 10, chipLabel, key, chipIcon, { h: 22, size: 10.5 });
  ch.x = 384 - 12 - ch.width;
  T(c, sub, 52, 30, 10, 'Regular', C.muted, { w: 320, h: 14 });
  T(c, linkLabel, 52, 54, 10.5, 'Semi Bold', key === 'retry' ? C.retry : C.ink);
  return c;
}

function build140(page) {
  var f = screen(page, BATCH4B[0], 14);
  sidebar(f, 'settings');
  topbar(f, ['Acme Production', 'Settings', 'Compliance']);
  header(f, 'Compliance', "Control evidence, generated from the ledger that runs production. We show what's ready and what needs attention — not a certification claim.", [
    { label: 'Subprocessors & DPA', variant: 'secondary', w: 152 },
    { label: 'Generate evidence pack', variant: 'primary', w: 176 }
  ]);
  settingsTabsB(f, 'Compliance', 124);

  // Control cards
  ctrlCard(f, 236, 176, 'key', 'Access', 'SSO, MFA, roles, access review', 'Evidence available', 'success', 'check-circle', 'Last reviewed Nov 26 · view access review →');
  ctrlCard(f, 632, 176, 'refresh', 'Change', 'Version history, approvals, audit log', 'Evidence available', 'success', 'check-circle', '42 changes this month · view change log →');
  ctrlCard(f, 1028, 176, 'shield', 'Execution integrity', 'Attempts, fences, effect receipts, replay lineage', 'Evidence available', 'success', 'check-circle', 'Includes epoch 4 rotation receipt →');
  ctrlCard(f, 236, 280, 'lock', 'Data protection', 'Retention, erasure log, DPA acceptances', 'Action needed', 'retry', 'alert-triangle', '2 erasure requests pending review →');
  ctrlCard(f, 632, 280, 'pulse', 'Availability', 'Status history, incident reports, restore drills', 'Evidence available', 'success', 'check-circle', 'Last drill Nov 3 · passed →');
  ctrlCard(f, 1028, 280, 'credit-card', 'Billing', 'Invoices, usage ledger, spend policies', 'Evidence available', 'success', 'check-circle', 'Zero-charge ledger included →');

  // Evidence packs
  var pk = cardBox(f, 'Evidence packs', 236, 388, 740, 326);
  T(pk, 'Evidence packs', 18, 12, 13, 'Semi Bold', C.ink);
  T(pk, 'Signed manifest + PDF and JSON, covering the controls you choose.', 18, 31, 10.5, 'Regular', C.muted);
  tableHeaderRow(pk, 0, 54, 740, [[18, 'PACK'], [290, 'RANGE'], [416, 'CONTROLS'], [516, 'STATUS'], [648, 'DOWNLOAD']]);
  var packs = [
    { n: 'SOC 2 control evidence — Q4 2026', sub: 'Generated Nov 28 · 10:12 UTC · manifest sha 4c9e…a1', r: 'Oct 1 – Dec 31, 2026', c: '6 of 6', st: 'Ready', k: 'success', ic: 'check-circle', act: 'Download ZIP' },
    { n: 'Access review — November 2026', sub: 'Generated Nov 27 · 16:40 UTC · manifest sha 7b2d…f4', r: 'Nov 1 – Nov 30', c: 'Access', st: 'Ready', k: 'success', ic: 'check-circle', act: 'Download ZIP' },
    { n: 'Change evidence — November 2026', sub: 'Generated Nov 27 · 16:41 UTC · manifest sha 91c0…e8', r: 'Nov 1 – Nov 30', c: 'Change, Execution', st: 'Ready', k: 'success', ic: 'check-circle', act: 'Download ZIP' },
    { n: 'DPA & subprocessors pack', sub: 'Started 10:41 UTC · 3 of 5 documents ready', r: 'Jan 1 – Nov 28', c: 'Data protection', st: 'Generating…', k: 'running', ic: 'refresh', act: '42%' },
    { n: 'FY 2026 auditor pack', sub: 'Generated Sep 30 · superseded by the Q4 pack', r: 'Jan 1 – Dec 31, 2026', c: 'All', st: 'Superseded', k: 'cancelled', ic: 'minus-circle', act: 'Download ZIP' }
  ];
  for (var p = 0; p < packs.length; p++) {
    var d = packs[p];
    var y = 84 + p * 42;
    T(pk, d.n, 18, y + 6, 11.5, 'Semi Bold', p === 4 ? C.ink2 : C.ink, { h: 16 });
    T(pk, d.sub, 18, y + 23, 9.5, p === 3 ? 'Regular' : 'Mono', C.muted, { h: 14 });
    T(pk, d.r, 290, y + 11, 10.5, 'Regular', C.ink2, { h: 16 });
    T(pk, d.c, 416, y + 11, 10.5, 'Regular', C.ink2, { h: 16 });
    chip(pk, 516, y + 10, d.st, d.k, d.ic, { h: 22, size: 10 });
    if (p === 3) T(pk, d.act, 648, y + 11, 10.5, 'Mono', C.running, { h: 16 });
    else T(pk, d.act, 648, y + 11, 10.5, 'Semi Bold', C.ink, { h: 16 });
    if (p < packs.length - 1) hline(pk, 0, y + 42, 740);
  }
  hline(pk, 0, 294, 740);
  T(pk, 'Every pack includes a signed manifest, PDF summary and raw JSON evidence.', 18, 294, 10.5, 'Regular', C.muted, { h: 32 });
  T(pk, 'View generation history →', 0, 294, 10.5, 'Semi Bold', C.ink, { w: 740 - 18, h: 32, align: 'RIGHT' });

  // Auditor sessions
  var au = cardBox(f, 'Auditor sessions', 992, 388, 420, 196);
  T(au, 'Auditor sessions', 16, 14, 13, 'Semi Bold', C.ink);
  btnI(au, 420 - 16 - 114, 10, 114, 28, 'Create session', 'default', 'plus', { size: 11 });
  T(au, 'Time-boxed read-only access for external auditors.', 16, 34, 10.5, 'Regular', C.muted);
  hline(au, 0, 58, 420);
  var ses = [
    { e: 'sarah@audit.io', sub: 'Read-only · Access, Change, Execution · expires in 5d', st: 'Active', k: 'success', ic: 'check-circle' },
    { e: 'j.lee@auditco.com', sub: 'Read-only · expired Nov 20 · watermarked PDFs retained', st: 'Expired', k: 'cancelled', ic: 'clock' }
  ];
  for (var s = 0; s < ses.length; s++) {
    var sy = 66 + s * 48;
    T(au, ses[s].e, 16, sy, 11.5, 'Semi Bold', s === 1 ? C.ink2 : C.ink, { h: 16 });
    T(au, ses[s].sub, 16, sy + 16, 9.5, 'Regular', C.muted, { w: 300, h: 14 });
    chip(au, 0, sy + 2, ses[s].st, ses[s].k, ses[s].ic, { h: 22, size: 10 }).x = 420 - 16 - (s === 0 ? 78 : 86);
    if (s === 0) hline(au, 16, sy + 44, 388, '141414');
  }
  T(au, 'Sessions are watermarked, revocable and dual-logged.', 16, 160, 10, 'Regular', C.muted);
  T(au, 'View session audit →', 16, 176, 10.5, 'Semi Bold', C.ink);

  // Access review
  var ar = cardBox(f, 'Access review', 992, 598, 420, 116);
  T(ar, 'Access review', 16, 12, 13, 'Semi Bold', C.ink);
  T(ar, '14 members · 3 admins · 2 API keys · 3 agent identities', 16, 34, 11, 'Medium', C.ink2);
  P(ar, '3 findings: inactive member (92d), unused key (45d), agent identity without owner.', 16, 52, 388, 10, 'Regular', C.muted, 140);
  T(ar, 'Open access review →', 16, 90, 10.5, 'Semi Bold', C.ink);

  // Retention & erasure
  var re = cardBox(f, 'Retention & erasure log', 236, 730, 740, 126);
  T(re, 'Retention & erasure log', 16, 12, 13, 'Semi Bold', C.ink);
  var ers = [
    { t: 'Erasure request er_2291 · tenant northwind · dry-run passed Nov 26', sub: 'Awaiting second approver · no data deleted yet', st: 'Pending', k: 'retry', ic: 'clock' },
    { t: 'Erasure completed er_2284 · Nov 18 · receipt sha 9c2e…71', sub: 'Retention: 90 days · audit log 365 days', st: 'Completed', k: 'success', ic: 'check-circle' }
  ];
  for (var e = 0; e < ers.length; e++) {
    var ey = 36 + e * 42;
    T(re, ers[e].t, 16, ey, 10.5, 'Medium', C.ink2, { h: 16 });
    T(re, ers[e].sub, 16, ey + 16, 9.5, 'Regular', C.muted, { h: 14 });
    chip(re, 0, ey + 2, ers[e].st, ers[e].k, ers[e].ic, { h: 22, size: 10 }).x = 740 - 16 - (e === 0 ? 84 : 104);
    if (e === 0) hline(re, 16, ey + 38, 708, '141414');
  }

  // Subprocessors
  var sp = cardBox(f, 'Subprocessors & DPA', 992, 730, 420, 126);
  T(sp, 'Subprocessors & DPA', 16, 12, 13, 'Semi Bold', C.ink);
  T(sp, '5 subprocessors · all DPAs accepted', 16, 36, 11, 'Medium', C.ink2);
  T(sp, 'Last DPA acceptance Oct 14, 2026', 16, 54, 10.5, 'Regular', C.muted);
  T(sp, 'View subprocessors →', 16, 90, 10.5, 'Semi Bold', C.ink);
  chip(sp, 0, 12, '5 active', 'success', 'check-circle', { h: 22, size: 10 }).x = 420 - 16 - 86;

  T(f, 'Evidence packs and auditor sessions are Enterprise features. Access review and audit export are included on Team and above.', 236, 868, 10.5, 'Regular', C.muted);
}

function build141(page) {
  var f = screen(page, BATCH4B[1], 15);
  sidebar(f, 'runs');
  topbar(f, ['Acme Production', 'Runs', 'Freshness']);
  header(f, 'Freshness states', "No stale green. Every data view says how old it is, what's missing, and what we don't know.", [
    { label: 'Freshness contract ↗', variant: 'secondary', w: 156 }
  ]);

  fieldLbl(f, 'FRESHNESS BADGES', 236, 128);
  var bc = cardBox(f, 'Freshness badges', 236, 144, 1176, 104);
  var badges = [
    ['Live · as of 10:42:03', 'success', 'pulse', 'Live updates over SSE. Lag under 2 seconds.'],
    ['Stale 45s', 'retry', 'clock', 'No update for 45s. Last known values stay visible.'],
    ['Partial — 2 of 3 sources', 'unknown', 'layers', 'One source is delayed. We say which one.'],
    ['Unknown — last known 10:40', 'unknown', 'help-circle', "Source unreachable. We don't guess a state."],
    ['Degraded — 1 component', 'retry', 'alert-triangle', 'Some live updates are delayed; status still works.']
  ];
  for (var i = 0; i < badges.length; i++) {
    var bx = 18 + i * 224;
    chip(bc, bx, 16, badges[i][0], badges[i][1], badges[i][2], { h: 26, size: 11 });
    P(bc, badges[i][3], bx, 52, 200, 10, 'Regular', C.muted, 140);
  }

  fieldLbl(f, 'STATE PANELS', 236, 264);

  // 1 STALE
  var c1 = cardBox(f, 'Stale panel', 236, 280, 582, 178);
  fieldLbl(c1, 'STALE', 16, 12);
  var p1 = frame(c1, 'Panel', 16, 34, 550, 128, C.sunken, 8, C.hair, 1, true);
  T(p1, 'Runs · queue payments', 14, 10, 11.5, 'Semi Bold', C.ink);
  chip(p1, 0, 9, 'Stale 45s', 'retry', 'clock', { h: 22, size: 10.5 }).x = 550 - 12 - 100;
  T(p1, 'Showing last known data from 10:41:18. Reconnecting to the live stream…', 14, 42, 11, 'Regular', C.ink2, { w: 440, h: 16 });
  hline(p1, 14, 76, 522);
  T(p1, 'last_event 10:41:18 UTC · retry in 3s', 14, 88, 10, 'Mono', C.muted, { h: 28 });
  btnI(p1, 550 - 12 - 100, 86, 100, 28, 'Refresh now', 'default', 'refresh', { size: 10.5 });

  // 2 PARTIAL
  var c2 = cardBox(f, 'Partial panel', 830, 280, 582, 178);
  fieldLbl(c2, 'PARTIAL', 16, 12);
  var p2 = frame(c2, 'Panel', 16, 34, 550, 128, C.sunken, 8, C.hair, 1, true);
  T(p2, 'Usage by queue', 14, 10, 11.5, 'Semi Bold', C.ink);
  chip(p2, 0, 9, 'Partial — 2 of 3 sources', 'unknown', 'layers', { h: 22, size: 10.5 }).x = 550 - 12 - 194;
  var pr = [['payments', '9,840 min', C.success, 'check-circle'], ['reports', '5,210 min', C.success, 'check-circle'], ['emails', 'source delayed — retrying', C.retry, 'clock']];
  for (var r = 0; r < pr.length; r++) {
    icon(p2, pr[r][3], 14, 43 + r * 20, 12, pr[r][2], 2);
    T(p2, pr[r][0], 32, 41 + r * 20, 10.5, 'Regular', C.ink2, { h: 16 });
    T(p2, pr[r][1], 0, 41 + r * 20, 10, 'Mono', pr[r][2], { w: 550 - 12, h: 16, align: 'RIGHT' });
  }
  T(p2, 'Retry missing source →', 14, 104, 10.5, 'Semi Bold', C.ink);

  // 3 UNKNOWN
  var c3 = cardBox(f, 'Unknown panel', 236, 468, 582, 178);
  fieldLbl(c3, 'UNKNOWN', 16, 12);
  var p3 = frame(c3, 'Panel', 16, 34, 550, 128, C.sunken, 8, C.hair, 1, true);
  T(p3, 'run_7a1d…9f02 · effect status', 14, 10, 11.5, 'Mono', C.ink);
  chip(p3, 0, 9, 'Unknown — checking', 'unknown', 'help-circle', { h: 22, size: 10.5 }).x = 550 - 12 - 150;
  P(p3, "We last heard from worker w-05 at 10:40:12 UTC. We won't re-run this effect until a person confirms what happened.", 14, 42, 522, 11, 'Regular', C.ink2, 145);
  T(p3, 'Open Effects →', 14, 100, 10.5, 'Semi Bold', C.ink);
  T(p3, 'effect_key eff_2b7c…91', 0, 100, 10, 'Mono', C.muted, { w: 550 - 12, h: 16, align: 'RIGHT' });

  // 4 CONFLICT
  var c4 = cardBox(f, 'Conflict panel', 830, 468, 582, 178);
  fieldLbl(c4, 'CONFLICT · 409', 16, 12);
  var p4 = frame(c4, 'Panel', 16, 34, 550, 128, C.sunken, 8, C.hair, 1, true);
  T(p4, 'This run changed since you opened it', 14, 10, 11.5, 'Semi Bold', C.ink);
  chip(p4, 0, 9, 'Conflict · 409', 'failed', 'alert-triangle', { h: 22, size: 10.5 }).x = 550 - 12 - 122;
  T(p4, 'Version 7 → 8 · payload edited by @diego at 10:41:52.', 14, 42, 11, 'Regular', C.ink2, { w: 500, h: 16 });
  hline(p4, 14, 76, 522);
  btn(p4, 14, 86, 104, 28, 'Reload latest', 'primary', { size: 10.5 });
  btn(p4, 126, 86, 124, 28, 'Compare changes', 'default', { size: 10.5 });
  T(p4, 'nothing was overwritten', 0, 86, 10, 'Mono', C.muted, { w: 550 - 12, h: 28, align: 'RIGHT' });

  // 5 FORBIDDEN
  var c5 = cardBox(f, 'Forbidden panel', 236, 656, 582, 178);
  fieldLbl(c5, 'FORBIDDEN', 16, 12);
  var p5 = frame(c5, 'Panel', 16, 34, 550, 128, C.sunken, 8, C.hair, 1, true);
  icon(p5, 'lock', 14, 13, 16, C.ink2, 2);
  T(p5, "You don't have permission to view payloads", 38, 11, 11.5, 'Semi Bold', C.ink);
  P(p5, 'IDs, states and timestamps are still visible. Ask a workspace owner for the Developer role to see payloads and logs.', 14, 42, 522, 11, 'Regular', C.ink2, 145);
  T(p5, 'Request access →', 14, 100, 10.5, 'Semi Bold', C.ink);
  T(p5, '403 · scope runs:payload:read', 0, 100, 10, 'Mono', C.muted, { w: 550 - 12, h: 16, align: 'RIGHT' });

  // 6 DEGRADED
  var c6 = cardBox(f, 'Degraded panel', 830, 656, 582, 178);
  fieldLbl(c6, 'DEGRADED BANNER', 16, 12);
  var p6 = frame(c6, 'Panel', 16, 34, 550, 128, C.sunken, 8, C.hair, 1, true);
  var db = frame(p6, 'Banner', 12, 10, 526, 40, mix(C.card, C.retry, 0.08), 8, mix(C.card, C.retry, 0.3), 1, true);
  icon(db, 'alert-triangle', 12, 12, 15, C.retry, 2);
  T(db, 'Some live updates are delayed — last known data is still available.', 34, 0, 10.5, 'Regular', C.ink2, { w: 380, h: 40 });
  T(db, 'Status page ↗', 0, 0, 10.5, 'Semi Bold', C.ink, { w: 526 - 12, h: 40, align: 'RIGHT' });
  fieldLbl(p6, 'RUN DETAIL — FINAL STATE', 14, 60);
  chip(p6, 14, 78, 'Succeeded · final state — live watch ended', 'success', 'check-circle', { h: 24, size: 10.5 });
  T(p6, "Live watch closed at 10:42:09 UTC. This state won't change.", 14, 108, 10.5, 'Regular', C.muted);

  T(f, 'The same contract is used on the status page, exports and API responses (meta.freshness).', 236, 852, 11, 'Regular', C.muted);
}
