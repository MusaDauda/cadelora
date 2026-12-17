// ---- Batch 2: CD-086 .. CD-090 ----
var page = figma.root.children.find(function (p) { return p.name === '10 - Flow 08: Settings'; });
await figma.setCurrentPageAsync(page);
await Promise.all([
  figma.loadFontAsync({ family: 'Inter', style: 'Regular' }),
  figma.loadFontAsync({ family: 'Inter', style: 'Medium' }),
  figma.loadFontAsync({ family: 'Inter', style: 'Semi Bold' }),
  figma.loadFontAsync({ family: 'Inter', style: 'Bold' }),
  figma.loadFontAsync({ family: 'JetBrains Mono', style: 'Regular' }),
  figma.loadFontAsync({ family: 'JetBrains Mono', style: 'Medium' })
]);
var names = [
  'CD-086 · API key revoke confirm',
  'CD-087 · Webhooks',
  'CD-088 · Create webhook',
  'CD-089 · Webhook deliveries',
  'CD-090 · Webhook test ping'
];
page.children.slice().forEach(function (c) {
  if (names.indexOf(c.name) !== -1) c.remove();
});

// ===== CD-086 · API key revoke confirm =====
var f86 = screen(page, names[0], 5);
apiKeysBase(f86);
scrim(f86);
var m86 = frame(f86, 'Revoke key dialog', 566, 210, 520, 490, C.card, 12, C.strong, 1);
shadow(m86);
var ic86 = frame(m86, 'Warning icon', 24, 24, 40, 40, mix(C.card, C.failed, 0.14), 99, mix(C.card, C.failed, 0.35), 1);
icon(ic86, 'alert-triangle', 10, 10, 20, C.failed);
T(m86, 'Revoke API key?', 78, 28, 17, 'Bold', C.ink);
T(m86, 'This takes effect immediately and can’t be undone.', 78, 54, 12, 'Regular', C.muted);
P(m86, 'Any worker, SDK or CI pipeline using this key will stop authenticating right away. You’ll need to create a new key and redeploy.', 24, 92, 472, 12.5, 'Regular', C.ink2, 150);
var kb86 = frame(m86, 'Key summary', 24, 146, 472, 64, C.sunken, 8, C.hair, 1);
T(kb86, 'Production workers', 14, 11, 12.5, 'Semi Bold', C.ink);
T(kb86, 'cdlr_live_7f3k••••••••c21a', 14, 30, 11, 'Mono', C.muted);
var ch86 = chip(kb86, 0, 20, 'Active', 'success', 'check-circle');
ch86.x = 472 - 14 - ch86.width;
var ib86 = frame(m86, 'Impact', 24, 222, 472, 76, C.card, 8, C.hair, 1);
eyebrow(ib86, 'WHAT WILL STOP WORKING', 14, 12);
ellipse(ib86, 15, 36, 4, 4, C.muted);
T(ib86, '14 connected workers lose access within about 30 seconds', 26, 30, 12, 'Regular', C.ink2);
ellipse(ib86, 15, 54, 4, 4, C.muted);
T(ib86, 'Last used 12 seconds ago by worker w-03', 26, 48, 12, 'Regular', C.ink2);
label(m86, 'Type production-workers to confirm', 24, 318);
input(m86, 24, 338, 472, 38, 'production-workers', { mono: true, focus: true });
T(m86, 'This is the key’s name, not the secret.', 24, 384, 11, 'Regular', C.muted);
divider(m86, 24, 414, 472);
btn(m86, 392, 432, 104, 34, 'Revoke key', 'danger');
btn(m86, 300, 432, 82, 34, 'Cancel', 'secondary');

// ===== CD-087 · Webhooks =====
var f87 = screen(page, names[1], 6);
webhooksBase(f87);

