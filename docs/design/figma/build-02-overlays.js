/* 02 Components — Overlays & feedback */
await loadFonts();
var page = figma.root.children.find(function(p){ return p.name === '02 - Components'; });
await figma.setCurrentPageAsync(page);
var NAME = 'Components / Overlays & Feedback';
var old = page.children.find(function(c){ return c.name === NAME; }); if (old) old.remove();
var f = boardShell(page, NAME, 4, {
  title: 'Overlays & feedback',
  subtitle: 'Overlays enter from their edge and leave faster. Toasts are receipts with a visible 5-second timer.',
  meta: 'MODAL · DRAWER · POPOVER · TOAST',
  pageLabel: '02 · Components',
  total: 6
});

/* modal */
sectionTitle(f, 72, 168, 'Modal');
var mStage = card(f, 72, 192, 540, 292, { fill: '#050505', border: '#1F1F1F', r: 12, clip: true });
rect(mStage, 20, 20, 110, 8, '#FFFFFF', { r: 3, opacity: 0.4 });
rect(mStage, 20, 38, 180, 5, '#FFFFFF', { r: 2, opacity: 0.15 });
rect(mStage, 20, 66, 220, 60, '#0A0A0A', { r: 10, border: '#1F1F1F' });
rect(mStage, 252, 66, 220, 60, '#0A0A0A', { r: 10, border: '#1F1F1F' });
rect(mStage, 20, 142, 452, 120, '#0A0A0A', { r: 10, border: '#1F1F1F' });
var mScrim = rect(mStage, 0, 0, 540, 292, '#000000'); mScrim.opacity = 0.62;
var modal = card(mStage, 70, 42, 400, 208, { fill: '#0A0A0A', border: '#2C2C2C', r: 14, shadow: 0.65 });
T(modal, 20, 18, 'Replay 12 runs?', { size: 16, fw: 'sb', color: '#FAFAFA', lh: 22, ls: -0.1 });
svgIcon(modal, 'x', 362, 20, 16, '#8A8A8A');
T(modal, 20, 48, 'This creates 12 new runs from the original inputs. The original runs are unchanged.', { size: 12, color: '#A6A6A6', lh: 16, w: 360 });
svgIcon(modal, 'check-circle', 20, 92, 14, '#4CC38A');
T(modal, 42, 91, '12 new runs queued in invoices', { size: 12, color: '#FAFAFA', lh: 16 });
svgIcon(modal, 'check-circle', 20, 116, 14, '#4CC38A');
T(modal, 42, 115, 'Original runs and inputs stay unchanged', { size: 12, color: '#FAFAFA', lh: 16 });
hline(modal, 0, 152, 400, '#1F1F1F');
btn(modal, 20, 162, 'Cancel', { v: 'secondary', size: 32 });
var replay = btn(modal, 0, 162, 'Replay 12 runs', { v: 'primary', size: 32, icon: 'refresh' });
replay.x = 380 - replay.width;

