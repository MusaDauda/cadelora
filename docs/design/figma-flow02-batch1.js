// BATCH 1 — CD-027..CD-030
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

const mine1 = [
  'CD-027 · Run detail — Failed',
  'CD-028 · Run detail — Logs tab',
  'CD-029 · Run detail — Payload tab',
  'CD-030 · Run detail — Artifacts tab'
];
const existing1 = page.children.slice();
for (let i = 0; i < existing1.length; i++) {
  if (mine1.indexOf(existing1[i].name) !== -1) existing1[i].remove();
}

// ---------- CD-027 Run detail — Failed ----------
const f27 = shell(page, 27, 'CD-027 · Run detail — Failed');
const y27 = runChrome(f27, {
  runId: 'run_66e2…1b4d',
  statusLabel: '✕ Failed', statusKey: 'failed',
  liveLabel: '■ Final state — live watch ended', liveKey: 'neutral',
  actions: [
    { label: 'Replay', variant: 'default', w: 70 },
    { label: 'View logs', variant: 'muted', w: 106 }
  ],
  meta: 'Task generate_report  ·  Queue reports  ·  Attempt 5 of 5  ·  Failed 31m ago  ·  Worker w-05  ·  Trigger API',
  stats: [
    { label: 'CREATED', value: '10:09:02 UTC' },
    { label: 'STARTED', value: '10:09:02 UTC' },
    { label: 'FINISHED', value: '10:12:41 UTC' },
    { label: 'DURATION', value: '18.4s' },
    { label: 'ATTEMPTS', value: '5 of 5' },
    { label: 'WORKER', value: 'w-05' }
  ],
  mode: 'two',
  attemptsSubtitle: '5 attempts · 5 of 5 used',
  attempts: [
    { label: 'Attempt 5', title: 'Failed on worker w-05', sub: 'Renderer timed out after 30s · ran 18.4s', chipLabel: '✕ Failed', chipKey: 'failed' },
    { label: 'Attempt 4', title: 'Failed on worker w-02', sub: 'Renderer timed out after 30s · retried after 60s', chipLabel: '✕ Failed', chipKey: 'failed' }
  ],
  attemptNote: '3 earlier attempts (1–3) failed with the same error   ·   Show all attempts →',
  fence: 'Advanced details →',
  activeTab: 'Summary'
});

// Failure summary
const failCard = box(f27, 'Failure summary', 236, 502, 820, 88, { fill: '#120B0B', stroke: '#5A2A2A', r: 10 });
txt(failCard, 'Label', 16, 14, 'FAILURE SUMMARY', 9.5, 'Semi Bold', C.failed, { ls: 0.8 });
txt(failCard, 'Headline', 16, 32, 'Report renderer timed out after 30s', 14, 'Semi Bold', C.ink);
txt(failCard, 'Detail', 16, 56, 'The report renderer didn\'t respond within 30 seconds. Worker w-05 stopped after 5 attempts.', 11, 'Regular', C.muted);
const exh = chip(failCard, 0, 14, 'Attempts exhausted', 'failed');
exh.x = 820 - 16 - exh.width;

// Error details
const errCard = box(f27, 'Error details', 236, 600, 820, 100, { fill: C.card, stroke: C.hairline, r: 10 });
txt(errCard, 'Title', 16, 14, 'Error details', 11, 'Semi Bold', C.ink);
const errCols = [
  { x: 16, l: 'Error code', v: 'UPSTREAM_TIMEOUT' },
  { x: 210, l: 'Failed step', v: 'render_pdf' },
  { x: 380, l: 'Exit code', v: '1' },
  { x: 520, l: 'Last good step', v: 'fetch_metrics' },
  { x: 690, l: 'Retryable', v: 'no · exhausted' }
];
for (let i = 0; i < errCols.length; i++) {
  txt(errCard, 'L ' + i, errCols[i].x, 42, errCols[i].l, 10.5, 'Regular', C.muted);
  txt(errCard, 'V ' + i, errCols[i].x, 58, errCols[i].v, 11, 'Regular', i === 0 ? C.ink : C.ink2, { mono: i < 4 });
}

