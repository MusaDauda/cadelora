# 118 — Observability, Analytics, Feature Flags, Support, Compliance & Security Providers for Cadelora

**Research date:** 2026-12-17 (all prices/facts checked on this date unless a source says otherwise)
**Scope:** vendor selection research for Cadelora — durable job orchestration/queue SaaS (Go control plane, React 19 console, multi-tenant PostgreSQL 18 with `FORCE RLS`, Redis 7, NATS JetStream, MinIO/S3, sandboxes, MCP/AI assistant), early SaaS with enterprise-ready requirements and an AWS/EKS deployment path.
**Method:** live vendor pricing pages, docs, trust/security pages, status pages, and — where vendor pages are quote-only or JS-rendered — labeled third-party contract data (AWS Marketplace listings, Vendr summaries). Every vendor section includes source URLs. Where marketing and docs disagree, the discrepancy is called out explicitly.

---

## 1. Executive summary

Cadelora does **not** need a large, expensive observability suite yet. It already emits vendor-neutral OpenTelemetry (OTel) traces, Prometheus metrics, and scrubbed structured logs to an `otel-collector` (`:4317`/`:4318`), and it already has SLO alert rules and a public `/status` endpoint (chapter 83). The right strategy is to keep that OTel-first architecture, buy **one low-cost managed backend** for dashboards/logs/traces, buy **one error tracker**, and keep every other category on a free or near-free tier until an enterprise deal forces an upgrade.

### Top-line recommendations

