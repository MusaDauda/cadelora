# Cadelora third-party logo set

All marks are 24×24 viewBox, single-path glyphs intended to be rendered in a clean
container (28–36px) with a monochrome or brand-coloured fill on the Obsidian dark UI.

## Fetched from Simple Icons CDN

Source pattern: `https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/<slug>.svg`
(retrieved 2026-12-16). Simple Icons is CC0-1.0; brand marks remain the property of
their owners and are used here for provider identification only.

| File | Brand | Slug | Use |
|---|---|---|---|
| `claude.svg` | Claude / Claude Desktop | `claude` | AI connections, approvals, sandbox owner |
| `openai.svg` | OpenAI / ChatGPT / Codex | `openai` | ChatGPT and Codex connections, sandbox owner, model provider |
| `googlegemini.svg` | Google Gemini | `googlegemini` | AI connections, sandbox owner |
| `cursor.svg` | Cursor | `cursor` | AI connections |
| `anthropic.svg` | Anthropic | `anthropic` | Reference mark (not required in primary UI) |
| `github.svg` | GitHub | `github` | Auth buttons, CI key row |
| `google.svg` | Google | `google` | Auth buttons |
| `microsoft.svg` | Microsoft | `microsoft` | Auth buttons |
| `slack.svg` | Slack | `slack` | Approval notifications, webhook row |
| `stripe.svg` | Stripe | `stripe` | Billing, checkout, top-up, invoices, payment rows |
| `visa.svg` | Visa | `visa` | Payment method rows |
| `vercel.svg` | Vercel | `vercel` | Reference mark |
| `cloudflare.svg` | Cloudflare / Cloudflare R2 | `cloudflare` | Storage provider and routing |
| `amazonaws.svg` | Amazon Web Services | `amazonaws` | Reference mark |
| `amazons3.svg` | Amazon S3 | `amazons3` | Storage provider and routing |
| `googlecloud.svg` | Google Cloud Storage | `googlecloud` | Storage provider |
| `modal.svg` | Modal | `modal` | Sandbox provider |
| `flydotio.svg` | Fly.io | `flydotio` | Sandbox provider |
| `minio.svg` | MinIO | `minio` | Storage provider |
| `nodedotjs.svg` | Node.js | `nodedotjs` | Sandbox runtime choice |
| `python.svg` | Python | `python` | Sandbox runtime choice |
| `go.svg` | Go | `go` | Sandbox runtime choice |
| `ubuntu.svg` | Ubuntu | `ubuntu` | Sandbox runtime choice |
| `pagerduty.svg` | PagerDuty | `pagerduty` | Webhook endpoint row |

## Custom monochrome glyphs

Created for this project because no Simple Icons mark exists (both returned 404 on
the CDN; site favicon/logo SVG paths were not available as clean vectors). Drawn on
the same 24px grid with solid geometry so they sit consistently beside the fetched
marks.

| File | Brand | Design |
|---|---|---|
| `archil.svg` | Archil | Open arch / storage gateway with a centred block, matching the Cadelora open-ring geometry |
| `e2b.svg` | E2B | Blocky “E” with two stacked sandbox cells |

## Rendering notes

- `logo-paths.json` contains the extracted `d` path for every file; it is the source
  used by the Figma integration scripts.
- Default ink on Obsidian: `#FAFAFA`. Brand accents used sparingly: Claude `#D97757`,
  Gemini `#9B8CFF`, Stripe `#7A73FF`, Cloudflare `#F38020`, Amazon S3 `#FF9900`,
  Google Cloud `#6BA4FF`, MinIO `#E0566E`, Modal `#8CF06A`, Fly.io `#9B7BFF`.
- Logo tiles: 28×28 (rows), 32–36×36 (headers/cards), fill `#141414`, border `#242424`,
  radius 7–9px. Inline marks: 14–18px without a tile where space is tight.