// Output log
const logCard27 = box(f27, 'Output log', 236, 710, 820, 150, { fill: C.sunken, stroke: C.hairline, r: 9 });
txt(logCard27, 'Heading', 14, 12, 'OUTPUT LOG', 10, 'Semi Bold', C.muted, { ls: 0.8 });
const logMeta27 = txt(logCard27, 'Meta', 0, 12, '5 attempts · last output 31m ago', 10, 'Regular', C.muted);
logMeta27.x = 820 - 14 - logMeta27.width;
box(logCard27, 'Divider', 0, 38, 820, 1, { fill: C.hairline });
const lines27 = [
  { t: '10:12:11', m: 'attempt 5 started on worker w-05', c: C.ink2 },
  { t: '10:12:26', m: 'GET reports-api/render → 503 Service Unavailable', c: C.retry },
  { t: '10:12:41', m: 'render_pdf timed out after 30s', c: C.failed },
  { t: '10:12:41', m: 'ERROR UpstreamTimeout — attempts exhausted (5/5)', c: C.failed },
  { t: '10:12:41', m: 'run failed — 18.4s', c: C.failed }
];
for (let i = 0; i < lines27.length; i++) {
  txt(logCard27, 'Time ' + i, 14, 48 + i * 21, lines27[i].t, 11, 'Regular', C.muted, { mono: true });
  txt(logCard27, 'Msg ' + i, 82, 48 + i * 21, lines27[i].m, 11, 'Regular', lines27[i].c, { mono: true });
}

// Right column
provenanceCard(f27, 152, {
  rows: [
    { label: 'Request ID', value: 'req_7f3c19a2', mono: true, strong: true },
    { label: 'Trigger', value: 'API · POST /v1/runs' },
    { label: 'Requested by', value: 'ada@acme.dev' }
  ]
});
quotaCard(f27, 344, { impact: 'Counts as 1 run until it stops.', limit: '$239.98 of $500 used this month' });
activityCard(f27, 506, 354, [
  { color: C.running, title: 'Created via API', sub: '10:09:02 · ada@acme.dev' },
  { color: C.failed, title: 'Attempt 1 failed', sub: '10:09:04 · exit code 1' },
  { color: C.failed, title: 'Attempt 5 failed', sub: '10:12:41 · 5 of 5 used' },
  { color: C.failed, title: 'Run failed', sub: '10:12:41 · 18.4s' },
  { color: C.cancelled, title: 'Live watch ended', sub: '10:12:41 · final state' }
]);

// ---------- CD-028 Run detail — Logs tab ----------
const f28 = shell(page, 28, 'CD-028 · Run detail — Logs tab');
runChrome(f28, {
  runId: 'run_66e2…1b4d',
  statusLabel: '✕ Failed', statusKey: 'failed',
  liveLabel: '■ Final state — live watch ended', liveKey: 'neutral',
  actions: [
    { label: 'Replay', variant: 'default', w: 70 },
    { label: 'View logs', variant: 'muted', w: 106 }
  ],
  meta: 'Task generate_report  ·  Queue reports  ·  Attempt 5 of 5  ·  Failed 31m ago  ·  Worker w-05  ·  Trigger API',
  stats: [
    { label: 'CREATED', value: '10:09:02 UTC' },
    { label: 'STARTED', value: '10:09:02 UTC' },
    { label: 'FINISHED', value: '10:12:41 UTC' },
    { label: 'DURATION', value: '18.4s' },
    { label: 'ATTEMPTS', value: '5 of 5' },
    { label: 'WORKER', value: 'w-05' }
  ],
  mode: 'two',
  attemptsSubtitle: '5 attempts · 5 of 5 used',
  attempts: [
    { label: 'Attempt 5', title: 'Failed on worker w-05', sub: 'Renderer timed out after 30s · ran 18.4s', chipLabel: '✕ Failed', chipKey: 'failed' },
    { label: 'Attempt 4', title: 'Failed on worker w-02', sub: 'Renderer timed out after 30s · retried after 60s', chipLabel: '✕ Failed', chipKey: 'failed' }
  ],
  attemptNote: '3 earlier attempts (1–3) failed with the same error   ·   Show all attempts →',
  fence: 'Advanced details →',
  activeTab: 'Logs'
});

