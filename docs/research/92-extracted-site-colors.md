# Extracted Real-World Color Values — 20 Competitor/Reference Sites

Research date: 2026-12-16. Companion to `../design/COLOR-SYSTEM.md`.
**Method:** `tools/extract-colors.mjs` (Node) — fetched each site's HTML, downloaded its stylesheets (up to 6 per site, plus inline `<style>` and `@import`s), extracted **CSS custom properties** (semantic tokens) and **raw color literals** (hex/oklch/rgb) with frequency counts. Raw output: `tools/extracted-colors.json`, human digest: `tools/digest.txt`.

Sites: linear.app, vercel.com, temporal.io, inngest.com, trigger.dev, hatchet.run, planetscale.com, railway.com, render.com, supabase.com, neon.tech, fly.io, upstash.com, svix.com, hookdeck.com, lago.dev, dub.co, clerk.com, resend.com, coderabbit.ai.

> Caveats: single page per site (root); CSS-in-JS sites (Linear) barely expose tokens; marketing pages, not logged-in consoles. Values are the *shipped* tokens, which is exactly what we want for validation.

---

## 1. What the industry actually ships (per-site highlights)

| Site | Dark bg | Accent | Notable tokens |
|---|---|---|---|
| **vercel.com** | `#000` | Geist blue `#0070f3` (+`--geist-success/error/warning` families with `lighter/light/dark` steps) | hairlines are **alpha blacks**: `#0000000a`, `#0000000f`, `#0000001a`; `--accent: #dd0031` |
| **linear.app** | (CSS-in-JS, near-opaque) | none visible | only `#000` + white/black alphas (`#ffffff0f`, `#0009`) — famous near-monochrome confirmed |
| **temporal.io** | `#141414` | `#444ce7` indigo, `#b664ff`/`#ff6bff` (marketing) | slate prose blocks `#243349` |
| **inngest.com** | `#020202` | `#f7da10` yellow (brand) | alpha whites for borders |
| **trigger.dev** | `#161a1c` (cookie console `--cc-*`), compiled Tailwind `oklch(21% .034 264.665)` | muted steel | layered `--cc-btn-primary-bg: #c2d0e0` (pale button, dark text!) |
| **hatchet.run** | `--navy` hsl family (`#0a1029`, `#050916`) | cyan fg `--fg: hsl(var(--cyan))`, accents `#c8e04a` lime, `#3392ff`, `#bc46dd` | two-axis token model: `--bg-*` navy alpha stack, `--fg-*` cyan alpha stack (`--fg-border: cyan / 2%`) |
| **planetscale.com** | (marketing light) | `#0b6ec5` blue | `--text-postgres: #58a6e4`, `--text-mysql: #4ec4d4` — engine-tinted text tokens |
| **railway.com** | `hsl(250, 24%, 9%)` = `#13111c` (purple-dark) | violet `#A78BFE`, `#b9a3d8` | "oatmeal" `#13111c`, agents ink `#B3B3E6` |
| **render.com** | `#0d0d0d`, surface `#141414` | `#00c89b` (switch accent), `#7e64fb` | status: `--color-product-success: #45c98f`, `--color-product-error: #ff6b70`; code palette `#141414/#eee/#303030/#aaa` |
| **supabase.com** | OKLCH parametric: `--background: oklch(var(--surface) calc(var(--chroma)*.5) var(--surface-hue))` | brand green `#3ecf8e`, `--primary: oklch(.525 .12 var(--primary-hue))` | **the most sophisticated system in the set**: computed variants (`--primary-bright: oklch(from var(--primary) max(l,.7) max(c,.15) h)`), alpha borders (`--border: oklch(from var(--foreground) l calc(c*.54) h/calc(2% + 20%*var(--contrast-border)))`), warning/info/destructive each with `-foreground` and 30% alpha border |
| **neon.tech** | `#18191b`, surface `#242628` | mint `#00e599` | strict gray ramp `#303236/#494b50/#c9cbcf/#afb1b6` |
| **fly.io** | `#0f0a20` (dev tools) | violet `#7c3aed`, `#8b5cf6` | warm amber tints `#b453091a`, `--dev-tools-muted: #9d95bb` |
| **upstash.com** | `#09090b` | green `#00bb7f` / `#00d294` | text `#ecfdf5` (green-tinted white!) |
| **svix.com** | (Tailwind grays) | `#214283d9` | gray ramp `#9ca3af/#d1d5db/#4b5563/#374151` |
| **hookdeck.com** | **`#141412`, `#191917`, `#1d1d1b`, `#222220`** (warm charcoal family) | `#04c` blue primary, `#668fe0` | success pair: `#99ccb3` fg + `#006633` outline; disabled `#525252` |
| **lago.dev** | `#06141a` (teal-dark) | `#26c485` + `--primary-glow: rgba(38,196,133,.3)` | single-accent discipline |
| **dub.co** | `#0a0a0a`, muted `#212121` | `--color-fd-primary: #fafafa` (white primary!) | **full fd-* semantic set**: info `#3080ff`, warning `#f99c00`, error `#fb2c36`, success `#00c758`; border `#2e2e2e` |
| **clerk.com** | `gray-950` family | `--stage-accent: #5b62fc` indigo | everything is `color-mix(in oklab …)` over gray steps — alpha-composited borders everywhere |
| **resend.com** | `#000` | (none on root — pure monochrome) | black + white alphas only (`#fff3`, `#ffffff0d`) |
| **coderabbit.ai** | `#121014` | orange `#ff570a` + `#19d59e` | embedded-theme tokens (`--discord-*`) — documents theme isolation pattern |

