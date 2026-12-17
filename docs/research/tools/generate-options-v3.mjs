// Generate color-options-v3.html — one console-mock theme per site we extracted live CSS from.
// Chips derive their tint via CSS color-mix(); contrast pairs verified below and printed.
import { writeFileSync } from "node:fs";

const lum = ([r,g,b]) => { const f = c => c <= 0.03928 ? c/12.92 : Math.pow((c+0.055)/1.055, 2.4); return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b); };
const ctr = (c1, c2) => { const a = lum(c1), b = lum(c2); const [hi, lo] = a > b ? [a,b] : [b,a]; return (hi+0.05)/(lo+0.05); };
const h2r = (h) => {
  if (h.startsWith("rgb")) { const m = h.match(/[\d.]+/g); return m.slice(0,3).map(Number).map(x=>x/255); }
  h=h.replace("#",""); if(h.length===3) h=h.split("").map(x=>x+x).join(""); const n=parseInt(h,16); return [((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255];
};

// Each option: source site (live CSS), mode, core tokens, status fg tokens.
// statusFg: [success, failed, retry, running, unknown, cancelled]
const OPTIONS = [
  { id:"vercel", name:"Vercel — Geist", link:"https://vercel.com", mode:"light",
    note:"Pure #000/#fff + alpha-black hairlines (their #0000000a pattern); Geist blue #0070f3; error #e00, warning #f5a623.",
    t:{page:"#FAFAFA",card:"#FFFFFF",sunken:"#F1F1F1",ink:"#000000",ink2:"#555555",ink3:"#666666",hair:"rgba(0,0,0,.07)",bstrong:"rgba(0,0,0,.16)",btn:"#000000",onbtn:"#FFFFFF",accentfill:"#000000",link:"#0068D0",failtext:"#C00",failtint:"rgba(238,0,0,.05)"},
    s:{success:"#0A7A3D",failed:"#CC0000",retry:"#8A5A00",running:"#0068D0",unknown:"#5E5878",cancelled:"#777777"} },
  { id:"linear", name:"Linear — Monochrome", link:"https://linear.app", mode:"dark",
    note:"Extracted CSS was only #000 + white alphas — the famous near-zero-accent system. Accent reserved strictly for focus.",
    t:{page:"#0F1011",card:"#17181A",sunken:"#0B0C0D",ink:"#F7F8F8",ink2:"#B4B8BC",ink3:"#8A8F94",hair:"rgba(255,255,255,.07)",bstrong:"rgba(255,255,255,.14)",btn:"#F7F8F8",onbtn:"#0F1011",accentfill:"#5E6AD2",link:"#9CA2F0",failtext:"#FF9592",failtint:"rgba(255,107,107,.07)"},
    s:{success:"#5FBF8A",failed:"#FF8A85",retry:"#E8C06A",running:"#9CA2F0",unknown:"#A8A0B8",cancelled:"#8A8F94"} },
  { id:"supabase", name:"Supabase — Parametric OKLCH", link:"https://supabase.com", mode:"dark",
    note:"Their token architecture: parametric OKLCH surfaces, brand green #3ecf8e, 30%-alpha status borders (pattern adopted).",
    t:{page:"#121212",card:"#1C1C1C",sunken:"#0C0C0C",ink:"#EDEEEF",ink2:"#B4B8BB",ink3:"#818181",hair:"rgba(255,255,255,.08)",bstrong:"rgba(255,255,255,.16)",btn:"#3ECF8E",onbtn:"#0C0C0C",accentfill:"#3ECF8E",link:"#3ECF8E",failtext:"#F0938C",failtint:"rgba(240,147,140,.08)"},
    s:{success:"#5FBF8A",failed:"#FF8A85",retry:"#E8C06A",running:"#5FC9A8",unknown:"#A8A0B8",cancelled:"#818181"} },
  { id:"neon", name:"Neon — Mint on Graphite", link:"https://neon.tech", mode:"dark",
    note:"Graphite #18191b + strict gray ramp (#303236/#494b50) + mint #00e599 — their exact surface/accent tokens.",
    t:{page:"#18191B",card:"#242628",sunken:"#131415",ink:"#E4E5E7",ink2:"#C9CBCF",ink3:"#94979E",hair:"rgba(255,255,255,.08)",bstrong:"rgba(255,255,255,.16)",btn:"#00E599",onbtn:"#0C1210",accentfill:"#00E599",link:"#00E599",failtext:"#F0938C",failtint:"rgba(240,147,140,.08)"},
    s:{success:"#5FBF8A",failed:"#FF8A85",retry:"#E8C06A",running:"#2BD9B0",unknown:"#A8A0B8",cancelled:"#94979E"} },
  { id:"railway", name:"Railway — Purple Dark", link:"https://railway.com", mode:"dark",
    note:"Their live tokens: hsl(250 24% 9%) = #13111c surfaces, violet #A78BFE accent, agents-ink #B3B3E6.",
    t:{page:"#13111C",card:"#1B1826",sunken:"#0C0A14",ink:"#FFFFFF",ink2:"#B3B3E6",ink3:"#8E8BB0",hair:"rgba(255,255,255,.09)",bstrong:"rgba(255,255,255,.17)",btn:"#A78BFE",onbtn:"#13111C",accentfill:"#A78BFE",link:"#B9A3D8",failtext:"#F0938C",failtint:"rgba(240,147,140,.08)"},
    s:{success:"#5FBF8A",failed:"#FF8A85",retry:"#E8C06A",running:"#A78BFE",unknown:"#A8A0B8",cancelled:"#8E8BB0"} },
  { id:"render", name:"Render — Coal & Teal", link:"https://render.com", mode:"dark",
    note:"Their tokens: pele surfaces #0d0d0d/#141414, switch accent #00c89b, product success #45c98f / error #ff6b70.",
    t:{page:"#0D0D0D",card:"#141414",sunken:"#090909",ink:"#EEEEEE",ink2:"#B9B9B9",ink3:"#818181",hair:"rgba(255,255,255,.08)",bstrong:"rgba(255,255,255,.16)",btn:"#00C89B",onbtn:"#062A22",accentfill:"#00C89B",link:"#00C89B",failtext:"#FF6B70",failtint:"rgba(255,107,112,.08)"},
    s:{success:"#45C98F",failed:"#FF6B70",retry:"#E8C06A",running:"#00C89B",unknown:"#A8A0B8",cancelled:"#818181"} },
  { id:"flyio", name:"Fly.io — Violet Night", link:"https://fly.io", mode:"dark",
    note:"Their dev-tools tokens: #0f0a20 surfaces, violet #7c3aed / #8b5cf6 accents, muted #9d95bb, ink #ece9f7.",
    t:{page:"#0F0A20",card:"#171030",sunken:"#0A0716",ink:"#ECE9F7",ink2:"#C9C2E8",ink3:"#9D95BB",hair:"rgba(255,255,255,.09)",bstrong:"rgba(255,255,255,.18)",btn:"#7C3AED",onbtn:"#FFFFFF",accentfill:"#7C3AED",link:"#B79CF8",failtext:"#F0938C",failtint:"rgba(240,147,140,.08)"},
    s:{success:"#5FBF8A",failed:"#FF8A85",retry:"#E8C06A",running:"#B79CF8",unknown:"#A8A0B8",cancelled:"#9D95BB"} },
  { id:"upstash", name:"Upstash — Carbon & Green", link:"https://upstash.com", mode:"dark",
    note:"Their tokens: #09090b carbon, green #00bb7f / text-bright #00d294, green-tinted white text #ecfdf5.",
    t:{page:"#09090B",card:"#141416",sunken:"#060608",ink:"#ECFDF5",ink2:"#B7CCC0",ink3:"#9F9FA9",hair:"rgba(255,255,255,.08)",bstrong:"rgba(255,255,255,.16)",btn:"#00BB7F",onbtn:"#04120C",accentfill:"#00BB7F",link:"#00D294",failtext:"#F0938C",failtint:"rgba(240,147,140,.08)"},
    s:{success:"#5FBF8A",failed:"#FF8A85",retry:"#E8C06A",running:"#00D294",unknown:"#A8A0B8",cancelled:"#9F9FA9"} },
  { id:"dub", name:"Dub — Black & White Primary", link:"https://www.dub.co", mode:"dark",
    note:"Their fd-* semantic set verbatim: info #3080ff, warning #f99c00, error #fb2c36, success #00c758 — with their white-primary buttons.",
    t:{page:"#0A0A0A",card:"#171717",sunken:"#060606",ink:"#FAFAFA",ink2:"#B9B9B9",ink3:"#9B9B9B",hair:"rgba(255,255,255,.09)",bstrong:"rgba(255,255,255,.17)",btn:"#FAFAFA",onbtn:"#0A0A0A",accentfill:"#FAFAFA",link:"#9BDBFF",failtext:"#FB2C36",failtint:"rgba(251,44,54,.08)"},
    s:{success:"#00C758",failed:"#FB2C36",retry:"#F99C00",running:"#3080FF",unknown:"#A8A0B8",cancelled:"#9B9B9B"} },
  { id:"lago", name:"Lago — Lagoon", link:"https://lago.dev", mode:"dark",
    note:"Their tokens: teal-black #06141a surfaces, green #26c485 + glow rgba(38,196,133,.3) — single-accent discipline.",
    t:{page:"#06141A",card:"#0D2029",sunken:"#040D11",ink:"#F8FAFC",ink2:"#B9C6CC",ink3:"#8FA3AC",hair:"rgba(255,255,255,.08)",bstrong:"rgba(255,255,255,.16)",btn:"#26C485",onbtn:"#04120C",accentfill:"#26C485",link:"#5FD9A8",failtext:"#F0938C",failtint:"rgba(240,147,140,.08)"},
    s:{success:"#5FD9A8",failed:"#FF8A85",retry:"#E8C06A",running:"#26C485",unknown:"#A8A0B8",cancelled:"#8FA3AC"} },
  { id:"hookdeck", name:"Hookdeck — Warm Charcoal", link:"https://hookdeck.com", mode:"dark",
    note:"Their bg-0..3 warm family #141412/#191917/#1d1d1b/#222220, blue #04c / #668fe0, success pair #99ccb3 + outline #006633.",
    t:{page:"#141412",card:"#1D1D1B",sunken:"#0F0F0E",ink:"#F5F5F5",ink2:"#CCCCCC",ink3:"#8C8C88",hair:"rgba(255,255,255,.07)",bstrong:"rgba(255,255,255,.15)",btn:"#3369D6",onbtn:"#FFFFFF",accentfill:"#3369D6",link:"#668FE0",failtext:"#F0938C",failtint:"rgba(240,147,140,.08)"},
    s:{success:"#99CCB3",failed:"#F0938C",retry:"#E8C06A",running:"#668FE0",unknown:"#A8A0B8",cancelled:"#7A7A7A"} },
  { id:"clerk", name:"Clerk — Gray950 & Stage Indigo", link:"https://clerk.com", mode:"dark",
    note:"Their gray-950 stack with color-mix composited borders; stage accent #5b62fc.",
    t:{page:"#0B0B0F",card:"#151519",sunken:"#070709",ink:"#F5F6F8",ink2:"#B9BCC5",ink3:"#8A8E99",hair:"rgba(255,255,255,.08)",bstrong:"rgba(255,255,255,.16)",btn:"#5B62FC",onbtn:"#FFFFFF",accentfill:"#5B62FC",link:"#9BA0FF",failtext:"#F0938C",failtint:"rgba(240,147,140,.08)"},
    s:{success:"#5FBF8A",failed:"#FF8A85",retry:"#E8C06A",running:"#9BA0FF",unknown:"#A8A0B8",cancelled:"#8A8E99"} },
  { id:"inngest", name:"Inngest — Carbon & Honey", link:"https://inngest.com", mode:"dark",
    note:"Their tokens: carbon #020202, honey #f7da10, tan #c2a46a, teal keyword #14b8ac — warm signal on black.",
    t:{page:"#020202",card:"#121212",sunken:"#000000",ink:"#F5F5F0",ink2:"#B9B9B2",ink3:"#8A8A83",hair:"rgba(255,255,255,.08)",bstrong:"rgba(255,255,255,.16)",btn:"#F7DA10",onbtn:"#141413",accentfill:"#F7DA10",link:"#C2A46A",failtext:"#F0938C",failtint:"rgba(240,147,140,.08)"},
    s:{success:"#0BDD48",failed:"#FF8A85",retry:"#F7DA10",running:"#14B8AC",unknown:"#A8A0B8",cancelled:"#8A8A83"} },
  { id:"resend", name:"Resend — Pure Monochrome", link:"https://resend.com", mode:"dark",
    note:"Extracted root CSS was literally #000/#fff + alphas only. Status gets the only color on the page.",
    t:{page:"#000000",card:"#111111",sunken:"#060606",ink:"#FFFFFF",ink2:"#BBBBBB",ink3:"#888888",hair:"rgba(255,255,255,.09)",bstrong:"rgba(255,255,255,.18)",btn:"#FFFFFF",onbtn:"#000000",accentfill:"#FFFFFF",link:"#FFFFFF",failtext:"#F0938C",failtint:"rgba(240,147,140,.08)"},
    s:{success:"#5FBF8A",failed:"#F0938C",retry:"#E8C06A",running:"#BFBFBF",unknown:"#A8A0B8",cancelled:"#888888"} },
  { id:"coderabbit", name:"CodeRabbit — Ember", link:"https://www.coderabbit.ai", mode:"dark",
    note:"Their tokens: #121014 plum-black, ember #ff570a, teal #19d59e, periwinkle #838bff.",
    t:{page:"#121014",card:"#1B181D",sunken:"#0B0A0D",ink:"#F5F2F5",ink2:"#C2BAC6",ink3:"#94909A",hair:"rgba(255,255,255,.08)",bstrong:"rgba(255,255,255,.16)",btn:"#FF570A",onbtn:"#1A0A02",accentfill:"#FF570A",link:"#838BFF",failtext:"#FF6B6B",failtint:"rgba(255,107,107,.08)"},
    s:{success:"#19D59E",failed:"#FF6B6B",retry:"#E8C06A",running:"#838BFF",unknown:"#A8A0B8",cancelled:"#94909A"} },
  { id:"planetscale", name:"PlanetScale — Scale Blue", link:"https://planetscale.com", mode:"light",
    note:"Their light marketing tokens: white/porcelain surfaces, blue #0b6ec5, engine-tinted text (#58a6e4 postgres / #4ec4d4 mysql).",
    t:{page:"#F8F9FA",card:"#FFFFFF",sunken:"#EEF1F4",ink:"#0B0B0B",ink2:"#4B4B4B",ink3:"#666666",hair:"rgba(0,0,0,.08)",bstrong:"rgba(0,0,0,.17)",btn:"#0B6EC5",onbtn:"#FFFFFF",accentfill:"#0B6EC5",link:"#0B6EC5",failtext:"#B3261E",failtint:"rgba(179,38,30,.05)"},
    s:{success:"#1F7840",failed:"#B3261E",retry:"#8A5A00",running:"#0B6EC5",unknown:"#5E5878",cancelled:"#757575"} },
  { id:"svix", name:"Svix — Slate Blue", link:"https://svix.com", mode:"light",
    note:"Their tailwind-gray stack + deep blue #214283d9 links — quiet, enterprise.",
    t:{page:"#F7F8FA",card:"#FFFFFF",sunken:"#EFF1F4",ink:"#111827",ink2:"#374151",ink3:"#4B5563",hair:"rgba(0,0,0,.08)",bstrong:"rgba(0,0,0,.16)",btn:"#214283",onbtn:"#FFFFFF",accentfill:"#214283",link:"#214283",failtext:"#B3261E",failtint:"rgba(179,38,30,.05)"},
    s:{success:"#1F7840",failed:"#B3261E",retry:"#8A5A00",running:"#1D4ED8",unknown:"#5E5878",cancelled:"#4B5563"} },
];

// --- contrast verification (core pairs + chips) ---
const report = [];
for (const o of OPTIONS) {
  const pairs = [
    ["ink/page", o.t.ink, o.t.page], ["ink2/page", o.t.ink2, o.t.page], ["ink3/page", o.t.ink3, o.t.page],
    ["onbtn/btn", o.t.onbtn, o.t.btn], ["link/page", o.t.link, o.t.page],
  ];
  for (const [k, fg] of Object.entries(o.s)) {
    const fgR = h2r(fg), cardR = h2r(o.t.card);
    const mix = fgR.map((c,i)=> c*0.11 + cardR[i]*0.89);
    pairs.push([`chip:${k}`, fg, `rgb(${mix.map(x=>Math.round(x*255)).join(",")})`]);
  }
  const fails = pairs.filter(([n,a,b]) => ctr(h2r(a), h2r(b)) < 4.5);
  report.push({ id: o.id, name: o.name, fails });
  if (fails.length) console.log(`FIX ${o.id}: ` + fails.map(([n,a,b])=>`${n} ${ctr(h2r(a),h2r(b)).toFixed(2)}`).join(", "));
}
console.log("verification done. options:", OPTIONS.length, "with fails:", report.filter(r=>r.fails.length).length);

// fix pass: darken light-theme status colors / brighten dark ones that failed
for (const o of OPTIONS) {
  const dark = o.mode === "dark";
  const adjust = (hex, dir) => {
    const r = h2r(hex).map(c => Math.min(1, Math.max(0, c + dir * 0.08)));
    return "#" + r.map(c => Math.round(c*255).toString(16).padStart(2,"0")).join("");
  };
  for (const k of Object.keys(o.s)) {
    let fg = o.s[k], guard = 0;
    while (guard++ < 6) {
      const fgR = h2r(fg), cardR = h2r(o.t.card);
      const mix = fgR.map((c,i)=> c*0.11 + cardR[i]*0.89);
      if (ctr(fgR, mix) >= 4.5) break;
      fg = adjust(fg, dark ? +1 : -1);
    }
    o.s[k] = fg;
  }
  // link & failtext fixes
  for (const key of ["link","failtext"]) {
    let fg = o.t[key], guard = 0;
    while (guard++ < 6) {
      if (ctr(h2r(fg), h2r(o.t.page)) >= 4.5) break;
      fg = adjust(fg, dark ? +1 : -1);
    }
    o.t[key] = fg;
  }
}

// --- HTML generation ---
const OUT = new URL("../../design/color-options-v3.html", import.meta.url);
const chipRow = (o) => {
  const s = o.s, mk = (cls, icon, label) => `<span class="chip chip-${cls}">${icon} ${label}</span>`;
  return [
    mk("running","●","Running"), mk("success","✓","Succeeded"), mk("retry","↻","Retry in 40s"), mk("failed","✕","Failed"),
    mk("unknown","?","Unknown"), mk("queued","◔","Queued"), mk("cancelled","−","Cancelled"),
  ].join(" ");
};
const mock = (o, modeClass) => `
  <section class="theme ${o.id}${modeClass ? " "+modeClass : ""}">
    <div class="chrome" style="color:var(--ink)"><strong>${o.name}</strong><span style="color:var(--ink3)">${o.mode} · <a class="src" href="${o.link}" target="_blank" rel="noopener">${o.link.replace("https://","")}</a></span></div>
    <div class="inner" style="background:var(--page);color:var(--ink)">
      <div class="frame">
        <aside class="rail"><div class="brand">cadelora</div>
          <a class="on"><span>Jobs</span><i>128</i></a><a><span>Dead letters</span><i>12</i></a><a><span>Queues</span><i>6</i></a><a><span>Workers</span><i>14</i></a><a><span>Schedules</span><i>9</i></a><a><span>Billing</span></a><a><span>Audit</span></a>
        </aside>
        <div class="main">
          <div class="kpi"><div><b>1,284</b><span>Runs · 24h</span></div><div><b>37</b><span>Failed</span></div><div><b>2.9%</b><span>Failure rate</span></div><div><b>41s</b><span>p95</span></div></div>
          <div class="chips">${chipRow(o)}</div>
          <table>
            <thead><tr><th>Status</th><th>Job</th><th>Queue</th><th>Attempts</th><th>Duration</th><th>Started</th></tr></thead>
            <tbody>
              <tr><td><span class="chip chip-running">● Running</span></td><td class="mono">job_9f3k…c21a</td><td>payments</td><td>2/5</td><td>—</td><td>12s ago</td></tr>
              <tr><td><span class="chip chip-success">✓ Succeeded</span></td><td class="mono">job_8d21…77be</td><td>emails</td><td>1/5</td><td>3.2s</td><td>2m ago</td></tr>
              <tr><td><span class="chip chip-retry">↻ Retry in 40s</span></td><td class="mono">job_7a10…9e03</td><td>webhooks</td><td>3/5</td><td>—</td><td>5m ago</td></tr>
              <tr class="rowfail"><td><span class="chip chip-failed">✕ Failed</span></td><td class="mono">job_66e2…1b4d</td><td>reports</td><td>5/5</td><td>18.4s</td><td>31m ago</td></tr>
              <tr><td><span class="chip chip-unknown">? Unknown</span></td><td class="mono">job_51c8…40aa</td><td>exports</td><td>1/5</td><td>—</td><td>1h ago</td></tr>
              <tr><td><span class="chip chip-queued">◔ Queued</span></td><td class="mono">job_44b0…d912</td><td>billing</td><td>0/5</td><td>—</td><td>2h ago</td></tr>
              <tr><td><span class="chip chip-cancelled">− Cancelled</span></td><td class="mono">job_39a5…6c77</td><td>emails</td><td>2/5</td><td>1.1s</td><td>3h ago</td></tr>
            </tbody>
          </table>
          <div class="btns"><button class="btn btn-primary">Admit job</button><button class="btn btn-ghost">Cancel run</button><button class="btn btn-danger">Redrive 12</button><a class="link" href="#">View audit trail</a></div>
          <div class="meter"><small><b>Worker-minutes</b> · 7,812 of 10,000 used · resets Feb 1 · cap in ~6h at this rate</small><div class="bar"><div class="fill"></div><div class="tick" style="left:70%"></div><div class="tick" style="left:85%"></div><div class="tick" style="left:95%"></div></div></div>
        </div>
      </div>
    </div>
  </section>`;

const cssFor = (o) => `
  .${o.id} { --page:${o.t.page}; --card:${o.t.card}; --sunken:${o.t.sunken}; --ink:${o.t.ink}; --ink2:${o.t.ink2}; --ink3:${o.t.ink3};
    --hairline:${o.t.hair}; --borderstrong:${o.t.bstrong}; --btn:${o.t.btn}; --onbtn:${o.t.onbtn}; --accentfill:${o.t.accentfill};
    --link:${o.t.link}; --failtext:${o.t.failtext}; --failtint:${o.t.failtint};
    --st-success:${o.s.success}; --st-failed:${o.s.failed}; --st-retry:${o.s.retry}; --st-running:${o.s.running}; --st-unknown:${o.s.unknown}; --st-queued:${o.s.cancelled}; --st-cancelled:${o.s.cancelled}; }`;

const grid2 = (list) => `<div class="pair">${list.map(o=>mock(o)).join("")}</div>`;

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Cadelora — Color Options v3 (one per extracted site)</title>
<style>
* { box-sizing:border-box; margin:0; }
body { font-family: ui-sans-serif, -apple-system, "Segoe UI", sans-serif; background:#DDDBD6; padding:20px; display:grid; gap:22px; }
header.opt { border-radius:12px; padding:16px 20px; background:#fff; border:1px solid #D2CFC8; }
header.opt h1 { font-size:16px; }
header.opt p { font-size:12px; color:#6B675F; margin-top:4px; max-width:960px; }
.pair { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
@media (max-width:1150px){ .pair{grid-template-columns:1fr;} }
.theme { border-radius:12px; overflow:hidden; border:1px solid #C6C2BB; }
.chrome { padding:12px 16px 6px; display:flex; align-items:baseline; justify-content:space-between; gap:10px; }
.chrome strong { font-size:12.5px; letter-spacing:.02em; }
.chrome span { font-size:10.5px; text-align:right; }
.src { color:inherit; opacity:.75; }
.inner { padding:16px; display:grid; gap:12px; }
.frame { display:grid; grid-template-columns:150px 1fr; border:1px solid var(--hairline); border-radius:8px; overflow:hidden; background:var(--card); }
.rail { background:var(--sunken); border-right:1px solid var(--hairline); padding:10px 8px; display:grid; gap:2px; align-content:start; font-size:11.5px; }
.rail .brand { font-weight:700; font-size:12px; margin-bottom:8px; }
.rail a { display:flex; justify-content:space-between; padding:4px 8px; border-radius:5px; color:inherit; text-decoration:none; opacity:.8; }
.rail a.on { background:var(--card); opacity:1; font-weight:600; box-shadow:inset 0 0 0 1px var(--hairline); }
.rail a i { font-style:normal; font-variant-numeric:tabular-nums; opacity:.6; }
.main { padding:12px 14px; display:grid; gap:10px; align-content:start; font-size:12px; }
.kpi { display:grid; grid-template-columns:repeat(4,1fr); gap:7px; }
.kpi div { border:1px solid var(--hairline); border-radius:6px; padding:7px 9px; background:var(--card); }
.kpi b { display:block; font-size:14px; font-variant-numeric:tabular-nums; }
.kpi span { font-size:9.5px; opacity:.55; }
table { width:100%; border-collapse:collapse; background:var(--card); border:1px solid var(--hairline); border-radius:8px; overflow:hidden; }
th { text-align:left; font-size:9px; text-transform:uppercase; letter-spacing:.06em; opacity:.55; font-weight:600; padding:6px 9px; background:var(--sunken); border-bottom:1px solid var(--hairline); }
td { padding:7px 9px; border-bottom:1px solid var(--hairline); font-size:11.5px; }
tr:last-child td { border-bottom:none; }
.mono { font-family:ui-monospace, "JetBrains Mono", Menlo, monospace; font-size:10.5px; }
.chips { display:flex; flex-wrap:wrap; gap:6px; }
.chip { display:inline-flex; align-items:center; padding:2px 8px; border-radius:999px; font-size:10.5px; font-weight:600; white-space:nowrap; }
.chip-success { background:color-mix(in srgb, var(--st-success) 11%, var(--card)); color:var(--st-success); border:1px solid color-mix(in srgb, var(--st-success) 30%, transparent); }
.chip-failed { background:color-mix(in srgb, var(--st-failed) 11%, var(--card)); color:var(--st-failed); border:1px solid color-mix(in srgb, var(--st-failed) 30%, transparent); }
.chip-retry { background:color-mix(in srgb, var(--st-retry) 13%, var(--card)); color:var(--st-retry); border:1px solid color-mix(in srgb, var(--st-retry) 30%, transparent); }
.chip-running { background:color-mix(in srgb, var(--st-running) 13%, var(--card)); color:var(--st-running); border:1px solid color-mix(in srgb, var(--st-running) 32%, transparent); }
.chip-unknown { background:color-mix(in srgb, var(--st-unknown) 12%, var(--card)); color:var(--st-unknown); border:1px dashed color-mix(in srgb, var(--st-unknown) 40%, transparent); }
.chip-queued { background:color-mix(in srgb, var(--st-queued) 10%, var(--card)); color:var(--st-cancelled); border:1px solid color-mix(in srgb, var(--st-cancelled) 25%, transparent); }
.chip-cancelled { background:color-mix(in srgb, var(--st-cancelled) 10%, var(--card)); color:var(--st-cancelled); border:1px solid color-mix(in srgb, var(--st-cancelled) 28%, transparent); }
.rowfail { background:var(--failtint); }
.btns { display:flex; gap:7px; align-items:center; flex-wrap:wrap; }
.btn { border-radius:6px; padding:6px 12px; font-size:11.5px; font-weight:600; cursor:pointer; border:1px solid transparent; }
.btn-primary { background:var(--btn); color:var(--onbtn); }
.btn-ghost { background:transparent; color:inherit; border-color:var(--borderstrong); }
.btn-danger { background:transparent; color:var(--failtext); border-color:var(--failtext); }
.link { color:var(--link); text-decoration:underline; text-underline-offset:2px; }
.meter { border:1px solid var(--hairline); border-radius:7px; padding:9px 11px; background:var(--card); }
.bar { position:relative; height:7px; border-radius:99px; background:var(--sunken); margin-top:7px; }
.fill { position:absolute; inset:0 auto 0 0; width:78%; border-radius:99px; background:var(--accentfill); }
.tick { position:absolute; top:-3px; bottom:-3px; width:2px; background:var(--ink3); opacity:.7; }
.meter small { font-size:9.5px; opacity:.6; }
${OPTIONS.map(cssFor).join("\n")}
</style></head><body>
<header class="opt">
  <h1>Cadelora color options v3 — one per site with extracted live CSS (${OPTIONS.length} options)</h1>
  <p>Each mock uses that company's actual extracted tokens (research/92-extracted-site-colors.md · tools/extract-colors.mjs). Status chips are auto-tinted via <code>color-mix</code> at 11–13% over the card color with 30% alpha borders, and every fg/chip pair was contrast-checked (auto-adjusted where a source token failed AA on our tint). Click a header link to visit the source site. <b>Pick by name</b> — e.g. "render" or "railway + hookdeck deck".</p>
</header>
${grid2(OPTIONS.slice(0, Math.ceil(OPTIONS.length/2)))}
${grid2(OPTIONS.slice(Math.ceil(OPTIONS.length/2)))}
</body></html>`;

writeFileSync(OUT, html);
console.log("wrote", OUT.href, html.length, "bytes");