const lv = box(f28, 'Log viewer', 236, 502, 820, 358, { fill: C.sunken, stroke: C.hairline, r: 9 });
// toolbar
const sb = box(lv, 'Search', 12, 9, 190, 26, { fill: C.card, stroke: C.strong, r: 6 });
txt(sb, 'Query', 10, 6, 'timeout', 11, 'Regular', C.ink, { mono: true });
txt(sb, 'Matches', 136, 7, '3 matches', 10, 'Regular', C.muted);
chip(lv, 214, 11, 'All 48', 'neutralStrong', { fg: C.ink, h: 22 });
chip(lv, 288, 11, '● Info 41', 'neutral', { fg: C.ink2, h: 22 });
chip(lv, 368, 11, '● Warn 4', 'neutral', { fg: C.retry, h: 22 });
chip(lv, 446, 11, '● Error 3', 'neutral', { fg: C.failed, h: 22 });
// wrap toggle
txt(lv, 'Wrap label', 650, 15, 'Wrap', 10.5, 'Medium', C.ink2);
const wt = box(lv, 'Wrap toggle', 686, 15, 26, 14, { fill: C.ink, r: 99 });
const wk = figma.createEllipse();
wk.name = 'Knob';
wk.resize(10, 10);
wk.fills = [solid('#0A0A0A')];
wt.appendChild(wk);
wk.x = 14; wk.y = 2;
button(lv, 734, 9, 74, 26, 'Download', 'default', { size: 11 });
box(lv, 'Divider', 0, 44, 820, 1, { fill: C.hairline });

const logLines28 = [
  { lv: 'INFO', c: C.muted, m: 'task generate_report started (attempt 1 of 5)', mc: C.ink2 },
  { lv: 'INFO', c: C.muted, m: 'loaded params report=monthly period=2026-11', mc: C.ink2 },
  { lv: 'INFO', c: C.muted, m: 'fetch_metrics → reports-api (2,481 rows)', mc: C.ink2 },
  { lv: 'ERROR', c: C.failed, m: 'render_pdf failed: upstream timeout after 30s', mc: C.failed, hl: 'timeout' },
  { lv: 'WARN', c: C.retry, m: 'retrying in 30s (attempt 2 of 5)', mc: C.retry },
  { lv: 'INFO', c: C.muted, m: 'attempt 2 started on worker w-02', mc: C.ink2 },
  { lv: 'INFO', c: C.muted, m: 'fetch_metrics → reports-api (2,481 rows)', mc: C.ink2 },
  { lv: 'ERROR', c: C.failed, m: 'render_pdf failed: upstream timeout after 30s', mc: C.failed, hl: 'timeout' },
  { lv: 'WARN', c: C.retry, m: 'retrying in 60s (attempt 3 of 5)', mc: C.retry },
  { lv: 'INFO', c: C.muted, m: 'attempt 3 started on worker w-04', mc: C.ink2 },
  { lv: 'INFO', c: C.muted, m: 'fetch_metrics → reports-api (2,481 rows)', mc: C.ink2 },
  { lv: 'ERROR', c: C.failed, m: 'render_pdf failed: upstream timeout after 30s', mc: C.failed, hl: 'timeout' },
  { lv: 'ERROR', c: C.failed, m: 'run failed — attempts exhausted (5/5) in 18.4s', mc: C.failed }
];
const times28 = ['10:09:02', '10:09:02', '10:09:03', '10:09:04', '10:09:04', '10:09:34', '10:09:35', '10:10:05', '10:10:05', '10:11:05', '10:11:06', '10:11:36', '10:12:41'];
for (let i = 0; i < logLines28.length; i++) {
  const ly = 54 + i * 21;
  const ln = logLines28[i];
  if (ln.hl) {
    const idx = ln.m.indexOf(ln.hl);
    if (idx >= 0) box(lv, 'Highlight', 158 + idx * 6.34, ly - 1, ln.hl.length * 6.34, 15, { fill: '#3A2F10', r: 3 });
  }
  txt(lv, 'No ' + i, 14, ly, (i + 1 < 10 ? '0' : '') + (i + 1), 10, 'Regular', C.muted, { mono: true });
  txt(lv, 'Ts ' + i, 40, ly, times28[i], 10.5, 'Regular', C.muted, { mono: true });
  txt(lv, 'Lv ' + i, 112, ly + 1, ln.lv, 9.5, 'Semi Bold', ln.c);
  txt(lv, 'Msg ' + i, 158, ly, ln.m, 10.5, 'Regular', ln.mc, { mono: true });
}
box(lv, 'Footer divider', 0, 330, 820, 1, { fill: C.hairline });
txt(lv, 'Footer left', 14, 339, '48 lines · 3 errors · 4 warnings · 1.2 KB', 10, 'Regular', C.muted);
const fl28 = txt(lv, 'Footer right', 0, 339, 'Final output · auto-scroll off', 10, 'Regular', C.muted);
fl28.x = 820 - 14 - fl28.width;