---

## 2. Cross-industry findings (what this validates / changes)

1. **Everyone's hairlines are alpha, not solid gray.** Vercel/Clerk/Dub/Resend/Hatchet use `#0000000a`-style (light) and `#ffffff0d`–`#ffffff1a` (dark) borders; Supabase computes border alpha in OKLCH. → **Adopted:** Ledger/Switchroom hairlines get alpha-based tokens alongside the solid fallbacks.
2. **Warm charcoal dark is a real, shipped pattern — not just our invention.** Hookdeck ships `#141412/#191917/#1d1d1b` (hue ~70, chroma ~0.005 — visually identical to our Switchroom `#141210/#1E1B18`); Render's `#141414` code bg; Trigger.dev's `#161a1c`. The blue-slate `#0F172A` default is actually rare in mature dev tools (Railway's purple-dark and Fly's violet-dark are the loud exceptions). → **Validated:** keep Switchroom as-is.
3. **Green/teal accents dominate infra** (Supabase `#3ecf8e`, Neon `#00e599`, Upstash `#00bb7f`, Lago `#26c485`, Render `#00c89b`) — all **bright mint**. Our deep desaturated Pine `#22725F` sits in the same family but noticeably deeper → keeps the family credibility while being distinct. → **Validated.**
4. **The violet/indigo family is the "loud" minority** (Fly `#7c3aed`, Railway `#A78BFE`, Clerk `#5b62fc`, Temporal `#444ce7`) — exactly the AI-generated look we're avoiding. → **Avoided.**
5. **Two-tier status tokens are universal** (fg + bg tint; Clerk/Render/Hookdeck add outline pairs; Vercel ships 3-step families `lighter/light/dark`). → **Adopted:** add `--status-*-border` (30% alpha of the fg color, the Supabase pattern) to our chip recipe.
6. **"On-color" text tokens are explicit** (Supabase `--primary-solid-foreground`, CoderRabbit `--text-color-cui-*-on: #fcfcfc`). → **Adopted:** add `-on` tokens for accent fills.
7. **Dominated by monochrome + one accent.** Resend and Linear ship essentially zero accent on the root page; Dub's primary is white-on-black. → **Validates** our "ink primary, 90% neutral" rule.
8. **Parametric/OKLCH token architecture is cutting-edge but real** (Supabase, Trigger.dev compiled Tailwind `oklch(21% .034 264.665)`, Clerk `color-mix`). → **Validates** authoring our tokens in OKLCH.

## 3. Changes applied to `design/COLOR-SYSTEM.md`

- Added **alpha hairline tokens**: `--hairline: rgb(28 26 22 / 7%)` (light) and `rgb(255 255 255 / 8%)` (dark) with the solid hexes as fallbacks.
- Added **status border tokens** (`--status-*-border`: state color at 30% alpha) for chips, banners, and inline notices.
- Added **`-on` foreground tokens** for accent/solid fills.
- Added an "Industry validation" note pointing to this file.
