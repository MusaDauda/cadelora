// Core Flow 02 base screens CD-017..CD-026 (requires figma-flow02-lib.js)
const page = figma.root.children.find(function (p) { return p.name === '04 - Flow 02: Runs & Run detail'; });
await figma.setCurrentPageAsync(page);
for (let i = page.children.length - 1; i >= 0; i--) {
  if (/^CD-0(17|18|19|20|21|22|23|24|25|26)/.test(page.children[i].name)) page.children[i].remove();
}

const STATUS_MAP = {
  running: { l: '● Running', k: 'running' },
  success: { l: '✓ Succeeded', k: 'success' },
  retry: { l: '↻ Retrying', k: 'retry' },
  failed: { l: '✕ Failed', k: 'failed' },
  unknown: { l: '? Unknown', k: 'unknown' },
  queued: { l: '○ Queued', k: 'cancelled' },
  cancelled: { l: '⊘ Cancelled', k: 'cancelled' }
};
const ROWS = [
  { status: 'running', run: 'run_9f3k…c21a', task: 'send_invoice', queue: 'payments', attempts: '2/5', duration: '—', started: '12s ago' },
  { status: 'success', run: 'run_8d21…77be', task: 'send_receipt', queue: 'emails', attempts: '1/5', duration: '3.2s', started: '2m ago' },
  { status: 'retry', run: 'run_7a10…9e03', task: 'deliver_webhook', queue: 'webhooks', attempts: '3/5', duration: '—', started: '5m ago' },
  { status: 'failed', run: 'run_66e2…1b4d', task: 'generate_report', queue: 'reports', attempts: '5/5', duration: '18.4s', started: '31m ago', failed: true },
  { status: 'unknown', run: 'run_51c8…40aa', task: 'export_data', queue: 'exports', attempts: '1/5', duration: '—', started: '1h ago' },
  { status: 'queued', run: 'run_44b0…d912', task: 'charge_card', queue: 'billing', attempts: '0/5', duration: '—', started: '2h ago' },
  { status: 'cancelled', run: 'run_39a5…6c77', task: 'send_receipt', queue: 'emails', attempts: '2/5', duration: '1.1s', started: '3h ago' }
];

function runsChrome(f, opts) {
  opts = opts || {};
  txt(f, 'Page title', 236, 66, 'Runs', 19, 'Bold', C.ink);
  txt(f, 'Page subtitle', 236, 92, 'Every run in your workspace.', 12, 'Regular', C.muted);
  button(f, 1130, 68, opts.secondary || 86, 30, opts.secondaryLabel || 'Bulk action', 'default');
  button(f, 1226, 68, 110, 30, 'Run a task', 'primary');
  const kpis = [
    { v: '1,284', l: 'Runs · last 24h' },
    { v: '2.9%', l: 'Failure rate' },
    { v: '41s', l: 'Slowest 5% duration' },
    { v: '23', l: 'Running now' }
  ];
  for (let i = 0; i < kpis.length; i++) {
    const c = box(f, 'KPI ' + i, 236 + i * 297, 124, 285, 62, { fill: C.card, stroke: C.hairline, r: 8 });
    txt(c, 'Value', 14, 10, kpis[i].v, 18, 'Bold', C.ink);
    txt(c, 'Label', 14, 36, kpis[i].l, 10.5, 'Regular', C.muted);
  }
  const tabs = [
    { l: 'All', n: '1,284', k: 'all' }, { l: 'Running', n: '23', k: 'running' }, { l: 'Failed', n: '37', k: 'failed' },
    { l: 'Retrying', n: '12', k: 'retry' }, { l: 'Queued', n: '4', k: 'queued' }, { l: 'Succeeded', n: '1,212', k: 'success' }
  ];
  let tx = 236;
  for (let i = 0; i < tabs.length; i++) {
    const tb = tabs[i];
    const active = cadelora.k === (opts.activeTab || 'all');
    const lt = txt(f, 'Tab ' + cadelora.l, tx, active ? 187 : 187, cadelora.l, 11.5, active ? 'Semi Bold' : 'Medium', active ? C.ink : C.ink2);
    const cw = Math.round(txtWidth(cadelora.n, 9.5)) + 10;
    const cb = box(f, 'Count bg ' + cadelora.l, tx + Math.round(lt.width) + 8, 190, cw, 16, { fill: C.sunken, r: 99 });
    txt(cb, 'Count', 0, 2, cadelora.n, 9.5, 'Semi Bold', C.muted, { w: cw, align: 'CENTER' });
    if (active) box(f, 'Tab indicator', tx, 206, Math.round(lt.width) + 8 + cw, 2, { fill: C.ink, r: 1 });
    tx += Math.round(lt.width) + 8 + cw + 22;
  }
  box(f, 'Tabs hairline', 236, 208, 1176, 1, { fill: C.hairline });
}
function txtWidth(str, size) { return str.length * size * 0.58; }