provenanceCard(f28, 152, {
  rows: [
    { label: 'Request ID', value: 'req_7f3c19a2', mono: true, strong: true },
    { label: 'Trigger', value: 'API · POST /v1/runs' },
    { label: 'Requested by', value: 'ada@acme.dev' }
  ]
});
quotaCard(f28, 344, { impact: 'Counts as 1 run until it stops.', limit: '$239.98 of $500 used this month' });
activityCard(f28, 506, 354, [
  { color: C.running, title: 'Created via API', sub: '10:09:02 · ada@acme.dev' },
  { color: C.failed, title: 'Attempt 1 failed', sub: '10:09:04 · exit code 1' },
  { color: C.failed, title: 'Attempt 5 failed', sub: '10:12:41 · 5 of 5 used' },
  { color: C.failed, title: 'Run failed', sub: '10:12:41 · 18.4s' },
  { color: C.cancelled, title: 'Live watch ended', sub: '10:12:41 · final state' }
]);

// ---------- CD-029 Run detail — Payload tab ----------
const f29 = shell(page, 29, 'CD-029 · Run detail — Payload tab');
runChrome(f29, {
  runId: 'run_8d21…77be',
  statusLabel: '✓ Succeeded', statusKey: 'success',
  liveLabel: '■ Final state — live watch ended', liveKey: 'neutral',
  actions: [
    { label: 'Replay', variant: 'default', w: 70 },
    { label: 'View logs', variant: 'dangerOutline', w: 106 }
  ],
  meta: 'Task send_receipt  ·  Queue emails  ·  Attempt 1 of 1  ·  Started 2m ago  ·  Worker w-03  ·  Trigger Schedule',
  stats: [
    { label: 'CREATED', value: '10:40:11 UTC' },
    { label: 'STARTED', value: '10:40:11 UTC' },
    { label: 'FINISHED', value: '10:40:14 UTC' },
    { label: 'DURATION', value: '3.2s' },
    { label: 'ATTEMPTS', value: '1 of 1' },
    { label: 'WORKER', value: 'w-03' }
  ],
  mode: 'one',
  attemptsSubtitle: 'Completed on first attempt',
  attempts: [
    { label: 'Attempt 1', title: 'Succeeded on worker w-03', sub: 'Started 10:40:11 · completed in 3.2s', chipLabel: '✓ Succeeded', chipKey: 'success' }
  ],
  fence: 'Advanced details →',
  activeTab: 'Payload'
});

