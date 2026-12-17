// BATCH 2 — CD-031..CD-033
const page = figma.root.children.find(function (p) { return p.name === '04 - Flow 02: Runs & Run detail'; });
await figma.setCurrentPageAsync(page);
const fontList = [
  { family: 'Inter', style: 'Regular' },
  { family: 'Inter', style: 'Medium' },
  { family: 'Inter', style: 'Semi Bold' },
  { family: 'Inter', style: 'Bold' },
  { family: 'JetBrains Mono', style: 'Regular' }
];
for (let i = 0; i < fontList.length; i++) await figma.loadFontAsync(fontList[i]);

const mine2 = [
  'CD-031 · Run detail — Advanced (lease & fence)',
  'CD-032 · Replay dialog',
  'CD-033 · Cancel run dialog'
];
const existing2 = page.children.slice();
for (let i = 0; i < existing2.length; i++) {
  if (mine2.indexOf(existing2[i].name) !== -1) existing2[i].remove();
}

// ---------- CD-031 Run detail — Advanced (lease & fence) ----------
const f31 = shell(page, 31, 'CD-031 · Run detail — Advanced (lease & fence)');
runChrome(f31, {
  runId: 'run_9f3k…c21a',
  statusLabel: '● Running', statusKey: 'running',
  liveLabel: '● Live — connected', liveKey: 'running',
  actions: [
    { label: 'Replay', variant: 'default', w: 70 },
    { label: 'Cancel run', variant: 'dangerOutline', w: 106 }
  ],
  meta: 'Task send_invoice  ·  Queue payments  ·  Attempt 2 of 5  ·  Started 12s ago  ·  Worker w-07  ·  Trigger API',
  stats: [
    { label: 'CREATED', value: '10:42:03 UTC' },
    { label: 'STARTED', value: '10:42:03 UTC' },
    { label: 'FINISHED', value: '—' },
    { label: 'DURATION', value: '12.4s' },
    { label: 'ATTEMPTS', value: '2 of 5' },
    { label: 'WORKER', value: 'w-07' }
  ],
  mode: 'two',
  attemptsSubtitle: 'Worker w-07 · last seen 2s ago',
  attempts: [
    { label: 'Attempt 2', title: 'Running on worker w-07', sub: 'Started 10:42:03 on worker w-07 · 3 check-ins · 12s ago', chipLabel: '● Running', chipKey: 'running' },
    { label: 'Attempt 1', title: 'Failed — upstream 503', sub: 'Billing API returned 503 after 18.4s · next retry in 30s', chipLabel: '✕ Failed', chipKey: 'failed' }
  ],
  fence: 'Advanced details →',
  activeTab: 'Advanced'
});

// Lease timeline card
const leaseCard = box(f31, 'Lease timeline', 236, 502, 820, 186, { fill: C.card, stroke: C.hairline, r: 10 });
txt(leaseCard, 'Title', 16, 14, 'Lease & fence timeline', 12, 'Semi Bold', C.ink);
const activeChip = chip(leaseCard, 0, 12, 'Lease active · expires in 2m 10s', 'running');
activeChip.x = 820 - 16 - activeChip.width;

txt(leaseCard, 'Epoch 4', 16, 44, 'Epoch 4  ·  attempt 2  ·  worker w-07', 11, 'Semi Bold', C.ink);
const actChip2 = chip(leaseCard, 0, 40, 'Active', 'running');
actChip2.x = 820 - 16 - actChip2.width;

// timeline bar
box(leaseCard, 'Track', 24, 78, 772, 8, { fill: '#151515', r: 99 });
box(leaseCard, 'Elapsed', 24, 78, 150, 8, { fill: C.running, r: 99 });
// heartbeat ticks
const ticks = [64, 96, 126];
for (let i = 0; i < ticks.length; i++) box(leaseCard, 'Heartbeat tick ' + i, ticks[i], 73, 2, 18, { fill: C.running, r: 1 });
// now marker
const nowDot = figma.createEllipse();
nowDot.name = 'Now marker';
nowDot.resize(10, 10);
nowDot.fills = [solid(C.running)];
nowDot.strokes = [solid(C.card)];
nowDot.strokeWeight = 2;
leaseCard.appendChild(nowDot);
nowDot.x = 169; nowDot.y = 77;
// expiry tick
box(leaseCard, 'Expiry tick', 786, 74, 2, 16, { fill: C.strong, r: 1 });