function filters(f, y) {
  const fsb = box(f, 'Search', 236, y, 230, 30, { fill: C.card, stroke: C.strong, r: 7 });
  txt(fsb, 'Placeholder', 10, 8, 'Search by run ID or task…', 11.5, 'Regular', C.muted);
  const fq = box(f, 'Queue filter', 476, y, 140, 30, { fill: C.card, stroke: C.hairline, r: 7 });
  txt(fq, 'Label', 10, 8, 'All queues ▾', 11.5, 'Medium', C.ink2);
  const ft = box(f, 'Time filter', 626, y, 150, 30, { fill: C.card, stroke: C.hairline, r: 7 });
  txt(ft, 'Label', 10, 8, 'Last 24 hours ▾', 11.5, 'Medium', C.ink2);
  const fp1 = box(f, 'Needs attention pill', 786, y, 118, 30, { fill: C.card, stroke: C.hairline, r: 99 });
  txt(fp1, 'Label', 12, 8, 'Needs attention', 11, 'Semi Bold', C.ink2);
  const fp2 = box(f, 'Saved view pill', 914, y, 150, 30, { fill: C.card, stroke: C.hairline, r: 99 });
  txt(fp2, 'Label', 12, 8, 'Saved: Failed this week', 11, 'Semi Bold', C.ink2);
  txt(f, 'Relative time', 1296, y + 7, 'Relative time ▾', 11, 'Regular', C.muted);
}

function runsTable(f, y, rows) {
  const cardH = 32 + rows.length * 44 + 36;
  const table = box(f, 'Runs table', 236, y, 1176, cardH, { fill: C.card, stroke: C.hairline, r: 9 });
  box(table, 'Table header bg', 1, 1, 1174, 32, { fill: C.sunken });
  box(table, 'Header bottom', 0, 32, 1176, 1, { fill: C.hairline });
  const cols = [
    { l: 'STATUS', x: 44 }, { l: 'RUN', x: 196 }, { l: 'TASK', x: 336 }, { l: 'QUEUE', x: 476 },
    { l: 'ATTEMPTS', x: 590 }, { l: 'DURATION', x: 676 }, { l: 'STARTED', x: 776 }
  ];
  for (let i = 0; i < cols.length; i++) txt(table, 'TH ' + i, cols[i].x, 11, cols[i].l, 9.5, 'Semi Bold', C.muted, { ls: 0.6 });
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const ry = 32 + i * 44;
    if (r.failed) box(table, 'Row tint ' + i, 1, ry + 1, 1174, 43, { fill: '#0E0B0B' });
    if (i > 0) box(table, 'Row sep ' + i, 0, ry, 1176, 1, { fill: C.hairline });
    box(table, 'Checkbox ' + i, 14, ry + 15, 14, 14, { fill: C.card, stroke: C.strong, r: 4 });
    const st = STATUS_MAP[r.status];
    chip(table, 44, ry + 11, st.l, st.k);
    txt(table, 'Run ' + i, 196, ry + 15, r.run, 11, 'Regular', C.ink, { mono: true });
    txt(table, 'Task ' + i, 336, ry + 14, r.task, 11.5, 'Regular', C.ink2);
    txt(table, 'Queue ' + i, 476, ry + 14, r.queue, 11.5, 'Regular', C.ink2);
    txt(table, 'Attempts ' + i, 590, ry + 15, r.attempts, 11, 'Regular', C.ink2, { mono: true });
    txt(table, 'Duration ' + i, 676, ry + 14, r.duration, 11, 'Regular', C.ink2);
    txt(table, 'Started ' + i, 776, ry + 14, r.started, 11, 'Regular', C.muted);
    txt(table, 'More ' + i, 1108, ry + 12, '⋯', 14, 'Bold', C.muted);
  }
  txt(table, 'Footer', 18, 32 + rows.length * 44 + 8, 'Showing ' + rows.length + ' of 1,284 runs', 11, 'Regular', C.muted);
  return table;
}