// ===== CD-088 · Create webhook =====
var f88 = screen(page, names[2], 7);
sidebar(f88, 'settings');
topbar(f88, ['Acme Production', 'Settings', 'Webhooks', 'Create webhook']);
header(f88, 'Create webhook', 'Send run and workspace events to an HTTPS endpoint you control.', [
  { label: 'Cancel', variant: 'secondary', w: 84 },
  { label: 'Create webhook', variant: 'primary', w: 136 }
], { back: 'Webhooks' });
settingsTabs(f88, 'webhooks', 142);
var form = frame(f88, 'Create webhook form', 236, 194, 752, 664, C.card, 10, C.hair, 1);
T(form, '01', 24, 21, 10.5, 'Mono', C.muted);
T(form, 'Endpoint', 48, 20, 12.5, 'Semi Bold', C.ink);
label(form, 'Name', 24, 50);
input(form, 24, 68, 704, 36, 'Billing events', {});
T(form, 'Shown in deliveries and audit entries.', 24, 110, 11, 'Regular', C.muted);
label(form, 'Endpoint URL', 24, 138);
input(form, 24, 156, 704, 36, 'https://api.acme.dev/hooks/cadelora', { mono: true });
T(form, 'Must be HTTPS. We’ll send a test event right after you save.', 24, 198, 11, 'Regular', C.muted);
divider(form, 24, 224, 704);
T(form, '02', 24, 243, 10.5, 'Mono', C.muted);
T(form, 'Events to send', 48, 242, 12.5, 'Semi Bold', C.ink);
T(form, 'Select all', 0, 242, 11.5, 'Semi Bold', C.ink, { w: 704, align: 'RIGHT' });
T(form, 'Choose which events trigger a delivery.', 24, 266, 11, 'Regular', C.muted);
var evsL = [['run.succeeded', 1], ['run.failed', 1], ['run.cancelled', 0], ['run.retried', 1]];
var evsR = [['worker.lost', 0], ['schedule.missed', 0], ['batch.completed', 0], ['invoice.paid', 1]];
for (var ei = 0; ei < 4; ei++) {
  var ey = 292 + ei * 30;
  checkbox(form, 24, ey + 1, evsL[ei][1]);
  T(form, evsL[ei][0], 50, ey, 11.5, 'Mono', evsL[ei][1] ? C.ink2 : C.muted);
  checkbox(form, 364, ey + 1, evsR[ei][1]);
  T(form, evsR[ei][0], 390, ey, 11.5, 'Mono', evsR[ei][1] ? C.ink2 : C.muted);
}
T(form, '5 of 14 event types selected · 9 more under Advanced events', 24, 420, 11, 'Regular', C.muted);
divider(form, 24, 446, 704);
T(form, '03', 24, 465, 10.5, 'Mono', C.muted);
T(form, 'Delivery', 48, 464, 12.5, 'Semi Bold', C.ink);
label(form, 'Retry policy', 24, 494);
select(form, 24, 512, 340, 36, 'Automatic retries · up to 24 hours', { bg: C.sunken });
T(form, 'Retries at 30s, 1m, 2m, 5m, 15m, 1h, 4h, 8h.', 24, 554, 11, 'Regular', C.muted);
label(form, 'Request timeout', 388, 494);
select(form, 388, 512, 316, 36, '10 seconds', { bg: C.sunken });
T(form, 'Max time we wait for a 2xx response.', 388, 554, 11, 'Regular', C.muted);
var tr88 = frame(form, 'Payload toggle', 24, 588, 704, 52, C.sunken, 8, C.hair, 1);
T(tr88, 'Include full run payload', 14, 10, 12.5, 'Semi Bold', C.ink);
T(tr88, 'Otherwise deliveries include IDs, status and timestamps only.', 14, 29, 11, 'Regular', C.muted);
toggle(tr88, 654, 16, true);
// right panel
var ex88 = frame(f88, 'Example payload', 1012, 194, 400, 356, C.card, 10, C.hair, 1);
T(ex88, 'Example payload', 18, 16, 12.5, 'Semi Bold', C.ink);
T(ex88, 'Sent for every run.succeeded event.', 18, 38, 11, 'Regular', C.muted);
var jb = frame(ex88, 'Payload JSON', 18, 60, 364, 260, C.sunken, 8, C.hair, 1);
icon(jb, 'copy', 336, 11, 13, C.muted);
var json1 = [
  '{',
  '  "id": "evt_9f2a4c71",',
  '  "type": "run.succeeded",',
  '  "created_at": "2026-12-16T10:42:18Z",',
  '  "workspace": "ws_acme_prod",',
  '  "data": {',
  '    "run_id": "run_8d21…77be",',
  '    "task": "send_receipt",',
  '    "queue": "emails",',
  '    "status": "succeeded",',
  '    "attempt": 1,',
  '    "duration_ms": 3200',
  '  }',
  '}'
].join('\n');
P(jb, json1, 14, 11, 336, 10.5, 'Mono', C.ink2, 155);
linkText(ex88, 'View event reference ↗', 18, 332, 11.5, C.ink);
var sig88 = frame(f88, 'Verify signatures', 1012, 566, 400, 300, C.card, 10, C.hair, 1);
T(sig88, 'Verify signatures', 18, 16, 12.5, 'Semi Bold', C.ink);
P(sig88, 'Each request is signed. Verify the signature using your signing secret.', 18, 40, 364, 11.5, 'Regular', C.ink2, 150);
var cb88 = frame(sig88, 'Verify code', 18, 104, 364, 92, C.sunken, 8, C.hair, 1);
var code88 = [
  'const sig = req.headers[\'cadelora-signature\'];',
  'const mac = hmac(\'sha256\', secret, body);',
  'if (!timingSafeEqual(mac, sig)) return 401;'
].join('\n');
P(cb88, code88, 14, 11, 336, 10.5, 'Mono', C.ink2, 155);
linkText(sig88, 'Read verification guide ↗', 18, 210, 11.5, C.ink);
P(sig88, 'The signing secret is shown once when the endpoint is created. Rotate it anytime.', 18, 238, 364, 11, 'Regular', C.muted, 150);