txt(leaseCard, 'Acquired label', 24, 96, '10:42:03 · acquired', 10, 'Regular', C.muted);
txt(leaseCard, 'Now label', 132, 96, 'now 10:42:15', 10, 'Medium', C.running);
const expLbl = txt(leaseCard, 'Expiry label', 0, 96, '10:44:37 · lease expires', 10, 'Regular', C.muted);
expLbl.x = 796 - expLbl.width;

box(leaseCard, 'Divider', 16, 120, 788, 1, { fill: C.hairline });
txt(leaseCard, 'Epoch 3', 16, 134, 'Epoch 3  ·  attempt 1  ·  worker w-02', 11, 'Semi Bold', C.ink2);
const rejChip = chip(leaseCard, 0, 130, 'Rejected — stale', 'failed');
rejChip.x = 820 - 16 - rejChip.width;
txt(leaseCard, 'Rejected note', 16, 154, 'An older attempt was rejected after a newer worker took over.', 10.5, 'Regular', C.muted);

// Fence events card
const eventsCard = box(f31, 'Fence events', 236, 702, 820, 158, { fill: C.card, stroke: C.hairline, r: 10 });
txt(eventsCard, 'Title', 16, 14, 'Fence & lease events', 12, 'Semi Bold', C.ink);
const hb = txt(eventsCard, 'Heartbeat', 0, 15, 'Last heartbeat 3s ago', 10.5, 'Regular', C.muted);
hb.x = 820 - 16 - hb.width;
box(eventsCard, 'Divider', 0, 40, 820, 1, { fill: C.hairline });
const evs = [
  { t: '10:41:41', m: 'epoch 3 issued to worker w-02 (attempt 1)', c: C.ink2 },
  { t: '10:42:03', m: 'epoch 3 lease expired · epoch 4 issued to worker w-07', c: C.ink2 },
  { t: '10:42:07', m: 'heartbeat received · lease extended to 10:44:37', c: C.ink2 },
  { t: '10:42:12', m: 'heartbeat received · lease extended to 10:44:37', c: C.ink2 },
  { t: '10:42:15', m: 'Older attempt rejected after newer worker took over', c: C.retry }
];
for (let i = 0; i < evs.length; i++) {
  txt(eventsCard, 'Ts ' + i, 16, 50 + i * 20, evs[i].t, 10.5, 'Regular', C.muted, { mono: true });
  txt(eventsCard, 'Ev ' + i, 86, 50 + i * 20, evs[i].m, 10.5, 'Regular', evs[i].c, { mono: true });
}

// Right column
provenanceCard(f31, 152, {
  rows: [
    { label: 'Request ID', value: 'req_9c41f0b2', mono: true, strong: true },
    { label: 'Trigger', value: 'API · POST /v1/runs' },
    { label: 'Requested by', value: 'ada@acme.dev' }
  ]
});
const leaseSide = box(f31, 'Lease details', 1076, 344, 336, 176, { fill: C.card, stroke: C.hairline, r: 10 });
txt(leaseSide, 'Heading', 14, 14, 'LEASE', 9.5, 'Semi Bold', C.muted, { ls: 1 });
const leaseRows = [
  { l: 'Lease ID', v: 'lease_7c2e91', mono: true },
  { l: 'Worker', v: 'w-07 · heartbeat every 5s' },
  { l: 'Expires', v: '10:44:37 UTC · in 2m 10s' }
];
for (let i = 0; i < leaseRows.length; i++) {
  txt(leaseSide, 'L ' + i, 14, 42 + i * 44, leaseRows[i].l, 10.5, 'Regular', C.muted);
  txt(leaseSide, 'V ' + i, 14, 58 + i * 44, leaseRows[i].v, 11, 'Regular', i === 0 ? C.ink : C.ink2, { mono: leaseRows[i].mono });
}
activityCard(f31, 532, 328, [
  { color: C.running, title: 'Created via API', sub: '10:42:03 · ada@acme.dev' },
  { color: C.failed, title: 'Attempt 1 failed', sub: '10:42:03 · billing API 503' },
  { color: C.running, title: 'Attempt 2 started', sub: '10:42:03 · worker w-07' },
  { color: C.running, title: 'Worker checked in', sub: '10:42:12 · worker responding' },
  { color: C.failed, title: 'Older attempt rejected', sub: '10:42:15 · older attempt' }
]);