/* CD-017 */
let f = shell(page, 17, 'CD-017 · Runs');
runsChrome(f, {});
filters(f, 216);
runsTable(f, 258, ROWS);

/* CD-018 */
f = shell(page, 18, 'CD-018 · Runs — Needs attention');
runsChrome(f, { activeTab: 'failed', secondaryLabel: 'Retry all', secondary: 86 });
const b18 = box(f, 'Attention banner', 236, 216, 1176, 36, { fill: '#14110A', stroke: '#3A2F14', r: 8 });
txt(b18, 'Banner', 14, 11, '⚠  37 runs need attention: 25 failed, 12 retrying. Review the failures or retry them together.', 11.5, 'Medium', C.retry);
filters(f, 264);
const rows18 = ROWS.filter(r => r.status === 'failed' || r.status === 'retry' || r.status === 'unknown').map((r, i) => {
  if (r.status === 'retry') return Object.assign({}, r, { sub: 'Retrying in 30s (attempt 3 of 5)' });
  if (r.status === 'unknown') return Object.assign({}, r, { sub: 'Worker stopped responding · result unknown' });
  return r;
});
runsTable(f, 306, rows18);

/* CD-019 */
f = shell(page, 19, 'CD-019 · Runs — Empty');
runsChrome(f, { secondaryLabel: 'Read the docs', secondary: 110 });
const e19 = box(f, 'Empty state', 236, 216, 1176, 560, { fill: C.card, stroke: C.hairline, r: 10 });
const t19 = txt(e19, 'Title', 0, 210, 'No runs in the last 24 hours', 18, 'Bold', C.ink, { w: 1176, align: 'CENTER' });
txt(e19, 'Body', 0, 240, 'Runs appear here as soon as a schedule fires, an API call creates a run, or you trigger one yourself.', 12.5, 'Regular', C.muted, { w: 1176, align: 'CENTER' });
button(e19, 456, 284, 120, 34, 'Run a task', 'primary');
button(e19, 590, 284, 130, 34, 'Read the docs', 'default');
const code19 = box(e19, 'Sample task', 360, 350, 456, 104, { fill: C.sunken, stroke: C.hairline, r: 8 });
txt(code19, 'Label', 16, 14, 'Try a sample task', 11, 'Semi Bold', C.muted);
txt(code19, 'Curl 1', 16, 36, 'curl -X POST https://api.cadelora.dev/v1/runs', 11, 'Regular', C.ink2, { mono: true });
txt(code19, 'Curl 2', 16, 58, '  -H "Authorization: Bearer cdlr_live_..."', 11, 'Regular', C.ink2, { mono: true });
txt(code19, 'Curl 3', 16, 80, '  -d @payload.json', 11, 'Regular', C.ink2, { mono: true });