function codeLine(parent, y, no, tokens) {
  txt(parent, 'No ' + no, 16, y, String(no), 10, 'Regular', C.muted, { mono: true, w: 18, align: 'RIGHT' });
  let cx = 46;
  for (let i = 0; i < tokens.length; i++) {
    txt(parent, 'Tok ' + no + '-' + i, cx, y, tokens[i].s, 11, 'Regular', tokens[i].c, { mono: true });
    cx += tokens[i].s.length * 6.6;
  }
}

const inCard = box(f29, 'Input payload', 236, 434, 820, 226, { fill: C.card, stroke: C.hairline, r: 10 });
txt(inCard, 'Title', 16, 14, 'Input payload', 12, 'Semi Bold', C.ink);
txt(inCard, 'Sub', 108, 15, '2 fields redacted by workspace policy', 10.5, 'Regular', C.muted);
const redChip = chip(inCard, 0, 12, '2 fields redacted', 'unknown');
redChip.x = 744 - 12 - redChip.width;
txt(inCard, 'Raw label', 0, 15, 'Raw JSON', 10.5, 'Medium', C.ink2);
// position raw toggle
const rawLabelX = 744 - 12 - redChip.width - 96;
inCard.children[inCard.children.length - 1].x = rawLabelX;
const rt = box(inCard, 'Raw toggle', rawLabelX + 58, 15, 26, 14, { fill: C.strong, r: 99 });
const rk = figma.createEllipse();
rk.name = 'Knob';
rk.resize(10, 10);
rk.fills = [solid(C.ink2)];
rt.appendChild(rk);
rk.x = 2; rk.y = 2;
button(inCard, 752, 12, 52, 26, 'Copy', 'default', { size: 11 });
box(inCard, 'Divider', 0, 44, 820, 1, { fill: C.hairline });

const K = C.ink2, S = C.ink, P = C.muted, B = C.running;
const inputLines = [
  [{ s: '{', c: P }],
  [{ s: '  "invoice_id": ', c: K }, { s: '"inv_8821"', c: S }, { s: ',', c: P }],
  [{ s: '  "recipient": ', c: K }, { s: '"ada@acme.dev"', c: S }, { s: ',', c: P }],
  [{ s: '  "template": ', c: K }, { s: '"receipt_v3"', c: S }, { s: ',', c: P }],
  [{ s: '  "attach_pdf": ', c: K }, { s: 'true', c: B }, { s: ',', c: P }],
  [{ s: '  "card_last4": ', c: K }, { s: '"•••• 4242"', c: S }, { s: ',', c: P }],
  [{ s: '  "api_key": ', c: K }, { s: '"[redacted]"', c: C.unknown }, { s: ',', c: P }],
  [{ s: '  "metadata": ', c: K }, { s: '{ "batch_id": "bch_44d1", "source": "schedule" }', c: S }],
  [{ s: '}', c: P }]
];
for (let i = 0; i < inputLines.length; i++) codeLine(inCard, 52 + i * 18, i + 1, inputLines[i]);

const resCard = box(f29, 'Result payload', 236, 674, 820, 186, { fill: C.card, stroke: C.hairline, r: 10 });
txt(resCard, 'Title', 16, 14, 'Result payload', 12, 'Semi Bold', C.ink);
const okChip = chip(resCard, 0, 12, '✓ Succeeded', 'success');
okChip.x = 744 - 12 - okChip.width;
button(resCard, 752, 12, 52, 26, 'Copy', 'default', { size: 11 });
box(resCard, 'Divider', 0, 44, 820, 1, { fill: C.hairline });
const resultLines = [
  [{ s: '{', c: P }],
  [{ s: '  "receipt_id": ', c: K }, { s: '"rcpt_3a91f7"', c: S }, { s: ',', c: P }],
  [{ s: '  "delivered_to": ', c: K }, { s: '"ada@acme.dev"', c: S }, { s: ',', c: P }],
  [{ s: '  "provider_message": ', c: K }, { s: '"msg_8821ac"', c: S }, { s: ',', c: P }],
  [{ s: '  "duration_ms": ', c: K }, { s: '3210', c: B }, { s: ',', c: P }],
  [{ s: '  "artifact": ', c: K }, { s: '"receipt.pdf"', c: S }],
  [{ s: '}', c: P }]
];
for (let i = 0; i < resultLines.length; i++) codeLine(resCard, 52 + i * 18, i + 1, resultLines[i]);

