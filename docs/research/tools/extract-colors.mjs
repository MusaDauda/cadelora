// Extract real color tokens from competitor sites: CSS custom properties + raw color literals.
// Usage: node extract-colors.mjs [--out ../92-extracted-site-colors.json]
import { setTimeout as sleep } from "node:timers/promises";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36";
const SITES = [
  "https://linear.app", "https://vercel.com", "https://temporal.io", "https://inngest.com",
  "https://trigger.dev", "https://hatchet.run", "https://planetscale.com", "https://railway.com",
  "https://render.com", "https://supabase.com", "https://neon.tech", "https://fly.io",
  "https://upstash.com", "https://svix.com", "https://hookdeck.com", "https://lago.dev",
  "https://www.dub.co", "https://clerk.com", "https://resend.com", "https://www.coderabbit.ai",
];

const cssUrlsFrom = (html, base) => {
  const urls = [];
  const re = /<link[^>]+rel=["']stylesheet["'][^>]*>/gi;
  for (const tag of html.match(re) || []) {
    const m = tag.match(/href=["']([^"']+)["']/i);
    if (m) urls.push(new URL(m[1], base).href);
  }
  // also @import in inline styles handled after fetch
  const inline = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]).join("\n");
  for (const m of inline.matchAll(/@import\s+(?:url\()?["']?([^"')\s]+)["']?\)?/gi)) {
    if (/\.css/i.test(m[1])) urls.push(new URL(m[1], base).href);
  }
  return { urls: [...new Set(urls)].slice(0, 6), inline };
};

const normUrl = (u) => u.replace(/^\/\//, "https://").replace(/&#38;/g, "&");

const fetchText = async (url, timeoutMs = 15000) => {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { "User-Agent": UA, "Accept": "text/css,text/html,*/*" } });
    if (!res.ok) return null;
    return await res.text();
  } catch { return null; } finally { clearTimeout(t); }
};

const analyzeCss = (css) => {
  const props = new Map();   // name -> value
  const freq = new Map();    // normalized color -> count
  const addFreq = (raw) => {
    const key = raw.toLowerCase();
    freq.set(key, (freq.get(key) || 0) + 1);
  };
  for (const m of css.matchAll(/--([\w-]+)\s*:\s*([^;}{]+)[;}]/g)) {
    const v = m[2].trim();
    if (/^(#|oklch\(|rgb|hsl|color-mix)/i.test(v) && v.length < 90) props.set(m[1], v);
  }
  for (const m of css.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) addFreq(m[0]);
  for (const m of css.matchAll(/oklch\([^)]+\)/gi)) addFreq(m[0]);
  for (const m of css.matchAll(/rgba?\([^)]+\)/gi)) if (!/var\(/.test(m[0])) addFreq(m[0]);
  return { props, freq };
};

const topN = (map, n) => [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);

const out = {};
for (const site of SITES) {
  const entry = { url: site, cssFiles: 0, props: {}, topColors: [], error: null };
  try {
    const html = await fetchText(site);
    if (!html) throw new Error("root fetch failed");
    const { urls, inline } = cssUrlsFrom(html, site);
    const sources = [inline];
    for (const u of urls) {
      const css = await fetchText(normUrl(u));
      if (css) { sources.push(css); entry.cssFiles++; }
      await sleep(120);
    }
    const agg = { props: new Map(), freq: new Map() };
    for (const css of sources) {
      const { props, freq } = analyzeCss(css);
      for (const [k, v] of props) if (!agg.props.has(k)) agg.props.set(k, v);
      for (const [k, v] of freq) agg.freq.set(k, (agg.freq.get(k) || 0) + v);
    }
    for (const [k, v] of agg.props) entry.props[k] = v;
    entry.topColors = topN(agg.freq, 14).map(([c, n]) => ({ color: c, count: n }));
  } catch (e) { entry.error = String(e).slice(0, 120); }
  out[site] = entry;
  console.log(`${entry.error ? "ERR " : "ok  "} ${site} — ${entry.cssFiles} css files, ${Object.keys(entry.props).length} props, ${entry.topColors.length} top colors`);
}

console.log("\n=== JSON ===");
console.log(JSON.stringify(out, null, 1));