/* CD-020 */
f = shell(page, 20, 'CD-020 · Runs — Loading skeleton');
runsChrome(f, {});
filters(f, 216);
const sk = box(f, 'Skeleton table', 236, 258, 1176, 520, { fill: C.card, stroke: C.hairline, r: 9 });
box(sk, 'Header', 1, 1, 1174, 32, { fill: C.sunken });
for (let i = 0; i < 9; i++) {
  const y = 50 + i * 50;
  box(sk, 'Skeleton row ' + i, 16, y, 80, 14, { fill: '#111111', r: 4 });
  box(sk, 'Skeleton row run ' + i, 196, y, 100, 14, { fill: '#0E0E0E', r: 4 });
  box(sk, 'Skeleton row task ' + i, 336, y, 130, 14, { fill: '#0E0E0E', r: 4 });
  box(sk, 'Skeleton row queue ' + i, 476, y, 90, 14, { fill: '#0E0E0E', r: 4 });
  box(sk, 'Skeleton row dur ' + i, 676, y, 60, 14, { fill: '#0E0E0E', r: 4 });
  box(sk, 'Skeleton row start ' + i, 776, y, 70, 14, { fill: '#0E0E0E', r: 4 });
}
txt(f, 'Loading label', 236, 872, 'Loading runs…', 10.5, 'Regular', C.muted);

/* CD-021 */
f = shell(page, 21, 'CD-021 · Runs — Partial');
runsChrome(f, { secondaryLabel: 'Retry loading', secondary: 110 });
const p21 = box(f, 'Partial banner', 236, 216, 1176, 34, { fill: '#111823', stroke: '#2C4466', r: 8 });
txt(p21, 'Banner', 14, 10, '◔  Showing 1,200 of 1,284 runs. Older runs are still loading.', 11.5, 'Medium', C.running);
filters(f, 260);
runsTable(f, 302, ROWS.slice(0, 4));
txt(f, 'Loading older', 236, 868, 'Loading older runs from archive…', 10.5, 'Regular', C.muted);

/* CD-022 */
f = shell(page, 22, 'CD-022 · Runs — Stale');
runsChrome(f, { secondaryLabel: 'Resume live', secondary: 110 });
const s22 = box(f, 'Stale banner', 236, 216, 1176, 36, { fill: '#14110A', stroke: '#3A2F14', r: 8 });
txt(s22, 'Banner', 34, 11, 'Paused — showing last known state as of 10:42:03. New runs may not appear until you resume.', 11.5, 'Medium', C.retry);
button(s22, 1060, 6, 100, 24, 'Resume live', 'default');
filters(f, 264);
runsTable(f, 306, ROWS);
txt(f, 'Freshness', 236, 868, 'Data freshness: last updated 10:42:03 · auto-refresh paused', 10.5, 'Regular', C.muted);