provenanceCard(f29, 152, {
  rows: [
    { label: 'Request ID', value: 'req_2b7d91e0', mono: true, strong: true },
    { label: 'Trigger', value: 'Schedule · Nightly invoices' },
    { label: 'Requested by', value: 'system scheduler' }
  ]
});
quotaCard(f29, 344, { impact: 'Counts as 1 run until it finishes.', limit: '$239.98 of $500 used this month' });
activityCard(f29, 506, 354, [
  { color: C.running, title: 'Created by schedule', sub: '10:40:11 · Nightly invoices' },
  { color: C.running, title: 'Attempt 1 started', sub: '10:40:11 · worker w-03' },
  { color: C.success, title: 'Succeeded', sub: '10:40:14 · 3.2s' },
  { color: C.success, title: 'Live watch ended', sub: '10:40:14 · final state' }
]);

// ---------- CD-030 Run detail — Artifacts tab ----------
const f30 = shell(page, 30, 'CD-030 · Run detail — Artifacts tab');
runChrome(f30, {
  runId: 'run_8d21…77be',
  statusLabel: '✓ Succeeded', statusKey: 'success',
  liveLabel: '■ Final state — live watch ended', liveKey: 'neutral',
  actions: [
    { label: 'Replay', variant: 'default', w: 70 },
    { label: 'View logs', variant: 'dangerOutline', w: 106 }
  ],
  meta: 'Task send_receipt  ·  Queue emails  ·  Attempt 1 of 1  ·  Started 2m ago  ·  Worker w-03  ·  Trigger Schedule',
  stats: [
    { label: 'CREATED', value: '10:40:11 UTC' },
    { label: 'STARTED', value: '10:40:11 UTC' },
    { label: 'FINISHED', value: '10:40:14 UTC' },
    { label: 'DURATION', value: '3.2s' },
    { label: 'ATTEMPTS', value: '1 of 1' },
    { label: 'WORKER', value: 'w-03' }
  ],
  mode: 'one',
  attemptsSubtitle: 'Completed on first attempt',
  attempts: [
    { label: 'Attempt 1', title: 'Succeeded on worker w-03', sub: 'Started 10:40:11 · completed in 3.2s', chipLabel: '✓ Succeeded', chipKey: 'success' }
  ],
  fence: 'Advanced details →',
  activeTab: 'Artifacts'
});

const artCard = box(f30, 'Artifacts', 236, 434, 820, 426, { fill: C.card, stroke: C.hairline, r: 10 });
txt(artCard, 'Title', 16, 14, 'Files', 12, 'Semi Bold', C.ink);
txt(artCard, 'Sub', 86, 15, '3 files · 98 KB · kept for 30 days', 10.5, 'Regular', C.muted);
button(artCard, 700, 12, 104, 28, 'Download all', 'default', { size: 11 });