// ---------- CD-032 Replay dialog (clone failed run detail as base) ----------
const base27 = page.children.find(function (c) { return c.name === 'CD-027 · Run detail — Failed'; });
const f32 = base27.clone();
f32.name = 'CD-032 · Replay dialog';
f32.x = (32 - 17) * 1500;
f32.y = 0;
scrim(f32, 1440, 900, 0.72);

const m32 = box(f32, 'Replay dialog', 440, 166, 560, 568, { fill: C.card, stroke: C.strong, r: 14, shadow: true });
txt(m32, 'Title', 24, 22, 'Replay run', 16, 'Bold', C.ink);
txt(m32, 'Subtitle', 24, 46, 'Creates a new run from run_66e2…1b4d.', 11.5, 'Regular', C.muted);
txt(m32, 'Close', 518, 22, '✕', 13, 'Regular', C.muted);
box(m32, 'Header divider', 0, 78, 560, 1, { fill: C.hairline });

sectionLabel(m32, 24, 94, 'TASK VERSION');

// Option A (selected)
const optA = box(m32, 'Version latest', 24, 114, 512, 54, { fill: '#111111', stroke: C.ink, r: 8 });
const rA = figma.createEllipse();
rA.name = 'Radio on';
rA.resize(16, 16);
rA.fills = [solid(C.ink)];
optA.appendChild(rA);
rA.x = 16; rA.y = 19;
const rAd = figma.createEllipse();
rAd.name = 'Radio dot';
rAd.resize(6, 6);
rAd.fills = [solid('#0A0A0A')];
optA.appendChild(rAd);
rAd.x = 21; rAd.y = 24;
txt(optA, 'Label', 44, 11, 'Use latest version (v12)', 12, 'Semi Bold', C.ink);
txt(optA, 'Helper', 44, 29, 'Current code and settings for generate_report', 10.5, 'Regular', C.muted);

// Option B
const optB = box(m32, 'Version original', 24, 176, 512, 54, { fill: C.card, stroke: C.hairline, r: 8 });
const rB = figma.createEllipse();
rB.name = 'Radio off';
rB.resize(16, 16);
rB.fills = [];
rB.strokes = [solid(C.strong)];
rB.strokeWeight = 1.5;
optB.appendChild(rB);
rB.x = 16; rB.y = 19;
txt(optB, 'Label', 44, 11, 'Use original version (v9)', 12, 'Semi Bold', C.ink2);
txt(optB, 'Helper', 44, 29, 'Pinned to the version this run used on 10:09:02', 10.5, 'Regular', C.muted);

sectionLabel(m32, 24, 250, 'QUEUE & INPUT');
const qsel = box(m32, 'Queue select', 24, 270, 512, 34, { fill: C.sunken, stroke: C.strong, r: 7 });
txt(qsel, 'Value', 12, 9, 'reports (same queue)', 12, 'Medium', C.ink);
txt(qsel, 'Caret', 486, 9, '▾', 11, 'Regular', C.muted);

const prev = box(m32, 'Input preview', 24, 312, 512, 54, { fill: C.sunken, stroke: C.hairline, r: 7 });
txt(prev, 'Line 1', 12, 10, '{ "report": "monthly", "period": "2026-11", "format": "pdf"', 10.5, 'Regular', C.ink2, { mono: true });
txt(prev, 'Line 2', 12, 28, '  "recipient": "ada@acme.dev", "include_charts": true }', 10.5, 'Regular', C.muted, { mono: true });