/* CD-023 */
f = shell(page, 23, 'CD-023 · Runs — Error 402');
txt(f, 'Page title', 236, 66, 'Runs', 19, 'Bold', C.ink);
txt(f, 'Page subtitle', 236, 92, 'Every run in your workspace.', 12, 'Regular', C.muted);
button(f, 1166, 68, 90, 30, 'View usage', 'default');
button(f, 1266, 68, 110, 30, 'Run a task', 'primary');
const lim = box(f, 'Limit callout', 236, 124, 1176, 170, { fill: '#14110A', stroke: '#3A2F14', r: 10 });
txt(lim, 'Title', 92, 26, 'Monthly limit reached', 17, 'Bold', C.ink);
txt(lim, 'Body', 92, 54, 'Your workspace used all 50,000 included runs on the Team plan this month. New runs are held and start automatically when the limit resets or you upgrade.', 12, 'Regular', C.ink2, { w: 880 });
txt(lim, 'Reset', 92, 104, 'Resets in 6 days on Jan 1, 2026 at 00:00 UTC', 11, 'Regular', C.muted);
button(lim, 92, 128, 140, 30, 'Upgrade plan', 'primary');
button(lim, 244, 128, 160, 30, 'View usage & billing', 'default');
txt(lim, 'Note', 0, 136, 'Exports, invoices and cancellation stay available on every plan.', 9.5, 'Regular', C.muted, { w: 1150, align: 'RIGHT' });
const held = box(f, 'Held runs', 236, 312, 1176, 250, { fill: C.card, stroke: C.hairline, r: 10 });
txt(held, 'Title', 16, 14, 'Waiting runs (4)', 12, 'Semi Bold', C.ink);
txt(held, 'Subtitle', 16, 34, 'These runs start automatically when the limit resets or capacity is added.', 11, 'Regular', C.muted);
const hh = box(held, 'Header', 1, 60, 1174, 28, { fill: C.sunken });
['STATUS', 'RUN', 'TASK', 'QUEUE', 'ATTEMPTS', 'WAITING FOR', 'CREATED'].forEach(function (h, i) {
  txt(held, 'H' + i, [44, 196, 336, 476, 590, 676, 776][i], 68, h, 9.5, 'Semi Bold', C.muted, { ls: 0.6 });
});
const hrows = [
  ['run_44b0…d912', 'charge_card', 'billing', '2h ago'],
  ['run_44f1…7a02', 'send_invoice', 'payments', '2h ago'],
  ['run_4511…3c9e', 'generate_report', 'reports', '3h ago'],
  ['run_4520…b118', 'deliver_webhook', 'webhooks', '3h ago']
];
hrows.forEach(function (r, i) {
  const ry = 88 + i * 38;
  chip(held, 44, ry + 4, '◔ Waiting', 'retry');
  txt(held, 'Run ' + i, 196, ry + 8, r[0], 11, 'Regular', C.ink, { mono: true });
  txt(held, 'Task ' + i, 336, ry + 7, r[1], 11.5, 'Regular', C.ink2);
  txt(held, 'Queue ' + i, 476, ry + 7, r[2], 11.5, 'Regular', C.ink2);
  txt(held, 'Attempts ' + i, 590, ry + 8, '0/5', 11, 'Regular', C.ink2, { mono: true });
  txt(held, 'Limit ' + i, 676, ry + 7, 'monthly limit', 11, 'Regular', C.muted);
  txt(held, 'Created ' + i, 776, ry + 7, r[3], 11, 'Regular', C.muted);
});
txt(f, 'Footer', 236, 872, 'Monthly limit reached. New runs start when the limit resets or you upgrade.', 10.5, 'Regular', C.muted);

/* CD-024 */
f = shell(page, 24, 'CD-024 · Runs — Forbidden');
txt(f, 'Page title', 236, 66, 'Runs', 19, 'Bold', C.ink);
txt(f, 'Page subtitle', 236, 92, 'Every run in your workspace.', 12, 'Regular', C.muted);
const forb = box(f, 'Forbidden state', 236, 216, 1176, 520, { fill: C.card, stroke: C.hairline, r: 10 });
const lockTile = box(forb, 'Lock tile', 540, 170, 48, 48, { fill: '#14110A', stroke: '#3A2F14', r: 12 });
txt(lockTile, 'Lock', 0, 8, '🔒', 20, 'Regular', C.retry, { w: 48, align: 'CENTER' });
txt(forb, 'Title', 0, 242, "You don't have access to Runs", 18, 'Bold', C.ink, { w: 1176, align: 'CENTER' });
txt(forb, 'Body 1', 0, 274, 'Your role (Viewer) can see schedules and queues, but run history requires Developer access.', 12.5, 'Regular', C.muted, { w: 1176, align: 'CENTER' });
txt(forb, 'Body 2', 0, 296, 'Ask a workspace owner to change your role in Settings → Members.', 12.5, 'Regular', C.muted, { w: 1176, align: 'CENTER' });
button(forb, 480, 338, 128, 32, 'Request access', 'primary');
button(forb, 622, 338, 128, 32, 'Go to Queues', 'default');
txt(f, 'Footer', 236, 760, 'You need Developer access to view runs.', 10.5, 'Regular', C.muted);