// ===== CD-089 · Webhook deliveries =====
var f89 = screen(page, names[3], 8);
sidebar(f89, 'settings');
topbar(f89, ['Acme Production', 'Settings', 'Webhooks', 'Deliveries']);
header(f89, 'Webhook deliveries', 'Every event sent to Billing events · https://api.acme.dev/hooks/cadelora/billing', [
  { label: 'Edit endpoint', variant: 'secondary', w: 110 },
  { label: 'Send test event', variant: 'primary', w: 132 }
], { back: 'Webhooks' });
settingsTabs(f89, 'webhooks', 142);
input(f89, 236, 194, 250, 32, 'Search event ID…', { placeholder: true, icon: 'search', bg: C.card });
select(f89, 498, 194, 126, 32, 'All statuses');
select(f89, 636, 194, 146, 32, 'All events');
select(f89, 794, 194, 146, 32, 'Last 24 hours');
var sc1 = chip(f89, 0, 198, 'Succeeded 38', 'success', 'check-circle');
var sc2 = chip(f89, 0, 198, 'Retrying 1', 'retry', 'refresh');
var sc3 = chip(f89, 0, 198, 'Failed 2', 'failed', 'x-circle');
var stw = sc1.width + sc2.width + sc3.width + 12;
sc1.x = 1412 - stw;
sc2.x = sc1.x + sc1.width + 6;
sc3.x = sc2.x + sc2.width + 6;
var list89 = frame(f89, 'Deliveries list', 236, 240, 716, 632, C.card, 10, C.hair, 1);
rect(list89, 0, 0, 716, 34, C.sunken, 0);
T(list89, 'EVENT', 16, 11, 10, 'Semi Bold', C.muted, { ls: 6 });
T(list89, 'STATUS', 324, 11, 10, 'Semi Bold', C.muted, { ls: 6 });
T(list89, 'ATT.', 444, 11, 10, 'Semi Bold', C.muted, { ls: 6 });
T(list89, 'DELIVERED', 544, 11, 10, 'Semi Bold', C.muted, { ls: 6 });
var delivs = [
  ['run.succeeded', 'evt_9f2a4c71', 'Succeeded', 'success', 'check-circle', '1 / 8', '14s ago', '184ms'],
  ['invoice.paid', 'evt_8e1b3d20', 'Succeeded', 'success', 'check-circle', '1 / 8', '2m ago', '212ms'],
  ['run.failed', 'evt_7d4c2a95', 'Retrying', 'retry', 'refresh', '3 / 8', '5m ago', '1.2s'],
  ['run.succeeded', 'evt_6c3b1f84', 'Succeeded', 'success', 'check-circle', '1 / 8', '8m ago', '167ms'],
  ['run.succeeded', 'evt_5b2a9e73', 'Succeeded', 'success', 'check-circle', '1 / 8', '14m ago', '191ms'],
  ['run.cancelled', 'evt_4a1c8d62', 'Succeeded', 'success', 'check-circle', '1 / 8', '22m ago', '148ms'],
  ['invoice.paid', 'evt_3f9e7c51', 'Succeeded', 'success', 'check-circle', '1 / 8', '31m ago', '203ms'],
  ['run.failed', 'evt_2e8d6b40', 'Failed', 'failed', 'x-circle', '8 / 8', '1h ago', '10.0s timeout'],
  ['run.succeeded', 'evt_1d7c5a2f', 'Succeeded', 'success', 'check-circle', '1 / 8', '2h ago', '176ms'],
  ['invoice.paid', 'evt_0c6b4e1e', 'Succeeded', 'success', 'check-circle', '1 / 8', '3h ago', '198ms']
];
for (var di = 0; di < delivs.length; di++) {
  var d = delivs[di];
  var dy = 34 + di * 56;
  if (di === 2) {
    rect(list89, 0, dy, 716, 56, mix(C.card, C.ink, 0.06), 0);
    rect(list89, 0, dy, 2, 56, C.ink, 0);
  }
  T(list89, d[0], 16, dy + 11, 12.5, 'Semi Bold', C.ink);
  T(list89, d[1], 16, dy + 29, 10.5, 'Mono', C.muted);
  chip(list89, 324, dy + 16, d[2], d[3], d[4]);
  T(list89, d[5], 444, dy + 20, 11.5, 'Mono', C.ink2);
  T(list89, d[6], 544, dy + 11, 12, 'Regular', C.ink2);
  T(list89, d[7], 544, dy + 29, 10.5, 'Mono', d[7].indexOf('timeout') !== -1 ? C.failed : C.muted);
  if (di < delivs.length - 1) rect(list89, 0, dy + 56, 716, 1, C.hair, 0);
}
rect(list89, 0, 594, 716, 38, C.sunken, 0);
T(list89, 'Showing 10 of 41 deliveries · last 24 hours', 16, 594, 11.5, 'Regular', C.muted, { h: 38 });
T(list89, 'Export CSV', 0, 594, 11.5, 'Semi Bold', C.ink, { w: 700, h: 38, align: 'RIGHT' });
// detail panel
var det = frame(f89, 'Delivery detail', 968, 240, 444, 632, C.card, 10, C.hair, 1);
T(det, 'evt_7d4c2a95', 18, 17, 12.5, 'Mono', C.ink);
var dch = chip(det, 0, 15, 'Retrying', 'retry', 'refresh');
dch.x = 444 - 18 - dch.width;
T(det, 'run.failed · Billing events', 18, 39, 11.5, 'Regular', C.ink2);
divider(det, 18, 64, 408);
eyebrow(det, 'CREATED', 18, 78);
T(det, '10:42:18 UTC', 18, 93, 11.5, 'Regular', C.ink);
eyebrow(det, 'NEXT RETRY', 226, 78);
T(det, '10:44:02 UTC · in 38s', 226, 93, 11.5, 'Medium', C.retry);
divider(det, 18, 118, 408);
eyebrow(det, 'ATTEMPTS', 18, 130);
var atts = [
  ['Attempt 1', '502 Bad Gateway', '1.2s', C.muted],
  ['Attempt 2', '502 Bad Gateway', '1.1s', C.muted],
  ['Attempt 3', '502 Bad Gateway', '1.2s', C.muted],
  ['Next · Attempt 4', 'scheduled', 'in 38s', C.retry]
];
for (var ai = 0; ai < atts.length; ai++) {
  var ay = 146 + ai * 26;
  ellipse(det, 20, ay + 5, 6, 6, atts[ai][3]);
  T(det, atts[ai][0], 36, ay + 1, 11.5, 'Medium', ai === 3 ? C.retry : C.ink2);
  T(det, atts[ai][1], 150, ay + 1, 11, 'Regular', ai === 3 ? C.muted : C.ink2);
  T(det, atts[ai][2], 0, ay + 2, 10.5, 'Mono', atts[ai][3], { w: 426, align: 'RIGHT' });
}
divider(det, 18, 246, 408);
eyebrow(det, 'PAYLOAD', 18, 260);
var pb = frame(det, 'Payload', 18, 278, 408, 152, C.sunken, 8, C.hair, 1);
icon(pb, 'copy', 380, 11, 13, C.muted);
var json2 = [
  '{',
  '  "id": "evt_7d4c2a95",',
  '  "type": "run.failed",',
  '  "run_id": "run_66e2…1b4d",',
  '  "task": "generate_report",',
  '  "queue": "reports",',
  '  "error": "Upstream timeout after 30s"',
  '}'
].join('\n');
P(pb, json2, 14, 11, 380, 10.5, 'Mono', C.ink2, 155);
eyebrow(det, 'RESPONSE', 18, 444);
var rb = frame(det, 'Response', 18, 462, 408, 94, C.sunken, 8, C.hair, 1);
T(rb, '502 Bad Gateway', 14, 11, 12, 'Semi Bold', C.failed);
T(rb, 'x-request-id: req_4f9a2c71', 14, 33, 10.5, 'Mono', C.muted);
T(rb, 'The endpoint closed the connection before responding.', 14, 52, 11, 'Regular', C.ink2);
T(rb, 'body: { "error": "bad_gateway" }', 14, 70, 10.5, 'Mono', C.muted);
divider(det, 18, 570, 408);
btn(det, 18, 584, 100, 32, 'Retry now', 'secondary');
btn(det, 126, 584, 124, 32, 'Copy event ID', 'secondary');
T(det, 'View endpoint ↗', 0, 584, 11.5, 'Semi Bold', C.ink, { w: 426, h: 32, align: 'RIGHT' });

