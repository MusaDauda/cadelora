/* 01 Foundations — Brand & third-party logos */
await loadFonts();
var page = figma.root.children.find(function(p){ return p.name === '01 - Foundations'; });
await figma.setCurrentPageAsync(page);
var NAME = 'Foundations / Brand & Logos';
var old = page.children.find(function(c){ return c.name === NAME; }); if (old) old.remove();
var f = boardShell(page, NAME, 5, {
  title: 'Brand & third-party logos',
  subtitle: 'The Cadelora mark is an open ring with a trigger node. Partner marks keep their own color inside quiet tiles.',
  meta: 'MARK · LOCKUP · 26 PARTNER MARKS',
  pageLabel: '01 · Foundations',
  total: 7
});

/* left: brand */
sectionTitle(f, 72, 168, 'Cadelora mark');
var hero = card(f, 72, 192, 600, 180, { fill: '#0A0A0A', border: '#1F1F1F', r: 14 });
rect(hero, 1, 0, 598, 1, '#FFFFFF', { opacity: 0.06 });
brandMark(hero, 36, 48, 76, '#FAFAFA');
T(hero, 134, 54, 'cadelora', { size: 40, fw: 'b', color: '#FAFAFA', lh: 48, ls: -0.9 });
T(hero, 136, 112, 'Durable execution console', { size: 12, color: '#8A8A8A', lh: 16 });
pill(hero, 0, 24, 'v3.1', { h: 24, size: 11, color: '#FAFAFA', border: '#2C2C2C' }).x = 576 - 48;

var darkL = card(f, 72, 392, 292, 124, { fill: '#0A0A0A', border: '#1F1F1F', r: 12 });
brandMark(darkL, 22, 30, 26, '#FAFAFA');
T(darkL, 56, 30, 'cadelora', { size: 20, fw: 'b', color: '#FAFAFA', lh: 26, ls: -0.4 });
T(darkL, 22, 84, 'Obsidian lockup · 150×36', { size: 11, color: '#8A8A8A', lh: 16 });
var lightL = card(f, 380, 392, 292, 124, { fill: '#F7F7F5', border: '#D8D8D2', r: 12 });
brandMark(lightL, 22, 30, 26, '#0A0A0A');
T(lightL, 56, 30, 'cadelora', { size: 20, fw: 'b', color: '#0A0A0A', lh: 26, ls: -0.4 });
T(lightL, 22, 84, 'Paper lockup · 150×36', { size: 11, color: '#686868', lh: 16 });

var construct = card(f, 72, 532, 600, 140, { fill: '#0A0A0A', border: '#1F1F1F', r: 12 });
sectionTitle(construct, 18, 16, 'Construction & clear space');
card(construct, 18, 44, 88, 76, { fill: null, border: '#2C2C2C', r: 4 });
brandMark(construct, 30, 50, 64, '#FAFAFA');
var ctext = [
  '24-grid open ring (C) with a trigger node in the gap.',
  'Stroke 2 at 24px; node 3.4px. Clear space ≥ 0.25× mark.',
  'Minimum mark 24px; minimum lockup 96px wide.'
];
for (var c = 0; c < ctext.length; c++) {
  T(construct, 126, 48 + c * 26, ctext[c], { size: 11.5, color: c === 0 ? '#FAFAFA' : '#A6A6A6', lh: 16, w: 456 });
}

var word = card(f, 72, 688, 600, 128, { fill: '#0A0A0A', border: '#1F1F1F', r: 12 });
sectionTitle(word, 18, 16, 'Wordmark');
T(word, 18, 44, 'cadelora', { size: 28, fw: 'b', color: '#FAFAFA', lh: 34, ls: -0.6 });
T(word, 18, 88, 'Inter Bold 700 · lowercase · tracking -0.02em', { size: 11, color: '#8A8A8A', lh: 16 });
T(word, 18, 104, 'Never stretch, outline, or place on busy imagery.', { size: 11, color: '#8A8A8A', lh: 16 });

/* right: partner wall heading + note (wall appended in second pass) */
sectionTitle(f, 704, 168, 'Third-party logos — 26 marks');
var pnote = card(f, 704, 756, 664, 56, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
svgIcon(pnote, 'info', 16, 18, 16, '#8FB4E8');
T(pnote, 40, 18, '24px viewBox · #FAFAFA by default · brand color used sparingly for provider identity.', { size: 11.5, color: '#A6A6A6', lh: 16, w: 600 });