/* CD-025 Running run detail */
function runBase(num, name, cfg) {
  const f = shell(page, num, name);
  runChrome(f, cfg);
  provenanceCard(f, 152, {
    rows: [
      { label: 'Request ID', value: cfg.reqId, mono: true, strong: true },
      { label: 'Trigger', value: cfg.trigger },
      { label: 'Requested by', value: cfg.requestedBy }
    ]
  });
  quotaCard(f, 344, { impact: cfg.impact, limit: cfg.limit });
  activityCard(f, cfg.activityY || 532, cfg.activityH || 328, cfg.activity);
  return f;
}
f = runBase(25, 'CD-025 · Run detail — Running', {
  runId: 'run_9f3k…c21a', statusLabel: '● Running', statusKey: 'running', liveLabel: '● Live · connected', liveKey: 'running',
  actions: [{ label: 'Replay', variant: 'default', w: 70 }, { label: 'Cancel run', variant: 'dangerOutline', w: 106 }],
  meta: 'Task send_invoice   ·   Queue payments   ·   Attempt 2 of 5   ·   Started 12s ago   ·   Worker w-07   ·   Trigger API',
  stats: [
    { label: 'CREATED', value: '10:42:03 UTC' }, { label: 'STARTED', value: '10:42:03 UTC' }, { label: 'DURATION', value: '12.4s' },
    { label: 'ATTEMPTS', value: '2 of 5' }, { label: 'WORKER', value: 'w-07' }, { label: 'NEXT RETRY', value: '—' }
  ],
  mode: 'two', attemptsSubtitle: 'Worker w-07 · last seen 2s ago',
  attempts: [
    { label: 'Attempt 2', title: 'Running on worker w-07', sub: 'Started 10:42:03 on worker w-07 · 3 check-ins · 12s ago', chipLabel: '● Running', chipKey: 'running' },
    { label: 'Attempt 1', title: 'Failed — upstream 503', sub: 'Billing API returned 503 after 18.4s · next retry in 30s', chipLabel: '✕ Failed', chipKey: 'failed' }
  ],
  fence: 'Advanced details →', activeTab: 'Summary',
  reqId: 'req_7c2f9a41', trigger: 'API · POST /v1/runs', requestedBy: 'ada@acme.dev',
  impact: 'Counts as 1 run until it finishes.', limit: '$240 of $500 used this month',
  activity: [
    { color: C.running, title: 'Created via API', sub: '10:42:03 · ada@acme.dev' },
    { color: C.failed, title: 'Attempt 1 failed', sub: '10:42:03 · billing API 503' },
    { color: C.running, title: 'Attempt 2 started', sub: '10:42:03 · worker w-07' },
    { color: C.running, title: 'Worker checked in', sub: '10:42:07 · worker responding' }
  ]
});
const live = box(f, 'Live output', 236, 502, 820, 360, { fill: C.sunken, stroke: C.hairline, r: 9 });
txt(live, 'Heading', 14, 12, 'Live output · streaming', 10, 'Semi Bold', C.muted, { ls: 0.8 });
const logs25 = [
  ['10:42:03', 'attempt 2 started on worker w-07'], ['10:42:03', 'task send_invoice started'],
  ['10:42:04', 'loading invoice inv_8821 for customer cus_44a'], ['10:42:05', 'calling billing provider… ok'],
  ['10:42:06', 'writing receipt file'], ['10:42:07', 'worker w-07 checked in'], ['10:42:09', 'waiting for billing provider response…']
];
logs25.forEach(function (l, i) {
  txt(live, 'Ts ' + i, 14, 50 + i * 21, l[0], 11, 'Regular', C.muted, { mono: true });
  txt(live, 'Line ' + i, 82, 50 + i * 21, l[1], 11, 'Regular', i === 5 ? C.running : C.ink2, { mono: true });
});

