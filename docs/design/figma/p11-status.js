/* Page 11 — Flow 09: Status: CD-100..CD-103 */
var page = figma.root.children.find(function (p) { return p.name === '11 - Flow 09: Status'; });
await figma.setCurrentPageAsync(page);
await loadFonts();
var COMP = ['Runs API', 'New runs', 'Scheduler', 'Workers', 'Dashboard', 'Webhooks', 'Status page'];
var TONE = { Operational: ['success', 'check-circle'], 'Degraded performance': ['degraded', 'alert-circle'], 'Major outage': ['failed', 'x-circle'], 'Under maintenance': ['maintenance', 'wrench'] };
function statusChipMeta(label) { return TONE[label] || ['unknown', 'help-circle']; }
function barColor(ci, bi, variant) {
  if (ci === 6 && bi < 8) return '#1F1F1F';
  if (variant === 'incident') {
    if (ci === 1 && bi >= 84) return C.failed;
    if (ci === 0 && bi >= 84) return C.degraded;
    if (ci === 5 && bi >= 86) return C.degraded;
  }
  if (variant === 'degraded') {
    if (ci === 0 && bi >= 82) return C.degraded;
    if (ci === 1 && bi >= 83) return C.degraded;
  }
  if (variant === 'maintenance' && ci === 3 && bi >= 86) return C.maintenance;
  if (ci === 0 && bi === 34) return C.retry;
  if (ci === 1 && bi === 52) return C.retry;
  if (ci === 5 && (bi === 20 || bi === 44)) return C.retry;
  if (ci === 3 && bi === 67) return C.retry;
  return C.success;
}
var CFG = {
  operational: {
    name: 'CD-100 · Status — operational', x: 0, tone: 'success', icon: 'check-circle', headline: 'All systems operational',
    sub: 'Last updated Dec 16, 2026 at 14:42:08 UTC · refreshes every 60 seconds', uptime: '99.98%',
    bannerTitle: 'No active incidents', bannerBody: 'All components are operating normally. Next scheduled maintenance: Dec 20, 2026 at 02:00 UTC.', bannerLink: true,
    compStatus: ['Operational', 'Operational', 'Operational', 'Operational', 'Operational', 'Operational', 'Operational'],
    compUptime: ['99.99%', '99.97%', '99.99%', '99.95%', '100%', '99.92%', '100%'],
    recent: [['Resolved', 'success', 'check-circle', 'Dec 12, 2026', 'Elevated API latency in us-east-1', 'Resolved in 18m'], ['Resolved', 'success', 'check-circle', 'Nov 28, 2026', 'Webhook deliveries delayed', 'Resolved in 42m'], ['Resolved', 'success', 'check-circle', 'Nov 20, 2026', 'Scheduled maintenance — Workers', 'Completed on time']],
    hist: [['Resolved', 'success', 'check-circle', 'Dec 12, 2026', 'Elevated API latency in us-east-1', 'Requests to the Runs API were slower than normal for 18 minutes. Cause: database connection limits after a deploy.', 'Resolved in 18m · Postmortem available'], ['Resolved', 'success', 'check-circle', 'Nov 28, 2026', 'Webhook deliveries delayed', 'Retries were delayed by up to 6 minutes for 42 minutes. Cause: an upstream provider incident.', 'Resolved in 42m · Postmortem available']]
  },
  degraded: {
    name: 'CD-101 · Status — degraded', x: 1500, tone: 'degraded', icon: 'alert-circle', headline: 'Degraded performance',
    sub: 'Last updated Dec 16, 2026 at 14:42:08 UTC · some services are slower than usual. Runs are delayed but will start.', uptime: '99.91%',
    bannerTitle: 'Elevated API latency in us-east-1', bannerBody: 'New runs and API requests are slower than usual in us-east-1. Runs are queued safely and will start as capacity recovers.', bannerChip: 'Investigating', bannerTime: 'Posted 12 min ago · next update in 15 min',
    compStatus: ['Degraded performance', 'Degraded performance', 'Operational', 'Operational', 'Operational', 'Operational', 'Operational'],
    compUptime: ['99.94%', '99.82%', '99.99%', '99.95%', '100%', '99.92%', '100%'],
    recent: [['Investigating', 'degraded', 'alert-circle', 'Dec 16, 2026', 'Elevated API latency in us-east-1', 'Started 14:10 UTC · 32 min ago'], ['Resolved', 'success', 'check-circle', 'Dec 12, 2026', 'Webhook deliveries delayed', 'Resolved in 42m'], ['Resolved', 'success', 'check-circle', 'Nov 28, 2026', 'Worker fleet failover', 'Resolved in 11m']],
    hist: [['Investigating', 'degraded', 'alert-circle', 'Dec 16, 2026', 'Elevated API latency in us-east-1', 'Summary: The Runs API is slower than usual (4.2s, up from 1.1s). Impact: new runs may take longer to start. Cause: database connection limits. We are scaling the pool now.', 'Started 14:10 UTC · 32 min ago · Next update in 15 min'], ['Resolved', 'success', 'check-circle', 'Dec 12, 2026', 'Webhook deliveries delayed', 'Retries were delayed by up to 6 minutes for 42 minutes. Cause: an upstream provider incident.', 'Resolved in 42m · Postmortem available']]
  },
  incident: {
    name: 'CD-102 · Status — incident', x: 3000, tone: 'failed', icon: 'x-circle', headline: 'Major service outage',
    sub: 'Last updated Dec 16, 2026 at 14:42:08 UTC · new runs are unavailable in us-east-1. We are actively working on a fix.', uptime: '99.71%',
    bannerTitle: 'Run ingestion delays in us-east-1', bannerBody: 'Runs stay queued and will start when service returns. We are rolling back the database lock now.', bannerChip: 'Identified', bannerTime: 'Posted 34 min ago · next update in 10 min',
    compStatus: ['Degraded performance', 'Major outage', 'Operational', 'Operational', 'Operational', 'Degraded performance', 'Operational'],
    compUptime: ['99.91%', '99.41%', '99.99%', '99.93%', '100%', '99.71%', '100%'],
    recent: [['Identified', 'failed', 'x-circle', 'Dec 16, 2026', 'Run ingestion delays in us-east-1', 'Started 14:08 UTC · 34 min ago'], ['Investigating', 'degraded', 'alert-circle', 'Dec 16, 2026', 'Webhook deliveries delayed', 'Started 14:26 UTC · 16 min ago'], ['Resolved', 'success', 'check-circle', 'Dec 12, 2026', 'Elevated API latency in us-east-1', 'Resolved in 18m']],
    hist: [['Identified', 'failed', 'x-circle', 'Dec 16, 2026', 'Run ingestion delays in us-east-1', 'Runs are queued and will start once the fix rolls out. Impact: about 1,100 runs delayed. Cause: a database lock during an upgrade. We are rolling it back.', 'Started 14:08 UTC · 34 min ago · Next update in 10 min'], ['Resolved', 'success', 'check-circle', 'Dec 12, 2026', 'Elevated API latency in us-east-1', 'Requests to the Runs API were slower than normal for 18 minutes. Cause: database connection limits after a deploy.', 'Resolved in 18m · Postmortem available']]
  },
  maintenance: {
    name: 'CD-103 · Status — maintenance', x: 4500, tone: 'maintenance', icon: 'wrench', headline: 'Scheduled maintenance in progress',
    sub: 'Last updated Dec 16, 2026 at 14:42:08 UTC · workers are being upgraded in us-east-1. Queued runs resume automatically.', uptime: '99.98%',
    bannerTitle: 'Scheduled maintenance — Workers (us-east-1)', bannerBody: 'We are upgrading workers to v2.8.4. Queued runs will resume automatically at 16:00 UTC. No action is needed on your side.', bannerChip: 'In progress', bannerTime: 'Started 14:00 UTC · ends 16:00 UTC',
    compStatus: ['Operational', 'Operational', 'Operational', 'Under maintenance', 'Operational', 'Operational', 'Operational'],
    compUptime: ['99.99%', '99.97%', '99.99%', '99.95%', '100%', '99.92%', '100%'],
    recent: [['In progress', 'maintenance', 'wrench', 'Dec 16, 2026', 'Worker fleet upgrade to v2.8.4', 'Started 14:00 UTC · ends 16:00 UTC'], ['Resolved', 'success', 'check-circle', 'Dec 12, 2026', 'Elevated API latency in us-east-1', 'Resolved in 18m'], ['Resolved', 'success', 'check-circle', 'Nov 28, 2026', 'Webhook deliveries delayed', 'Resolved in 42m']],
    hist: [['In progress', 'maintenance', 'wrench', 'Dec 16, 2026', 'Worker fleet upgrade to v2.8.4', 'We are upgrading 14 workers in us-east-1. Impact: up to 2-minute delays for queued runs. Queued runs resume automatically.', 'Started 14:00 UTC · Ends 16:00 UTC · 1h 18m remaining'], ['Resolved', 'success', 'check-circle', 'Dec 12, 2026', 'Elevated API latency in us-east-1', 'Requests to the Runs API were slower than normal for 18 minutes. Cause: database connection limits after a deploy.', 'Resolved in 18m · Postmortem available']]
  }
};
function buildStatus(variant) {
  var cfg = CFG[variant];
  var st = ST[cfg.tone];
  var root = newScreen(page, cfg.name, cfg.x);
  var nav = card(root, 0, 0, 1440, 64, { fill: C.bg, border: false, r: 0 });
  hline(nav, 0, 63, 1440, C.hair);
  brandMark(nav, 80, 21, 22, C.ink);
  pTxt(nav, 108, 18, 'cadelora', { size: 17, lh: 24, fw: 'b', color: C.ink, ls: -0.4 });
  vline(nav, 200, 20, 24, C.hair);
  pTxt(nav, 218, 22, 'Status', { size: 13, lh: 18, fw: 'sb', color: C.ink });
  pTxt(nav, 1000, 24, 'History', { size: 12, lh: 16, color: C.ink2 });
  pTxt(nav, 1072, 24, 'Status API', { size: 12, lh: 16, color: C.ink2 });
  pBtn(nav, 1176, 16, 'Sign in', { h: 32 });
  var subBtn = pBtn(nav, 0, 16, 'Subscribe', { v: 'primary', h: 32 });
  subBtn.x = 1360 - subBtn.width;
  var ht = card(root, 80, 92, 44, 44, { fill: st.bg, border: st.bd, r: 11 });
  pIcon(ht, cfg.icon, 11, 11, 22, st.c);
  pTxt(root, 140, 86, cfg.headline, { size: 30, lh: 38, fw: 'b', color: C.ink, ls: -0.6 });
  pTxt(root, 140, 132, cfg.sub, { size: 12, lh: 18, color: C.muted, w: 920 });
  pTxt(root, 1120, 86, cfg.uptime, { size: 26, lh: 32, fw: 'sb', color: C.ink, ls: -0.4, w: 240, align: 'RIGHT' });
  pTxt(root, 1120, 124, '90-day uptime · all components', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6, w: 240, align: 'RIGHT' });
  var bn = card(root, 80, 168, 1280, 72, { fill: st.bg, border: st.bd, r: 10 });
  pIcon(bn, cfg.icon, 20, 25, 20, st.c);
  pTxt(bn, 54, 12, cfg.bannerTitle, { size: 13, lh: 18, fw: 'sb', color: C.ink });
  pTxt(bn, 54, 34, cfg.bannerBody, { size: 12, lh: 18, color: C.ink2, w: 840 });
  if (cfg.bannerLink) {
    pIcon(bn, 'arrow-right', 1090, 29, 14, C.ink2);
    pTxt(bn, 1112, 27, 'View incident history', { size: 12, lh: 16, color: C.ink2 });
  } else {
    var bc = pChip(bn, 0, 14, cfg.bannerChip, cfg.tone, cfg.icon);
    bc.x = 1260 - bc.width;
    pTxt(bn, 0, 44, cfg.bannerTime, { size: 11, lh: 16, color: C.muted, w: 300, align: 'RIGHT' }).x = 960;
  }
  var cc = card(root, 80, 256, 900, 396, { fill: C.card, border: C.hair, r: 10 });
  pTxt(cc, 20, 14, 'Components', { size: 14, lh: 20, fw: 'sb', color: C.ink });
  pSeg(cc, 520, 8, ['Uptime', 'Performance'], 'Uptime', 72, { h: 32 });
  pSeg(cc, 684, 8, ['24h', '7d', '30d', '90d'], '90d', 42, { h: 32 });
  hline(cc, 0, 48, 900, C.hair);
  var legend = [['Operational', C.success, 20], ['Degraded', C.degraded, 116], ['Outage', C.failed, 192], ['Maintenance', C.maintenance, 256], ['No data', C.cancelled, 348]];
  legend.forEach(function (l) { circle(cc, l[2], 61, 8, l[1]); pTxt(cc, l[2] + 12, 57, l[0], { size: 11, lh: 16, color: C.muted }); });
  pTxt(cc, 0, 57, '90-day window', { size: 11, lh: 16, color: C.muted, w: 120, align: 'RIGHT' }).x = 760;
  for (var i = 0; i < 7; i++) {
    var ry = 80 + i * 44;
    if (i) hline(cc, 0, ry, 900, '#141414');
    pTxt(cc, 20, ry + 13, COMP[i], { size: 13, lh: 18, fw: 'm', color: C.ink });
    var meta = statusChipMeta(cfg.compStatus[i]);
    pChip(cc, 152, ry + 10, cfg.compStatus[i], meta[0], meta[1]);
    for (var b = 0; b < 90; b++) rect(cc, 336 + b * 5.2, ry + 13, 4, 18, barColor(i, b, variant), { r: 1 });
    pTxt(cc, 0, ry + 13, cfg.compUptime[i], { size: 12, lh: 16, color: C.ink2, w: 64, align: 'RIGHT' }).x = 816;
  }
  var sa = card(root, 1000, 256, 360, 220, { fill: C.card, border: C.hair, r: 10 });
  pTxt(sa, 16, 16, 'Subscribe to updates', { size: 14, lh: 20, fw: 'sb', color: C.ink });
  pTxt(sa, 16, 40, 'Get notified when incidents open, update, or resolve.', { size: 12, lh: 18, color: C.muted, w: 328 });
  pTxt(sa, 16, 76, 'Email address', { size: 11, lh: 16, fw: 'sb', color: C.muted, ls: 0.6 });
  pField(sa, 16, 96, 328, 'you@company.com', { h: 36, placeholder: true, icon: 'mail' });
  pBtn(sa, 16, 144, 'Subscribe', { v: 'primary', w: 328, h: 36 });
  pIcon(sa, 'arrow-up-right', 16, 194, 12, C.muted);
  pTxt(sa, 34, 192, 'RSS feed', { size: 12, lh: 16, color: C.ink2 });
  pIcon(sa, 'arrow-up-right', 128, 194, 12, C.muted);
  pTxt(sa, 146, 192, 'Webhook / JSON', { size: 12, lh: 16, color: C.ink2 });
  var sb = card(root, 1000, 492, 360, 248, { fill: C.card, border: C.hair, r: 10 });
  pTxt(sb, 16, 16, 'Recent incidents', { size: 14, lh: 20, fw: 'sb', color: C.ink });
  pTxt(sb, 0, 18, 'View all', { size: 11, lh: 16, color: C.muted, w: 120, align: 'RIGHT' }).x = 224;
  cfg.recent.forEach(function (it, r) {
    var iy = 48 + r * 64;
    if (r) hline(sb, 16, iy - 4, 328, '#141414');
    pChip(sb, 16, iy, it[0], it[1], it[2]);
    pTxt(sb, 0, iy + 4, it[3], { size: 11, lh: 16, color: C.muted, w: 160, align: 'RIGHT' }).x = 184;
    pTxt(sb, 16, iy + 28, it[4], { size: 12, lh: 16, fw: 'm', color: C.ink, w: 328 });
    pTxt(sb, 16, iy + 44, it[5], { size: 11, lh: 14, color: C.muted });
  });
  var sc = card(root, 1000, 756, 360, 100, { fill: C.card, border: C.hair, r: 10 });
  pTxt(sc, 16, 14, 'How uptime is calculated', { size: 12, lh: 16, fw: 'sb', color: C.ink });
  pTxt(sc, 16, 34, 'Based on checks every minute from 3 regions. Planned maintenance is excluded. These numbers also determine SLA credits.', { size: 11, lh: 15, color: C.muted, w: 328 });
  pTxt(sc, 16, 82, 'Data refreshed 14:42:08 UTC', { size: 11, lh: 16, mono: true, color: C.muted });
  pTxt(root, 80, 674, 'Incident history', { size: 14, lh: 20, fw: 'sb', color: C.ink });
  pTxt(root, 0, 676, 'View all incidents →', { size: 12, lh: 16, color: C.ink2, w: 140, align: 'RIGHT' }).x = 840;
  cfg.hist.forEach(function (hc, h) {
    var hx = 80 + h * 460;
    var cardH = card(root, hx, 704, 440, 140, { fill: C.card, border: C.hair, r: 10 });
    pChip(cardH, 14, 14, hc[0], hc[1], hc[2]);
    pTxt(cardH, 0, 18, hc[3], { size: 11, lh: 16, color: C.muted, w: 160, align: 'RIGHT' }).x = 266;
    pTxt(cardH, 14, 48, hc[4], { size: 13, lh: 18, fw: 'sb', color: C.ink, w: 412 });
    pTxt(cardH, 14, 70, hc[5], { size: 11, lh: 15, color: C.ink2, w: 412 });
    pTxt(cardH, 14, 116, hc[6], { size: 11, lh: 16, color: C.muted });
  });
  hline(root, 80, 868, 1280, C.hair);
  pTxt(root, 80, 878, 'Based on checks every minute from 3 regions · Data refreshed Dec 16, 2026, 14:42:08 UTC', { size: 11, lh: 16, color: C.muted });
  pTxt(root, 0, 878, 'Status API   ·   RSS   ·   Docs   ·   cadelora.com', { size: 11, lh: 16, color: C.muted, w: 280, align: 'RIGHT' }).x = 1080;
}
buildStatus('operational');
buildStatus('degraded');
buildStatus('incident');
buildStatus('maintenance');
return 'built CD-100..103';
