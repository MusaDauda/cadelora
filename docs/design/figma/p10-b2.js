/* Page 10 — Settings: CD-086..CD-090 */
var page = figma.root.children.find(function (p) { return p.name === '10 - Flow 08: Settings'; });
await figma.setCurrentPageAsync(page);
await loadFonts();

/* CD-086 · API key revoke confirm */
var f86 = settingsScreen(page, 'CD-086 · API key revoke confirm', 7500, 'API keys', {
  title: 'API keys',
  sub: 'Keys authenticate workers, SDKs, and CI pipelines against Acme Production.',
  actions: [{ label: 'Docs', v: 'secondary', icon: 'external-link' }, { label: 'Create API key', v: 'primary', icon: 'plus' }]
});
apiKeysBase(f86);
pScrim(f86, 0.72);
var m86 = pModal(f86, 460, 200, 520, 500, { name: 'Revoke key dialog' });
var ic86 = card(m86, 24, 24, 40, 40, { fill: ST.failed.bg, border: ST.failed.bd, r: 10 });
pIcon(ic86, 'alert-triangle', 10, 10, 20, C.failed);
pTxt(m86, 78, 26, 'Revoke API key?', { size: 18, lh: 24, fw: 'sb', color: C.ink, ls: -0.2 });
pTxt(m86, 78, 54, "This takes effect immediately and can't be undone.", { size: 12, lh: 16, color: C.muted });
pIcon(m86, 'x', 478, 28, 18, C.muted);
pTxt(m86, 24, 92, "Any worker, SDK, or CI pipeline using this key will stop authenticating right away. You'll need to create a new key and redeploy.", { size: 12, lh: 18, color: C.ink2, w: 472 });
var kb86 = card(m86, 24, 146, 472, 64, { fill: C.sunken, border: C.hair, r: 8 });
pTxt(kb86, 14, 11, 'Production workers', { size: 13, lh: 18, fw: 'sb', color: C.ink });
pTxt(kb86, 14, 32, 'cdlr_live_7f3k••••••••c21a', { size: 11, lh: 16, mono: true, color: C.muted });
var ch86 = pChip(kb86, 0, 20, 'Active', 'success', 'check-circle'); ch86.x = 458 - ch86.width;
var ib86 = card(m86, 24, 222, 472, 80, { fill: C.card, border: C.hair, r: 8 });
pTxt(ib86, 14, 12, 'What will stop working', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pIcon(ib86, 'dot', 14, 38, 8, C.muted);
pTxt(ib86, 28, 34, '14 connected workers lose access within about 30 seconds', { size: 12, lh: 16, color: C.ink2 });
pIcon(ib86, 'dot', 14, 58, 8, C.muted);
pTxt(ib86, 28, 54, 'Last used 12 seconds ago by worker w-03', { size: 12, lh: 16, color: C.ink2 });
pTxt(m86, 24, 320, 'Type production-workers to confirm', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pField(m86, 24, 340, 472, 'production-workers', { h: 40, mono: true, focus: true });
pTxt(m86, 24, 388, "This is the key's name, not the secret.", { size: 11, lh: 16, color: C.muted });
hline(m86, 0, 420, 520, C.hair);
var rev86 = pBtn(m86, 0, 436, 'Revoke key', { v: 'dangerSolid', h: 36 });
rev86.x = 496 - rev86.width;
var can86 = pBtn(m86, 0, 436, 'Cancel', { h: 36 });
can86.x = rev86.x - 8 - can86.width;

/* CD-087 · Webhooks */
var f87 = settingsScreen(page, 'CD-087 · Webhooks', 9000, 'Webhooks', {
  title: 'Webhooks',
  sub: 'Send run events to your own services. Failed deliveries retry automatically for up to 24 hours.',
  actions: [{ label: 'Docs', v: 'secondary', icon: 'external-link' }, { label: 'Create webhook', v: 'primary', icon: 'plus' }]
});
webhooksBase(f87);

/* CD-088 · Create webhook */
var f88 = settingsScreen(page, 'CD-088 · Create webhook', 10500, 'Webhooks', {
  title: 'Create webhook',
  sub: 'Send run and workspace events to an HTTPS endpoint you control.',
  back: 'Webhooks',
  actions: [{ label: 'Cancel', v: 'secondary' }, { label: 'Create webhook', v: 'primary' }]
});
var form = card(f88, 236, 198, 752, 660, { fill: C.card, border: C.hair, r: 10 });
pTxt(form, 24, 21, '01', { size: 11, lh: 16, mono: true, color: C.muted });
pTxt(form, 48, 18, 'Endpoint', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pTxt(form, 24, 50, 'Name', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pField(form, 24, 68, 704, 'Billing events', { h: 36 });
pTxt(form, 24, 112, 'Shown in deliveries and audit entries.', { size: 11, lh: 16, color: C.muted });
pTxt(form, 24, 140, 'Endpoint URL', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pField(form, 24, 158, 704, 'https://api.acme.dev/hooks/cadelora', { h: 36, mono: true, check: true });
pTxt(form, 24, 202, "Must be HTTPS. We'll send a test event right after you save.", { size: 11, lh: 16, color: C.muted });
hline(form, 24, 228, 704, C.hair);
pTxt(form, 24, 245, '02', { size: 11, lh: 16, mono: true, color: C.muted });
pTxt(form, 48, 242, 'Events to send', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pTxt(form, 0, 244, 'Select all', { size: 12, lh: 16, fw: 'sb', color: C.ink, w: 704, align: 'RIGHT' }).x = 24;
pTxt(form, 24, 268, 'Choose which events trigger a delivery.', { size: 11, lh: 16, color: C.muted });
var evsL = [['run.succeeded', 1], ['run.failed', 1], ['run.cancelled', 0], ['run.retried', 1]];
var evsR = [['worker.lost', 0], ['schedule.missed', 0], ['batch.completed', 0], ['invoice.paid', 1]];
for (var ei = 0; ei < 4; ei++) {
  var ey = 294 + ei * 30;
  pCheck(form, 24, ey + 1, evsL[ei][1]);
  pTxt(form, 50, ey, evsL[ei][0], { size: 11, lh: 16, mono: true, color: evsL[ei][1] ? C.ink2 : C.muted });
  pCheck(form, 364, ey + 1, evsR[ei][1]);
  pTxt(form, 390, ey, evsR[ei][0], { size: 11, lh: 16, mono: true, color: evsR[ei][1] ? C.ink2 : C.muted });
}
pTxt(form, 24, 422, '5 of 14 event types selected · 9 more under Advanced events', { size: 11, lh: 16, color: C.muted });
hline(form, 24, 448, 704, C.hair);
pTxt(form, 24, 465, '03', { size: 11, lh: 16, mono: true, color: C.muted });
pTxt(form, 48, 462, 'Delivery', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pTxt(form, 24, 494, 'Retry policy', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pField(form, 24, 512, 340, 'Automatic retries · up to 24 hours', { h: 36, chevron: true });
pTxt(form, 24, 556, 'Retries at 30s, 1m, 2m, 5m, 15m, 1h, 4h, 8h.', { size: 11, lh: 16, color: C.muted });
pTxt(form, 388, 494, 'Request timeout', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pField(form, 388, 512, 316, '10 seconds', { h: 36, chevron: true });
pTxt(form, 388, 556, 'Max time we wait for a 2xx response.', { size: 11, lh: 16, color: C.muted });
var tr88 = card(form, 24, 588, 704, 54, { fill: C.sunken, border: C.hair, r: 10 });
pTxt(tr88, 14, 9, 'Include full run payload', { size: 12, lh: 16, fw: 'sb', color: C.ink });
pTxt(tr88, 14, 29, 'Otherwise deliveries include IDs, status, and timestamps only.', { size: 11, lh: 16, color: C.muted });
pToggle(tr88, 654, 17, true);
var ex88 = card(f88, 1012, 198, 400, 360, { fill: C.card, border: C.hair, r: 10 });
pTxt(ex88, 18, 16, 'Example payload', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pTxt(ex88, 18, 40, 'Sent for every run.succeeded event.', { size: 11, lh: 16, color: C.muted });
var jb = card(ex88, 18, 66, 364, 246, { fill: C.sunken, border: C.hair, r: 8 });
pIcon(jb, 'copy', 334, 12, 14, C.muted);
var json1 = ['{', '  "id": "evt_9f2a4c71",', '  "type": "run.succeeded",', '  "created_at": "2026-12-16T14:42:18Z",', '  "workspace": "ws_acme_prod",', '  "data": {', '    "run_id": "run_8d21…77be",', '    "task": "send_receipt",', '    "queue": "emails",', '    "status": "succeeded",', '    "attempt": 1,', '    "duration_ms": 3200', '  }', '}'].join('\n');
pTxt(jb, 14, 12, json1, { size: 11, lh: 16, mono: true, color: C.ink2, w: 336 });
pTxt(ex88, 18, 326, 'View event reference ↗', { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
var sig88 = card(f88, 1012, 574, 400, 284, { fill: C.card, border: C.hair, r: 10 });
pTxt(sig88, 18, 16, 'Verify signatures', { size: 14, lh: 20, fw: 'sb', color: C.ink });
pTxt(sig88, 18, 42, 'Each request is signed. Verify the signature using your signing secret.', { size: 12, lh: 18, color: C.ink2, w: 364 });
var cb88 = card(sig88, 18, 96, 364, 96, { fill: C.sunken, border: C.hair, r: 8 });
var code88 = ["const sig = req.headers['cadelora-signature'];", "const mac = hmac('sha256', secret, body);", "if (!timingSafeEqual(mac, sig)) return 401;"].join('\n');
pTxt(cb88, 14, 12, code88, { size: 11, lh: 16, mono: true, color: C.ink2, w: 336 });
pTxt(sig88, 18, 210, 'Read verification guide ↗', { size: 12, lh: 16, fw: 'sb', color: C.ink2 });
pTxt(sig88, 18, 240, 'The signing secret is shown once when the endpoint is created. Rotate it anytime.', { size: 11, lh: 16, color: C.muted, w: 364 });

/* CD-089 · Webhook deliveries */
var f89 = settingsScreen(page, 'CD-089 · Webhook deliveries', 12000, 'Webhooks', {
  title: 'Webhook deliveries',
  sub: 'Every event sent to Billing events · https://api.acme.dev/hooks/cadelora/billing',
  back: 'Webhooks',
  actions: [{ label: 'Edit endpoint', v: 'secondary' }, { label: 'Send test event', v: 'primary', icon: 'send' }]
});
pField(f89, 236, 198, 250, 'Search event ID...', { icon: 'search', h: 32, placeholder: true });
pField(f89, 498, 198, 126, 'All statuses', { h: 32, chevron: true, color: C.ink2 });
pField(f89, 636, 198, 146, 'All events', { h: 32, chevron: true, color: C.ink2 });
pField(f89, 794, 198, 146, 'Last 24 hours', { h: 32, chevron: true, color: C.ink2 });
var sc1 = pChip(f89, 0, 202, 'Succeeded 38', 'success', 'check-circle');
var sc2 = pChip(f89, 0, 202, 'Retrying 1', 'retry', 'refresh');
var sc3 = pChip(f89, 0, 202, 'Failed 2', 'failed', 'x-circle');
var stw = sc1.width + sc2.width + sc3.width + 12;
sc1.x = 1412 - stw; sc2.x = sc1.x + sc1.width + 6; sc3.x = sc2.x + sc2.width + 6;
var list89 = card(f89, 236, 244, 716, 632, { fill: C.card, border: C.hair, r: 10, clip: true });
pTableHead(list89, [{ x: 16, label: 'Event' }, { x: 320, label: 'Status' }, { x: 440, label: 'Attempts' }, { x: 540, label: 'Delivered' }], 36);
var delivs = [
  ['run.succeeded', 'evt_9f2a4c71', 'Succeeded', 'success', 'check-circle', '1 of 8', '14s ago', '184 ms'],
  ['invoice.paid', 'evt_8e1b3d20', 'Succeeded', 'success', 'check-circle', '1 of 8', '2m ago', '212 ms'],
  ['run.failed', 'evt_7d4c2a95', 'Retrying', 'retry', 'refresh', '3 of 8', '5m ago', '1.2 s'],
  ['run.succeeded', 'evt_6c3b1f84', 'Succeeded', 'success', 'check-circle', '1 of 8', '8m ago', '167 ms'],
  ['run.succeeded', 'evt_5b2a9e73', 'Succeeded', 'success', 'check-circle', '1 of 8', '14m ago', '191 ms'],
  ['run.cancelled', 'evt_4a1c8d62', 'Succeeded', 'success', 'check-circle', '1 of 8', '22m ago', '148 ms'],
  ['invoice.paid', 'evt_3f9e7c51', 'Succeeded', 'success', 'check-circle', '1 of 8', '31m ago', '203 ms'],
  ['run.failed', 'evt_2e8d6b40', 'Failed', 'failed', 'x-circle', '8 of 8', '1h ago', '10.0 s timeout'],
  ['run.succeeded', 'evt_1d7c5a2f', 'Succeeded', 'success', 'check-circle', '1 of 8', '2h ago', '176 ms'],
  ['invoice.paid', 'evt_0c6b4e1e', 'Succeeded', 'success', 'check-circle', '1 of 8', '3h ago', '198 ms']
];
delivs.forEach(function (d, i) {
  var dy = 36 + i * 56;
  if (i === 2) { rect(list89, 0, dy, 716, 56, mix(C.ink, C.card, 0.06), { r: 0 }); rect(list89, 0, dy, 2, 56, C.ink, { r: 0 }); }
  if (i) hline(list89, 0, dy, 716, '#141414');
  pTxt(list89, 16, dy + 10, d[0], { size: 13, lh: 18, fw: 'sb', color: C.ink });
  pTxt(list89, 16, dy + 30, d[1], { size: 11, lh: 16, mono: true, color: C.muted });
  pChip(list89, 320, dy + 16, d[2], d[3], d[4]);
  pTxt(list89, 440, dy + 20, d[5], { size: 11, lh: 16, mono: true, color: C.ink2 });
  pTxt(list89, 540, dy + 10, d[6], { size: 12, lh: 16, color: C.ink2 });
  pTxt(list89, 540, dy + 30, d[7], { size: 11, lh: 16, mono: true, color: d[7].indexOf('timeout') !== -1 ? C.failed : C.muted });
});
rect(list89, 0, 596, 716, 36, C.sunken, { r: 0 });
hline(list89, 0, 596, 716, C.hair);
pTxt(list89, 16, 606, 'Showing 10 of 41 deliveries · last 24 hours', { size: 11, lh: 16, color: C.muted });
pTxt(list89, 0, 606, 'Export CSV', { size: 12, lh: 16, fw: 'sb', color: C.ink, w: 120, align: 'RIGHT' }).x = 580;
var det = card(f89, 968, 244, 444, 632, { fill: C.card, border: C.hair, r: 10 });
pTxt(det, 18, 17, 'evt_7d4c2a95', { size: 13, lh: 18, mono: true, fw: 'm', color: C.ink });
var dch = pChip(det, 0, 15, 'Retrying', 'retry', 'refresh'); dch.x = 426 - dch.width;
pTxt(det, 18, 42, 'run.failed · Billing events', { size: 12, lh: 16, color: C.ink2 });
hline(det, 18, 66, 408, C.hair);
pTxt(det, 18, 78, 'Created', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pTxt(det, 18, 96, '14:42:18 UTC', { size: 12, lh: 16, color: C.ink });
pTxt(det, 226, 78, 'Next retry', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pTxt(det, 226, 96, '14:44:02 UTC · in 38s', { size: 12, lh: 16, fw: 'm', color: C.retry });
hline(det, 18, 122, 408, C.hair);
pTxt(det, 18, 134, 'Attempts', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
var atts = [['Attempt 1', '502 Bad Gateway', '1.2s', C.muted], ['Attempt 2', '502 Bad Gateway', '1.1s', C.muted], ['Attempt 3', '502 Bad Gateway', '1.2s', C.muted], ['Next · Attempt 4', 'scheduled', 'in 38s', C.retry]];
atts.forEach(function (a, i) {
  var ay = 158 + i * 26;
  circle(det, 20, ay + 5, 7, a[3]);
  pTxt(det, 36, ay, a[0], { size: 12, lh: 16, fw: i === 3 ? 'm' : 'r', color: i === 3 ? C.retry : C.ink2 });
  pTxt(det, 150, ay, a[1], { size: 11, lh: 16, color: i === 3 ? C.muted : C.ink2 });
  pTxt(det, 0, ay, a[2], { size: 11, lh: 16, mono: true, color: a[3], w: 408, align: 'RIGHT' }).x = 18;
});
hline(det, 18, 268, 408, C.hair);
pTxt(det, 18, 280, 'Payload', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
var pb = card(det, 18, 300, 408, 140, { fill: C.sunken, border: C.hair, r: 8 });
pIcon(pb, 'copy', 380, 12, 14, C.muted);
var json2 = ['{', '  "id": "evt_7d4c2a95",', '  "type": "run.failed",', '  "run_id": "run_66e2…1b4d",', '  "task": "generate_report",', '  "queue": "reports",', '  "error": "Upstream timeout after 30s"', '}'].join('\n');
pTxt(pb, 14, 12, json2, { size: 11, lh: 16, mono: true, color: C.ink2, w: 356 });
pTxt(det, 18, 454, 'Response', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
var rb = card(det, 18, 474, 408, 66, { fill: C.sunken, border: C.hair, r: 8 });
pIcon(rb, 'chevron-right', 14, 14, 14, C.muted);
pTxt(rb, 36, 12, '502 Bad Gateway', { size: 12, lh: 16, fw: 'sb', color: C.failed });
pTxt(rb, 0, 13, 'Show details', { size: 11, lh: 16, color: C.ink2, w: 120, align: 'RIGHT' }).x = 272;
pTxt(rb, 36, 36, 'The endpoint closed the connection before responding.', { size: 11, lh: 16, color: C.ink2 });
hline(det, 18, 556, 408, C.hair);
pBtn(det, 18, 572, 'Retry now', { h: 32 });
var cp89 = pBtn(det, 0, 572, 'Copy event ID', { icon: 'copy', h: 32 }); cp89.x = 426 - cp89.width;
pTxt(det, 0, 604, 'View endpoint ↗', { size: 12, lh: 16, fw: 'sb', color: C.ink2, w: 140, align: 'RIGHT' }).x = 286;

/* CD-090 · Webhook test ping */
var f90 = settingsScreen(page, 'CD-090 · Webhook test ping', 13500, 'Webhooks', {
  title: 'Webhooks',
  sub: 'Send run events to your own services. Failed deliveries retry automatically for up to 24 hours.',
  actions: [{ label: 'Docs', v: 'secondary', icon: 'external-link' }, { label: 'Create webhook', v: 'primary', icon: 'plus' }]
});
webhooksBase(f90);
pScrim(f90, 0.72);
var m90 = pModal(f90, 400, 120, 640, 664, { name: 'Test webhook dialog' });
var ic90 = card(m90, 24, 24, 40, 40, { fill: ST.running.bg, border: ST.running.bd, r: 10 });
pIcon(ic90, 'send', 10, 10, 20, C.running);
pTxt(m90, 78, 26, 'Test webhook', { size: 18, lh: 24, fw: 'sb', color: C.ink, ls: -0.2 });
pTxt(m90, 78, 54, 'Send a sample event to Billing events and inspect the response.', { size: 12, lh: 16, color: C.muted });
pIcon(m90, 'x', 598, 28, 18, C.muted);
var eb90 = card(m90, 24, 92, 592, 64, { fill: C.sunken, border: C.hair, r: 8 });
pTxt(eb90, 14, 10, 'Endpoint', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pTxt(eb90, 14, 28, 'Billing events', { size: 13, lh: 18, fw: 'sb', color: C.ink });
pTxt(eb90, 14, 46, 'https://api.acme.dev/hooks/cadelora', { size: 11, lh: 16, mono: true, color: C.muted });
var ech90 = pChip(eb90, 0, 20, 'Enabled', 'success', 'check-circle'); ech90.x = 578 - ech90.width;
pTxt(m90, 24, 172, 'Event to send', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
pField(m90, 24, 190, 380, 'run.succeeded — Run finished successfully', { h: 36, chevron: true });
pBtn(m90, 416, 190, 'Send test event', { v: 'primary', icon: 'send', h: 36, w: 200 });
var ok90 = card(m90, 24, 248, 592, 52, { fill: ST.success.bg, border: ST.success.bd, r: 8 });
pIcon(ok90, 'check-circle', 14, 17, 18, C.success);
pTxt(ok90, 42, 9, 'Delivered · 200 OK in 184 ms', { size: 13, lh: 18, fw: 'sb', color: C.success });
pTxt(ok90, 42, 29, 'Response received at 14:46:02 UTC · attempt 1 of 8', { size: 11, lh: 16, color: C.ink2 });
var rh90 = card(m90, 24, 316, 592, 48, { fill: C.card, border: C.hair, r: 8 });
pIcon(rh90, 'chevron-right', 14, 17, 14, C.muted);
pTxt(rh90, 36, 15, 'Response headers (4)', { size: 12, lh: 16, fw: 'm', color: C.ink2 });
pTxt(rh90, 0, 15, 'Show headers', { size: 11, lh: 16, color: C.ink2, w: 120, align: 'RIGHT' }).x = 456;
pTxt(m90, 24, 388, 'Request body', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
var b90 = card(m90, 24, 406, 592, 126, { fill: C.sunken, border: C.hair, r: 8 });
pIcon(b90, 'copy', 564, 12, 14, C.muted);
var json3 = ['{', '  "id": "evt_test_4b2e9c71",', '  "type": "run.succeeded",', '  "test": true,', '  "created_at": "2026-12-16T14:46:02Z",', '  "data": { "run_id": "run_test_0001", "task": "send_receipt", "queue": "emails" }', '}'].join('\n');
pTxt(b90, 14, 12, json3, { size: 11, lh: 16, mono: true, color: C.ink2, w: 536 });
pTxt(m90, 24, 556, 'Test events are logged in Deliveries and kept for 30 days.', { size: 11, lh: 16, color: C.muted });
hline(m90, 0, 592, 640, C.hair);
var done90 = pBtn(m90, 0, 608, 'Done', { v: 'primary', h: 36 });
done90.x = 616 - done90.width;
var vd90 = pBtn(m90, 0, 608, 'View in deliveries', { h: 36 });
vd90.x = done90.x - 8 - vd90.width;

return 'built CD-086..090';