/* drawer */
sectionTitle(f, 632, 168, 'Drawer');
var dStage = card(f, 632, 192, 372, 480, { fill: '#050505', border: '#1F1F1F', r: 12, clip: true });
rect(dStage, 18, 20, 100, 8, '#FFFFFF', { r: 3, opacity: 0.35 });
rect(dStage, 18, 38, 170, 5, '#FFFFFF', { r: 2, opacity: 0.12 });
rect(dStage, 18, 66, 250, 64, '#0A0A0A', { r: 10, border: '#1F1F1F' });
rect(dStage, 18, 144, 250, 200, '#0A0A0A', { r: 10, border: '#1F1F1F' });
var dScrim = rect(dStage, 0, 0, 372, 480, '#000000'); dScrim.opacity = 0.58;
var drawer = card(dStage, 92, 0, 280, 480, { fill: '#0B0B0B', border: '#2C2C2C', r: 0, shadow: 0.65 });
T(drawer, 16, 18, 'Attempt 2', { size: 16, fw: 'sb', color: '#FAFAFA', lh: 22, ls: -0.1 });
svgIcon(drawer, 'x', 246, 21, 16, '#8A8A8A');
var runChip = chip(drawer, 16, 46, 'Running', { tone: 'running', h: 24, size: 11 });
T(drawer, 16 + runChip.width + 8, 50, 'worker-eu-03', { size: 11, mono: true, color: '#8A8A8A', lh: 16 });
hline(drawer, 0, 84, 280, '#1F1F1F');
var details = [['Started', '14:32:08 UTC'], ['Duration', '1.2s'], ['Lease expires', '10:42:28 UTC'], ['Fence', '42']];
for (var dt = 0; dt < details.length; dt++) {
  var dy = 98 + dt * 34;
  T(drawer, 16, dy, details[dt][0], { size: 11, color: '#8A8A8A', lh: 16 });
  T(drawer, 0, dy, details[dt][1], { size: 12, mono: true, color: '#FAFAFA', lh: 16, w: 236, align: 'RIGHT' });
  if (details[dt][0] === 'Fence') svgIcon(drawer, 'copy', 246, dy + 1, 14, '#8A8A8A');
}
hline(drawer, 0, 236, 280, '#1F1F1F');
T(drawer, 16, 250, 'Events', { size: 11, fw: 'sb', color: '#8A8A8A', lh: 16, ls: 0.8 });
var events = [['Attempt 2 started', '14:32:08 · worker-eu-03', '#4CC38A'], ['Run claimed', '14:32:09 · lease acquired', '#8FB4E8'], ['Heartbeat received', '14:32:12 · lease renewed', '#4CC38A']];
for (var ev = 0; ev < events.length; ev++) {
  var ey = 274 + ev * 44;
  if (ev < events.length - 1) vline(drawer, 19, ey + 6, 34, '#1F1F1F');
  circle(drawer, 16, ey + 4, 7, events[ev][2]);
  T(drawer, 34, ey, events[ev][0], { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
  T(drawer, 34, ey + 18, events[ev][1], { size: 11, color: '#8A8A8A', lh: 16 });
}
hline(drawer, 0, 412, 280, '#1F1F1F');
btn(drawer, 16, 428, 'Copy ID', { v: 'secondary', size: 32, icon: 'copy' });
var openRun = btn(drawer, 0, 428, 'Open run', { v: 'primary', size: 32 });
openRun.x = 264 - openRun.width;
T(f, 632, 680, 'Drawer · 280ms out-expo in / 200ms ease-in out', { size: 11, color: '#8A8A8A', lh: 16 });

var timing = card(f, 632, 712, 372, 124, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
T(timing, 16, 14, 'Overlay timing — enter / exit', { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
var times = [['Modal', '200ms / 150ms'], ['Drawer', '280ms / 200ms'], ['Popover', '150ms / 120ms'], ['Toast', '220ms / 160ms']];
for (var tm = 0; tm < times.length; tm++) {
  var ty2 = 42 + tm * 19;
  T(timing, 16, ty2, times[tm][0], { size: 11.5, color: '#A6A6A6', lh: 16 });
  var tv = T(timing, 0, ty2, times[tm][1], { size: 11, mono: true, color: '#8A8A8A', lh: 16 });
  tv.x = 356 - Math.round(tv.width);
}

/* popover + tooltip */
sectionTitle(f, 72, 504, 'Popover & tooltip');
var pop = card(f, 72, 528, 300, 200, { fill: '#0B0B0B', border: '#2C2C2C', r: 14, shadow: 0.55 });
T(pop, 14, 14, 'Environment', { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
hline(pop, 0, 40, 300, '#1F1F1F');
var envs = [['production', 'US East', '#4CC38A', true], ['staging', 'US East', '#E8B84A', false], ['development', 'Local', '#8A8A8A', false]];
for (var en = 0; en < envs.length; en++) {
  var ey2 = 48 + en * 34;
  if (envs[en][3]) card(pop, 6, ey2, 288, 30, { fill: '#141414', border: '#242424', r: 8 });
  circle(pop, 14, ey2 + 11, 8, envs[en][2]);
  T(pop, 30, ey2 + 7, envs[en][0], { size: 12, fw: envs[en][3] ? 'sb' : 'r', color: envs[en][3] ? '#FAFAFA' : '#A6A6A6', lh: 16 });
  var evm = T(pop, 0, ey2 + 7, envs[en][1], { size: 11, color: '#8A8A8A', lh: 16 });
  evm.x = 264 - Math.round(evm.width);
  if (envs[en][3]) svgIcon(pop, 'check', 274, ey2 + 8, 14, '#FAFAFA');
}
hline(pop, 0, 156, 300, '#1F1F1F');
T(pop, 14, 168, 'Manage environments', { size: 11.5, fw: 'sb', color: '#FAFAFA', lh: 16 });
svgIcon(pop, 'arrow-right', 262, 170, 14, '#8A8A8A');

var tipCard = card(f, 392, 528, 220, 120, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
var bubble = card(tipCard, 6, 8, 208, 52, { fill: '#1A1A1A', border: '#3A3A3A', r: 10 });
T(bubble, 12, 10, '95% of runs start faster than this.', { size: 11.5, color: '#FAFAFA', lh: 16, w: 184 });
var arrowSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="7" viewBox="0 0 12 7"><path d="M0 0h12L6 7Z" fill="#1A1A1A" stroke="#3A3A3A" stroke-width="1"/></svg>';
var arrow = figma.createNodeFromSvg(arrowSvg); tipCard.appendChild(arrow); arrow.x = 104; arrow.y = 60; arrow.fills = []; arrow.clipsContent = false;
T(tipCard, 6, 82, '125ms · scale(.97) + 3px', { size: 11, color: '#8A8A8A', lh: 16 });
T(tipCard, 6, 98, '400ms initial delay', { size: 11, color: '#8A8A8A', lh: 16 });

var focusNote = card(f, 72, 744, 540, 92, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
T(focusNote, 18, 14, 'Scrim, focus & timing', { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
var fnotes = [
  'Scrim rgba(0,0,0,.6) · no blur on scrolling content.',
  'Focus trapped; Esc closes; focus returns to the trigger.',
  'Modal 200ms in / 150ms out · Drawer 280ms in / 200ms out.'
];
for (var fn = 0; fn < fnotes.length; fn++) {
  svgIcon(focusNote, 'check', 18, 42 + fn * 16, 12, '#4CC38A');
  T(focusNote, 36, 40 + fn * 16, fnotes[fn], { size: 11, color: '#A6A6A6', lh: 16 });
}

/* toasts */
sectionTitle(f, 1028, 168, 'Toast');
var tStage = card(f, 1028, 192, 340, 172, { fill: '#050505', border: '#1F1F1F', r: 12, clip: true });
rect(tStage, 18, 22, 90, 8, '#FFFFFF', { r: 3, opacity: 0.3 });
rect(tStage, 18, 38, 150, 5, '#FFFFFF', { r: 2, opacity: 0.1 });
function toastItem(parent, x, y, title, action, tone, fillW) {
  var st = STATUS.dark[tone];
  var t = card(parent, x, y, 300, 48, { fill: '#121212', border: '#2C2C2C', r: 10, shadow: 0.5 });
  svgIcon(t, st.icon, 14, 15, 18, st.c);
  T(t, 40, 8, title, { size: 12, fw: 'sb', color: '#FAFAFA', lh: 16 });
  T(t, 40, 25, action, { size: 11, color: '#A6A6A6', lh: 16 });
  svgIcon(t, 'x', 274, 16, 14, '#8A8A8A');
  rect(t, 1, 45, 298, 2, '#1F1F1F');
  rect(t, 1, 45, fillW, 2, st.c);
  return t;
}
toastItem(tStage, 20, 30, 'Schedule created', 'View schedule →', 'success', 190);
toastItem(tStage, 20, 90, 'Replay started for 12 runs', 'View run →', 'running', 140);
T(f, 1028, 372, 'Toast · bottom-center · rises 12px, 220ms in / 160ms out', { size: 11, color: '#8A8A8A', lh: 16 });
T(f, 1028, 390, '5s linear countdown pauses on hover, focus and hidden tabs.', { size: 11, color: '#8A8A8A', lh: 16 });

/* inline banner */
sectionTitle(f, 1028, 426, 'Inline banner');
var banner = card(f, 1028, 450, 340, 104, { fill: '#251F12', border: '#4D3E1D', r: 10 });
svgIcon(banner, 'alert-circle', 16, 18, 18, '#E8B84A');
T(banner, 42, 14, 'Monthly limit reached', { size: 12.5, fw: 'sb', color: '#E8B84A', lh: 18 });
T(banner, 42, 36, 'New runs are paused. Running runs will finish.', { size: 11, color: '#A6A6A6', lh: 16, w: 270 });
T(banner, 42, 72, 'Change plan →', { size: 11.5, fw: 'sb', color: '#FAFAFA', lh: 16 });

/* feedback rules */
sectionTitle(f, 1028, 582, 'Feedback rules');
var rulesCard = card(f, 1028, 606, 340, 230, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
var frules = [
  'Toasts are receipts, never the only error surface.',
  'Stack at most three; newest at the bottom.',
  'Errors stay inline with a recovery action.',
  'aria-live polite; role=status on receipts.'
];
for (var fr = 0; fr < frules.length; fr++) {
  svgIcon(rulesCard, 'check', 18, 48 + fr * 28, 14, '#4CC38A');
  T(rulesCard, 40, 46 + fr * 28, frules[fr], { size: 11.5, color: '#A6A6A6', lh: 16, w: 280 });
}
btn(rulesCard, 18, 172, 'Open page 21 · Motion', { v: 'secondary', size: 32, iconRight: 'arrow-right' });