sectionLabel(m32, 24, 386, 'OPTIONS');
const cb = box(m32, 'Checkbox on', 24, 408, 16, 16, { fill: C.ink, r: 4 });
txt(cb, 'Check', 0, 0, '✓', 10, 'Bold', '#0A0A0A', { w: 16, align: 'CENTER' });
txt(m32, 'Opt title', 48, 406, 'Reuse the original request ID', 11.5, 'Medium', C.ink);
txt(m32, 'Opt sub', 48, 424, 'req_7f3c19a2 · skips duplicates if a replay is already queued', 10, 'Regular', C.muted);

const note32 = box(m32, 'Callout', 24, 454, 512, 46, { fill: C.card, stroke: C.hairline, r: 7 });
para(note32, 'Note', 12, 9, 488, 'Replay creates a new run with its own attempt history. The original run and its logs stay unchanged.', 10.5, 'Regular', C.muted, 150);

box(m32, 'Footer divider', 0, 518, 560, 1, { fill: C.hairline });
button(m32, 24, 534, 70, 32, 'Cancel', 'ghost');
button(m32, 420, 534, 116, 32, 'Replay run', 'primary');

// ---------- CD-033 Cancel run dialog (clone running run detail as base) ----------
const base25 = page.children.find(function (c) { return c.name === 'CD-025 · Run detail — Running'; });
const f33 = base25.clone();
f33.name = 'CD-033 · Cancel run dialog';
f33.x = (33 - 17) * 1500;
f33.y = 0;
scrim(f33, 1440, 900, 0.72);

const m33 = box(f33, 'Cancel dialog', 450, 200, 540, 440, { fill: C.card, stroke: C.strong, r: 14, shadow: true });
const warn = box(m33, 'Warning icon', 24, 24, 32, 32, { fill: '#1D1213', stroke: '#5A2A2A', r: 99 });
txt(warn, 'Bang', 0, 5, '!', 15, 'Bold', C.failed, { w: 32, align: 'CENTER' });
txt(m33, 'Title', 68, 22, 'Cancel run?', 16, 'Bold', C.ink);
txt(m33, 'Subtitle', 68, 46, 'run_9f3k…c21a · send_invoice · running on worker w-07', 11.5, 'Regular', C.muted);
txt(m33, 'Close', 498, 22, '✕', 13, 'Regular', C.muted);
box(m33, 'Header divider', 0, 82, 540, 1, { fill: C.hairline });

para(m33, 'Body', 24, 100, 492, 'The worker stops within about 10 seconds. The run will be marked Cancelled.', 12, 'Regular', C.ink2, 150);
sectionLabel(m33, 24, 152, 'REASON (OPTIONAL)');
let cx33 = 24;
const reasons = [
  { l: 'Stuck or hung', active: true },
  { l: 'Wrong input', active: false },
  { l: 'Duplicate', active: false },
  { l: 'Other', active: false }
];
for (let i = 0; i < reasons.length; i++) {
  const ch = chip(m33, cx33, 170, reasons[i].l, reasons[i].active ? 'neutralStrong' : 'neutral', { h: 26, padX: 12, fg: reasons[i].active ? C.ink : C.ink2, size: 11 });
  cx33 += ch.width + 8;
}
const ta = box(m33, 'Reason textarea', 24, 208, 492, 68, { fill: C.sunken, stroke: C.strong, r: 7 });
para(ta, 'Typed reason', 10, 9, 450, 'Invoice batch stuck on the billing provider — replaying after the fix.', 11.5, 'Regular', C.ink, 150);
txt(ta, 'Counter', 452, 50, '68 / 280', 9.5, 'Regular', C.muted);

const cons = box(m33, 'Consequence', 24, 292, 492, 60, { fill: '#120B0B', stroke: '#5A2A2A', r: 7 });
txt(cons, 'Line 1', 12, 10, 'This run stays counted until it stops.', 10.5, 'Regular', C.ink2);
txt(cons, 'Line 2', 12, 28, 'This can\'t be undone. You can replay the run afterward.', 10.5, 'Regular', C.muted);

box(m33, 'Footer divider', 0, 370, 540, 1, { fill: C.hairline });
button(m33, 24, 386, 100, 34, 'Keep running', 'ghost');
button(m33, 404, 386, 112, 34, 'Cancel run', 'danger');

return 'built ' + mine2.join(' | ');
