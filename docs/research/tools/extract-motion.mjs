// Extract motion tokens (durations, easings, keyframes, transitions) from competitor CSS
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36";
const SITES = ["https://linear.app","https://vercel.com","https://planetscale.com","https://railway.com","https://render.com","https://supabase.com","https://www.dub.co","https://resend.com","https://clerk.com","https://fly.io","https://hatchet.run","https://trigger.dev","https://www.coderabbit.ai","https://neon.tech"];
const fetchText = async (url) => { try { const r = await fetch(url, { headers:{ "User-Agent":UA }, signal: AbortSignal.timeout(12000) }); return r.ok ? await r.text() : null; } catch { return null; } };
const out = {};
for (const site of SITES) {
  const html = await fetchText(site); if (!html) { out[site]={err:"fetch"}; continue; }
  const urls = new Set();
  for (const tag of html.match(/<link[^>]+rel=["']stylesheet["'][^>]*>/gi) || []) { const m = tag.match(/href=["']([^"']+)["']/i); if (m) urls.add(new URL(m[1], site).href); }
  let css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m=>m[1]).join("\n");
  for (const u of [...urls].slice(0,5)) { const c = await fetchText(u); if (c) css += "\n"+c; }
  const durations = {}, easings = {}, keyframes = {}, props = {};
  for (const m of css.matchAll(/(?:transition|animation)[^;{}]*?(\d*\.?\d+(?:ms|s))\b/gi)) { const d = m[1]; durations[d] = (durations[d]||0)+1; }
  for (const m of css.matchAll(/cubic-bezier\(([^)]+)\)/gi)) { const e = m[1].replace(/\s+/g,""); easings[e] = (easings[e]||0)+1; }
  for (const m of css.matchAll(/@keyframes\s+([\w-]+)/g)) { keyframes[m[1]] = (keyframes[m[1]]||0)+1; }
  for (const m of css.matchAll(/--([\w-]*(?:ease|duration|transition|motion|anim)[\w-]*)\s*:\s*([^;}{]+)/gi)) { if (m[2].length < 60) props[m[1]] = m[2].trim(); }
  const top = (o,n=8) => Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,v])=>`${k}(${v})`).join(" ");
  out[site] = { topDurations: top(durations), topEasings: top(easings), keyframes: top(keyframes,10), props };
}
for (const [s,e] of Object.entries(out)) {
  console.log("\n=== "+s.replace("https://",""));
  if (e.err) { console.log(" ERR"); continue; }
  console.log("  durations:", e.topDurations || "-");
  console.log("  easings:", e.topEasings || "-");
  console.log("  keyframes:", e.keyframes || "-");
  const pk = Object.keys(e.props||{}).slice(0,10);
  if (pk.length) console.log("  props:", pk.map(k=>`--${k}: ${e.props[k]}`).join(" | "));
}