| Category | Recommended | Alternative | Avoid (for now / at Cadelora's stage) | Why |
|---|---|---|---|---|
| **Observability (metrics/logs/traces)** | **Grafana Cloud** — Free tier, then Pro ($19/mo platform fee + usage). OTel-native, 10k metrics series, 50 GB logs, 50 GB traces/profiles, 14-day retention free; 30-day logs/traces + 13-month metrics on Pro. | **Better Stack** (free tier; Nano bundle ~$25–30/mo for 40 GB each of logs/traces/metrics) or **Axiom** ($25/mo platform fee includes 1 TB ingest, 100 GB storage, 100 GB-hrs query). Long-term: self-host Grafana/Loki/Tempo/Prometheus on EKS + S3. | **Datadog** as the default (cost/complexity at Cadelora volume), **New Relic** full-platform seats, **ClickHouse Cloud** as a turnkey observability product (it is a database, not a UI), **Honeycomb** for logs (event/trace-first, not a log store). | Grafana Cloud has the best free-tier-to-OTel fit and the cleanest exit path (Grafana OSS/Loki/Tempo/Prometheus). Datadog/New Relic can easily cost 5–15× more at the same small footprint; ClickHouse requires you to build the UI and retention/alerting layer. |
| **Error tracking** | **Sentry Team** ($26/mo annual or $29/mo monthly; 50K errors, 5M spans, 50 replays, 5 GB logs, 90-day error retention, unlimited users). Upgrade to **Business** ($80 annual / $89 monthly) when you need a HIPAA BAA, SAML/SCIM, and unlimited dashboards. | **Rollbar** (Free 5K occurrences; Essentials from $9/mo at 10K occurrences; Advanced from $13/mo; HIPAA BAA available on Advanced 4M annual). **Bugsnag** only if you specifically need its on-premises Enterprise option. | **Bugsnag cloud** as the primary (weaker public compliance evidence; higher entry price), **Rollbar** if you need deep OTel/span correlation and replay at Sentry's level (verify current parity). | Sentry is the strongest combination of OTel support, PII scrubbing, plan-based HIPAA/BAA, data residency (US/EU), SDK quality, and price. |
| **Uptime / status page / incident** | **Better Stack Free** (10 monitors/heartbeats, 1 status page, 100K exceptions, 5K replays, 3 GB logs/traces 3-day retention) or **incident.io Basic** (free: Slack/Teams incident response, single-team on-call, status page). Keep Cadelora's own `/status` endpoint as the product SLA page. | **Better Stack** paid responder ($29/license/mo annual; $34 monthly) or **incident.io Team** ($15/user/mo annual + $10 on-call). **Atlassian Statuspage** only when a customer/procurement requires the brand (free 100 subscribers; Hobby $29/mo; Startup $99/mo; Business $399/mo; Enterprise $1,499/mo). **Instatus** Pro $15/mo annual ($20 monthly) for a cheap branded status page. | **PagerDuty** early (Professional $21/user/mo annual, but Starter platform is $2,800/yr and above); **Opsgenie** entirely (no new sales since June 4, 2025; being folded into Jira Service Management). | Cadelora has a public `/status` endpoint already; the need is external uptime checks, a customer-facing status page, and basic paging. Free tiers cover early SaaS. |
| **Product analytics / flags / experiments** | **PostHog Cloud** (US or EU) — free every month: 1M analytics events, 5K session replays, 1M feature-flag requests, 100K exceptions, 1,500 survey responses. Paid usage is cheap (anonymous events $0.00005 after 1M; identified $0.000198; flags $0.0001/request for 1–2M; replays $0.0050/recording, falling to $0.0015). | **Amplitude** for analytics-first (Free 2M events/mo; Plus from $0 at 2M, card required, tiers up to 70M) or **Mixpanel** (Free 1M events; Growth from $140/mo monthly / $100 annual at 1.5M). For pure flags: **Unleash** OSS/PAYG ($75/seat/mo Cloud) or **LaunchDarkly** (Developer free; Foundation $10/service connection + $8.33/1K client-side MAU annual). **Flagsmith** OSS/self-host. | **Self-hosted PostHog** as a compliance strategy (officially unsupported, no tagged releases, no paid support); **LaunchDarkly** at seed-stage prices if PostHog flags suffice; **Crisp/Intercom** for support before support volume justifies them. | PostHog gives analytics + flags + replay + error tracking + surveys in one SDK and one bill, with a genuinely useful free tier. Keep flags behind an internal interface so LaunchDarkly/Unleash/Flagsmith is a later swap, not a rewrite. |
| **Customer support** | **Help Scout Free** (5 users, 1 inbox, 1 Docs site) for early stage; upgrade to Standard ($25/user/mo annual) or Pro ($75/user/mo annual; HIPAA only on Pro). | **Plain** Foundation ($45/user/mo annual, $55 monthly; up to 5 member seats; GraphQL API + webhooks; SOC 2 Type II) if API-first/developer support workflows are a product differentiator. **Intercom** only when AI/support scale justifies seat + $0.99/outcome. | **Crisp** for enterprise-facing support (help center explicitly says it has not undergone a SOC 2 audit and does not provide a SOC 2 report); **Intercom** at seed stage unless the Early Stage discount applies. | Help Scout is the lowest-friction, cheapest credible help desk with a real API and SOC 2 Type II. Plain is the best "support as a developer platform" option but costs more per seat. |
| **Compliance automation** | **Defer until an enterprise deal or SOC 2 requirement is real.** Then shortlist **Secureframe Fundamentals** (from $7,500/yr, one framework) or **Vanta Essentials** (AWS Marketplace anchor $14,000/yr for 1–20 employees). | **Drata** Foundation ($15,000/yr for 1–50 FTE) or Platform + SOC 2 framework ($25,000 + $7,500 = $32,500/yr on AWS Marketplace); **Vanta** if brand/integrations/auditor marketplace matter. | Buying compliance automation before there is a paying enterprise buyer; treating the platform price as all-in (the independent CPA audit is separate: commonly $10,000–$50,000). | These tools automate evidence collection; they do not issue the SOC 2 report. All three are quote-only, and AWS Marketplace prices are anchors, not quotes. |
| **Security scanning / edge** | **Trivy** (Apache-2.0, free) for container/dependency/IaC/secret scanning in CI; **Dependabot** baseline alerts (included with GitHub plans); **Cloudflare Free** WAF (Free Managed Ruleset) + **Turnstile** (free, up to 20 widgets, unlimited challenges) for signup/login bot protection. | **Snyk Free/Team** (Free: 5 projects, 200 OSS tests, 100 Code tests, 300 IaC, 100 Container per month; Team from $25/mo starting, per contributing developer; verify seat minimum at checkout). **Cloudflare Pro** $20/mo annual ($25 monthly) for Cloudflare Managed Ruleset + OWASP Core Ruleset. **GitHub Code Security** $30/committer/mo if private-repo code scanning/secret scanning/premium Dependabot is needed. | Paying for Snyk Enterprise or GitHub Advanced Security before private-repo scanning is actually required; relying on Cloudflare Free WAF as a substitute for application auth/rate limiting. | Free OSS + GitHub-native + Cloudflare Free covers the EKS/Go stack well. Cloudflare WAF managed rules beyond the Free ruleset require Pro. |

### Recommended budget stack by stage

| Stage | Stack | Approx. monthly vendor cost (list, excluding tax/commit) |
|---|---|---|
| **Now — early SaaS, pre-SOC 2** | Grafana Cloud Free (or Pro $19/mo for 30-day logs/traces + 13-month metrics), Sentry Team ($26–29), Better Stack Free or incident.io Basic ($0), PostHog Cloud Free ($0), Help Scout Free ($0), Trivy + Dependabot + Cloudflare Free/Turnstile ($0), Cadelora `/status` + OTel collector (already built). | **~$26–$48/mo** (Grafana Pro + Sentry Team) or **~$26–$29/mo** if Grafana stays on Free. Add ~$45/mo if Plain Foundation is chosen instead of Help Scout Free. |
| **First enterprise / HIPAA deal** | Sentry Business ($80–89/mo; BAA, SAML/SCIM), Grafana Cloud Pro usage (confirm BAA/data residency in writing, or move PHI-adjacent telemetry to a BAA-capable backend/self-host), PostHog Boost/Scale with BAA (quote), Help Scout Pro ($75/user/mo annual) or Plain Horizon, Secureframe/Vanta entry ($7.5k–$14k/yr) + audit, Snyk Team or keep Trivy/Dependabot, Cloudflare Pro ($20/mo). | **~$200–$500/mo** software + **$7.5k–$14k/yr** compliance platform + **$10k–$50k** audit (one-time/periodic). |
| **Scale / multi-region enterprise** | Grafana Cloud Enterprise/BYOC (from $25,000/yr spend commit) or self-host Grafana/Loki/Tempo/Prometheus; LaunchDarkly Enterprise or Unleash; Statuspage/incident.io/PagerDuty; Datadog only if the org standardizes on it and the cost is budgeted. Consider ClickHouse Cloud only if log analytics volume makes Grafana/Axiom/Better Stack expensive. | Quote-driven; review quarterly. |

---

## 2. Cadelora context that drives the decision

- **Existing telemetry:** OTel collector, Prometheus metric names with bounded labels (`pool_id`, `outcome`, `loop`), PII/secret scrubbers, SLO alert rules for reaper lag, Stripe webhook failures, outbox backlog, and QuotaGuard blocks (chapter 83). This strongly favors OTel-compatible backends and makes vendor swaps feasible.
- **Commercial tiers:** Free $0, Pro $49/mo ($39 annual), Team $199/mo ($159 annual), Enterprise $999+/mo. Vendor costs of $300+/mo matter; $15k+/yr compliance automation is a board-level decision until enterprise revenue supports it.
- **Enterprise requirements:** SSO on Team and Enterprise, 99.95% SLA on Enterprise, DPA, GDPR erasure, multi-tenant isolation. The vendor chain must support the same promises: SOC 2 Type II, GDPR DPA, HIPAA BAA where PHI is possible, data residency (US/EU), and subprocessor disclosure.
- **AWS/EKS path:** Prefer OTel over agents, S3 archive for logs/traces, IRSA for credentials, PrivateLink/VPC endpoints for enterprise, and Terraform-managed dashboards/alert rules. Avoid proprietary agents and query languages where possible.

---

## 3. Observability: metrics, logs, traces, profiles

### 3.1 Grafana Cloud — **Recommended primary**

**Verified pricing (https://grafana.com/pricing/, 2026-12-17):**

| Plan | Price | Included | Retention |
|---|---|---|---|
| **Free** | $0, no credit card | 10k active series/mo metrics; 50 GB ingested/mo logs; 50 GB traces; 50 GB profiles; all Grafana Cloud services with usage limits; community support | 14 days for metrics, logs, traces, profiles, k6 |
| **Pro** | From **$19/mo platform fee + usage** | 10k active series then pay-as-you-go; 50 GB logs/traces/profiles then pay-as-you-go; 8×5 email support | 13 months metrics; 30 days logs, traces, profiles, k6 |
| **Enterprise** | Starts at **$25,000/yr spend commit** | Custom retention, premium support, deployment flexibility (public cloud, Federal Cloud, or **Bring Your Own Cloud** on AWS/GCP), volume discounts (metrics as low as $3/1k series) | Custom |

**Usage rates on the pricing page:** metrics starts at **$6.50/1k series**; logs/traces/profiles start at **$0.050/GB Process + $0.400/GB Write + $0.100/GB Retain**. Grafana's docs clarify these are distinct measurement points: processed = what arrives; written = what is stored after optimization (Adaptive Logs/Telemetry can drop lines); retained = written GB × each 30-day retention increment (e.g., 90-day retention counts each written GB three times). Do not model this as a single "$0.50/GB" rate without checking the invoice dimensions.

**Strengths:**
- OTel-native: OTLP endpoints for traces/metrics/logs; Prometheus remote write; Loki/Tempo/Pyroscope-compatible.
- Best free tier for a small OTel footprint: 50 GB logs + 50 GB traces + 10k series + 14 days is enough for early Cadelora if logs are scrubbed and sampled.
- Clean exit path: Grafana OSS/Loki/Tempo/Prometheus are open source; dashboards can be managed as code; S3 archive.
- 15+ regions across AWS, Azure, GCP (https://grafana.com/docs/learning-hub/which-grafana/02-understand-your-options/10-data-residency-and-compliance/). Note: **Grafana does not support changing the region of an existing Cloud stack** — create a new stack instead (https://grafana.com/docs/grafana-cloud/platform/security-and-account-management/account-management/regional-availability/).
- Trust/compliance: SOC 2 Type II, ISO 27001, PCI DSS, GDPR DPA, CSA STAR (https://grafana.com/legal/security-compliance/); trust center lists SOC 2, ISO 27001, ISO 22301, GDPR, FedRAMP High (https://trust.grafana.com/).
- Status page: https://status.grafana.com (HTTP 200 verified).

**Caveats / discrepancies:**
- **HIPAA/BAA is not publicly documented.** Grafana's trust center and security-compliance page list SOC 2/ISO/GDPR/FedRAMP but not HIPAA. A third-party BAA survey (Opexia, checked 2026-10-30) says Grafana's standard terms bar PHI in user content and the BAA covered-services page returned 404; it recommends asking in writing. Treat Grafana Cloud as **not BAA-safe for PHI until Grafana confirms a BAA in writing**; keep PHI out of telemetry (Cadelora already scrubs) or use BYOC/self-host for PHI-adjacent workloads.
- Free tier is "50 GB ingested" but billing is processed/written/retained; Adaptive Logs can reduce written volume but not processed volume. Confirm which free-tier allowance applies to your usage pattern.
- Enterprise minimum is a $25k/year spend commitment — not appropriate early unless a customer contract funds it.
- Grafana Cloud is a managed service on shared infrastructure; multi-tenant isolation is handled by Grafana, but Cadelora should still never send raw job payloads, secrets, or unbounded tenant IDs (already enforced in chapter 83).

**Fit for Cadelora:** **Best overall.** Start on Free; move to Pro at $19/mo when 30-day retention or >50 GB logs/traces is needed. Keep OTel collector fan-out to S3 for archive and to self-hosted Grafana/Loki/Tempo as an exit path. For enterprise BYOC, Grafana Cloud Enterprise is a credible option but requires the $25k/yr commit and a written BAA/residency review.

---

### 3.2 Datadog — **Avoid as default; evaluate only if org standardizes**

**Verified pricing (https://www.datadoghq.com/pricing/ and https://www.datadoghq.com/pricing/list/):**

| Product | Annual price | On-demand/monthly price | Notes |
|---|---|---|---|
| Infrastructure Pro | **$15/host/mo** | $18/host/mo | 100 custom metrics and 5 containers per host; 15-month metric retention |
| Infrastructure Enterprise | **$23/host/mo** | $27/host/mo | 200 custom metrics, 10 containers; ML alerts, live processes, governance |
| APM | **$31/APM host/mo** | $36/APM host/mo | Includes 150 GB span ingestion and 1M indexed spans per host; 15-day default retention; standalone APM $36 annual |
| APM Pro / Enterprise | $35 / $40 per host/mo | $42 / $48 | Adds Data Streams Monitoring / Continuous Profiler |
| Logs ingestion | **$0.10/GB** | $0.10/GB | Separate from indexing and retention |
| Indexed logs (15-day retention) | **$1.70 per 1M indexed log events** | $2.55 per 1M | 3-day: $1.06/$1.59; 7-day: $1.27/$1.91; 30-day: $2.50/$3.75 |
| APM indexed spans (15-day) | $1.70 per 1M indexed spans | $2.55 per 1M | Additional spans beyond included 1M/host |
| Universal Service Monitoring | $9/host/mo | $10.80 | Add-on to infra |
| Free tier | $0 | — | Up to **5 Basic hosts with 1-day metric retention** (per pricing FAQ; the pricing page no longer shows a Free card) |

**Strengths:** Broadest product surface (infra, APM, logs, RUM, synthetics, security, incident response, feature flags, experiments), excellent integrations and dashboards, strong enterprise procurement familiarity, SOC 2 Type II / HIPAA / GDPR / ISO 27001 (https://trust.datadoghq.com/), multiple sites/regions (US1, US3, US5, EU1, AP1, US-FED; https://docs.datadoghq.com/getting_started/site/), status page https://status.datadoghq.com.

**Why avoid as Cadelora's default:**
- The pricing model is **multi-dimensional** — per host, per GB ingested, per million indexed logs/spans, per custom metric, per container, per RUM session, per synthetic test. A small 5-host Cadelora deployment with 50 GB logs/mo and APM can land around **$280–$500+/mo** before custom metrics/indexing (illustrative: 5 × $15 infra + 5 × $31 APM + 50 GB × $0.10 ingest + indexed log events), versus Grafana Cloud's $19/mo base within free allowances.
- Logs are especially easy to mis-budget: ingest is cheap ($0.10/GB) but indexing 25M events for 15 days is ~$42.50/mo at $1.70/M, and 30-day retention doubles that. Sending logs to S3 archives is included, but rehydration costs $0.10/compressed GB scanned and indexed events are billed again.
- Annual vs on-demand prices differ ~20%; budgets must use the right column.
- Enterprise features (SSO, audit, governance) sit on higher tiers; incident/feature-flag products are separate SKUs.
- Datadog is a fine choice if a customer or investor mandates it and the contract is funded, but it is overkill for Cadelora's current OTel/Prometheus footprint.

**Fit for Cadelora:** **Avoid at seed stage.** Revisit only if (a) enterprise buyers require Datadog specifically, (b) Cadelora's telemetry volume/security needs outgrow Grafana Cloud, and (c) a committed annual contract is budgeted.

---

### 3.3 New Relic — **Alternative; good free ingest, but seat costs are tricky**

**Verified pricing (https://newrelic.com/pricing/ and https://newrelic.com/pricing/free-tier):**

| Item | Price |
|---|---|
| **Free tier** | 100 GB data ingest/mo; **one free full platform user**; unlimited free basic users; default retention at least 8 days; no credit card |
| Ingest beyond free | **Original Data $0.40/GB**; **Data Plus $0.60/GB**; EU data center storage **+$0.05/GB/mo** |
| Standard edition | Limited to 5 full platform users; full platform users **$10 first user + $99 each additional**; core users **$49/user**; basic users free |
| Pro edition | **$349/user/mo** (annual commitment) or **$418.80/user/mo** (monthly PAYG); unlimited full platform users |
| Enterprise | Contact sales; Data Plus + Enterprise includes HIPAA eligibility and FedRAMP Moderate |
| Data Plus | Up to 90 days extra retention over default for most data types; advanced governance/security |

**Strengths:** 100 GB free ingest is genuinely generous; unlimited free basic users (dashboards, queries, alerts) makes it cheap for a small team with one or two full users; OTel support; strong APM/logs; SOC 2, ISO 27001, GDPR, HIPAA/FedRAMP via Data Plus + Enterprise; EU data center; status page https://status.newrelic.com.

**Caveats:**
- **Ingest stops at 100 GB** on Free until you upgrade or the next month starts; this is not a soft overage. Plan sampling/scrubbing.
- The "free" tier includes only **one full platform user**; if several engineers need full platform access, Standard's $99/additional user or Pro's $349/user is expensive relative to Grafana Cloud/Sentry.
- HIPAA and FedRAMP require Enterprise + Data Plus; not available on Free/Standard.
- Pricing is usage-based but with a user-license layer that is easy to misread.

**Fit for Cadelora:** **Alternative to Grafana Cloud** if Cadelora keeps full-platform users to 1–2 and wants 100 GB free ingest. Less attractive once 3+ engineers need full access. Good enterprise path if a customer requires New Relic.

---

### 3.4 Better Stack — **Recommended alternative / early all-in-one**

**Verified pricing (https://betterstack.com/pricing):**

| Item | Price / allowance |
|---|---|
| **Free observability** | $0/mo: 10 monitors & heartbeats, 1 status page, Slack/email alerts, 100K exceptions/mo, 5K session replays, 3 GB logs retained 3 days, 3 GB traces retained 3 days, 30 GB metrics, 3 GB web events retained 3 days |
| **Observability bundles** (30-day log retention; annual vs monthly) | **Nano**: 40 GB each logs/traces/metrics — $30/mo monthly or $25/mo annual; **Micro**: 160 GB each — $120/$100; **Mega**: 340 GB each — $250/$210; **Tera**: 700 GB each — $500/$420 |
| Log ingestion overage | $0.15/GB monthly ($0.10/GB annual); retention $0.08/GB/mo monthly ($0.05 annual); traces $0.35/GB (~1M events) monthly; AWS Direct Connect ingestion $0.04/GB |
| Incident management / on-call | **$34/license/mo monthly or $29/license/mo annual**; unlimited phone/SMS alerts; Slack/Teams incident management $9/responder/mo |
| Status page add-ons | Additional public status page $15/mo ($12 annual); custom CSS/JS $15/page/mo ($12 annual); white-label **$250/page/mo ($208 annual)**; password auth $50/$42; IP allowlisting $250/$208; SSO $250/$208; additional 1,000 subscribers $40/mo |
| Compliance | SOC 2 Type II, GDPR, EU data centers (DIN ISO/IEC 27001), **not HIPAA compliant** (https://betterstack.com/security) |

**Strengths:** Wide coverage for one vendor (logs, metrics, traces, errors, RUM, session replay, uptime, status pages, on-call). Free tier is unusually complete for a small team. EU default residency. Status page https://status.betterstack.com. Annual bundle discounts ~17–22%.

**Caveats:**
- **Not HIPAA compliant** — a blocker if Cadelora signs BAAs covering telemetry/support data.
- White-label status pages, SSO for status-page viewers, and password protection are very expensive add-ons relative to the base bundle ($208–$250/mo per page). Cadelora's own `/status` page avoids this.
- Free tier retention is only 3 days for logs/traces; paid bundles are 30 days. Longer retention requires add-ons.
- Logs/traces/metrics bundles meter all three at the same GB amount, which can overbuy one signal to get another.

**Fit for Cadelora:** **Good alternative** to Grafana Cloud for an all-in-one early stack (especially if you also want uptime + status page in the same bill). Do not use for PHI. Keep Grafana Cloud as the primary if metrics/logs/traces are the priority; Better Stack wins if status/uptime is equally important.

---

### 3.5 Axiom — **Alternative; cheapest high-volume logs**

**Verified pricing (https://axiom.co/pricing and https://axiom.co/pricing/llms.txt):**

| Plan | Price | Included |
|---|---|---|
| **Personal (Free)** | $0/mo | 500 GB data loading compute, 10 GB-hours query compute, 25 GB storage; 30-day retention; no credit card |
| **Axiom Cloud** | **$25/mo platform fee + usage** | Includes 1 TB data loading compute, 100 GB-hours query compute, 100 GB storage; configurable retention |
| Data loading overage | Graduated: **$0.12/GB** for 1,000–99,999 GB; $0.10/GB 100k–499,999; $0.085/GB 500k–999,999; $0.07/GB 1M–4.99M; $0.06/GB 5M+ | Billed in compute credits at $1/credit PAYG, or prepaid at discount for 12/24/36 months |
| Query compute | Charged per GB-hour; first 100 GB-hours/mo free on Cloud | Compute credits |

**Strengths:** Very cheap for log/event volumes (1 TB free load per month on the $25 plan is far cheaper than per-GB competitors at scale); fast columnar query; OTel/Elasticsearch-style ingest; SOC 2 Type II, ISO 27001, GDPR, HIPAA BAA self-serve add-on, regional residency via edge architecture (https://axiom.co/security, https://axiom.co/platform/governance); status page https://status.axiom.co.

**Caveats:**
- It is a log/event analytics store, not a full metrics/APM/SLO suite; alerting and dashboards are capable but less polished than Grafana/Datadog for infra metrics.
- Query compute is a second meter; complex dashboards can consume GB-hours. Monitor query patterns.
- The governance page mentions a "clean SOC 2 opinion on the roadmap" while security page claims SOC 2 Type II — ask for the current report under NDA and clarify the period.
- HIPAA BAA is a self-serve add-on; confirm it covers the specific workspaces/features Cadelora would use.
- Retention is configurable; confirm the retention pricing for >30 days before relying on it for audit logs.

**Fit for Cadelora:** **Best value if log volume grows beyond Grafana Cloud's 50 GB free / $0.40/GB write.** Keep Grafana Cloud for metrics/traces/SLO dashboards; send high-volume logs to Axiom if costs justify a second tool. Not worth a second vendor at current volume.

---

### 3.6 Honeycomb — **Alternative for event/trace analysis; not a log store**

**Verified pricing (https://www.honeycomb.io/pricing, docs.honeycomb.io):**

| Plan | Price | Included |
|---|---|---|
| **Free** | $0 | Up to **20M events/mo** + 100M time-series metrics data points; 2 triggers; distributed tracing; OTel; BubbleUp; MCP; anomaly detection (5 signals) |
| **Pro** | Starting at **$150/mo** | Up to **50M events/mo** (up to 750M); 250M metrics points (up to 3.75B); 100 triggers; 2 SLOs; SSO; support; Goal Agents |
| **Enterprise** | Custom | Starts with 10B events/year; 300 triggers; 100 SLOs; Service Map; Private Cloud support; AWS PrivateLink; Query Data API; SLO Reporting API |

**2026 pricing change (https://docs.honeycomb.io/get-started/honeycomb/2026-pro-plan-changes):** From July 1, 2026, the Pro rate is **$3.00 per million events** (up from $1.30/M on legacy plans), with four tiers up to 750M events/mo. Legacy grace period ends **December 31, 2026**; legacy customers can commit annually during grace at legacy rate +20%. Check which generation your account is on.

**Retention (https://docs.honeycomb.io/get-started/manage-costs/how-honeycomb-calculates-usage):** events and logs **60-day fixed retention**; time-series metrics **13-month fixed retention**.

**Compliance/residency:** SOC 2 Type II, GDPR, HIPAA BAA available on Pro/Enterprise, EU/US residency (AWS us-east-1 or eu-west-1) (https://docs.honeycomb.io/security-compliance/compliance-data-privacy); trust center https://trust.honeycomb.io/; status page https://status.honeycomb.io.

**Fit for Cadelora:** **Good for trace/event-centric debugging and SLOs, but not for logs.** Cadelora already has OTel traces; Honeycomb's BubbleUp and event model are excellent for high-cardinality debugging. However, at $150/mo minimum for Pro (SLOs/SSO) and $3/M events, it is a second tool unless traces become the primary pain. Avoid as a log backend.

---

### 3.7 ClickHouse Cloud — **Avoid as an observability product at this stage**

**Verified pricing (https://clickhouse.com/pricing.md):**
- **$300 in credits for 30 days** to start; no perpetual free tier.
- Usage-based: compute and storage scaled separately, down to zero when idle.
- Sample rates (US): Basic compute **$0.18289/hr**, Scale **$0.25027/hr**, Enterprise **$0.32727/hr**; storage **$22/TB/mo** (US). EU (europe-west4): Basic $0.20133/hr, Scale $0.27550/hr, Enterprise $0.36027/hr; storage $22/TB/mo; other regions higher (e.g., asia-northeast1 storage $25.30/TB/mo).
- Regions across AWS, GCP, Azure; HIPAA/PCI/BYOC availability varies by region (https://clickhouse.com/docs/products/cloud/reference/supported-regions); status page https://status.clickhouse.com.

**Fit for Cadelora:** ClickHouse is a database, not a turnkey observability UI. You would still need Grafana/HyperDX, ingestion, retention, and alerting. Only consider it if log/event volume is high enough that Grafana Cloud/Axiom/Better Stack costs exceed the engineering cost of running your own analytics store. **Avoid at seed stage.**

---

### 3.8 Self-hosted Grafana/Loki/Tempo/Prometheus — **Strategic exit path, not day-one**

- **Prometheus** is Apache 2.0; **Grafana, Loki, Tempo** are AGPLv3 (Grafana OSS). No license fees; cost is EKS compute, EBS/S3 storage, cross-AZ traffic, and on-call time.
- Grafana Cloud itself runs managed Grafana/Loki/Tempo/Mimir/Pyroscope, so dashboards and PromQL/LogQL/TraceQL queries are portable.
- Cadelora already runs an `otel-collector`; fan-out to both Grafana Cloud and an S3 bucket (Parquet/JSONL logs, OTLP traces) gives an exit archive at low cost.
- Keep alert rules in version control (Prometheus rules + Grafana provisioning/Terraform) so they can be replayed on a self-hosted stack.
- Estimate: a small HA self-hosted stack (Grafana + Loki + Tempo + Prometheus/Mimir + S3) on EKS costs roughly $200–$600/mo in AWS resources plus significant operational effort; this is only cheaper than managed at moderate scale or when data residency/BAA forces it.

**Recommendation:** Keep self-hosting as the **exit and BYOC path**. Do not self-host on day one unless a customer contract requires full data control.

---

## 4. Error tracking: Sentry vs Bugsnag vs Rollbar

### 4.1 Sentry — **Recommended**

**Verified pricing (https://sentry.io/pricing/, https://www.sentry.help/en/articles/13964764):**

| Plan | Monthly | Annual (per month) | Included |
|---|---|---|---|
| **Developer** | Free | Free | 1 user; 5K errors; 5M spans; 50 replays; 5 GB logs; 1 GB attachments; 1 uptime monitor; 1 cron monitor; 30-day retention; email alerts; 10 dashboards; CLI/MCP |
| **Team** | **$29/mo** | **$26/mo** ($312/yr) | Unlimited users; 50K errors; 5M spans; 50 replays; 5 GB logs; 90-day error/replay retention; 30-day spans/logs; 20 dashboards; third-party integrations; 30-day insights; Seer $5 credit |
| **Business** | **$89/mo** | **$80/mo** ($960/yr) | Everything in Team plus: 90-day insights; unlimited dashboards; unlimited metric alerts with anomaly detection; advanced quota management; **SAML + SCIM**; **BAA for HIPAA**; 90-day error retention; 30-day spans + 13-month sampled spans |
| **Enterprise** | Custom | Custom | TAM, dedicated support, custom retention |

**Pay-as-you-go examples (Team):** errors 50K–100K at $0.0003625/error; 100K–500K $0.0002188; 500K–10M $0.0001875; 10M–20M $0.0001625; 20M+ $0.00015. Spans 5M–100M $0.000002/span. Replays 50–5K $0.00375/replay; logs 5 GB+ $0.50/GB. Seer AI credit $5 included monthly.

**Strengths:**
- Strong OTel support, excellent Go/React SDKs, source maps, release tracking, breadcrumbs, issue grouping, performance tracing, session replay, cron/uptime monitors.
- **PII scrubbing:** server-side data scrubbing, advanced data scrubbing rules (`$error.value`, `$message`, `$http.headers.x-custom-token`, `$user.ip_address`, frame vars, etc.) and client-side `beforeSend`/deny lists (https://docs.sentry.io/security-legal-pii/scrubbing/server-side-scrubbing/, https://docs.sentry.io/security-legal-pii/scrubbing/advanced-datascrubbing/). Essential for multi-tenant job payloads.
- **Compliance:** SOC 2 Type I/II, ISO 27001, HIPAA attestation; BAA available on Business/Enterprise (pricing table lists "SOC 2 · ISO 27001 · HIPAA" as included in all plans, but the BAA feature row is Business/Enterprise — **BAA is not available on Free/Team**). Security page: https://sentry.io/security/.
- **Data residency:** US or EU storage location, selected per organization; region-specific API domains (https://docs.sentry.io/organization/data-storage-location/). Uptime check data may be stored outside the selected region — a caveat for strict residency.
- **Retention (https://docs.sentry.io/security-legal-pii/security/data-retention-periods/):** Developer errors 30 days; Team/Business errors 90 days; logs 30 days on all plans; spans 30 days (Business/Enterprise get 13-month downsampled spans); replays 90 days Team/Business; profiles 30 days.
- Status page: https://status.sentry.io.

**Caveats:**
- The free Developer plan is single-user and cannot add volume; fine for a solo prototype, not a team.
- Session replay on Team includes only 50 replays; replay-heavy usage gets expensive ($0.00375/replay at low volume).
- Logs in Sentry are 30-day retention and $0.50/GB after 5 GB — not a general log backend; use Grafana/Axiom/Better Stack for logs.
- Pricing page shows monthly list prices; annual discounts require prepayment.
- Business is the first plan with SAML/SCIM and HIPAA BAA — budget for the upgrade before selling to regulated enterprise buyers.

**Fit for Cadelora:** **Best fit.** Start with Team ($26–29/mo) or Free during prototype; upgrade to Business when a BAA/SAML/SCIM is needed. Keep PII scrubbing rules in code and review them for job payload/tenant identifiers.

---

### 4.2 Bugsnag (SmartBear) — **Alternative only for on-prem/legacy needs**

**Verified pricing (https://www.bugsnag.com/pricing/ plus third-party plan review checked Oct 2026):**
- **Free:** $0/mo; 1 user; 7.5K events/mo; 1M spans/mo; 7-day retention.
- **Select:** from **$23/mo monthly / $20/mo annual**; unlimited users; 50K events/mo; 1M spans/mo; 60-day retention.
- **Preferred:** from **$39/mo monthly / $33/mo annual**; 100K events/mo; 1M spans; prioritization; SAML SSO; 60-day retention.
- **Enterprise:** custom; premium support; **on-premises option**; custom compliance.
- The vendor page itself shows Free and Enterprise; Select/Preferred prices above come from a third-party review (ConversionGems, reviewed Oct 2026) — verify at checkout.

**Strengths:** Mature error monitoring with good mobile/web SDKs; on-premises Enterprise option (can run in PCI/HIPAA environments); simpler pricing than Sentry for small volumes.

**Caveats / discrepancies:**
- Public compliance evidence is weaker than Sentry/Rollbar: a September 2026 third-party trust check found no public SOC 2 report or ISO 27001 certificate for Bugsnag (not proof they don't exist, but a procurement friction); the EU-US Data Privacy Framework entry was listed as expired/inactive (https://certreports.com/vendors/bugsnag/security).
- Pricing page is vague; third-party prices may not reflect current SmartBear packaging.
- Less modern OTel/performance/replay ecosystem than Sentry; SmartBear ownership may mean slower product velocity.

**Fit for Cadelora:** **Avoid as primary cloud error tracker.** Consider only if an enterprise customer requires on-prem error tracking and Bugsnag Enterprise's on-prem packaging fits.

---

### 4.3 Rollbar — **Alternative; strong budget/HIPAA option**

**Verified pricing (https://www.rollbar.com/pricing and https://www.rollbar.com/pricing-for-agents):**
- **Free:** $0/mo; 5,000 occurrences/mo; 1,000 session replays/mo; 30-day retention; unlimited users; unlimited projects; REST API/Terraform/SDKs.
- **Essentials:** from **$9/mo at 10K occurrences/mo** up to $6,499/mo at 50M; 90-day retention; fine-grained rate limiting; 4,000 AI credits/mo; RQL/Metrics API is a paid add-on.
- **Advanced:** from **$13/mo at 10K occurrences/mo** up to $12,049/mo at 50M; 180-day retention; adaptive alerts; SCIM; 8,000 AI credits/mo; RQL/Metrics API included.
- **Enterprise:** custom for >80M events/mo; custom retention; HIPAA BAA; audit controls; dedicated CSM; custom SLA.
- No per-seat charges; annual billing = 2 months free.

**Compliance:** SOC 2 Type I/II, SOC 3, ISO 27001, HIPAA/HITECH, GDPR; BAA available at no additional cost, but **entry plan for a BAA is the Advanced 4M plan, paid annually** (https://docs.rollbar.com/docs/security). Status page: https://status.rollbar.com (HTTP 200 verified).

**Strengths:** Cheapest paid entry among the three; unlimited users; good error grouping, RQL, session replays; strong HIPAA story (though at the Advanced 4M annual tier).

**Caveats:**
- Advanced-tier HIPAA entry could be costly; confirm the actual annual quote for 4M occurrences.
- Session replay/AI features are add-on/AI-credit based.
- OTel/span correlation and ecosystem depth are generally considered behind Sentry; verify current parity for Go OTel.

**Fit for Cadelora:** **Good budget alternative**, especially if Sentry Business's $80–89/mo is acceptable but Rollbar's lower occurrence pricing or unlimited users is attractive. For HIPAA, compare Rollbar Advanced 4M annual quote against Sentry Business annual ($960/yr base + usage).

---

## 5. Uptime, status pages, and incident management

### 5.1 Better Stack — **Recommended early all-in-one**
Already covered in §3.4. Relevant specifics:
- Free: 10 monitors & heartbeats, 1 status page, Slack/email alerts.
- Paid: responder $29/license/mo annual ($34 monthly); Slack/Teams incident management $9/responder/mo; status page add-ons (custom domain included on paid; white-label $208–250/mo/page; SSO $208–250/mo/page; extra 1,000 subscribers $40/mo).
- Not HIPAA compliant. SOC 2 Type II, GDPR, EU data centers.
- Status page: https://status.betterstack.com.

**Fit:** Best if Cadelora wants uptime + status + logs/traces in one bill and does not need HIPAA. Use Cadelora's own `/status` for the product SLA and Better Stack for external synthetic checks/status page.

### 5.2 Atlassian Statuspage — **Alternative; enterprise checkbox**

**Verified pricing (https://www.atlassian.com/software/statuspage/pricing):**

| Plan | Price/mo | Subscribers | Team members | Components/metrics |
|---|---|---|---|---|
| Free | $0 | 100 | 2 | 25 components, 2 metrics; email/Slack/Teams notifications; REST API |
| Hobby | $29 | 250 | 5 | 5 metrics; custom domain |
| Startup | $99 | 1,000 | 10 | 10 metrics; SMS/webhook notifications; custom domain |
| Business | $399 | 5,000 | 25 | 25 metrics; component subscriptions |
| Enterprise | $1,499 | 25,000 | 50 | 50 metrics; component subscriptions |
| Private Growth | $249 | 300 authenticated | 15 | 15 metrics; IP allowlisting |

**Strengths:** Category-defining status page; REST API; SSO via Atlassian Guard on Startup/Business/Enterprise; Slack/Teams integrations; trusted by enterprise procurement. Atlassian status page: https://status.atlassian.com (Statuspage-specific `status.statuspage.io` did not resolve in this check).

**Caveats:** Expensive at scale; free plan has only 2 team members and 100 subscribers; custom domain starts at $29/mo; SMS notifications start at Startup. No incident response/on-call.

**Fit for Cadelora:** **Only when a customer/procurement specifically requires Statuspage** or when subscriber count/SSO justifies it. Otherwise Cadelora's own `/status` + Better Stack/Instatus is cheaper.

### 5.3 Instatus — **Alternative; cheapest branded status page**

**Verified pricing (https://instatus.com/pricing):**
- **Starter:** Free; 1 status page; 15 monitors; 2 people on call; public pages only; no custom domain.
- **Pro:** **$15/mo billed yearly** ($20/mo monthly); own domain; 50 monitors; 20 on-call; 30-second checks; 5,000 subscribers; private page add-on +$22.50; no SAML SSO.
- **Business:** **$225/mo billed yearly** ($300/mo monthly); up to 3 pages; SAML SSO; 50 on-call; 25,000 subscribers; private pages/custom domains included.
- **Enterprise:** custom; 99.99% SLA; SCIM; custom retention.

**Strengths:** Very cheap Pro tier with custom domain; clean status pages; monitors; 30-second checks. Status page: https://status.instatus.com.

**Caveats:** Smaller vendor; SSO only on Business ($225/mo); less enterprise procurement familiarity; API/monitoring depth below Better Stack.

**Fit for Cadelora:** Good cheap branded status page if Cadelora does not need incident/on-call in the same tool. Use own `/status` for in-product SLA; Instatus for external comms if desired.

### 5.4 incident.io — **Recommended alternative; Slack-native**

**Verified pricing (https://incident.io/pricing):**
- **Basic:** Free forever; Slack/Teams incident response; single-team on-call; status page; essential automation.
- **Team:** **$15/user/mo annual** ($19 monthly); multi-team on-call/alerting; workflows; on-call add-on **+$10/user/mo**.
- **Pro:** **$25/user/mo**; advanced insights/custom dashboards; custom post-incident process; private incidents/policies; on-call **+$20/user/mo**.
- **Enterprise:** custom; dedicated CSM; advanced access control; multiple environments; enterprise security/compliance; 99.99% SLA.
- Standalone on-call: $20/user/mo.

**Strengths:** Excellent Slack/Teams-native incident workflow; fast adoption; status page included on Free; modern UX; good API/webhooks. Status page: https://status.incident.io.

**Caveats:** Per-user pricing adds up; on-call is an add-on; enterprise compliance/SLA only on Enterprise; status page is less customizable than dedicated status page tools.

**Fit for Cadelora:** **Best modern alternative** to PagerDuty/Better Stack for incident response if the team lives in Slack. Free Basic is enough to start; Team at $15/user/mo annual + $10 on-call when multi-team on-call is needed.

### 5.5 PagerDuty — **Avoid early; enterprise-standard only**

**Verified pricing (https://www.pagerduty.com/pricing/):**
- **Free:** $0; up to 5 users; 1 on-call schedule; 1 escalation policy; 100 SMS/phone notifications/mo.
- **Professional:** **$21/user/mo annual** ($25 monthly); no user/schedule limit listed; 1-year historic data.
- **Starter:** **$2,800/yr platform fee**; 5 seats + 5 bonus seats (30 max); audit trail.
- **Essential:** **$12,000/yr**; 25 seats.
- **Plus:** **$48,000/yr**; 50 seats.
- **Ultimate:** custom.

**Strengths:** Gold-standard incident response, 750+ integrations, enterprise procurement familiarity, audit trails on platform plans, status page? (PagerDuty has status pages via separate product? Not in scope).

**Caveats:** Professional is per-user and can be reasonable for 5–8 responders (~$1,260–$2,016/yr at annual $21), but round-robin scheduling is not in Free/Professional (platform plans only); platform plans start at $2,800/yr; free plan only 5 users and 100 SMS/phone notifications. Opsgenie migration and status page require separate products. Status page: https://status.pagerduty.com.

**Fit for Cadelora:** **Avoid early.** Use incident.io/Better Stack free tiers. Revisit if an enterprise customer requires PagerDuty or if the on-call team grows beyond 5 and needs advanced scheduling.

### 5.6 Opsgenie — **Avoid (end of life)**

- Atlassian stopped new purchases/signups on **June 4, 2025**; existing customers continue until end of support. The licensing page says **April 5, 2027**, while Atlassian support docs say **December 15, 2027** — a discrepancy to flag if you inherit an Opsgenie account.
- Features are being migrated to **Jira Service Management**; migration tooling exists, with parallel use for a period.
- Sources: https://www.atlassian.com/licensing/opsgenie, https://support.atlassian.com/jira-service-management-cloud/docs/merge-opsgenie-with-jira-service-management/.

**Fit:** Do not choose for a new Cadelora deployment.

---

## 6. Product analytics, feature flags, and experiments

### 6.1 PostHog — **Recommended (analytics + flags + replay + errors)**

**Verified pricing (https://posthog.com/pricing, https://posthog.com/docs/billing/what-you-pay-for-per-feature-flag, https://posthog.com/session-replay/pricing):**

| Free every month | Allowance |
|---|---|
| Product analytics | **1M events** |
| Session replay | **5K recordings** |
| Feature flags & experiments | **1M requests** |
| Error tracking | 100K exceptions |
| Surveys | 1,500 responses |
| Data warehouse sources | 1M rows + free historical |
| AI observability | 100K events/mo (shared with evaluations) |
| PostHog AI | 500 credits (worth $5) |
| Free plan limits | 1 project; 1-year event retention; 1-month recordings; usage stops at limits (events dropped; flags return default quota-limited response); no credit card |

**Paid usage (pay-as-you-go):**
- Analytics: first 1M free, then **identified events $0.000198/event**, **anonymous events $0.00005/event**; group analytics add-on $0.000071/identified event.
- Session replay: first 5K free; **$0.0050/recording** for 5k–15k, $0.0035 for 15k–50k, $0.0020 for 50k–150k, $0.0017 for 150k–500k, **$0.0015** for 500k+; mobile recordings have separate free tier (2.5K) and $0.0100 down to $0.0030.
- Feature flags/experiments: first 1M requests free; **$0.0001/request** for 1M–2M; $0.000045 for 2M–10M; $0.000025 for 10M–50M; $0.00001 above 50M. One `/flags` call evaluating 50 flags counts as one request. Local evaluation bills 10 requests per definitions download (1 if ETag unchanged); in-memory checks are free.
- Paid plan retention: events 2 years; recordings 90 days; platform packages (Boost/Scale/Enterprise) extend up to 3/5/7 years events and up to 1/5 years recordings.

**Data residency/compliance:**
- PostHog Cloud US (AWS us-east-1, Virginia) or EU (AWS eu-central-1, Frankfurt), same price/free tier, DPA available on every plan (https://posthog.com/blog/posthog-cloud-eu).
- SOC 2 Type II, GDPR, HIPAA (https://trust.posthog.com/).
- **HIPAA BAA only on Cloud with Boost, Scale, or Enterprise package**; AI features and the managed reverse proxy are not HIPAA-compliant; use a self-hosted proxy and disable AI for PHI (https://posthog.com/docs/privacy/hipaa-compliance).
- Self-hosted: MIT-licensed Docker Compose, but **officially unsupported**, no tagged releases, no paid support plans, no CVE versioning; do not rely on it for enterprise compliance.

**Strengths:** Best all-in-one value: analytics, flags, experiments, session replay, error tracking, surveys, and feature flags share one SDK and person model. Generous monthly free tier; billing limits prevent surprise spend (except logs custom retention). Status page: https://status.posthog.com.

**Caveats:**
- Free plan drops events beyond limits and returns default flag values; set billing limits and alerts.
- Events are billed by identified vs anonymous; identify() calls can increase cost. Keep anonymous events anonymous where possible.
- Free plan is 1 project; Cadelora should budget paid plan for separate dev/staging/prod projects.
- HIPAA requires a paid platform package and excludes AI/reverse proxy; verify subprocessors.

**Fit for Cadelora:** **Recommended.** Start Free in EU or US region based on customers; put flags behind a small internal interface (e.g., `FeatureFlags` with PostHog adapter) to keep exit options open. Use PostHog error tracking initially as a secondary to Sentry, not a replacement.

---

### 6.2 Amplitude — **Alternative for analytics-first**

**Verified pricing (https://amplitude.com/pricing, https://amplitude.com/plus):**
- **Free:** $0; **2M events/mo**; 10K session replays/mo; unlimited seats; unlimited feature flags; 1-year data; 1 active experiment; 10 saved charts; no credit card.
- **Plus:** starts at **$0 with first 2M events/mo free** but requires a credit card; up to 70M events/mo; tier examples (third-party checked Dec 14, 2026, https://lowob.com/synapse/tools/amplitude/): 3M events ~$75/mo annual ($94 monthly), 5M ~$225/$281, 10M ~$576/$720, 20M ~$1,260/$1,575, 70M ~$4,692/$5,865; adds custom events/formulas, 20 cohorts, heatmaps, 2-year data.
- **Growth / Enterprise:** custom; Growth adds advanced features; Enterprise for scale.
- Startup program: qualifying startups (<20 employees, <$10M raised) can get **one free year of Growth**.
- **Compliance:** SOC 2 Type II, ISO 27001/27017/27018, GDPR/CCPA, EU-US DPF; **HIPAA BAA only on Growth and Enterprise** (not Free/Plus); AWS US and Frankfurt (https://amplitude.com/security-and-privacy).

**Strengths:** Strong product analytics (funnels, retention, cohorts, experiments); unlimited seats; 2M free events; startup program; good EU residency.

**Caveats:** Plus requires a credit card even at $0; analytics-only (flags exist but less mature than PostHog/LaunchDarkly); HIPAA requires Growth/Enterprise; session replay/agent sessions are add-ons beyond plan; pricing tiers are quote/calculator-driven.

**Fit for Cadelora:** **Alternative if analytics is the primary need** and PostHog's all-in-one model is not required. Start Free; if product-led growth analytics becomes core, compare Amplitude Growth (startup free year) vs PostHog paid.

---

### 6.3 Mixpanel — **Alternative; analytics-only**

**Verified pricing (https://mixpanel.com/pricing; third-party checks Nov–Dec 2026):**
- **Free:** $0; up to **1M events/mo**; unlimited seats; 10K session replays/mo; 10 active feature flags; 1K MEU for experiments; 2-year data retention for projects created since Sept 1, 2025 (older projects keep 5 years until plan change). Marketing says "unlimited data history" but docs/retention policy deletes events after 2 years — discrepancy.
- **Growth:** first 1M events free; tiers: 1.5M **$140/mo monthly / $100/mo annual**; 2M $259/$185; 3M $378/$270; 5M $613/$438; 8M $952/$680; 10M $1,176/$840; 15M $1,722/$1,230; 20M $2,289/$1,635. Up to 20M events/mo; unlimited seats; 20K replays; 50 active flags; session replay add-ons up to 500K.
- **Enterprise:** custom; up to 1 trillion events; MTU-based plans from ~$20,000/yr (third-party); HIPAA BAA Enterprise only.
- **Compliance:** SOC 2 Type II, ISO 27001, ISO 27701, GDPR; HIPAA BAA Enterprise only.

**Strengths:** Mature product analytics, unlimited seats, transparent Growth pricing up to 20M events, generous free tier (1M events), session replay/flags included at basic levels.

**Caveats:** Analytics-only; no self-host; HIPAA Enterprise-only; autocapture events count toward billing; free plan retention is 2 years despite "unlimited" marketing; feature flags are limited (10 free / 50 Growth).

**Fit for Cadelora:** **Alternative if you want a dedicated analytics tool** with transparent event tiers. Not needed if PostHog covers analytics + flags + replay.

---

### 6.4 Flagsmith — **Alternative for open-source/self-hosted flags**

**Verified facts (https://www.flagsmith.com/pricing, https://www.flagsmith.com/open-source, https://docs.flagsmith.com/support/faq/security-compliance):**
- **Open source:** core feature flags/segments/identities/remote config/multivariate targeting under **BSD-3-Clause**, self-host on Kubernetes/Helm, AWS/GCP/Azure.
- **Free:** 50K requests/mo; 1 team member; 1 project; unlimited flags; additional API calls $50/M (volume discounts).
- **Paid tiers (Start-Up/Scale-Up/Enterprise):** vendor pricing page renders prices via JS and did not expose amounts in text fetch; third-party reports paid plans from **$45/mo**. Overages: Start-Up $7 per 100K requests; Enterprise per contract. Up to 20 team members on Scale-Up at $50–$60/member/mo. **Verify current prices at checkout.**
- **Compliance:** SOC 2 Type II; Enterprise offers HIPAA, ISO 27001, FedRAMP via dedicated single-tenant instance (region chosen); GDPR.
- Status page: https://status.flagsmith.com.

**Strengths:** Truly open-source core with self-host; unlimited flags; cheap entry; good fit if data must stay in Cadelora's VPC or if you want to avoid per-seat flag pricing.

**Caveats:** Smaller ecosystem than LaunchDarkly/Unleash; paid plan pricing is opaque; enterprise governance (audit logs, RBAC, SSO, change requests) is paid; you own operational burden if self-hosting.

**Fit for Cadelora:** **Good exit/self-host option for flags** if PostHog flags become a compliance concern or you need in-VPC flag evaluation. Not needed on day one.

---

### 6.5 Unleash — **Alternative for pure feature flags**

**Verified facts (https://docs.getunleash.io/support/billing, https://docs.getunleash.io/support/oss-comparison):**
- **Open Source:** free; 1 project, 2 environments; no SSO, SCIM, advanced RBAC, change requests, or support SLA. From v8.0.0 source is **AGPLv3**; official Docker images remain **Apache 2.0**; earlier versions Apache 2.0.
- **Pay-as-you-go:** **$75/seat/mo**; Unleash Cloud includes 53M API requests/mo, $5 per additional million; monthly, no minimum term on Cloud; self-hosted PAYG requires 5 seats and annual upfront (minimum ~$4,500/yr).
- **Enterprise:** custom annual contract; cloud/self-hosted/hybrid; traffic agreed in contract; 99.99% uptime on Enterprise (99.9% PAYG Cloud).
- **Compliance:** SOC 2 Type II; FedRAMP/ISO 27001 control mapping documentation; GDPR by design (no PII sent to server).
- No status page verified at `status.getunleash.io` (DNS/HTTP failed in this check); use vendor status link from docs/support.

**Strengths:** Mature open-source flag platform; no per-evaluation billing (only seats + Cloud traffic); self-host/hybrid; clean exit.

**Caveats:** $75/seat/mo is expensive for a small team on Cloud; self-hosted PAYG 5-seat annual minimum; OSS lacks SSO/RBAC/change requests; AGPLv3 source licensing needs legal review if Cadelora modifies and distributes.

**Fit for Cadelora:** **Alternative if pure flags and self-hosting matter**; otherwise PostHog flags are cheaper early, LaunchDarkly is stronger for enterprise governance.

---

### 6.6 LaunchDarkly — **Alternative; enterprise flag standard**

**Verified pricing (https://launchdarkly.com/pricing/):**
- **Developer (Free):** unlimited seats and flags; **5 service connections**; **1K client-side MAU**; 5K AI runs; 5K session replays; 5K errors; 10M trace spans; 10M log lines. If you exceed entitlements, plan converts to read-only.
- **Foundation:** pay-as-you-go above free: **$10/service connection/mo annual ($12 monthly)**; **$8.33 per 1K client-side MAU annual ($10 monthly)**; flags and flag evaluations are not billed; seats unlimited. Example: 10 connections + 2K MAU = $58.33/mo annual ($70 monthly).
- **Enterprise:** custom; HIPAA BAA, EU/FedRAMP instances, advanced governance.
- **Compliance:** SOC 2 Type II, ISO 27001, FedRAMP authorized; HIPAA BAA on Enterprise; US default, EU (AWS Frankfurt) or US Federal on Enterprise (https://launchdarkly.com/security/).
- Status page: https://status.launchdarkly.com.

**Strengths:** Best-in-class enterprise feature management, experimentation, release guardrails, SDKs, audit/governance; server-side Go SDK evaluation is not billed per check; service connections are the main cost driver for backend services.

**Caveats:** Service connections count **every replica, worker, and dev/staging environment** averaged over the month — Cadelora's worker pools/replicas could exceed 5 quickly. Client-side MAU costs apply to console users/end users. HIPAA/EU/FedRAMP only Enterprise. No analytics/session replay depth of PostHog (observability add-ons exist but are secondary).

**Fit for Cadelora:** **Avoid at seed stage; consider at enterprise scale** if buyers demand LaunchDarkly or flag governance/experimentation becomes a product requirement. PostHog flags (1M free requests) are enough early; keep a provider-agnostic flag interface.

---

## 7. Customer support

### 7.1 Plain — **Recommended for API-first/developer support; premium price**

**Verified pricing (https://plain.com/pricing, https://help.plain.com/article/pricing):**
- Pricing changed in **October 2026**; older prices no longer apply.
- **Foundation:** **$45/user/mo billed annually** ($55 monthly); up to 5 member seats; 1,000 AI credits/mo.
- **Horizon:** **$99/user/mo billed annually** ($139 monthly); 3–10 member seats; 2,500 AI credits/mo.
- **Frontier:** custom; annual only.
- **Viewer seats:** free and unlimited on every plan.
- **Trial:** 7 days, no credit card.
- **AI credits:** Customer Agent (formerly Ari) uses 100 credits per resolution; top-ups **$10 per 1,000 credits**; credits roll over; if credits run out, AI features stop and the agent hands the thread to the team.
- **API/webhooks:** GraphQL API; webhook targets with event subscriptions, schema versions, delivery-attempt inspection, and permissions (`webhookTarget:create/edit/delete/read`); TypeScript GraphQL SDK (https://plain.mintlify.app/graphql/webhook-targets). Rate limit: 30 fields/minute on free trial/no paid plan (https://plain.com/docs/graphql/rate-limiting).
- **Compliance:** SOC 2 Type II; GDPR/DPA; EU/UK transfers via SCCs/IDTA; Plain's own blog says EU hosting is a stricter requirement to confirm with them before building around it. Trust center: https://trust.plain.com/.
- Status page: https://status.plain.com.

**Strengths:** API-first support platform built for B2B/developer products; GraphQL API and webhooks are first-class; free viewers; AI agent with clear per-resolution credit economics; Slack integration.

**Caveats:** Expensive per member seat at small teams ($45–$99/user/mo annual); Foundation caps at 5 member seats; AI resolution costs can add up (100 credits/resolution; 1,000 credits = ~10 resolutions on Foundation); EU hosting not guaranteed by default.

**Fit for Cadelora:** **Strong choice once support is a product surface** (API customers, developers, MCP/AI assistant customers) and Cadelora can justify $45+/user/mo. Start with Help Scout Free if budget is tight; switch to Plain when the team needs API-driven workflows and free viewer seats for engineers/PMs.

---

### 7.2 Intercom — **Alternative; scale/AI support, expensive early**

**Verified pricing (https://www.intercom.com/pricing, https://www.intercom.com/help/en/articles/9061614-fin-and-intercom-plans-explained):**
- **Essential:** **$29/seat/mo annual** ($39 monthly).
- **Advanced:** **$85/seat/mo annual** ($99 monthly).
- **Expert:** **$132/seat/mo annual** ($139 monthly).
- **Fin AI Agent:** **$0.99 per outcome** on all plans (chat/email; one outcome per conversation max, refunded if reopened); Fin Voice **$1.99/voice outcome**.
- All plans include free unlimited live chat, support email, in-app chats, banners, tooltips; pay-as-you-go for Fin, email campaigns, SMS, WhatsApp, Phone.
- **Early Stage program:** 93% off for startups <$10M raised and <15 employees (new Intercom customer); Year 1 includes Advanced with 6 full seats, 6 Copilot seats, 20 lite seats, 300 free Fin outcomes/mo + 100 Fin Voice outcomes/mo (steps down in years 2–3).
- **Compliance:** SOC 2 Type II, ISO 27001/27018/27701/42001, HIPAA, GDPR/CCPA; regional hosting US/EU/Australia on contract **Advanced/Expert** only (not Early Stage); data migration between regions requires a new workspace (https://www.intercom.com/security, https://www.intercom.com/help/en/articles/6124430-regional-data-hosting).
- Status page: https://status.intercom.com.

**Strengths:** Best-in-class chat/messenger, AI agent (Fin) with outcome pricing, massive integration ecosystem, regional hosting, enterprise compliance.

**Caveats:** Seat prices are high for a seed team; Fin outcomes add variable cost; regional hosting requires contract + Advanced/Expert; migration between regions is manual/new workspace; features/pricing change frequently.

**Fit for Cadelora:** **Avoid early unless sales-led support volume requires it** or the Early Stage program makes it near-free. Help Scout/Plain are better cost/fit for developer SaaS at seed.

---

### 7.3 Crisp — **Alternative; cheap chat, not enterprise-ready**

**Verified pricing (https://crisp.chat/en/pricing/):**
- **Free:** $0; core chat features; 0 AI credits.
- **Mini:** **$45/mo per workspace**; ~$5 AI credits (~90 automated conversations).
- **Essentials:** **$95/mo**; ~$25 AI credits (~450 conversations).
- **Plus:** **$295/mo**; ~$75 AI credits (~1,350 conversations); additional agents $10/mo.
- **Enterprise:** custom.
- Flat per-workspace pricing (not per seat) on lower plans; channels: website chat, email, Instagram, Messenger, WhatsApp, Telegram, etc. (one of each per workspace unless upgraded).
- **API:** REST API v1 for conversations, contacts, etc. (https://docs.crisp.chat/references/rest-api/v1/).
- **Compliance:** GDPR (French company Crisp IM SAS); **no SOC 2 audit/report** — help center explicitly says Crisp has not undergone a SOC 2 audit and does not provide a SOC 2 report (https://help.crisp.chat/en/article/crisp-compliance-status-with-soc2-1xet2vz/).

**Strengths:** Cheap flat workspace pricing; good chat widget; multi-channel; REST API.

**Caveats:** No SOC 2 report — a hard blocker for many enterprise security reviews; GDPR only; AI credits opaque; fewer B2B/developer workflow features than Plain/Help Scout.

**Fit for Cadelora:** **Avoid for enterprise-ready support.** Only viable as a cheap live-chat widget if security review is not required.

---

### 7.4 Help Scout — **Recommended early default**

**Verified pricing (https://www.helpscout.com/pricing/):**
- **Free:** 5 users; 1 inbox; 1 Docs site.
- **Standard:** **$25/user/mo billed annually** ($30 monthly); up to 25 inboxes? (plan limits; 2 inboxes included, additional $10/mo annual); Docs sites.
- **Plus:** **$45/user/mo annual** ($54 monthly); 5 inboxes; more docs sites.
- **Pro:** **$75/user/mo annual** ($90 monthly); HIPAA compliance; unlimited inboxes; preferred Aircall pricing.
- **AI (Scout):** **$0.75 per resolution** (one resolution per conversation; 3 months free unlimited Envoy resolutions at signup).
- **Compliance:** SOC 2 Type II (Security & Availability); HIPAA with BAA **only on Pro**; GDPR/UK-GDPR/CCPA; API (Inbox API, Docs API, Beacon JS, apps, webhooks) (https://www.helpscout.com/company/legal/security/, https://docs.helpscout.com/article/1140-mailbox-api).
- Status page: https://status.helpscout.com.

**Strengths:** Free for up to 5 users; cheap per seat; clean shared inbox; Docs knowledge base; solid API and integrations; HIPAA path on Pro; low procurement friction.

**Caveats:** HIPAA only on Pro ($75/user/mo annual) and requires BAA + AI healthcare addendum if using AI; free plan limited to 1 inbox/1 Docs site; AI resolution pricing ($0.75) is separate; less "API-first" than Plain.

**Fit for Cadelora:** **Best early-stage default.** Start Free; upgrade to Standard as the team grows; move to Pro when HIPAA/BAA is needed; consider Plain later if API-first workflows become central.

---

## 8. Compliance automation and security tooling

### 8.1 Vanta vs Drata vs Secureframe — **Defer until enterprise demand**

All three are **compliance automation** platforms: they collect evidence, map controls, manage policies, and connect to auditors. They do **not** issue SOC 2 reports; the licensed CPA audit is a separate engagement (commonly $10,000–$50,000 for a first SOC 2 Type II, depending on scope/auditor). All three are quote-only on their own sites; AWS Marketplace listings and Vendr contract data are the best public anchors.

| Vendor | Public price anchors | Typical annual contract (third-party) | Notes |
|---|---|---|---|
| **Vanta** | AWS Marketplace: **Essentials $14,000/yr** (starting, 1–20 employees); Plus $21,500; Professional $23,000; Trust Center module $6,000; TPRM $13,600; Questionnaire Automation $10,000 (144/yr) / $16,000 (288/yr); Customer Trust Management $22,250 | Vendr median ~**$20,000/yr** across 377 purchases; range ~$7,500–$57,000 | Broad integrations, brand recognition, auditor marketplace; Essentials covers one framework (e.g., SOC 2). |
| **Drata** | AWS Marketplace: **Foundation $15,000/yr** (1–50 FTE, one pre-mapped framework); Platform **$25,000/yr** (100 FTE capacity) + **$7,500 per framework** (SOC 2) = **$32,500/yr**; Trust Center module $25,000; Risk Management module $50,000 | Vendr median **$24,869/yr** (236–239 purchases); range $9,415–$68,250 | Engineering-led multi-framework; Foundation is simpler entry; Platform listing adds frameworks/modules separately. |
| **Secureframe** | Pricing page: **Fundamentals starting at $7,500/yr** (one framework); AWS Marketplace: Platform **$7,500** (up to 100 employees) + First Framework **$7,500** = **$15,000/yr** | Vendr median ~**$20,000/yr**; range ~$7,700–$32,600 | Leanest published entry; guided onboarding; Complete/Defense are quote-only; additional frameworks add-ons. |

**Sources:** https://www.vanta.com/pricing, https://aws.amazon.com/marketplace/pp/prodview-5ophamrbfxt44, https://drata.com/pricing, https://secureframe.com/pricing, https://soc2auditors.org/insights/drata-pricing/, https://www.startupyeti.com/startup/vanta-pricing, https://grcmatch.com/articles/compliance-software-pricing, https://tech-insider.org/vanta-vs-drata-vs-secureframe-2026/.

**Recommendation for Cadelora:**
- **Do not buy yet** unless an enterprise deal or SOC 2 commitment is imminent. At Cadelora's price points ($49–$999/mo), a $7.5k–$14k/yr platform plus audit is a major fixed cost.
- When the time comes: get written all-in quotes on the **same scope** (SOC 2 Type II, employee count, frameworks, integrations, auditor, renewal price). Use **Secureframe Fundamentals** as the cost anchor; evaluate **Vanta Essentials** for brand/integrations; choose **Drata** if multi-framework roadmap and engineering-led workflows justify the higher platform/framework pricing.
- Keep policies and evidence exports in Cadelora's own Git/Drive so leaving a compliance vendor does not lose your compliance program.
- Verify whether the vendor's Trust Center/questionnaire modules are included or extra (Vanta/Drata list them separately on AWS Marketplace, while plan pages may bundle some).

### 8.2 Snyk — **Alternative; free/team tier for code/deps/containers**

**Verified pricing (https://snyk.io/plans/):**
- **Free:** $0; **5 projects**; Snyk Open Source (SCA), Snyk Code (SAST), Snyk IaC, Snyk Container; test limits: **200 Open Source, 100 Code, 300 IaC, 100 Container per month**; IDE/CLI/SCM integrations.
- **Team:** starting **$25/mo** (billed monthly; page says "for development teams of up to 10 developers"); 100 projects; **1,000 Code tests/mo**; Jira integration; next-business-day support. Third-party checkout reports a **5-seat minimum (~$125/mo)** and per-contributing-developer pricing — verify at checkout (https://cyberpresso.com/blog/snyk-pricing). Snyk defines contributing developers as those who committed to a private monitored repo in the last 90 days.
- **Enterprise:** prepaid credits **$1 = 1 credit**; per active contributor/day rates: Code 1.0, Open Source 1.0, IaC 0.33, Secrets 0.66, Container 0.33 per monitored image/day, API & Web 3.0 per provisioned target/day; AI pentesting 4,000 credits/assessment; Evo AI capabilities Enterprise-only.
- **Compliance:** SOC 2 Type II, ISO 27001:2022, ISO 27017; GDPR (https://snyk.io/security/).
- Status page: https://status.snyk.io.

**Fit for Cadelora:** Free tier is enough to scan a small Go/EKS repo, but 100 Code tests/month can be consumed quickly if scanning every PR. **Trivy + Dependabot + govulncheck** cover much of the same ground for $0; add Snyk Team only if you want Snyk's SCA/SAST dashboard and IDE experience or an enterprise security review expects it.

### 8.3 Trivy — **Recommended free OSS scanner**

- **Trivy** (Aqua Security) is **Apache-2.0** open source, free; scans container images, filesystems, dependencies, secrets, IaC (Terraform/Kubernetes), and generates SBOMs (https://trivy.dev/).
- No license cost; run in CI (GitHub Actions) and as an EKS admission/registry scan; operational cost is CI minutes and triage.
- **Fit for Cadelora:** **Recommended baseline** for Go binaries, container images, and Kubernetes manifests. Pair with Dependabot for dependency update PRs and `govulncheck` for Go-specific reachability.

### 8.4 Dependabot / GitHub Advanced Security — **Recommended baseline; paid premium only when needed**

**Verified facts (https://docs.github.com/en/code-security/getting-started/github-security-features, https://github.com/security/plans, https://docs.github.com/en/billing/concepts/product-billing/github-advanced-security):**
- Dependency graph and **Dependabot alerts are included in all GitHub plans**; Dependabot security updates and version updates are free features (public repos free; private-repo availability depends on plan/features — verify the current matrix).
- **Premium Dependabot features** (custom auto-triage rules, reachability analysis) and **code scanning/secret scanning on private repos** require **GitHub Code Security ($30/committer/mo)** or **GitHub Secret Protection ($19/committer/mo)**, and require GitHub Team or Enterprise Cloud. Active committers are unique committers to repos with the feature enabled in the last 90 days.
- **Fit for Cadelora:** Enable Dependabot alerts/security updates immediately at $0. Buy GitHub Code Security only if private-repo code scanning/secret scanning is required and Trivy/Snyk/gitleaks don't satisfy the auditor.

### 8.5 Cloudflare WAF + Turnstile — **Recommended edge security**

**Verified pricing/features (https://www.cloudflare.com/plans/, https://developers.cloudflare.com/waf/managed-rules/, https://developers.cloudflare.com/turnstile/plans/):**
- **Cloudflare plans:** Free **$0**; Pro **$20/mo billed annually** ($25 monthly); Business **$200/mo annual** ($250 monthly); Enterprise contract. All plans include unmetered DDoS protection and the **Free Managed Ruleset** for WAF. **Cloudflare Managed Ruleset** and **OWASP Core Ruleset** are available on **Pro/Business/Enterprise**, not Free. Bot Fight Mode is free; Super Bot Fight Mode is included on Pro/Business/Enterprise (without Bot Management add-on); granular Bot Management is Enterprise.
- **Turnstile:** Free plan supports up to **20 widgets**, all widget types, **unlimited challenges** (traffic/verification requests), 10 hostnames per widget; Enterprise unlimited widgets, up to 200 hostnames per widget, any-hostname widget. Turnstile is free for typical Cadelora signup/login/contact forms.
- **Compliance:** Cloudflare has SOC 2 Type II (all plans in scope), ISO 27001:2022, HIPAA support/attestation (https://www.cloudflare.com/trust-hub/compliance-resources/). Status: https://www.cloudflarestatus.com.
- **Fit for Cadelora:** **Recommended.** Put Cloudflare in front of the console/API on AWS/EKS for WAF, DDoS, bot protection, and Turnstile on signup/login/abuse-prone endpoints. Start Free; upgrade to Pro ($20/mo annual) when you need the full Cloudflare Managed Ruleset/OWASP Core Ruleset. Do not treat Cloudflare WAF as a replacement for application-level auth, tenant isolation, rate limits, or Stripe webhook signature verification.

---

## 9. Decision criteria and scoring

For Cadelora's stage, weight the criteria as follows:

| Criterion | Weight | What "good" looks like |
|---|---|---|
| Total cost at Cadelora volume | 25% | Free tier or <$100/mo for observability/errors/analytics; predictable usage pricing; billing limits/alerts |
| Compliance & data residency | 20% | SOC 2 Type II, GDPR DPA, HIPAA BAA where PHI is possible, US/EU region choice, subprocessor list |
| OTel/vendor neutrality & exit | 15% | OTel-native ingest, open formats, export APIs, OSS fallback, no proprietary agent requirement |
| Operational fit (alerting/SLO/UX) | 15% | Good Go/React SDKs, SLO alerts, log search, dashboards-as-code, low on-call burden |
| API/SDK/webhooks & product fit | 15% | First-class API/webhooks, flags/analytics/support workflows that match Cadelora's developer audience |
| AWS/EKS integration | 10% | IRSA, PrivateLink/VPC endpoints, S3 archive, Terraform provider, region availability |

**Scoring summary (qualitative):**

| Option | Cost | Compliance | Exit | Ops fit | API/product | AWS fit | Verdict |
|---|---|---|---|---|---|---|---|
| Grafana Cloud | High | Medium (BAA unclear) | High | High | Medium | High | **Recommended** |
| Better Stack | High | Medium (no HIPAA) | Medium | Medium | Medium | Medium | **Alternative** |
| Axiom | High | High (HIPAA add-on) | Medium | Medium | Medium | Medium | **Alternative (logs at scale)** |
| Datadog | Low | High | Low | High | High | High | **Avoid default** |
| New Relic | Medium | High (Enterprise) | Medium | High | High | High | **Alternative** |
| Sentry | High | High (Business BAA) | High | High | High | Medium | **Recommended (errors)** |
| PostHog | High | Medium (BAA paid packages) | Medium (OSS unsupported) | High | High | Medium | **Recommended (analytics/flags)** |
| Help Scout | High | Medium (HIPAA Pro) | Medium | High | Medium | Medium | **Recommended (support early)** |
| Plain | Medium | High (SOC 2; EU hosting unclear) | Medium | High | High | Medium | **Alternative/upgrade** |
| Vanta/Drata/Secureframe | Low (at seed) | High (as vendors) | Medium | Medium | Medium | Medium | **Defer** |

---

## 10. Illustrative cost scenarios (list prices, 2026-12-17)

Assumptions: small early Cadelora footprint — 5 AWS/EKS hosts (API/scheduler replicas, worker pool, console/edge), 50 GB logs/mo, 50 GB traces/mo, 10k active metric series, 5 engineers, 1M analytics events/mo, 1M flag requests/mo, 5K replays/mo, 50K errors/mo, 2 support seats. Excludes tax, annual commit discounts, egress, and engineering time.

| Vendor stack | Monthly estimate | Notes |
|---|---|---|
| **Grafana Cloud Free + Sentry Team + Better Stack Free + PostHog Free + Help Scout Free + Cloudflare Free** | **~$26–$29/mo** (Sentry Team annual/monthly; everything else $0) | Grafana free covers 10k series, 50 GB logs, 50 GB traces, 14-day retention; Sentry Team covers 50K errors/5M spans/50 replays/5GB logs. |
| **Grafana Cloud Pro ($19) + Sentry Team ($26–29) + Better Stack Free + PostHog Free + Help Scout Free** | **~$45–$48/mo** | Adds 30-day logs/traces and 13-month metrics; still within Grafana included allowances. |
| **Grafana Cloud Pro + Sentry Business ($80–89) + PostHog paid/BAA (quote) + Help Scout Pro ($75/user/mo annual × 2 = $150) + Cloudflare Pro ($20)** | **~$250–$300+/mo** + PostHog paid usage/package | HIPAA/enterprise-ready support chain; compliance platform and audit are separate. |
| **Datadog equivalent (Infra Pro 5 hosts + APM 5 hosts + 50 GB logs + indexed logs 15-day)** | **~$277–$350/mo** before custom metrics/RUM/synthetics | 5 × $15 + 5 × $31 = $230; logs ingest $5; ~25M indexed events × $1.70/M ≈ $42.50; annual pricing. On-demand adds ~20%. |
| **New Relic (100 GB free + 1 full platform user)** | **$0/mo** | Additional full platform users: Standard $99/user beyond first (max 5); 5 full users ≈ $406/mo; core users $49 each. |
| **Better Stack Nano bundle + Sentry Team + PostHog Free + Help Scout Free** | **~$51–$55/mo** (Nano $25–30 + Sentry $26–29) | 40 GB each logs/traces/metrics, 30-day retention; free tier for uptime/status. |
| **Axiom Cloud ($25) + Grafana Cloud Free (metrics/traces) + Sentry Team** | **~$51–$54/mo** | Axiom covers 1 TB ingest/100 GB storage/100 GB-hrs query; useful if logs >50 GB/mo. |

---

## 11. Risks, lock-in, and discrepancies to watch

### Lock-in / exit risks
- **Datadog / New Relic:** proprietary query languages and dashboards; leaving requires rewriting monitors/dashboards and exporting logs/traces; archive rehydration can be costly; annual commits may auto-renew. Use OTel + S3 archive to reduce.
- **Grafana Cloud:** lower lock-in due to OSS core, but region cannot be changed for an existing stack; dashboards/alert rules should be managed as code; export logs/traces before downgrade.
- **Sentry:** open-source SDKs and self-hostable Sentry/GlitchTip reduce lock-in; event schema and issue grouping are proprietary; PII scrubbing rules should be in code.
- **PostHog:** event schema and person model are proprietary; self-host is unsupported for production compliance; export events via API/S3; keep flag keys and analytics event names in a schema doc.
- **LaunchDarkly/Unleash/Flagsmith:** flag model/SDK; wrap flags behind an internal interface so a provider swap is a config change, not a code rewrite; export flag definitions.
- **Plain/Help Scout/Intercom:** support conversations and customer data export via API; keep customer/account source of truth in Cadelora's DB; avoid storing critical knowledge only in the vendor.
- **Compliance platforms:** don't let them become the system of record for policies/evidence; export controls and policies; choose auditor independently.
- **Cloudflare:** WAF rules are Cloudflare-specific; keep equivalent AWS WAF/security-group rules documented; Turnstile site keys are portable but challenge UX may differ.

### Discrepancies found (skeptical notes)
1. **Grafana Cloud HIPAA/BAA:** marketing/trust pages list SOC 2, ISO 27001, GDPR, FedRAMP, but not HIPAA; third-party check says BAA covered-services page 404 and standard terms may bar PHI. Get written confirmation before sending PHI.
2. **Grafana Cloud logs pricing:** "50 GB ingested" free allowance vs billing dimensions processed/written/retained; Adaptive Logs reduces written but not processed; retention charged per 30-day increment on written GB.
3. **Sentry:** pricing page shows $29/$89 monthly; annual is $26/$80 (help center). "HIPAA" appears in the all-plans inclusion line, but BAA is Business/Enterprise only.
4. **Better Stack:** "free for personal use" but includes a real status page/monitors; incident management/on-call is paid per responder; white-label/SSO status pages are $208–$250/mo per page; not HIPAA compliant.
5. **Datadog:** free tier (5 Basic hosts, 1-day retention) is in the FAQ, not the main pricing cards; logs have separate ingest/index/retention meters; annual vs on-demand prices differ.
6. **New Relic:** free ingest stops at 100 GB (not soft overage); free tier includes only one full platform user; HIPAA/FedRAMP require Enterprise + Data Plus.
7. **Honeycomb:** Pro pricing changed July 1, 2026 to $3.00/M events from $1.30 legacy; legacy grace ends Dec 31, 2026. Retention is 60 days for events/logs, 13 months for metrics.
8. **Axiom:** governance page says "clean SOC 2 opinion on the roadmap" while security page claims SOC 2 Type II — request the current report and clarify scope/period. HIPAA BAA is a self-serve add-on.
9. **ClickHouse Cloud:** no perpetual free tier; $300 credits/30 days; compute + storage separate; not a turnkey observability UI.
10. **PostHog:** free plan drops events beyond limits and flags return default quota-limited responses; HIPAA BAA only on Boost/Scale/Enterprise; AI and managed reverse proxy not HIPAA-compliant; self-host officially unsupported.
11. **Mixpanel:** "unlimited data history" marketing vs 2-year retention for projects created since Sept 1, 2025; HIPAA BAA Enterprise only.
12. **Amplitude:** Plus requires a credit card even at $0; BAA only Growth/Enterprise; Free has 1 active experiment.
13. **LaunchDarkly:** Developer plan goes read-only if entitlements are exceeded; Foundation counts every service connection (replicas/workers/envs) and client-side MAU; HIPAA/EU/FedRAMP on Enterprise only.
14. **Plain:** pricing changed October 2026; Foundation caps at 5 member seats; AI credits cost 100 per resolution; EU hosting not guaranteed by default (SCCs/IDTA only).
15. **Intercom:** regional hosting only on contract Advanced/Expert (not Early Stage); migration to a new region requires a new workspace; Fin $0.99/outcome is separate from seats.
16. **Crisp:** explicitly no SOC 2 audit/report.
17. **Help Scout:** HIPAA only on Pro ($75/user/mo annual) and requires BAA; free plan is 5 users/1 inbox/1 Docs site.
18. **Vanta/Drata/Secureframe:** no complete public rate card; AWS Marketplace prices are starting anchors, not quotes; audit separate; renewal pricing unknown.
19. **Snyk:** "$25/month" headline is per contributing developer and likely has a 5-seat minimum (~$125/mo); verify checkout. Free test limits are low for PR-by-PR scanning.
20. **Dependabot/GitHub:** baseline Dependabot alerts are included with GitHub plans; premium Dependabot features/code scanning/secret scanning on private repos require GitHub Code Security ($30/committer/mo) or Secret Protection ($19/committer/mo) and GitHub Team/Enterprise.
21. **Cloudflare:** Free plan only gets the Free Managed Ruleset; Cloudflare Managed Ruleset/OWASP Core Ruleset require Pro ($20/mo annual) or higher. Turnstile Free has 20 widgets and 10 hostnames/widget; Enterprise removes those limits.
22. **Opsgenie:** no new signups since June 4, 2025; end-of-support date differs between Atlassian licensing page (April 5, 2027) and support docs (December 15, 2027). Avoid.

---

## 12. Migration and exit notes

### Observability
- **Keep OTel as the contract.** Cadelora's `otel-collector` should fan out to: (a) primary backend (Grafana Cloud), (b) S3 archive (Parquet/JSONL logs, OTLP traces), and optionally (c) self-hosted Loki/Tempo/Prometheus for disaster recovery.
- Store Prometheus alert rules, Grafana dashboards, and collector config in Git/Terraform. Avoid hand-editing dashboards in the UI.
- Before leaving Grafana Cloud: export dashboards JSON, alert rules, and query logs/traces via API; keep S3 archive. Moving to self-hosted Grafana/Loki/Tempo/Prometheus is straightforward for dashboards/PromQL, but LogQL/TraceQL queries and retention policies must be recreated.
- From Datadog/New Relic: archive logs/traces to S3 first (Datadog archives included; rehydration costs apply), rewrite monitors/dashboards in Grafana, and expect weeks of effort; avoid proprietary agents by using OTel Collector.
- Tag every resource with `tenant_id`/`org_id` only in logs/traces (not high-cardinality Prometheus labels); keep tenant isolation and PII scrubbing in the collector so the backend never sees raw secrets/payloads.

### Error tracking
- Use Sentry SDKs/OTel exception events; keep `beforeSend`/server-side scrubbing rules in code. Export issues/events via Sentry API before migration.
- Self-hosted Sentry or GlitchTip is an exit option; event schema/breadcrumbs may need mapping. Rollbar/Bugsnag migration requires SDK swap and re-establishing release/source-map uploads.

### Status/incident
- Export status page subscribers and incident history via vendor API; keep incident runbooks and on-call schedules in Git/HR docs. Avoid deep automation tied to one vendor's workflow builder.
- For Cadelora's own `/status`, keep the health probe/SLA calculation in Cadelora's Go control plane (already built) so status page vendors are presentation/notification layers, not the source of truth.

### Analytics/flags
- Define an internal `Analytics` interface and `FeatureFlags` interface in the Go/React code; adapters for PostHog/Amplitude/Mixpanel and PostHog/LaunchDarkly/Unleash/Flagsmith.
- Keep event names and property schemas documented in the repo; export events via API/S3 before switching analytics vendors.
- For flags, store flag keys and default values in code/config; export flag definitions/targeting rules from the vendor; avoid vendor-specific experimentation logic in business code.

### Support
- Keep customer/account source of truth in Cadelora's Postgres; support tool is a communication layer. Export conversations/contacts via API (Help Scout Inbox API, Plain GraphQL, Intercom API) before switching.
- Use a neutral support email/domain and knowledge base in Git/Docs so the help desk is replaceable.

### Compliance/security
- Policies and evidence in Cadelora-owned storage; compliance platform connects to sources but is not the system of record. Export control tests/evidence regularly.
- Choose the audit firm independently of the compliance platform; get fee quotes for SOC 2 Type II scope (security, availability, confidentiality; HIPAA add-on if needed).
- Keep IaC scanning (Trivy/Checkov), dependency updates (Dependabot), and WAF/Turnstile config (Terraform) portable.

---

## 13. Final recommendation for Cadelora's stage

### Do this now (early SaaS, pre-SOC 2, AWS/EKS)

1. **Observability:** **Grafana Cloud Free** first; move to **Pro ($19/mo + usage)** when you need 30-day logs/traces and 13-month metrics. Send OTel from the existing collector; archive logs/traces to S3; keep Prometheus alert rules in Git. Do **not** adopt Datadog/New Relic/ClickHouse now.
2. **Error tracking:** **Sentry Team ($26–29/mo)**; keep PII scrubbing rules strict; add Sentry to the Go API/scheduler/worker and React console. Upgrade to **Sentry Business ($80–89/mo)** only when a HIPAA BAA or SAML/SCIM is required.
3. **Uptime/status/incident:** **Better Stack Free** (10 monitors, 1 status page) or **incident.io Basic (free)**; keep Cadelora's `/status` as the in-product SLA page. Add paid on-call only when you have a real rotation; avoid PagerDuty/Opsgenie.
4. **Product analytics/flags:** **PostHog Cloud Free** in the EU or US region matching customer residency; use it for analytics, feature flags, session replay, and a secondary error stream. Put flags behind an internal interface. Set billing limits.
5. **Support:** **Help Scout Free** (5 users, 1 inbox, 1 Docs site); upgrade to Standard ($25/user/mo annual) as volume grows. Evaluate **Plain Foundation ($45/user/mo annual)** when API-first support workflows become a differentiator.
6. **Security/compliance:** **Trivy + Dependabot + Cloudflare Free (WAF Free Managed Ruleset + Turnstile)**; enable GitHub secret scanning/code scanning if available. **Do not buy Vanta/Drata/Secureframe yet**; prepare policies and evidence in Git so onboarding is fast when an enterprise deal requires SOC 2.

**Target run-rate:** ~$26–$48/mo for the core observability/error stack (plus optional $45/mo Plain), with Cloudflare/Trivy/Dependabot/Help Scout/PostHog/Better Stack free tiers. This preserves Cadelora's gross margins at Pro $49/mo.

### Upgrade triggers (enterprise-ready)

- **First HIPAA/BAA customer:** Sentry Business ($80–89/mo); confirm Grafana Cloud BAA in writing or move PHI-adjacent telemetry to Axiom (HIPAA BAA add-on) / self-hosted stack; PostHog Boost/Scale with BAA (quote; disable AI/reverse proxy for PHI); Help Scout Pro ($75/user/mo annual) or Plain with written BAA/EU hosting confirmation; add Cloudflare Pro ($20/mo) for OWASP/Cloudflare managed rulesets; budget Snyk Team if security review requires it.
- **First SOC 2 requirement:** shortlist Secureframe Fundamentals ($7.5k/yr), Vanta Essentials ($14k/yr for 1–20 employees), Drata Foundation ($15k/yr) with written quotes on identical scope; budget $10k–$50k for the audit; choose the auditor independently.
- **Scale (Series A+, multi-region, >50 GB logs/mo or >$500/mo observability):** compare Grafana Cloud Pro usage vs Enterprise/BYOC ($25k/yr commit) vs self-hosted Grafana/Loki/Tempo/Prometheus; consider Axiom for high-volume logs; consider LaunchDarkly/Unleash if flag governance/experimentation becomes an enterprise requirement; only adopt Datadog if a customer/investor mandates and funds it.
- **Support scale:** Plain Horizon/Intercom Advanced when support becomes a revenue motion; keep Help Scout Pro for HIPAA if it remains cheaper.

### Bottom line

**Grafana Cloud + Sentry Team + PostHog Free + Help Scout Free + Better Stack Free/incident.io Basic + Trivy/Dependabot/Cloudflare Free** is the highest-leverage, lowest-cost stack for Cadelora today, with a clear upgrade path to enterprise compliance. The biggest enterprise-readiness gap in the recommended stack is **HIPAA/BAA coverage for observability**: Grafana Cloud does not publicly document a BAA, and Better Stack is explicitly not HIPAA compliant. Resolve that in writing before signing a BAA with a customer, or keep PHI out of telemetry and move to Axiom/self-hosted Grafana/BYOC for PHI-adjacent workloads.

---

## 14. Verification appendix

### Status pages (HTTP 200 verified 2026-12-17)
- Grafana Cloud: https://status.grafana.com
- Datadog: https://status.datadoghq.com
- New Relic: https://status.newrelic.com
- Sentry: https://status.sentry.io
- PostHog: https://status.posthog.com
- Better Stack: https://status.betterstack.com
- Axiom: https://status.axiom.co
- Honeycomb: https://status.honeycomb.io
- ClickHouse Cloud: https://status.clickhouse.com
- Rollbar: https://status.rollbar.com
- Crisp: https://status.crisp.chat
- Secureframe: https://status.secureframe.com
- Atlassian: https://status.atlassian.com
- Plain: https://status.plain.com
- Intercom: https://status.intercom.com
- Help Scout: https://status.helpscout.com
- PagerDuty: https://status.pagerduty.com
- incident.io: https://status.incident.io
- Instatus: https://status.instatus.com
- LaunchDarkly: https://status.launchdarkly.com
- Flagsmith: https://status.flagsmith.com
- Vanta: https://status.vanta.com
- Drata: https://status.drata.com
- Snyk: https://status.snyk.io
- Cloudflare: https://www.cloudflarestatus.com
- Unleash: `https://status.getunleash.io` did not resolve/respond in this check — use the status link in Unleash's docs/support portal.

### Trust / security pages consulted
- Grafana: https://trust.grafana.com/ · https://grafana.com/legal/security-compliance/
- Datadog: https://trust.datadoghq.com/ · https://www.datadoghq.com/privacy/
- New Relic: https://newrelic.com/pricing/ (security/compliance references) · https://docs.newrelic.com/
- Sentry: https://sentry.io/security/ · https://docs.sentry.io/security-legal-pii/security/data-retention-periods/
- PostHog: https://trust.posthog.com/ · https://posthog.com/handbook/company/security
- Better Stack: https://betterstack.com/security
- Axiom: https://axiom.co/security · https://axiom.co/platform/governance
- Honeycomb: https://trust.honeycomb.io/ · https://docs.honeycomb.io/security-compliance/compliance-data-privacy
- ClickHouse: https://clickhouse.com/docs/products/cloud/reference/supported-regions
- Plain: https://trust.plain.com/ · https://www.plain.com/blog/customer-support-security-compliance-b2b-saas
- Intercom: https://www.intercom.com/security · https://www.intercom.com/help/en/articles/6124430-regional-data-hosting
- Help Scout: https://www.helpscout.com/company/legal/security/ · https://docs.helpscout.com/article/330-hipaa
- Crisp: https://help.crisp.chat/en/article/crisp-compliance-status-with-soc2-1xet2vz/
- Rollbar: https://docs.rollbar.com/docs/security
- Bugsnag: https://docs.bugsnag.com/on-premise/ · https://www.bugsnag.com/pricing/
- LaunchDarkly: https://launchdarkly.com/security/
- Flagsmith: https://docs.flagsmith.com/support/faq/security-compliance · https://www.flagsmith.com/open-source
- Unleash: https://docs.getunleash.io/support/oss-comparison · https://docs.getunleash.io/support/billing
- Snyk: https://snyk.io/security/
- Cloudflare: https://www.cloudflare.com/trust-hub/compliance-resources/ · https://developers.cloudflare.com/waf/managed-rules/ · https://developers.cloudflare.com/turnstile/plans/
- Vanta: https://www.vanta.com/pricing · AWS Marketplace listing https://aws.amazon.com/marketplace/pp/prodview-5ophamrbfxt44
- Drata: https://drata.com/pricing · https://soc2auditors.org/insights/drata-pricing/
- Secureframe: https://secureframe.com/pricing · https://getpulsesignal.com/pricing/secureframe

### Key pricing/docs URLs
- Grafana Cloud pricing: https://grafana.com/pricing/ · logs pricing docs: https://grafana.com/docs/grafana-cloud/platform/pricing-and-usage/logs/
- Datadog pricing: https://www.datadoghq.com/pricing/ · price list: https://www.datadoghq.com/pricing/list/
- New Relic pricing: https://newrelic.com/pricing/ · free tier: https://newrelic.com/pricing/free-tier
- Better Stack pricing: https://betterstack.com/pricing
- Axiom pricing: https://axiom.co/pricing · https://axiom.co/pricing/llms.txt
- Honeycomb pricing: https://www.honeycomb.io/pricing · 2026 changes: https://docs.honeycomb.io/get-started/honeycomb/2026-pro-plan-changes
- ClickHouse pricing: https://clickhouse.com/pricing.md
- Sentry pricing: https://sentry.io/pricing/ · annual price help: https://www.sentry.help/en/articles/13964764
- Bugsnag pricing: https://www.bugsnag.com/pricing/
- Rollbar pricing: https://www.rollbar.com/pricing · agent summary: https://www.rollbar.com/pricing-for-agents
- Statuspage pricing: https://www.atlassian.com/software/statuspage/pricing
- Instatus pricing: https://instatus.com/pricing
- incident.io pricing: https://incident.io/pricing
- PagerDuty pricing: https://www.pagerduty.com/pricing/
- Opsgenie licensing: https://www.atlassian.com/licensing/opsgenie
- PostHog pricing: https://posthog.com/pricing · flag pricing: https://posthog.com/docs/billing/what-you-pay-for-per-feature-flag · replay pricing: https://posthog.com/session-replay/pricing · HIPAA: https://posthog.com/docs/privacy/hipaa-compliance
- Amplitude pricing: https://amplitude.com/pricing · Plus: https://amplitude.com/plus · security: https://amplitude.com/security-and-privacy
- Mixpanel pricing: https://mixpanel.com/pricing (tier checks via third-party, Nov–Dec 2026)
- Flagsmith pricing: https://www.flagsmith.com/pricing
- Unleash billing: https://docs.getunleash.io/support/billing
- LaunchDarkly pricing: https://launchdarkly.com/pricing/
- Plain pricing: https://plain.com/pricing · help center: https://help.plain.com/article/pricing
- Intercom pricing: https://www.intercom.com/pricing · plans help: https://www.intercom.com/help/en/articles/9061614-fin-and-intercom-plans-explained
- Crisp pricing: https://crisp.chat/en/pricing/
- Help Scout pricing: https://www.helpscout.com/pricing/
- Snyk plans: https://snyk.io/plans/
- Trivy: https://trivy.dev/
- GitHub security features: https://docs.github.com/en/code-security/getting-started/github-security-features
- Cloudflare plans: https://www.cloudflare.com/plans/ · Turnstile plans: https://developers.cloudflare.com/turnstile/plans/
