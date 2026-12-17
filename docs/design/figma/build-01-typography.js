/* 01 Foundations — Typography */
await loadFonts();
var page = figma.root.children.find(function(p){ return p.name === '01 - Foundations'; });
await figma.setCurrentPageAsync(page);
var NAME = 'Foundations / Typography';
var old = page.children.find(function(c){ return c.name === NAME; }); if (old) old.remove();
var f = boardShell(page, NAME, 2, {
  title: 'Typography',
  subtitle: 'Sixteen styles with explicit leading and a hard 11px floor. Inter for UI, JetBrains Mono for identifiers.',
  meta: 'INTER + JETBRAINS MONO',
  pageLabel: '01 · Foundations',
  total: 7
});

var LX = 72;
var rows = [
  { y: 176, h: 84, sample: 'Every run, accounted for.', o: { size: 32, fw: 'sb', lh: 40, ls: -0.6 }, meta: 'display-lg · 32/40 · 600 · -0.6 — cover and auth marketing' },
  { y: 260, h: 80, sample: 'Welcome back to Cadelora', o: { size: 28, fw: 'sb', lh: 34, ls: -0.5 }, meta: 'display · 28/34 · 600 · -0.5 — auth, onboarding and board titles' },
  { y: 340, h: 72, sample: 'Runs', o: { size: 24, fw: 'sb', lh: 32, ls: -0.4 }, meta: 'page-title · 24/32 · 600 · -0.4 — console page title' },
  { y: 412, h: 64, sample: 'Attempt timeline', o: { size: 18, fw: 'sb', lh: 24, ls: -0.2 }, meta: 'section · 18/24 · 600 · -0.2 — section and dialog titles' },
  { y: 476, h: 56, sample: 'Recent deliveries', o: { size: 14, fw: 'sb', lh: 20 }, meta: 'card-title · 14/20 · 600 — card and drawer headings' },
  { y: 532, h: 84, sample: 'Runs start in order as capacity allows. Failed runs can be replayed from the original input.', o: { size: 14, lh: 22, w: 650 }, meta: 'body · 14/22 · 400 — primary prose and form values' },
  { y: 616, h: 64, sample: 'Showing 1–50 of 1,284 runs. Two shards timed out.', o: { size: 13, lh: 20, w: 650 }, meta: 'body-sm · 13/20 · 400 — table cells, secondary prose and helper text' }
];
for (var i = 0; i < rows.length; i++) {
  var r = rows[i];
  var o = Object.assign({ color: '#FAFAFA' }, r.o);
  T(f, LX, r.y, r.sample, o);
  T(f, LX, r.y + r.h - 26, r.meta, { size: 11, color: '#8A8A8A', lh: 16 });
  if (i < rows.length - 1) hline(f, LX, r.y + r.h - 8, 744, '#1A1A1A');
}

var rulesCard = card(f, LX, 700, 744, 120, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
sectionTitle(rulesCard, 18, 16, 'Hierarchy rules');
var rules = [
  'Page title 24 · section 18 · card title 14 · body 14/13 · caption 11.',
  'Weights 400 / 500 / 600 only; Bold 700 is reserved for the wordmark.',
  'Sentence case everywhere except tracked uppercase eyebrows.'
];
for (var q = 0; q < rules.length; q++) {
  svgIcon(rulesCard, 'check', 18, 46 + q * 22, 14, '#4CC38A');
  T(rulesCard, 40, 45 + q * 22, rules[q], { size: 11.5, color: '#A6A6A6', lh: 16 });
}

/* right column */
var RX = 864;
sectionTitle(f, RX, 168, 'Compact, data & mono');
var compact = [
  { label: 'kpi · 22/28 · 600 · tabular', sample: '1,284', o: { size: 22, fw: 'sb', lh: 28, ls: -0.2 } },
  { label: 'button-lg · 14/20 · 600', sample: 'Sign in with passkey', o: { size: 14, fw: 'sb', lh: 20 } },
  { label: 'label · 12/16 · 600', sample: 'Run task', o: { size: 12, fw: 'sb', lh: 16 } },
  { label: 'label-sm · 11/16 · 600', sample: 'Running', o: { size: 11, fw: 'sb', lh: 16 } },
  { label: 'caption · 11/16 · 400 — floor', sample: 'Last checked 10:42 UTC · 2 min ago', o: { size: 11, lh: 16 } },
  { label: 'eyebrow · 11/16 · 600 · 0.8 uppercase', sample: 'NEEDS ATTENTION', o: { size: 11, fw: 'sb', lh: 16, ls: 0.8 } },
  { label: 'mono · 12/18 · 400', sample: 'run_9f3k2a · req_7c1a9d', o: { size: 12, mono: true, lh: 18 } },
  { label: 'mono-sm · 11/16 · 400', sample: 'eff_9f3k_c21a', o: { size: 11, mono: true, lh: 16 } }
];
for (var c = 0; c < compact.length; c++) {
  var cy = 192 + c * 54;
  var co = Object.assign({ color: '#FAFAFA' }, compact[c].o);
  T(f, RX, cy, compact[c].sample, co);
  T(f, RX, cy + 30, compact[c].label, { size: 11, color: '#8A8A8A', lh: 16 });
  if (c < compact.length - 1) hline(f, RX, cy + 48, 504, '#1A1A1A');
}

var rules2 = card(f, RX, 648, 504, 176, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
sectionTitle(rules2, 18, 16, 'Scale discipline');
var rulesB = [
  'No text below 11px — caption and mono-sm are the floor.',
  'Explicit line-height on every style; AUTO is retired.',
  'Two tracking values: 0 and 0.8px for uppercase eyebrows.',
  'Tabular numerals on KPI values, durations and table numerics.'
];
for (var rb = 0; rb < rulesB.length; rb++) {
  svgIcon(rules2, 'check', 18, 46 + rb * 26, 14, '#4CC38A');
  T(rules2, 40, 45 + rb * 26, rulesB[rb], { size: 11.5, color: '#A6A6A6', lh: 16, w: 440 });
}