/* CD-026 Succeeded run detail */
f = runBase(26, 'CD-026 · Run detail — Succeeded', {
  runId: 'run_8d21…77be', statusLabel: '✓ Succeeded', statusKey: 'success', liveLabel: '■ Final state — live watch ended', liveKey: 'neutral',
  actions: [{ label: 'Replay', variant: 'default', w: 70 }, { label: 'View logs', variant: 'default', w: 100 }],
  meta: 'Task send_receipt   ·   Queue emails   ·   Attempt 1 of 1   ·   Started 2m ago   ·   Worker w-03   ·   Trigger Schedule',
  stats: [
    { label: 'CREATED', value: '10:40:11 UTC' }, { label: 'STARTED', value: '10:40:11 UTC' }, { label: 'FINISHED', value: '10:40:14 UTC' },
    { label: 'DURATION', value: '3.2s' }, { label: 'ATTEMPTS', value: '1 of 1' }, { label: 'WORKER', value: 'w-03' }
  ],
  mode: 'one', attemptsSubtitle: 'Completed on first attempt',
  attempts: [
    { label: 'Attempt 1', title: 'Succeeded on worker w-03', sub: 'Started 10:40:11 · completed in 3.2s', chipLabel: '✓ Succeeded', chipKey: 'success' }
  ],
  fence: 'Advanced details →', activeTab: 'Summary',
  reqId: 'req_2b7d91e0', trigger: 'Schedule · Nightly invoices', requestedBy: 'system scheduler',
  impact: 'Counts as 1 run until it finishes.', limit: '$239.98 of $500 used this month',
  activityY: 520, activityH: 300,
  activity: [
    { color: C.running, title: 'Created by schedule', sub: '10:40:11 · Nightly invoices' },
    { color: C.running, title: 'Attempt 1 started', sub: '10:40:11 · worker w-03' },
    { color: C.success, title: 'Succeeded', sub: '10:40:14 · 3.2s' },
    { color: C.success, title: 'Live watch ended', sub: '10:40:14 · final state' }
  ]
});
const res = box(f, 'Result', 236, 432, 820, 106, { fill: C.card, stroke: C.hairline, r: 10 });
txt(res, 'Heading', 16, 14, 'Result', 11, 'Semi Bold', C.muted);
const rcols = [['receipt_id', 'rcpt_3a91f7', true], ['Delivered to', 'ada@acme.dev', false], ['Provider message', 'msg_8821ac', true], ['Files', 'receipt.pdf · 84 KB', false]];
rcols.forEach(function (c, i) {
  const x = 16 + i * 196;
  txt(res, 'L' + i, x, 44, c[0], 10.5, 'Regular', C.muted);
  txt(res, 'V' + i, x, 60, c[1], 11, 'Regular', C.ink2, { mono: c[2] });
});
const out = box(f, 'Output log', 236, 550, 820, 290, { fill: C.sunken, stroke: C.hairline, r: 9 });
txt(out, 'Heading', 14, 12, 'Output log', 10, 'Semi Bold', C.muted, { ls: 0.8 });
const logs26 = [
  ['10:40:11', 'attempt 1 started on worker w-03'], ['10:40:11', 'task send_receipt started'],
  ['10:40:12', 'loaded invoice inv_8821'], ['10:40:13', 'rendered receipt.pdf (84 KB)'],
  ['10:40:14', 'delivered to ada@acme.dev · ok'], ['10:40:14', 'done — 3.2s']
];
logs26.forEach(function (l, i) {
  txt(out, 'Ts ' + i, 14, 50 + i * 21, l[0], 11, 'Regular', C.muted, { mono: true });
  txt(out, 'Line ' + i, 82, 50 + i * 21, l[1], 11, 'Regular', i === 4 ? C.success : C.ink2, { mono: true });
});
return 'built runs base CD-017..CD-026';