// ===== CD-090 · Webhook test ping =====
var f90 = screen(page, names[4], 9);
webhooksBase(f90);
scrim(f90);
var m90 = frame(f90, 'Test webhook dialog', 506, 140, 640, 690, C.card, 12, C.strong, 1);
shadow(m90);
var ic90 = frame(m90, 'Test icon', 24, 24, 40, 40, mix(C.card, C.running, 0.12), 99, mix(C.card, C.running, 0.32), 1);
icon(ic90, 'send', 10, 10, 20, C.running);
T(m90, 'Test webhook', 78, 26, 17, 'Bold', C.ink);
T(m90, 'Send a sample event to Billing events and inspect the response.', 78, 52, 12, 'Regular', C.muted);
icon(m90, 'x', 600, 26, 16, C.muted);
var eb90 = frame(m90, 'Endpoint summary', 24, 92, 592, 64, C.sunken, 8, C.hair, 1);
eyebrow(eb90, 'ENDPOINT', 14, 10);
T(eb90, 'Billing events', 14, 25, 12.5, 'Semi Bold', C.ink);
T(eb90, 'https://api.acme.dev/hooks/cadelora', 14, 43, 11, 'Mono', C.muted);
var ech90 = chip(eb90, 0, 20, 'Enabled', 'success', 'check-circle');
ech90.x = 592 - 14 - ech90.width;
label(m90, 'Event to send', 24, 172);
select(m90, 24, 190, 380, 36, 'run.succeeded — Run finished successfully', { bg: C.sunken });
btn(m90, 416, 190, 200, 36, 'Send test event', 'primary');
var ok90 = frame(m90, 'Test result', 24, 248, 592, 52, mix(C.card, C.success, 0.09), 8, mix(C.card, C.success, 0.28), 1);
icon(ok90, 'check-circle', 14, 17, 18, C.success);
T(ok90, 'Delivered · 200 OK in 184 ms', 42, 10, 12.5, 'Semi Bold', C.success);
T(ok90, 'Response received at 10:46:02 UTC · attempt 1 of 8', 42, 28, 11, 'Regular', C.ink2);
var rh90 = frame(m90, 'Response headers', 24, 316, 592, 112, C.card, 8, C.hair, 1);
eyebrow(rh90, 'RESPONSE HEADERS', 14, 12);
var hdr = [
  'content-type: application/json',
  'x-request-id: req_7c2e9a41',
  'x-cadelora-signature: t=1734429962,v1=8f2a91c4…',
  'content-length: 42'
].join('\n');
P(rh90, hdr, 14, 30, 564, 10.5, 'Mono', C.ink2, 155);
eyebrow(m90, 'REQUEST BODY', 24, 444);
var b90 = frame(m90, 'Request body', 24, 462, 592, 136, C.sunken, 8, C.hair, 1);
icon(b90, 'copy', 566, 11, 13, C.muted);
var json3 = [
  '{',
  '  "id": "evt_test_4b2e9c71",',
  '  "type": "run.succeeded",',
  '  "test": true,',
  '  "created_at": "2026-12-16T10:46:02Z",',
  '  "data": { "run_id": "run_test_0001", "task": "send_receipt", "queue": "emails" }',
  '}'
].join('\n');
P(b90, json3, 14, 11, 550, 10.5, 'Mono', C.ink2, 155);
T(m90, 'Test events are logged in Deliveries and kept for 30 days.', 24, 630, 11, 'Regular', C.muted);
btn(m90, 372, 632, 146, 34, 'View in deliveries', 'secondary');
btn(m90, 528, 632, 88, 34, 'Done', 'primary');

return 'Built CD-086..CD-090. Page children: ' + page.children.map(function (c) { return c.name + '@' + Math.round(c.x); }).join(' | ');
