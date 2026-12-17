// BATCH 3 — CD-034..CD-036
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

const mine3 = [
  'CD-034 · Bulk action panel',
  'CD-035 · Bulk action progress',
  'CD-036 · Run a task drawer'
];
const existing3 = page.children.slice();
for (let i = 0; i < existing3.length; i++) {
  if (mine3.indexOf(existing3[i].name) !== -1) existing3[i].remove();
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

function buildRunsPage(f, opts) {
  txt(f, 'Page title', 236, 66, 'Runs', 19, 'Bold', C.ink);
  txt(f, 'Page subtitle', 236, 92, 'Every run in your workspace.', 12, 'Regular', C.muted);
  button(f, 1130, 68, 86, 30, 'Bulk action', opts.bulkActive ? 'active' : 'default');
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

  // status tabs
  const tabs = [
    { l: 'All', n: '1,284', k: 'all' },
    { l: 'Running', n: '23', k: 'running' },
    { l: 'Failed', n: '37', k: 'failed' },
    { l: 'Retrying', n: '12', k: 'retry' },
    { l: 'Queued', n: '4', k: 'queued' },
    { l: 'Succeeded', n: '1,212', k: 'success' }
  ];
  let tx = 236;
  for (let i = 0; i < tabs.length; i++) {
    const tb = tabs[i];
    if (cadelora.k === opts.activeTab) {
      const pill = box(f, 'Tab active', tx, 181, 10, 23, { fill: C.card, stroke: C.hairline, r: 5 });
      const lt = txt(pill, 'Label', 10, 6, cadelora.l, 11.5, 'Semi Bold', C.ink);
      const cchip = box(pill, 'Count bg', 10 + Math.round(lt.width) + 8, 4, 10, 16, { fill: C.sunken, r: 99 });
      const ct = txt(cchip, 'Count', 0, 2, cadelora.n, 9.5, 'Semi Bold', C.muted);
      const cw = Math.round(ct.width) + 10;
      cchip.resize(cw, 16);
      ct.x = 5;
      const pw = 10 + Math.round(lt.width) + 8 + cw + 10;
      pill.resize(pw, 23);
      tx += pw + 20;
    } else {
      const lt = txt(f, 'Tab ' + cadelora.l, tx, 187, cadelora.l, 11.5, 'Medium', C.ink2);
      const cchip = box(f, 'Count bg ' + cadelora.l, tx + Math.round(lt.width) + 10, 188, 10, 16, { fill: C.sunken, r: 99 });
      const ct = txt(cchip, 'Count', 0, 2, cadelora.n, 9.5, 'Semi Bold', C.muted);
      const cw = Math.round(ct.width) + 10;
      cchip.resize(cw, 16);
      ct.x = 5;
      tx += Math.round(lt.width) + 10 + cw + 22;
    }
  }
  box(f, 'Tabs hairline', 236, 204, 1176, 1, { fill: C.hairline });

  // filters
  const fsb = box(f, 'Search', 236, 216, 230, 30, { fill: C.card, stroke: C.strong, r: 7 });
  txt(fsb, 'Placeholder', 10, 8, opts.searchPlaceholder || 'Search by run ID or task…', 11.5, 'Regular', C.muted);
  const fq = box(f, 'Queue filter', 476, 216, 140, 30, { fill: C.card, stroke: C.hairline, r: 7 });
  txt(fq, 'Label', 10, 8, 'All queues ▾', 11.5, 'Medium', C.ink2);
  const ft = box(f, 'Time filter', 626, 216, 150, 30, { fill: C.card, stroke: C.hairline, r: 7 });
  txt(ft, 'Label', 10, 8, 'Last 24 hours ▾', 11.5, 'Medium', C.ink2);
  const fp1 = box(f, 'Needs attention pill', 786, 216, 118, 30, { fill: C.card, stroke: C.hairline, r: 99 });
  txt(fp1, 'Label', 12, 8, 'Needs attention', 11, 'Semi Bold', C.ink2);
  const fp2 = box(f, 'Saved view pill', 914, 216, 150, 30, { fill: C.card, stroke: C.hairline, r: 99 });
  txt(fp2, 'Label', 12, 8, 'Saved: Failed this week', 11, 'Semi Bold', C.ink2);
  txt(f, 'Relative time', 1296, 223, 'Relative time ▾', 11, 'Regular', C.muted);

  // table
  const rows = opts.rows;
  const cardH = 32 + rows.length * 44 + 6;
  const table = box(f, 'Runs table', 236, 258, 1176, cardH, { fill: C.card, stroke: C.hairline, r: 9 });
  box(table, 'Table header bg', 1, 1, 1174, 32, { fill: C.sunken });
  box(table, 'Header bottom', 0, 32, 1176, 1, { fill: C.hairline });
  const cols = [
    { l: 'STATUS', x: 44 }, { l: 'RUN', x: 196 }, { l: 'TASK', x: 336 }, { l: 'QUEUE', x: 476 },
    { l: 'ATTEMPTS', x: 590 }, { l: 'DURATION', x: 676 }, { l: 'STARTED', x: 776 }
  ];
  for (let i = 0; i < cols.length; i++) {
    txt(table, 'TH ' + i, cols[i].x, 11, cols[i].l, 9.5, 'Semi Bold', C.muted, { ls: 0.6 });
  }
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const ry = 32 + i * 44;
    if (r.failed) box(table, 'Row tint ' + i, 1, ry + 1, 1174, 43, { fill: '#0E0B0B' });
    if (i > 0) box(table, 'Row sep ' + i, 0, ry, 1176, 1, { fill: C.hairline });
    // checkbox
    if (r.selected) {
      const cb = box(table, 'Checkbox on ' + i, 14, ry + 15, 14, 14, { fill: C.ink, r: 4 });
      txt(cb, 'Tick', 0, 1, '✓', 9, 'Bold', '#0A0A0A', { w: 14, align: 'CENTER' });
    } else {
      box(table, 'Checkbox ' + i, 14, ry + 15, 14, 14, { fill: C.card, stroke: C.strong, r: 4 });
    }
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
  return table;
}

// ---------- CD-034 Bulk action panel ----------
const f34 = shell(page, 34, 'CD-034 · Bulk action panel');
const failedRows = [
  { status: 'failed', run: 'run_66e2…1b4d', task: 'generate_report', queue: 'reports', attempts: '5/5', duration: '18.4s', started: '31m ago', failed: true, selected: true },
  { status: 'failed', run: 'run_2b91…7d20', task: 'charge_card', queue: 'billing', attempts: '5/5', duration: '4.1s', started: '42m ago', failed: true, selected: true },
  { status: 'failed', run: 'run_c4a8…e193', task: 'deliver_webhook', queue: 'webhooks', attempts: '5/5', duration: '30.0s', started: '1h ago', failed: true, selected: true },
  { status: 'failed', run: 'run_7f20…3ac1', task: 'export_data', queue: 'exports', attempts: '5/5', duration: '12.7s', started: '1h ago', failed: true, selected: true },
  { status: 'failed', run: 'run_a19d…52be', task: 'send_invoice', queue: 'payments', attempts: '5/5', duration: '2.4s', started: '2h ago', failed: true, selected: true },
  { status: 'failed', run: 'run_0e4c…b817', task: 'generate_report', queue: 'reports', attempts: '5/5', duration: '19.2s', started: '2h ago', failed: true, selected: true },
  { status: 'failed', run: 'run_d3b6…904f', task: 'deliver_webhook', queue: 'webhooks', attempts: '5/5', duration: '30.0s', started: '3h ago', failed: true, selected: true }
];
buildRunsPage(f34, { activeTab: 'failed', bulkActive: true, searchPlaceholder: 'Search failed runs…', rows: failedRows });

const panel = box(f34, 'Bulk action panel', 420, 620, 600, 244, { fill: C.card, stroke: C.strong, r: 12, shadow: true });
txt(panel, 'Title', 20, 14, '7 runs selected', 13, 'Semi Bold', C.ink);
const clr = txt(panel, 'Clear', 0, 16, 'Clear selection', 11, 'Medium', C.muted);
clr.x = 600 - 20 - clr.width;
box(panel, 'Divider', 0, 44, 600, 1, { fill: C.hairline });

const act = box(panel, 'Chosen action', 20, 54, 560, 54, { fill: C.sunken, stroke: C.hairline, r: 8 });
const ra = figma.createEllipse();
ra.name = 'Radio on';
ra.resize(16, 16);
ra.fills = [solid(C.ink)];
act.appendChild(ra);
ra.x = 14; ra.y = 19;
const rad = figma.createEllipse();
rad.name = 'Radio dot';
rad.resize(6, 6);
rad.fills = [solid('#0A0A0A')];
act.appendChild(rad);
rad.x = 19; rad.y = 24;
txt(act, 'Action', 42, 10, 'Replay 7 runs', 12, 'Semi Bold', C.ink);
txt(act, 'Action helper', 42, 28, 'Uses latest task version (v12) · original runs stay unchanged', 10.5, 'Regular', C.muted);
const chg = txt(act, 'Change', 0, 20, 'Change ▾', 10.5, 'Medium', C.muted);
chg.x = 560 - 14 - chg.width;

txt(panel, 'Confirm label', 20, 120, 'Type REPLAY 7 to confirm', 10.5, 'Regular', C.muted);
const cin = box(panel, 'Confirm input', 20, 138, 560, 32, { fill: C.sunken, stroke: C.strong, r: 7 });
txt(cin, 'Typed', 12, 8, 'REPLAY 7', 12, 'Regular', C.ink, { mono: true });
txt(cin, 'Valid', 532, 7, '✓', 13, 'Semi Bold', C.success);
txt(panel, 'Helper', 20, 178, 'Creates 7 new runs. You have 3 runs available before your monthly limit.', 10, 'Regular', C.muted);
button(panel, 20, 198, 70, 32, 'Cancel', 'ghost');
button(panel, 448, 198, 132, 32, 'Replay 7 runs', 'primary');

// ---------- CD-035 Bulk action progress ----------
const f35 = shell(page, 35, 'CD-035 · Bulk action progress', ['Acme Production', 'Runs', 'Bulk actions']);
txt(f35, 'Back', 236, 64, '← Runs', 11.5, 'Semi Bold', C.ink2);
const t35 = txt(f35, 'Page title', 236, 86, 'Replaying 7 runs', 19, 'Bold', C.ink);
chip(f35, Math.round(236 + t35.width + 14), 88, '● In progress', 'running');
txt(f35, 'Subtitle', 236, 116, 'Bulk action ba_7c2e91  ·  started 10:52:08 UTC by ada@acme.dev  ·  latest task version v12', 11.5, 'Regular', C.muted);
button(f35, 1166, 86, 100, 30, 'Export CSV', 'default');
button(f35, 1276, 86, 136, 30, 'Abort remaining', 'dangerOutline');

// Progress card
const prog = box(f35, 'Progress card', 236, 152, 820, 150, { fill: C.card, stroke: C.hairline, r: 10 });
txt(prog, 'Title', 16, 14, 'Progress', 12, 'Semi Bold', C.ink);
const pr = txt(prog, 'Ratio', 0, 15, '4 of 7 processed · 57%', 11, 'Regular', C.muted);
pr.x = 820 - 16 - pr.width;
box(prog, 'Track', 16, 46, 788, 8, { fill: '#151515', r: 99 });
box(prog, 'Fill', 16, 46, 450, 8, { fill: C.running, r: 99 });
const counts = [
  { n: '3', l: 'Replayed', c: C.success },
  { n: '1', l: 'In progress', c: C.running },
  { n: '1', l: 'Skipped', c: C.cancelled },
  { n: '2', l: 'Queued', c: C.muted },
  { n: '0', l: 'Failed', c: C.failed }
];
for (let i = 0; i < counts.length; i++) {
  const cx = 16 + i * 156;
  txt(prog, 'N ' + i, cx, 70, counts[i].n, 16, 'Bold', C.ink);
  const dot = figma.createEllipse();
  dot.name = 'Dot';
  dot.resize(6, 6);
  dot.fills = [solid(counts[i].c)];
  prog.appendChild(dot);
  dot.x = cx; dot.y = 103;
  txt(prog, 'L ' + i, cx + 12, 98, counts[i].l, 10, 'Regular', C.muted);
}
txt(prog, 'Note', 16, 122, 'Each replay creates a new run. Skipped runs were already in progress.', 10.5, 'Regular', C.muted);

// Runs in this action
const listCard = box(f35, 'Action runs', 236, 316, 820, 544, { fill: C.card, stroke: C.hairline, r: 10 });
txt(listCard, 'Title', 16, 14, 'Runs in this action', 12, 'Semi Bold', C.ink);
const sort = txt(listCard, 'Sort', 0, 15, 'Newest first ▾', 10.5, 'Regular', C.muted);
sort.x = 820 - 16 - sort.width;
const lhead = box(listCard, 'Table header', 0, 44, 820, 28, { fill: C.sunken });
box(listCard, 'Header top', 0, 44, 820, 1, { fill: C.hairline });
box(listCard, 'Header bottom', 0, 72, 820, 1, { fill: C.hairline });
const lcols = [
  { l: 'RUN', x: 16 }, { l: 'TASK', x: 170 }, { l: 'QUEUE', x: 300 },
  { l: 'RESULT', x: 400 }, { l: 'STATUS', x: 580 }, { l: 'TIME', x: 756 }
];
for (let i = 0; i < lcols.length; i++) txt(lhead, 'TH ' + i, lcols[i].x, 9, lcols[i].l, 9.5, 'Semi Bold', C.muted, { ls: 0.6 });

const actionRows = [
  { run: 'run_66e2…1b4d', task: 'generate_report', queue: 'reports', result: '→ run_9a4c…e2f1', status: '✓ Replayed', sk: 'success', time: '10:52:09' },
  { run: 'run_2b91…7d20', task: 'charge_card', queue: 'billing', result: '→ run_5f80…c4a2', status: '✓ Replayed', sk: 'success', time: '10:52:09' },
  { run: 'run_c4a8…e193', task: 'deliver_webhook', queue: 'webhooks', result: '→ run_1d77…9b30', status: '✓ Replayed', sk: 'success', time: '10:52:10' },
  { run: 'run_7f20…3ac1', task: 'export_data', queue: 'exports', result: '→ run_8e13…77da', status: '● Replaying', sk: 'running', time: '10:52:11' },
  { run: 'run_a19d…52be', task: 'send_invoice', queue: 'payments', result: '—', status: 'Skipped — already running', sk: 'cancelled', time: '10:52:11' },
  { run: 'run_0e4c…b817', task: 'generate_report', queue: 'reports', result: '—', status: '○ Queued', sk: 'cancelled', time: '10:52:11' },
  { run: 'run_d3b6…904f', task: 'deliver_webhook', queue: 'webhooks', result: '—', status: '○ Queued', sk: 'cancelled', time: '10:52:11' }
];
for (let i = 0; i < actionRows.length; i++) {
  const r = actionRows[i];
  const ry = 72 + i * 60;
  if (i > 0) box(listCard, 'Row sep ' + i, 0, ry, 820, 1, { fill: C.hairline });
  txt(listCard, 'Run ' + i, 16, ry + 23, r.run, 11, 'Regular', C.ink, { mono: true });
  txt(listCard, 'Task ' + i, 170, ry + 22, r.task, 11.5, 'Regular', C.ink2);
  txt(listCard, 'Queue ' + i, 300, ry + 22, r.queue, 11.5, 'Regular', C.ink2);
  txt(listCard, 'Result ' + i, 400, ry + 23, r.result, 10.5, 'Regular', r.result === '—' ? C.muted : C.ink2, { mono: r.result !== '—' });
  chip(listCard, 580, ry + 19, r.status, r.sk);
  txt(listCard, 'Time ' + i, 756, ry + 23, r.time, 10.5, 'Regular', C.muted, { mono: true });
}
box(listCard, 'Footer divider', 0, 500, 820, 1, { fill: C.hairline });
txt(listCard, 'Audit', 16, 514, 'Audit log: bulk.replay · ba_7c2e91 · 10:52:08 UTC', 10.5, 'Regular', C.muted);
const al = txt(listCard, 'Audit link', 0, 514, 'View audit entry ↗', 10.5, 'Medium', C.ink2);
al.x = 820 - 16 - al.width;

// Right column
const about = box(f35, 'About action', 1076, 152, 336, 200, { fill: C.card, stroke: C.hairline, r: 10 });
txt(about, 'Heading', 14, 14, 'ABOUT THIS ACTION', 9.5, 'Semi Bold', C.muted, { ls: 1 });
const aboutRows = [
  { l: 'Bulk action ID', v: 'ba_7c2e91', mono: true },
  { l: 'Task version', v: 'Latest (v12)' },
  { l: 'Input', v: 'Same payload as original' },
  { l: 'Requested by', v: 'ada@acme.dev' }
];
for (let i = 0; i < aboutRows.length; i++) {
  txt(about, 'L ' + i, 14, 40 + i * 38, aboutRows[i].l, 10.5, 'Regular', C.muted);
  txt(about, 'V ' + i, 14, 56 + i * 38, aboutRows[i].v, 11, 'Regular', i === 0 ? C.ink : C.ink2, { mono: aboutRows[i].mono });
}

const receipt = box(f35, 'Receipt', 1076, 364, 336, 150, { fill: C.card, stroke: C.hairline, r: 10 });
txt(receipt, 'Heading', 14, 14, 'RECEIPT', 9.5, 'Semi Bold', C.muted, { ls: 1 });
txt(receipt, 'Counts', 14, 42, '3 replayed · 1 skipped · 0 failed', 11, 'Medium', C.ink2);
para(receipt, 'Note', 14, 62, 308, 'The receipt is saved when every item finishes. Export a copy for your records.', 10.5, 'Regular', C.muted, 150);
button(receipt, 14, 108, 150, 28, 'Export results CSV', 'default', { size: 11 });

const next = box(f35, 'What happens next', 1076, 526, 336, 150, { fill: C.card, stroke: C.hairline, r: 10 });
txt(next, 'Heading', 14, 14, 'WHAT HAPPENS NEXT', 9.5, 'Semi Bold', C.muted, { ls: 1 });
para(next, 'Body', 14, 42, 308, 'Replays run in the background. You can leave this page — progress is saved and the result is added to the audit log.', 10.5, 'Regular', C.ink2, 150);
txt(next, 'Link', 14, 112, 'View audit entry ↗', 11, 'Medium', C.ink);

// ---------- CD-036 Run a task drawer ----------
const f36 = shell(page, 36, 'CD-036 · Run a task drawer');
const defaultRows = [
  { status: 'running', run: 'run_9f3k…c21a', task: 'send_invoice', queue: 'payments', attempts: '2/5', duration: '—', started: '12s ago' },
  { status: 'success', run: 'run_8d21…77be', task: 'send_receipt', queue: 'emails', attempts: '1/5', duration: '3.2s', started: '2m ago' },
  { status: 'retry', run: 'run_7a10…9e03', task: 'deliver_webhook', queue: 'webhooks', attempts: '3/5', duration: '—', started: '5m ago' },
  { status: 'failed', run: 'run_66e2…1b4d', task: 'generate_report', queue: 'reports', attempts: '5/5', duration: '18.4s', started: '31m ago', failed: true },
  { status: 'unknown', run: 'run_51c8…40aa', task: 'export_data', queue: 'exports', attempts: '1/5', duration: '—', started: '1h ago' },
  { status: 'queued', run: 'run_44b0…d912', task: 'charge_card', queue: 'billing', attempts: '0/5', duration: '—', started: '2h ago' },
  { status: 'cancelled', run: 'run_39a5…6c77', task: 'send_receipt', queue: 'emails', attempts: '2/5', duration: '1.1s', started: '3h ago' }
];
buildRunsPage(f36, { activeTab: 'all', rows: defaultRows });
box(f36, 'Scrim', 0, 0, 960, 900, { fill: '#000000', fillOpacity: 0.62 });

const dr = box(f36, 'Run task drawer', 960, 0, 480, 900, { fill: C.card, shadow: true });
box(dr, 'Drawer edge', 0, 0, 1, 900, { fill: C.hairline });
txt(dr, 'Title', 24, 22, 'Run a task', 16, 'Bold', C.ink);
txt(dr, 'Close', 440, 22, '✕', 13, 'Regular', C.muted);
txt(dr, 'Subtitle', 24, 48, 'Trigger a run immediately with custom input.', 11.5, 'Regular', C.muted);
box(dr, 'Header divider', 0, 78, 480, 1, { fill: C.hairline });

sectionLabel(dr, 24, 96, 'TASK');
const tsel = box(dr, 'Task select', 24, 114, 432, 36, { fill: C.sunken, stroke: C.strong, r: 7 });
txt(tsel, 'Value', 12, 10, 'generate_report', 12.5, 'Semi Bold', C.ink);
txt(tsel, 'Caret', 406, 11, '▾', 11, 'Regular', C.muted);
txt(dr, 'Task helper', 24, 158, 'Queue reports  ·  latest version v12', 10.5, 'Regular', C.muted);

sectionLabel(dr, 24, 186, 'INPUT PAYLOAD');
const ed = box(dr, 'Payload editor', 24, 204, 432, 176, { fill: C.sunken, stroke: C.hairline, r: 7 });
const jlines = [
  [{ s: '{', c: C.muted }],
  [{ s: '  "report": ', c: C.ink2 }, { s: '"monthly"', c: C.ink }, { s: ',', c: C.muted }],
  [{ s: '  "period": ', c: C.ink2 }, { s: '"2026-11"', c: C.ink }, { s: ',', c: C.muted }],
  [{ s: '  "format": ', c: C.ink2 }, { s: '"pdf"', c: C.ink }, { s: ',', c: C.muted }],
  [{ s: '  "recipient": ', c: C.ink2 }, { s: '"ada@acme.dev"', c: C.ink }, { s: ',', c: C.muted }],
  [{ s: '  "include_charts": ', c: C.ink2 }, { s: 'true', c: C.running }],
  [{ s: '}', c: C.muted }]
];
for (let i = 0; i < jlines.length; i++) {
  const ly = 14 + i * 18;
  txt(ed, 'No ' + i, 12, ly, String(i + 1), 10, 'Regular', C.muted, { mono: true, w: 16, align: 'RIGHT' });
  let cx = 38;
  for (let j = 0; j < jlines[i].length; j++) {
    txt(ed, 'Tok ' + i + '-' + j, cx, ly, jlines[i][j].s, 10.5, 'Regular', jlines[i][j].c, { mono: true });
    cx += jlines[i][j].s.length * 6.3;
  }
}
box(ed, 'Editor divider', 0, 148, 432, 1, { fill: C.hairline });
txt(ed, 'Valid', 12, 154, '✓ Valid JSON · 132 bytes', 10, 'Regular', C.success);
const fmt = txt(ed, 'Format', 0, 154, 'Format', 10, 'Medium', C.muted);
fmt.x = 432 - 12 - fmt.width;

sectionLabel(dr, 24, 398, 'OPTIONS');
txt(dr, 'Idem label', 24, 418, 'Request ID (optional)', 11, 'Medium', C.ink2);
const iin = box(dr, 'Idempotency input', 24, 436, 432, 34, { fill: C.sunken, stroke: C.hairline, r: 7 });
txt(iin, 'Placeholder', 12, 9, 'req_…', 11, 'Regular', C.muted, { mono: true });
txt(dr, 'Idem helper', 24, 476, 'Reuse the same request ID within 5 minutes to prevent duplicates.', 10, 'Regular', C.muted);

const tog = box(dr, 'Dedupe toggle', 24, 504, 30, 16, { fill: C.ink, r: 99 });
const tk = figma.createEllipse();
tk.name = 'Knob';
tk.resize(12, 12);
tk.fills = [solid('#0A0A0A')];
tog.appendChild(tk);
tk.x = 16; tk.y = 2;
txt(dr, 'Toggle title', 64, 500, 'Skip if an identical run is queued', 11.5, 'Medium', C.ink);
txt(dr, 'Toggle helper', 64, 518, 'Matches runs created in the last 5 minutes.', 10, 'Regular', C.muted);

const call = box(dr, 'Run cost callout', 24, 552, 432, 52, { fill: C.card, stroke: C.hairline, r: 7 });
para(call, 'Text', 12, 9, 408, 'This run counts against your monthly limit when it starts. Current usage: $239.98 of $500.', 10.5, 'Regular', C.muted, 150);

sectionLabel(dr, 24, 628, 'RECENT TASKS');
const recents = [
  { t: 'generate_report', m: 'reports · last run 31m ago' },
  { t: 'send_invoice', m: 'payments · last run 12s ago' },
  { t: 'export_data', m: 'exports · last run 1h ago' }
];
for (let i = 0; i < recents.length; i++) {
  const rr = box(dr, 'Recent ' + i, 24, 646 + i * 46, 432, 40, { fill: C.card, stroke: C.hairline, r: 7 });
  txt(rr, 'Task', 12, 11, recents[i].t, 11.5, 'Semi Bold', C.ink2);
  const mm = txt(rr, 'Meta', 0, 12, recents[i].m, 10, 'Regular', C.muted);
  mm.x = 432 - 12 - mm.width;
}

box(dr, 'Footer divider', 0, 812, 480, 1, { fill: C.hairline });
button(dr, 24, 832, 80, 34, 'Cancel', 'ghost');
button(dr, 352, 832, 104, 34, 'Run task', 'primary');

return 'built ' + mine3.join(' | ');