const thead = box(artCard, 'Table header', 0, 48, 820, 32, { fill: C.sunken });
box(artCard, 'Header top', 0, 48, 820, 1, { fill: C.hairline });
box(artCard, 'Header bottom', 0, 80, 820, 1, { fill: C.hairline });
const cols30 = [
  { l: 'NAME', x: 16 }, { l: 'TYPE', x: 360 }, { l: 'SIZE', x: 470 },
  { l: 'CREATED', x: 560 }, { l: 'EXPIRES', x: 670 }
];
for (let i = 0; i < cols30.length; i++) {
  txt(thead, 'TH ' + i, cols30[i].x, 11, cols30[i].l, 9.5, 'Semi Bold', C.muted, { ls: 0.6 });
}
const arts = [
  { tag: 'PDF', name: 'receipt.pdf', sub: 'application/pdf · signed download', type: 'PDF', size: '84 KB', created: '10:40:14 UTC' },
  { tag: 'JSON', name: 'invoice_8821.json', sub: 'application/json · invoice snapshot', type: 'JSON', size: '12 KB', created: '10:40:12 UTC' },
  { tag: 'TXT', name: 'delivery_receipt.txt', sub: 'text/plain · provider response', type: 'Text', size: '2 KB', created: '10:40:14 UTC' }
];
for (let i = 0; i < arts.length; i++) {
  const a = arts[i];
  const ry = 80 + i * 76;
  if (i > 0) box(artCard, 'Row sep ' + i, 0, ry, 820, 1, { fill: C.hairline });
  const badge = box(artCard, 'File badge', 16, ry + 20, 36, 36, { fill: C.sunken, stroke: C.hairline, r: 7 });
  txt(badge, 'Type', 0, 12, a.tag, 8.5, 'Semi Bold', C.muted, { w: 36, align: 'CENTER' });
  txt(artCard, 'Name ' + i, 64, ry + 17, a.name, 12, 'Semi Bold', C.ink);
  txt(artCard, 'Sub ' + i, 64, ry + 36, a.sub, 10.5, 'Regular', C.muted);
  txt(artCard, 'Type ' + i, 360, ry + 28, a.type, 11, 'Regular', C.ink2);
  txt(artCard, 'Size ' + i, 470, ry + 28, a.size, 11, 'Regular', C.ink2, { mono: true });
  txt(artCard, 'Created ' + i, 560, ry + 28, a.created, 11, 'Regular', C.ink2);
  txt(artCard, 'Expires ' + i, 670, ry + 28, 'in 29 days', 11, 'Regular', C.muted);
  button(artCard, 718, ry + 23, 84, 28, 'Download', 'default', { size: 11 });
}
box(artCard, 'Section divider', 16, 320, 788, 1, { fill: C.hairline });
txt(artCard, 'Storage heading', 16, 338, 'STORAGE & RETENTION', 9.5, 'Semi Bold', C.muted, { ls: 0.9 });
const retCols = [
  { x: 16, l: 'Retention', v: '30 days from creation · deleted automatically' },
  { x: 300, l: 'Redaction', v: 'Uses workspace payload rules' },
  { x: 548, l: 'Access', v: 'Anyone with run access · 10 min links' }
];
for (let i = 0; i < retCols.length; i++) {
  txt(artCard, 'RL ' + i, retCols[i].x, 360, retCols[i].l, 10.5, 'Regular', C.muted);
  txt(artCard, 'RV ' + i, retCols[i].x, 376, retCols[i].v, 11, 'Regular', C.ink2);
}

provenanceCard(f30, 152, {
  rows: [
    { label: 'Request ID', value: 'req_2b7d91e0', mono: true, strong: true },
    { label: 'Trigger', value: 'Schedule · Nightly invoices' },
    { label: 'Requested by', value: 'system scheduler' }
  ]
});
quotaCard(f30, 344, { impact: 'Counts as 1 run until it finishes.', limit: '$239.98 of $500 used this month' });
activityCard(f30, 506, 354, [
  { color: C.running, title: 'Created by schedule', sub: '10:40:11 · Nightly invoices' },
  { color: C.running, title: 'Attempt 1 started', sub: '10:40:11 · worker w-03' },
  { color: C.success, title: 'Succeeded', sub: '10:40:14 · 3.2s' },
  { color: C.success, title: 'Live watch ended', sub: '10:40:14 · final state' }
]);

return 'built ' + mine1.join(' | ');
