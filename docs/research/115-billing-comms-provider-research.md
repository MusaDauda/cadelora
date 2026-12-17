# 115 — Billing, Email, Outbound Webhooks & Notification Providers for Cadelora

**Access date:** 2026-12-17 (all prices, limits and compliance claims below were read on this date unless noted).
**Scope:** payments/billing (Stripe, Paddle, Lemon Squeezy, Chargebee, Recurly, Creem), transactional/lifecycle email (Resend, Postmark, Amazon SES, Mailgun, Loops), outbound webhooks (Svix, Hookdeck, Convoy, Zapier), notification orchestration (Knock, Novu, Courier, OneSignal).
**Method:** direct fetches of live pricing pages, vendor docs, security/trust pages and status pages (curl + text extraction), plus Exa web search via agent-reach for support/trust pages that are JS-gated. Vendor marketing pages and product docs were compared against each other; discrepancies are called out in §9.
**Cadelora context used for fit:** Go control plane (`cadelora-api`), PostgreSQL 18 with RLS, Redis 7, NATS JetStream, MinIO, existing Stripe Checkout/Portal/Tax/webhook runtime + 9-state subscription FSM, existing transactional email outbox with Postmark/SES/Mailpit adapter, `stripe-mock`, multi-tenant console, customer/tenant portal with white-label Enterprise controls, metered `sandbox_usage_addon` SKU (vCPU/GiB seconds, exec calls, storage GiB-seconds, egress bytes), 4 tiers (Free/$49 Pro/$199 Team/$999+ Enterprise), AWS/EKS likely deployment target.

---

## 0. Executive summary

1. **Stay on Stripe for billing.** Cadelora already has the Stripe subscription FSM, webhook reconciliation, Checkout, Portal and Tax integration. Stripe is the only vendor in this set that combines (a) a mature **Meters API** for the `sandbox_usage_addon` metered SKU (included in Billing pricing up to 100M events/month), (b) flat-tier subscriptions + proration + Smart Retries/dunning + Customer Portal + Invoicing, (c) global tax calculation (Tax Basic 0.5% / API 50¢ per registered transaction; Tax Complete from $90/mo on a 1-year contract for registrations/filings), and (d) best-in-class Go SDK/docs/test tooling (test clocks, `stripe-mock`, CLI). The real risks are **fee stacking** (payments 2.9% + $0.30 domestic, +1.5% international cards; Billing 0.7%; Tax 0.5% or $90+/mo; Radar from $10/mo), **the Customer Portal cannot update usage-based subscriptions** (customers can only cancel them), and **Stripe now recommends Metronome for new usage-based billing integrations** (Meters API is "basic", fully supported for existing integrations, 100M events included). Treat Metronome as a future migration option, not a day-1 dependency.
2. **Do not choose Paddle for Cadelora today unless MoR is a hard requirement.** Paddle is 5% + 50¢ per Checkout transaction all-in (tax remittance, fraud, chargebacks, buyer support, monthly payouts), has a separate sandbox, good docs/SDKs (Node, Python, Go, PHP, Ruby), SOC 2 Type II (2025), PCI DSS 4.0.1 and GDPR. But its **usage-based billing is early-access beta and live accounts require a waitlist**; it is a prepaid allowance/balance model (usage events in batches of up to 100, `usage_balance.depleted` webhook, no usage blocking during beta), not the postpaid metered-invoice model Cadelora needs for `sandbox_usage_addon`. Paddle is an **Alternative** (especially for future global B2C/self-serve where tax filing and buyer support are the bottleneck), not the primary.
3. **Avoid Lemon Squeezy entirely.** It closed new sign-ups on 2026-11-16 and **stops processing payments on 2027-03-31** (hard deadline, no extensions). It is migrating users to Stripe Managed Payments. It is a dead end for a new integration.
4. **Avoid Chargebee and Recurly at Cadelora's stage.** Both are capable enterprise subscription suites, but they add a second billing layer and cost: Chargebee Flow is $0 + 0.80% of invoicing volume (or $99 + 0.65%, breakeven $66K/month invoicing volume) on top of your payment gateway, and Recurly starts at $249/mo + 0.9% of billing volume (first $40K/month included), with All-Access requiring a $1M billing-volume minimum. Neither replaces Stripe's payment processing, and both are overkill for early SaaS. Revisit only for complex multi-entity/CPQ/RevRec enterprise deals.
5. **Creem is interesting on price (3.9% + $0.40, MoR, tax in 50+ countries, usage-based billing/credit wallets/custom meters) but not enterprise-ready.** It is a young vendor (founded 2024 per third-party review), and no public SOC 2 Type II / ISO 27001 evidence was found; public compliance disclosures appear limited. Use only for low-risk experiments, not as Cadelora's system of record.
6. **Email: use Resend now for developer/transactional email, with Amazon SES as the enterprise/scale/HIPAA/data-residency tier behind Cadelora's existing email adapter.** Resend is the best DX/price for early stage ($0 for 3K/mo with 100/day; Pro $20/mo for 50K; $0.90/1K overage; React Email, inbound, signed webhooks, 10 req/s per team, batch up to 100). Caveats: **all account data is stored in the US regardless of sending region**, 30-day retention, **not HIPAA compliant and will not sign a BAA**, no ISO 27001. Amazon SES is already in Cadelora's architecture, is HIPAA-eligible (BAA via AWS), SOC/PCI/FedRAMP/GDPR, region-based data residency, and costs $0.16/1K on Essentials (0–10M/mo; $0.14 10–100M; $0.11 >100M) — but it has a sandbox (200 emails/24h, 1/sec) and requires deliverability ops. Postmark is the deliverability-first alternative ($16.50/mo Pro for 10K, $1.30/1K overage; first SOC 2 Type 2 report only Nov 2026; **not HIPAA**). Mailgun is the compliance-first alternative ($35/mo Foundation 50K; SOC 2 Type II, ISO 27001, GDPR, HIPAA BAA). Loops ($49/mo for 5K contacts, unlimited sends) is attractive for lifecycle/marketing email but is contact-priced and less proven as an enterprise transactional system of record.
7. **Outbound webhooks: Svix for fastest managed path, Hookdeck Outpost for the best cost/control path on EKS.** Svix starts free (50K messages/mo, 50 msg/s, 7-day retention) and Basic at $20/mo (50K included, then $0.10/1K; 99.9% SLA; white-label headers); Professional $490/mo adds unbranded portal, static source IPs, 90-day retention, 99.99% SLA; Enterprise adds HIPAA BAA, mTLS/OAuth, on-prem options, 99.999% SLA. Its open-source server is MIT (escape hatch). Hookdeck Outpost is **Apache 2.0** and can be self-hosted on EKS; cloud Starter is $10/M events with the first 50K free (unbranded, OTel, SOC 2, uncapped throughput), Growth $499/mo adds 99.99% SLA, 30-day retention, SSO/SAML/SCIM, HIPAA and multi-region (US/EU/Asia). Both give at-least-once delivery, signing, retries, replay/portal, idempotency and multi-tenant endpoints. **Convoy** is source-available under **Elastic License 2.0** (not OSI open source), free Community self-host but Portal Links/JS transforms/RBAC/white-label are in **Premium $999/mo**; Cloud pricing is not public. **Zapier** is not webhook infrastructure — avoid it for Cadelora's product webhooks; it is only an optional customer-side connector.
8. **Notifications: do not buy a notification platform yet; build a thin in-app/email/webhook notification layer on the existing NATS/Postgres outbox, then adopt Knock or Novu when cross-channel preferences/digests/Slack become a product requirement.** Knock is the strongest product (workflows, preferences, in-app feeds, multi-tenancy, US/EU data residency on every plan, SOC 2 Type 2, HIPAA on Enterprise) but jumps from Free to **$250/mo Starter** (50K messages included, then $0.005 each). Novu is the cost/open-source alternative (MIT core, self-host via K8s/Helm; cloud Free 10K runs, Pro $30/mo 30K runs, Team $250/mo 250K runs; HIPAA BAA only on Enterprise; US/EU regions). Courier is simple per-send ($0.005/send; 10K free; EU datacenter on Business; HIPAA program with BAA advertised) but scales linearly in cost. OneSignal is push-first marketing/engagement tooling; **avoid** for Cadelora's developer notification orchestration.

**Bottom line for Cadelora's stage (early SaaS, enterprise-ready, AWS/EKS likely):** keep Stripe; use Resend now and move critical/enterprise traffic to SES (or Postmark for deliverability-sensitive, non-HIPAA traffic) behind the existing email adapter; use Svix now for outbound webhooks, with Hookdeck Outpost self-hosted/cloud as the cost/compliance alternative; defer notification vendors until needed (then Knock for enterprise UX or Novu for cost/self-host).

---

## 1. Recommendation table

| Category | Vendor | Verdict | One-line reason |
|---|---|---|---|
| Payments / billing | **Stripe** (Billing + Checkout + Tax + Portal + Invoicing + Meters + Radar) | **Recommended** | Only mature stack that covers flat tiers + metered add-on + tax + dunning + portal + best Go SDK/test tooling; already integrated in Cadelora. |
| Payments / billing | Stripe Managed Payments (MoR, 3.5%) | **Alternative** | Same Stripe integration surface, MoR tax/fraud/disputes/24/7 support for 80+ countries; use selectively or if global B2C tax filing becomes the bottleneck. Confirm whether Billing 0.7% stacks. |
| Payments / billing | Paddle (5% + 50¢, MoR) | **Alternative** | Good all-in MoR, but usage-based billing is beta with live waitlist; prepaid allowance model doesn't match postpaid metered add-on yet. |
| Payments / billing | Chargebee (Flow $0 + 0.80% or $99 + 0.65%) | **Avoid at current stage** | Adds a second billing layer + gateway fees; enterprise complexity; revisit for multi-entity/CPQ/RevRec. |
| Payments / billing | Recurly ($249/mo + 0.9%, All-Access $1M minimum) | **Avoid at current stage** | Expensive, enterprise/DTC subscription focus; unnecessary for a 4-tier SaaS with one metered add-on. |
| Payments / billing | Creem (3.9% + $0.40, MoR) | **Avoid for enterprise** / watch | Cheap MoR with usage billing/credit wallets, but young vendor and limited public compliance evidence (no SOC 2/ISO found). |
| Payments / billing | Lemon Squeezy | **Avoid** | Shuts down payments 2027-03-31; no new sign-ups since 2026-11-16. |
| Email | **Resend** | **Recommended (now, transactional)** | Best DX/price ($0 3K/mo; $20/mo 50K; React Email, inbound, signed webhooks); caveats: US-only data storage, no HIPAA/ISO. |
| Email | **Amazon SES** | **Recommended (enterprise/scale)** | HIPAA-eligible with BAA, SOC/PCI/FedRAMP/GDPR, regional residency, $0.16/1K Essentials; requires sandbox exit + deliverability ops. |
| Email | Postmark | **Alternative** | Deliverability-first + inbound/templates; $16.50/mo Pro 10K; first SOC 2 Type 2 only Nov 2026; not HIPAA. |
| Email | Mailgun | **Alternative** | SOC 2 Type II, ISO 27001, GDPR, HIPAA BAA; $35/mo Foundation 50K; more ops/complexity than Resend. |
| Email | Loops | **Alternative (lifecycle/marketing)** | $49/mo 5K contacts unlimited sends; great for product/marketing email; not the enterprise transactional system of record. |
| Outbound webhooks | **Svix** | **Recommended (managed)** | Fastest to production, embeddable portal, MIT OSS fallback, $20/mo Basic (50K msgs, then $0.10/1K), HIPAA/on-prem on Enterprise. |
| Outbound webhooks | **Hookdeck Outpost** (Outpost) | **Recommended (cost/self-host)** | Apache 2.0, self-host on EKS or cloud $10/M events (50K free), Growth $499/mo for SSO/HIPAA/30-day/multi-region; strong multi-tenant portal. |
| Outbound webhooks | Convoy | **Alternative** | Elastic License 2.0 (not OSI); free self-host community, Premium $999/mo for portal/transforms/RBAC/white-label; Cloud pricing not public. |
| Outbound webhooks | Zapier | **Avoid as infrastructure** | iPaaS, not webhook delivery infra (no signing/retry/portal/DLQ guarantees); optional customer-side connector only. |
| Notifications | **Knock** | **Recommended (when orchestration needed)** | Best cross-channel workflow/preferences/in-app feed/multi-tenancy; US/EU residency on all plans; SOC 2 Type 2, HIPAA Enterprise; Starter $250/mo. |
| Notifications | **Novu** | **Alternative / Recommended (cost/self-host)** | MIT core, self-host on K8s, cloud $30/mo Pro 30K runs, $250/mo Team 250K; HIPAA BAA Enterprise only. |
| Notifications | Courier | **Alternative** | Simple per-send ($0.005, 10K free), EU datacenter, HIPAA program with BAA; costs scale linearly. |
| Notifications | OneSignal | **Avoid** | Push/marketing engagement platform, not developer notification orchestration; free push capped at 1K MAU. |

---

## 2. Cadelora context and decision criteria

### 2.1 What Cadelora already has (from repo)

- `cadelora-api` owns Stripe Checkout/Portal/webhooks, `/billing`, 9-state subscription FSM (`cadelora.subscriptions`), raw-body webhook verification, background reconciliation (`UNKNOWN_RECONCILING`), `stripe-mock` for local tests.
- `cadelora.usage_events` + Stripe metered SKU `sandbox_usage_addon` for sandbox vCPU/GiB-seconds, exec calls, storage, egress; `RunBudget` hard caps; provider cost vs billed price margin tracking.
- Transactional email outbox over NATS JetStream with a **Postmark / SES / Mailpit** adapter (no vendor lock-in at the adapter layer).
- Multi-tenant console + RLS; customer/tenant portal with share links, TTL tokens, redaction, audit, white-label Enterprise controls.
- Outbound product webhooks already contemplated (`effect.unknown|resolved`), plus API/MCP/OAuth surfaces.

### 2.2 Evaluation criteria (weighted for Cadelora)

| Criterion | Why it matters | Weight |
|---|---|---|
| Fit for **flat tiers + metered add-on** (postpaid usage, allowances, prepaid credits/top-ups, proration, mid-cycle thresholds) | Core to `sandbox_usage_addon` and worker-minute plans | High |
| Global tax: calculation vs filing/remittance vs MoR; invoices with tax IDs; EU/UK/India | Cadelora targets seed–Series B SaaS/FinTech teams globally; GDPR erasure already in scope | High |
| Compliance: SOC 2 Type II, ISO 27001, HIPAA BAA, GDPR/DPA/DPF, data residency (EU/US) | Enterprise-ready positioning; healthcare/regulated customers later | High |
| API/SDK quality for Go + webhook correctness (signing, retries, idempotency, replay, ordering, test modes) | Cadelora is a Go control plane with its own durability/reconciliation ethos; webhooks are product surface | High |
| Pricing predictability and unit economics at $5K–$100K+ GMV/mo and 50K–5M events/mo | Early-stage margins; sandbox COGS already tracked per run | High |
| Lock-in / exit cost (card data, templates, endpoints, workflows, licenses) | Lemon Squeezy is the cautionary tale; Cadelora must remain provider-agnostic | High |
| Operational burden (self-host vs SaaS) for a small team on AWS/EKS | EKS/Postgres already operated; don't add ops unless it buys residency/cost/control | Medium |
| Vendor viability and roadmap direction | Metronome/Stripe consolidation, LS shutdown, Sinch/Mailgun, ActiveCampaign/Postmark | Medium |
| Deliverability & email ops (IP reputation, DMARC/SPF/DKIM, suppression, inbound, dedicated IPs) | Billing/dunning/security emails are revenue-critical | High |
| Multi-tenant endpoint management, portal, DLQ, replay, rate limits | Cadelora's customers are tenants with their own webhook endpoints | High |

---

## 3. Payments & billing providers

### 3.1 Stripe (Billing, Checkout, Tax, Customer Portal, Invoicing, Meters, Radar, Managed Payments)

**Verified facts (pricing page + docs, 2026-12-17)**

- **Payments:** 2.9% + $0.30 per successful domestic card transaction; **+1.5% for international cards**; $15 dispute fee; refunds do not return original processing/currency-conversion costs. (Source: https://stripe.com/pricing)
- **Billing (subscriptions):** **0.7% of Billing volume** pay-as-you-go, no recurring fee. Pay-monthly option listed at **$620/month for up to $100,000/month Billing volume**, then **0.67%** for additional volume; **$1M+/month** → contact sales (save 11%); custom pricing for high volume. Includes quotes, contracts, multiphase schedules, prebilling, Smart Retries, recovery/retention automations, automatic reminders, Customer Portal, recurring invoices, invoice auto-reconciliation. (Source: https://stripe.com/billing/subscriptions/pricing)
- **Invoicing:** **0.4% per paid invoice** for one-time invoices (100+ payment methods, 135+ currencies). (Source: https://stripe.com/pricing)
- **Usage-based billing / Meters:**
  - Stripe's pricing page: **Metronome is the recommended solution for usage-based billing**; **basic usage-based billing via the Meters API remains available as part of Billing pricing, with up to 100M events/month included**.
  - Docs: "Metronome is now part of Stripe… primary usage-based billing platform and recommended starting point for all new integrations. Basic usage-based billing, built on the Meters API, is a lower-level primitive that remains fully supported for existing integrations." Docs recommend Metronome for new UBB, prepaid credits/burndown, enterprise contracts/commits/ramps, dimensional/composite pricing, real-time usage visibility, high-volume ingestion. Basic UBB has "fuller compatibility with Connect, Checkout, Adaptive Pricing, and Workflows."
  - **Metronome pricing:** $0.04 per 1K ingest events + **0.8% of billing volume**. (Source: https://stripe.com/pricing)
  - **Billing credits / credit grants:** Support article: public preview (from Oct 2024) applied credits did **not** count toward Billing volume charges; **general availability H1 2026: applied credit amounts count toward Billing volume charges** at your Billing rate (e.g., 0.7% of $12,000 applied credits = $84). Funding credits through Stripe Payments/Invoicing still incurs processing/Invoicing fees. This is a real cost change for prepaid/top-up models. (Source: https://support.stripe.com/questions/billing-credits-pricing-understanding-credit-funding-and-applications)
- **Tax:**
  - **Tax Basic:** pay-as-you-go, no recurring fee. **No-code integration** (Billing, Checkout, Invoicing, Payment Links): **0.5% per transaction where you're registered to collect taxes**. **API integration:** **50¢ per transaction where registered** (includes 10 calculation API calls; 5¢ per extra call). Covers tax calculation on 700+ product/service types and collection in 100+ countries.
  - **Tax Complete:** **starting at $90/month**, 1-year contract, tiers **$90 / $430 / $1,000 / $1,500 per month**. Tier quotas (from page): $90 = 2 registrations/yr, 200 transactions/mo, 2,000 calculation API calls/mo, 4 filings/yr; $430 = 4 regs, 1,000 tx, 10K calls, 12 filings; $1,000 = 6 regs, 2,500 tx, 25K calls, 20 filings; $1,500 = 10 regs, 5,000 tx, 50K calls, 32 filings. "Additional fees may apply for registrations and filings outside of the US, or if you exceed your plan's limits." Tax Complete registration services: Stripe provides registration in Canada (federal simplified), EU (non-Union OSS), and US; integrated partners elsewhere.
  - Skeptical note: Tax Basic is **calculation/collection only** — Cadelora remains merchant of record and liable for registration, filing, remittance and audits. Tax Complete is a subscription + quotas, not a flat "all taxes handled" MoR.
- **Customer Portal (included in Billing):** update billing info/tax IDs, payment methods, invoices, cancel, pause, deep links, cancellation deflection, 30+ languages, **portal sessions expire 5 min after issuance / 1h after last activity**. **Limitation:** if a subscription uses **usage-based billing**, the customer **can cancel but cannot update** it in the portal. Cadelora must build in-app plan change/proration UI for metered subscriptions (it already designs a proration preview). (Sources: https://docs.stripe.com/customer-management, https://docs.stripe.com/customer-management#limitations)
- **Radar:** Standard from **$10/month**, Plus from **$14/month**, Pro from **$20/month** (business); platform tiers $20/$44/$70; **Radar Lite** included at no extra charge on standard payments pricing (AI fraud prevention, card-testing prevention, fraud alerts). (Source: https://stripe.com/radar/pricing)
- **Managed Payments (Stripe as merchant of record):** **3.5% per successful transaction**; handles tax collection/remittance in **80+ countries** and 35 product categories (registrations, filings, rule monitoring), fraud, disputes, 24/7 multilingual customer support, payouts; supports a **hybrid approach** (use MoR selectively by region). Marketing claim: payouts up to 4× faster than monthly cycles. Skeptical note: Stripe's pricing page lists 3.5% per successful Managed Payments transaction; it is not explicit whether the Billing 0.7% also stacks for Managed Payments subscriptions — confirm in contract.
- **Webhooks:** up to **16 event destinations**; **live retries up to 3 days with exponential backoff**; **sandbox retries 3 times over a few hours**; manual retries from Dashboard/API; **HMAC `Stripe-Signature` with timestamp** (official libs default 5-min tolerance); raw body required; **duplicates possible** (dedupe on event `id`/object id); **event ordering not guaranteed**; events snapshot state at creation, so retrieve latest object when needed. (Source: https://docs.stripe.com/webhooks)
- **Security/compliance:** PCI Service Provider **Level 1**; **SOC 1 and SOC 2 Type II** reports annually (on request), public **SOC 3** report. (Source: https://docs.stripe.com/security)
- **Data residency:** Stripe Privacy Center describes global processing across US/India data centers for auth/security data, EU contracting entities (Stripe Technology Europe/SPEL, Ireland) and **India payment-system data stored only on servers in India per RBI localization**. No general EU-only data-residency guarantee for all Stripe data was found. Plan DPA/SCCs accordingly. (Source: https://stripe.com/in/legal/privacy-center)
- **Testing:** test clocks simulate subscription lifecycle/trials; sandboxes/test mode; `stripe-mock` already used by Cadelora. (Source: https://docs.stripe.com/billing/testing/test-clocks)

**Pricing summary (2026-12-17)**

| Item | Price |
|---|---|
| Domestic card payments | 2.9% + $0.30 |
| International cards | +1.5% |
| Dispute fee | $15 |
| Billing (subscriptions) | 0.7% of Billing volume PAYG; $620/mo up to $100K/mo volume, then 0.67%; $1M+/mo custom |
| Invoicing (one-time paid invoices) | 0.4% per paid invoice |
| Basic usage-based billing (Meters API) | Included in Billing pricing, up to 100M events/mo |
| Metronome (recommended for new UBB) | $0.04/1K ingest events + 0.8% of billing volume |
| Tax Basic (no-code) | 0.5% per transaction where registered |
| Tax Basic (API) | 50¢ per transaction where registered (incl. 10 calc calls; 5¢ extra) |
| Tax Complete | From $90/mo (1-yr contract); tiers $90/$430/$1,000/$1,500 |
| Radar | Standard from $10/mo; Plus $14/mo; Pro $20/mo; Lite free with standard payments |
| Managed Payments (MoR) | 3.5% per successful transaction |

**Fit for Cadelora:** Excellent. The existing 9-state subscription FSM, raw-body webhook handler, reconciliation loop and `stripe-mock` are aligned with Stripe's at-least-once/duplicate-prone webhook model. Meters API covers `sandbox_usage_addon` without adding Metronome; Billing covers tiers, proration, Smart Retries, invoices and portal. Build the in-app plan-change/proration UI (Portal cannot update UBB subscriptions). Use Stripe Tax Basic now (0.5% no-code or 50¢/tx API) and model Tax Complete when registrations/filings exceed a handful of jurisdictions. Keep the internal entitlement state authoritative (`cadelora.subscriptions`), not Stripe's UI.

**Caveats / lock-in:** Fee stacking (payments + Billing 0.7% + Tax 0.5%/monthly + Radar) can reach ~4–5%+ of revenue; international cards add 1.5%. Applied credit grants count toward Billing volume in GA (H1 2026). Stripe's roadmap pushes new UBB to Metronome (Meters is "basic"/maintenance-mode for new integrations) — watch for future migration pressure. Stored card data is not exportable (PCI); moving PSP requires re-collection or a migration service. Customer Portal has a hard limitation for usage-based subscriptions. Stripe can restrict accounts (standard PSP risk) — maintain reconciliation and dunning.

**Sources:** https://stripe.com/pricing · https://stripe.com/billing/subscriptions/pricing · https://docs.stripe.com/billing/subscriptions/usage-based · https://support.stripe.com/questions/billing-credits-pricing-understanding-credit-funding-and-applications · https://stripe.com/tax/pricing · https://stripe.com/radar/pricing · https://docs.stripe.com/customer-management · https://docs.stripe.com/webhooks · https://docs.stripe.com/security · https://stripe.com/in/legal/privacy-center · https://stripe.com/managed-payments · https://docs.stripe.com/billing/testing/test-clocks · https://status.stripe.com

---

### 3.2 Paddle (Billing, MoR)

**Verified facts (pricing page + developer docs, 2026-12-17)**

- **Model:** Merchant of Record — Paddle is the legal reseller, handles global sales tax/VAT/GST calculation **and remittance/filing**, fraud protection, chargebacks, buyer support, invoicing, subscriptions, checkout. (Sources: https://www.paddle.com/pricing, https://www.paddle.com/legal/gdpr)
- **Pricing:** **5% + 50¢ per Checkout transaction** pay-as-you-go; **no monthly fees, no migration fees, no hidden extras**; custom pricing for high-volume/low-ticket businesses; "no additional cost for managing payments, additional payment methods, migrating subscriptions, and payment-related buyer support." Under-$10 products can contact for bespoke pricing. (Source: https://www.paddle.com/pricing)
- **Usage-based billing (critical caveat):** **early access (beta)**. Docs: "Usage-based billing is in early access (beta)… try it in your sandbox account. To use it in your live account, join the waitlist." Model is **prepaid usage allowances/balances**: define usage balance unit + meter (action), attach allowance to recurring price, report usage events in batches of **up to 100** to `/usage-events` with unique `event_key` and `occurred_at` (idempotent retries), handle `usage_balance.depleted` webhook (Paddle does **not** block usage during beta), offer top-ups. This is not yet a GA postpaid metered-invoice engine. (Source: https://developer.paddle.com/build/usage-based-billing)
- **Subscriptions/portal/proration:** customer portal with magic links, rule-based upgrades/downgrades (upgrades immediate prorated, decreases at renewal), minute-level proration, cancellation flows/surveys, Paddle Retain dunning/recovery. (Source: https://developer.paddle.com/concepts/sell/customer-portal; https://developer.paddle.com/build/subscriptions/customer-portal-upgrades-downgrades)
- **Sandbox:** separate account, credentials, data, dashboard; same APIs; test cards only; no website approval; "Test Mode" watermark; no payouts/statements; **webhook retries: sandbox 3 attempts in ~2 minutes; live up to 60 attempts over ~2 days**; refunds auto-approved every 10 min in sandbox. (Source: https://developer.paddle.com/sdks/sandbox/)
- **Webhooks:** at-least-once; dedupe on `event_id`; separate `event` vs `notification` (`notification_id`); 5-second response timeout; exponential backoff; out-of-order delivery → order by `occurred_at`; delivery logs in dashboard; signature verification. (Sources: https://developer.paddle.com/webhooks/about/how-webhooks-work, https://developer.paddle.com/webhooks/overview)
- **Payouts:** **monthly** schedule — on the 1st, balance over threshold (min **$100**, adjustable to $100K) converts to payout; paid by the 15th; wire transfer or Payoneer; **$15 SWIFT fee for some countries**. This is slower than Stripe's rolling payouts and affects cash flow. (Source: https://www.paddle.com/help/manage/get-paid/when-and-how-do-i-get-paid)
- **SDKs:** official Node.js, Python, Go (`PaddleHQ/paddle-go-sdk/v5`), PHP, Ruby (Pay gem); sandbox; AI/MCP docs; llms.txt. (Source: https://developer.paddle.com/sdks/)
- **Compliance:** SOC 2 Type II (2025 report; trust center also lists PCI DSS 4.0.1, GDPR, CCPA); GDPR as MoR (buyer contracts with Paddle; data passed to seller under legitimate interest/consent); PCI DSS 4.0.1. (Sources: https://trust.paddle.com, https://www.paddle.com/legal/soc-2-compliance, https://www.paddle.com/legal/gdpr)
- **Lock-in/exit:** pricing FAQ: "We don't do any lock-in periods and your data is 100% yours and can be migrated to another provider if needed." Paddle offers migration service (from other providers) and buyer support; leaving Paddle means losing the MoR wrapper and re-establishing merchant/tax obligations; card data stays with Paddle (PCI), so migration to Stripe requires re-collection or a migration service. (Sources: https://www.paddle.com/pricing, https://www.paddle.com/legal/gdpr)

**Pricing summary**

| Item | Price |
|---|---|
| Checkout transaction (all-in MoR) | 5% + 50¢ |
| Monthly fee | $0 |
| Usage-based billing | Beta; prepaid allowances/balances; live waitlist |
| Payouts | Monthly, paid by the 15th; min threshold $100; wire/Payoneer; possible $15 SWIFT fee |

**Fit for Cadelora:** Good as a **future MoR option** if Cadelora expands into global self-serve B2C where VAT/sales-tax filing and buyer support dominate. For the current product (flat tiers + postpaid metered `sandbox_usage_addon`), Paddle's UBB beta and prepaid-balance model are a **poor fit**; adopting Paddle would require re-architecting metered billing around prepaid allowances/top-ups and waiting for live UBB access. Also note 5% + 50¢ is higher headline take rate than Stripe's 2.9% + 30¢ + 0.7% + Tax Basic on domestic US cards, but Paddle includes tax remittance/filing and buyer support, so the comparison flips in multi-jurisdiction B2C.

**Caveats:** UBB beta/waitlist is the deciding constraint; monthly payouts; MoR-branded invoices/receipts and Paddle owns buyer relationship; "5% + 50¢ per Checkout transaction" is charged per transaction (renewals included) — model at your invoice count; Paddle API/product model differs from Stripe (Paddle Billing vs Classic; event/notification split; 5s webhook timeout).

**Sources:** https://www.paddle.com/pricing · https://developer.paddle.com/build/usage-based-billing · https://developer.paddle.com/webhooks/about/how-webhooks-work · https://developer.paddle.com/sdks/sandbox/ · https://developer.paddle.com/sdks/ · https://www.paddle.com/help/manage/get-paid/when-and-how-do-i-get-paid · https://trust.paddle.com · https://www.paddle.com/legal/gdpr · https://status.paddle.com

---

### 3.3 Lemon Squeezy (MoR)

**Verified facts (2026-12-17)**

- **Shutting down:** Lemon Squeezy's blog post dated **2026-11-16**: "As of today, we've closed new store sign-ups, and Lemon Squeezy will stop processing payments on **March 31, 2027**." The deadline will not be extended. Users are directed to **Stripe Managed Payments** (Stripe's MoR product); where Managed Payments isn't available, users must move to another provider. Lemon Squeezy provides a data export guide (customers, orders, subscriptions) and a migration intake form. (Source: https://www.lemonsqueezy.com/blog/saying-goodbye-to-lemon-squeezy)
- **Pricing page (still live):** banner "Lemon Squeezy is no longer accepting new sign-ups and will shut down on March 31, 2027"; ecommerce **5% + 50¢**; no monthly charges. Creem's comparison calculator lists Lemon Squeezy at **7% + 50¢** for international subscriptions with premium cards, illustrating that headline and effective rates differ by sales mix. (Sources: https://www.lemonsqueezy.com/pricing, https://www.creem.io/pricing)
- **Compliance/API:** historical MoR (tax, fraud, subscriptions) but irrelevant for new integrations given shutdown. No reason to evaluate further.

**Fit for Cadelora:** None. **Avoid.** If Cadelora ever had a Lemon Squeezy integration, migration must be complete before **2027-03-31**; budget card re-collection/subscription transfer effort and customer communication.

**Sources:** https://www.lemonsqueezy.com/blog/saying-goodbye-to-lemon-squeezy · https://www.lemonsqueezy.com/pricing

---

### 3.4 Chargebee

**Verified facts (pricing + security pages, 2026-12-17)**

- **Positioning:** enterprise subscription/revenue management layer (billing, invoicing, CPQ, RevRec, growth, receivables) over **40+ payment gateways, 50+ payment methods, 100+ currencies, 150+ countries**; usage-based/hybrid billing, credits, real-time usage limits/alerts, price book, MCP/CLI. Not a merchant of record and not a payment processor itself. (Sources: https://www.chargebee.com/pricing/, https://www.chargebee.com/security/)
- **Pricing (interactive page):** **Flow**: **$0 + 0.80%** of monthly invoicing volume, or **$99 + 0.65%** (crossover shown at **$66K** monthly invoicing volume); includes **100M usage events/month**. **Enterprise**: custom — multi-entity, account hierarchy, contract terms, on-demand discounting, up to **500M usage events/mo**, enterprise access controls (SAML/SCIM/JIT), data export to GCS/S3/Snowflake/BI, higher API/webhook/sandbox/event-stream limits. (Source: https://www.chargebee.com/pricing/)
- **Compliance:** PCI DSS Level 1 (Chargebee Billing), **ISO 27001:2022**, SOC 1 Type II, SOC 2 Type II (annual audits), plus GDPR/HIPAA programs (verify scope for your modules). (Source: https://www.chargebee.com/security/)
- **API/SDK:** REST API, API reference/playground, SDKs, hosted checkout/drop-in, CLI, MCP, Laravel/Next.js helpers. (Source: https://www.chargebee.com/pricing/ navigation/docs links)

**Fit for Cadelora:** Poor at current stage. It would sit **on top of** Stripe or another gateway: you'd pay Stripe processing + Chargebee 0.65–0.80% (or $99/mo) + Stripe Billing 0.7% unless you replace Stripe Billing. Chargebee's strengths (multi-entity, CPQ, RevRec, complex dunning, 40+ gateways) matter at enterprise scale, not for a 4-tier SaaS with one metered SKU. The $0 + 0.80% entry is superficially attractive but is more expensive than Stripe Billing's 0.7% at low volume and adds a second data model/entitlement source.

**Caveats:** Pricing is JS-rendered/interactive; confirm exact overage and gateway fees. Chargebee does not remove tax filing/remittance liability (it integrates tax engines; it is not an MoR). Migration away means migrating catalogs, subscriptions, invoices, entitlements, coupons, dunning state.

**Sources:** https://www.chargebee.com/pricing/ · https://www.chargebee.com/security/ · https://www.chargebee.com/docs/billing/1.0/invoices-credit-notes-and-quotes/invoice-overview

---

### 3.5 Recurly

**Verified facts (2026-12-17)**

- **Positioning:** subscription management/revenue platform for DTC/subscription businesses (Subscriptions, Commerce for Shopify, Engage for churn/retention, RevRec). Not a merchant of record; not usage-based-first.
- **Pricing:** **Starter $249/month + 0.9% of billing volume** (first **$40K of billings included at no charge each month**), 90-day free trial; includes automated global subscription billing, 1 dunning campaign, 10+ payment methods, 20+ gateways, static churn-prevention tools. **All-Access**: requires **$1M billing volume minimum**, "as low as <1% of billing volume, billed annually"; adds AI agents/analytics, multiple dunning campaigns, advanced plans/promotions, payment orchestration, multicurrency, SSO. **All-Access for Shopify**: from 0.65% of billing volume + $0.19/subscription order. **Engage** from $1,600/month (annual); **RevRec** from $850/month (annual). (Source: https://recurly.com/pricing/)
- **Compliance:** security/compliance page and DPA referenced; SOC 2/PCI details should be requested from vendor (not fully extracted on the pricing page). Treat as enterprise-grade but verify.

**Fit for Cadelora:** Poor at current stage. $249/mo minimum + 0.9% of billing volume (after first $40K) is expensive relative to Stripe Billing (0.7%) and adds another platform. Recurly is oriented to DTC subscription commerce, not developer-infrastructure SaaS with metered sandbox add-ons. **Avoid** until enterprise requires features Stripe cannot provide.

**Sources:** https://recurly.com/pricing/ · https://recurly.com/legal/dpa

---

### 3.6 Creem (MoR)

**Verified facts (2026-12-17)**

- **Pricing:** **3.9% + $0.40 per successful transaction**; $0 monthly, $0 setup; fixed fee $0.40 USD. Example: $100 sale → $3.90 + $0.40 = $4.30, net $95.70. **Partner plan** custom pricing (lower fees, dedicated payments support, weekly concierge, card issuing). (Source: https://www.creem.io/pricing)
- **Features:** merchant of record; automatic VAT/GST/sales tax collection/remittance in **50+ countries**; professional invoices; revenue splits/payouts (1st and 15th monthly to bank or crypto wallet); fraud/chargeback protection; **usage-based billing, credit wallets, custom meters**; API, SDKs, CLI, webhooks; multi-currency; stablecoin payouts. (Source: https://www.creem.io/pricing)
- **Compliance:** GDPR DPA and DSA pages; "Data Processing Agreement" and "Data Sharing Agreement" with GDPR Art. 32 security commitments. **No public SOC 2 Type II / ISO 27001 / HIPAA evidence found.** A third-party review (Airframe, Nov 2026) notes Creem was founded in 2024, ~15 FTE, raised $8.1M, and "public disclosures appear limited" for buyers requiring SOC 2 Type II/ISO/pen-test summaries; it also notes Creem doesn't publicly say who its card processor is. Treat as a compliance unknown. (Sources: https://www.creem.io/dpa, https://www.creem.io/dsa, https://www.airframe.ai/product/creem-io/analysis)
- **Payout timing:** 1st and 15th of each month (twice monthly) — better than Paddle's monthly, slower than Stripe.

**Fit for Cadelora:** Price is compelling (3.9% + $0.40 all-in MoR, includes tax in 50+ countries, usage-based billing/credit wallets/custom meters). But for an **enterprise-ready** product, the lack of public SOC 2/ISO evidence and young-vendor risk are disqualifying for system-of-record billing. Consider only for a low-risk side product or experimental MoR channel, with contract/DPA/security review. Also note MoR means Creem owns the buyer relationship and invoices.

**Sources:** https://www.creem.io/pricing · https://www.creem.io/dpa · https://www.creem.io/dsa · https://docs.creem.io/merchant-of-record/what-is · https://www.airframe.ai/product/creem-io/analysis

---

### 3.7 Payments comparison and cost scenarios

| | Stripe Billing | Stripe Managed Payments | Paddle | Creem | Chargebee Flow | Recurly Starter | Lemon Squeezy |
|---|---|---|---|---|---|---|---|
| Model | Merchant + billing/tax add-ons | Stripe as MoR | MoR | MoR | Billing layer (not MoR) | Subscription platform (not MoR) | MoR (shutting down) |
| Headline | 2.9%+30¢; Billing 0.7%; Tax 0.5%/50¢ or $90+/mo | 3.5%/tx | 5%+50¢ | 3.9%+40¢ | $0+0.80% or $99+0.65% | $249/mo+0.9% (first $40K/mo free) | 5%+50¢ |
| Postpaid metered usage | **Yes (Meters API, 100M events/mo incl.)**; Metronome recommended for new | Via Stripe Billing? confirm | **Beta; prepaid balances; live waitlist** | Claims usage-based/credits/meters | Yes (100M events/mo incl.; 500M Enterprise) | Hybrid (not core) | Limited |
| Tax filing/remittance | Tax Complete from $90/mo (1-yr) | Included (80+ countries) | Included | Included (50+ countries) | Not MoR (tax engine integrations) | Not MoR | Included |
| Payouts | Rolling/daily-ish (Stripe) | Stripe payouts | Monthly (by 15th) | 1st & 15th | Via gateway | Via gateway | — |
| Compliance | PCI L1, SOC1/2, SOC3 | Stripe + MoR terms | SOC2 (2025), PCI 4.0.1, GDPR | DPA/GDPR; **no public SOC2/ISO found** | PCI L1, ISO27001, SOC1/2 | Enterprise-grade; verify | — |
| Verdict | **Recommended** | Alternative | Alternative (MoR future) | Avoid enterprise / watch | Avoid at stage | Avoid at stage | **Avoid** |

**Scenario A (early SaaS):** 100 customers, $5,900 GMV/mo, 160 card transactions/mo, all US domestic, all tax-registered.

| Vendor | Calculation | Monthly cost | % of GMV |
|---|---|---|---|
| Stripe (Payments + Billing + Tax Basic) | 2.9%×$5,900 + 160×$0.30 = $219.10; Billing 0.7% = $41.30; Tax Basic 0.5% = $29.50 | **≈ $289.90** | 4.91% |
| Stripe + Tax Complete ($90 tier) | $219.10 + $41.30 + $90 | **≈ $350.40** | 5.94% |
| Stripe Managed Payments (if no Billing stacking) | 3.5%×$5,900 | **$206.50** | 3.50% |
| Paddle | 5%×$5,900 + 160×$0.50 = $295 + $80 | **$375.00** | 6.36% |
| Creem | 3.9%×$5,900 + 160×$0.40 = $230.10 + $64 | **$294.10** | 4.98% |
| Chargebee Flow on top of Stripe Payments | $0 + 0.80%×$5,900 = $47.20 + Stripe payments $219.10 | **≈ $266.30** (no Stripe Billing; + Tax separately) | 4.51% |
| Recurly Starter on top of gateway | $249 + 0.9%×$5,900 = $249 + $53.10 + gateway processing | **≥ $302.10 + processing** | >5.1% + processing |

*Note:* International cards add 1.5% on Stripe (e.g., all-international Scenario A adds $88.50). Paddle/Creem/MoR include tax remittance and buyer support; Stripe Tax Basic does not file/remit. Stripe Managed Payments stacking with Billing is unconfirmed — verify.

**Scenario B (scale/enterprise):** $100,000 GMV/mo, ~1,000 card transactions/mo.

| Vendor | Calculation | Monthly cost | % of GMV |
|---|---|---|---|
| Stripe (Payments + Billing monthly $620 + Tax Basic 0.5%) | 2.9%×$100K + 1,000×$0.30 = $3,200; Billing $620 (up to $100K); Tax Basic $500 | **≈ $4,320** | 4.32% |
| Stripe + Tax Complete ($430 or higher tier depending quotas) | $3,200 + $620 + $430+ | **≈ $4,250–$4,820+** | 4.25–4.82% |
| Stripe Managed Payments | 3.5%×$100K | **$3,500** (if no Billing stacking) | 3.50% |
| Paddle (list; custom negotiable) | 5%×$100K + 1,000×$0.50 = $5,000 + $500 | **$5,500** | 5.50% |
| Creem | 3.9%×$100K + 1,000×$0.40 = $3,900 + $400 | **$4,300** | 4.30% |

At $100K/mo, Paddle's list price is ~$1.2K–$1.8K/mo more than Stripe all-in, but includes tax filing/remittance in all supported jurisdictions and buyer support. The break-even depends on how many jurisdictions you'd otherwise register/file in and the ops/accounting cost of DIY tax compliance.

---

## 4. Email providers

### 4.1 Resend

**Verified facts (pricing + docs + security, 2026-12-17)**

- **Pricing:**
  - **Free $0:** 3,000 emails/mo, **100/day**, 3 domains, 3 inboxes, 1 webhook endpoint, 10,000 automation runs, 30-day data retention, ticket support.
  - **Pro $20/mo:** 50,000 emails/mo, **$0.90 per 1,000 extra**, 10 domains, no daily limit, 5 webhook endpoints, 100 AI credits/mo, additional domains via add-on.
  - **Scale $90/mo:** 100,000 emails/mo, $0.90/1K extra, 1,000 domains, 10 webhook endpoints, dedicated Slack channel, 500 AI credits/mo, SSO via add-on, dedicated IP via add-on.
  - **Enterprise custom:** all Scale features, **99.99% uptime SLA**, personalized migration support, guaranteed response times, dedicated CSM, SSO included, custom usage plan, enterprise rate limits.
  - Add-ons: **+100 domains $20/mo** (Pro/Scale); **dedicated IP $30/mo** (Scale only, customers exceeding 3,000 emails/day; includes warmup/monitoring/autoscale); **SSO $150/mo** (Scale); extra inboxes $1/inbox/mo (emails count toward transactional quota).
  - No annual discounts (monthly only). Pay-as-you-go overages in buckets of 1,000 at plan rate, must be enabled; otherwise you're notified and offered an upgrade.
  - *Skeptical note:* At 100K emails/mo, Pro + 50K overage = $20 + $45 = **$65**, cheaper than Scale at $90; Scale's premium is for domains/webhooks/Slack/dedicated-IP eligibility, not unit price.
- **Limits/features:** API rate limit **10 requests/second per team** (same on every plan; per-team, not per key/domain; 429 on 11th request in a second; can request increase; Batch Email API up to 100 emails per request → up to 1,000 emails/sec effective). Transactional vs marketing: `/emails` counts against transactional quota; `/broadcasts` counts against contacts (unlimited broadcast sends for marketing plans, but only to existing contacts; broadcasts need `{{{RESEND_UNSUBSCRIBE_URL}}}`; API emails need own unsubscribe + List-Unsubscribe headers). **Inbound** emails count toward transactional quota. Open/click tracking per-domain on all plans. React Email; official SDKs; SMTP relay; inbound; schedule/batch; webhooks (all events; signed endpoints); 30-day retention.
- **Regions/data residency:** send from **us-east-1 (N. Virginia), eu-west-1 (Ireland), sa-east-1 (São Paulo), ap-northeast-1 (Tokyo)**. **Docs explicitly state region selection only controls routing/sending, not storage: "All account data, including email metadata, logs, and API records, is stored in the United States regardless of the sending region you select."** If you need EU data residency, Resend is not sufficient. (Source: https://resend.com/docs/dashboard/domains/regions)
- **Compliance:** **SOC 2 Type II** (Vanta/Advantage Partners), **GDPR** compliant, encryption at rest AES-256/TLS, MFA, signed webhooks, API key permissions. **Not HIPAA compliant and cannot sign a BAA**; **no ISO 27001**. (Source: https://resend.com/security)
- **Webhooks:** webhook endpoints (1 free / 5 Pro / 10 Scale / flexible Enterprise), all events, signed endpoints.

**Fit for Cadelora:** Strong for **early-stage transactional email**: low price, excellent developer experience (React Email, SDKs, MCP, inbound), easy SMTP/API integration behind the existing email adapter, signed webhooks for bounce/complaint handling. Use for magic links, receipts, dunning, quota alerts, invitations, webhook-failure notices. Not suitable as the sole provider for **HIPAA** customers or **EU data-residency** commitments (US-only storage), and 30-day retention limits audit/long-term log needs.

**Caveats/lock-in:** US-only data storage; no HIPAA/ISO; shared IPs unless paying for dedicated IP (Scale + >3,000/day); 10 req/s team-wide can bottleneck high-volume bursts unless batching; 30-day retention; overage must be enabled or sends stop at quota; templates in React Email are portable (good), but inbound webhook formats and broadcast/contact model are vendor-specific.

**Sources:** https://resend.com/pricing · https://resend.com/security · https://resend.com/docs/api-reference/rate-limit · https://resend.com/docs/knowledge-base/account-quotas-and-limits · https://resend.com/docs/dashboard/domains/regions · https://resend.com/status

---

### 4.2 Postmark (ActiveCampaign)

**Verified facts (pricing + security + support, 2026-12-17)**

- **Pricing:**
  - **Developer free:** **100 emails/month** (no overages allowed; never expires).
  - **Basic $15/mo:** starts at **10,000 emails/mo**, extra **$1.80/1,000**; 45-day retention, 5 custom domains, unlimited emails/day, analytics; no inbound.
  - **Pro $16.50/mo:** starts at **10,000 emails/mo**, extra **$1.30/1,000**; customizable retention up to 365 days (45-day default), 10 domains, inbound email processing.
  - **Platform $18/mo:** starts at **10,000 emails/mo**, extra **$1.20/1,000**; unlimited custom domains, inbound, up to 365-day retention.
  - Dedicated IPs: **from $50/month**, available to senders at **300,000+ emails/month**. No tier between 100 and 10,000 emails/month.
  - *Skeptical note:* the pricing widget's default header shows "10,000 emails Free $0.00/mo" while the copy says free is 100 emails/month — the slider default, not the free allowance.
- **Features:** transactional message streams separate from marketing/broadcast streams (parallel infrastructure), inbound email processing, templates (Mustachio), bulk API, detailed analytics, DMARC digests, webhooks, SMTP/API, retention up to 365 days on Pro/Platform.
- **Compliance:** **SOC 2 Type 2** — Postmark's first Postmark-specific report published **2026-11-05** (following ActiveCampaign's report; trust center `trust.activecampaign.com`); **GDPR** compliant; **PCI Level 1**; opportunistic TLS. **Not HIPAA-compliant and cannot sign a BAA.** (Sources: https://postmarkapp.com/updates/postmark-has-its-first-soc-2-type-2-report, https://postmarkapp.com/support/article/1041-is-postmark-hipaa-compliant, https://postmarkapp.com/security)
- **Status page:** https://status.postmarkapp.com

**Fit for Cadelora:** Strong **deliverability-first** transactional provider with separate transactional/broadcast streams (good discipline for billing vs marketing), inbound processing, and templates. $16.50–$18/mo for 10K with $1.20–$1.30/1K overage makes 50K ≈ $66–$68.50, 100K ≈ $132–$138. Compared to Resend, Postmark is more expensive at 50K ($66 vs $20) but has a longer track record in transactional deliverability and inbound. **Not for HIPAA customers.** SOC 2 is brand-new (Nov 2026), so enterprise security reviews may prefer a vendor with a longer SOC 2 history.

**Caveats:** no HIPAA/BAA; no ISO 27001 claim found; free tier only 100/mo (not a real production tier); dedicated IPs require 300K+/mo; no tier between 100 and 10K; ActiveCampaign ownership (roadmap coupling with marketing suite).

**Sources:** https://postmarkapp.com/pricing · https://postmarkapp.com/security · https://postmarkapp.com/updates/postmark-has-its-first-soc-2-type-2-report · https://postmarkapp.com/support/article/1041-is-postmark-hipaa-compliant · https://status.postmarkapp.com

---

### 4.3 Amazon SES

**Verified facts (pricing + docs + compliance, 2026-12-17)**

- **Pricing plans (per region, per account):**
  - **Essentials** (0–10M emails/mo): **$0.16 per 1,000 emails**; 10–100M: $0.14/1K; >100M: $0.11/1K; **no monthly fee**.
  - **Pro:** $0.22/1K (0–10M), $0.17/1K (10–100M), $0.12/1K (>100M) **+ $105/month per account per region**; includes Dedicated IPs – Managed, Email Validation, VDM global deliverability.
  - **Enterprise:** $0.23/1K (0–10M), $0.18/1K (10–100M), $0.13/1K (>100M) **+ $500/month per account per region**; adds Global Endpoints, Tenants, VDM global, etc.
  - **À la carte** also exists (example on page: 2M × $0.10/1K = $200 outbound; dedicated IPs managed $15/mo/account + $0.08/1K for 0–10M; standard/BYOIP $24.95/IP/mo; attachments $0.12/GB; Mail Manager inbound $0.15/1K + $0.09/1K incoming chunks; Open Ingress Endpoint $50/mo on Essentials/Pro, included on Enterprise).
  - **Tenants** (isolated containers for identities/configuration/reputation): Pro/Enterprise include **1,000 tenants per account per region**; additional **$0.005/month/tenant**. Enterprise includes 1 Open Ingress Endpoint; 5 domains/12 DIPs/25 seedlist tests; Essentials plan customers can pay $1,250/mo for those.
  - New SES accounts/account-region combinations with no metered SES activity since June 1, 2025 default to **Essentials starting July 21, 2026**; upgrades immediate, downgrades at next billing cycle.
- **Quotas/sandbox:** In sandbox, **200 emails per 24 hours** and **1 email per second**; adjustable after production access request. Max message size 10MB (SES v1 API) / **40MB (v2 API or SMTP)**; 50 recipients per message. Quotas are per AWS Region.
- **Features:** SES API v1/v2, SMTP, AWS SDKs, templates, configuration sets, event destinations (SNS/EventBridge), Virtual Deliverability Manager, dedicated IPs (managed or BYOIP), email validation, inbound via Mail Manager, **Tenants** for multi-tenant isolation, Global Endpoints (multi-region failover) on Enterprise.
- **Compliance:** **HIPAA eligible** (requires AWS BAA before handling ePHI; listed on AWS HIPAA Eligible Services Reference, updated 2026-12-09); third-party audits cover **SOC, PCI, FedRAMP, HIPAA** and more; GDPR; data stays in the AWS Region you choose (regional data residency). (Sources: https://docs.aws.amazon.com/ses/latest/dg/compliance-validation.html, https://aws.amazon.com/compliance/hipaa-eligible-services-reference/)
- **Status:** AWS Health Dashboard / https://status.aws.amazon.com

**Fit for Cadelora:** **Strategic enterprise/scale provider.** Cadelora already lists SES as an email adapter target; AWS/EKS deployment means one cloud, one BAA, regional residency, IAM, and the lowest per-email cost at volume ($0.16/1K Essentials; $0.14/1K above 10M). **Tenants** map naturally to Cadelora's multi-tenant model (isolate sending identities/reputation per tenant; 1,000 included per region on Pro/Enterprise, then $0.005/tenant/mo). Use SES for enterprise/HIPAA/EU-residency traffic and high-volume notifications; keep Resend/Postmark for early DX or deliverability-critical transactional mail if SES deliverability is not yet tuned.

**Caveats:** sandbox (200/day, 1/sec) must be exited before production; deliverability is shared responsibility (SPF/DKIM/DMARC, bounce/complaint handling, warmup); Pro/Enterprise monthly per-region fees ($105/$500) can surprise if you enable them early; inbound Mail Manager has extra per-endpoint/per-message fees; SES has no built-in visual template editor comparable to Resend/Postmark (templates via API/console; you own rendering); configuration/ops burden higher than SaaS email APIs.

**Sources:** https://aws.amazon.com/ses/pricing/ · https://docs.aws.amazon.com/ses/latest/dg/quotas.html · https://docs.aws.amazon.com/ses/latest/dg/compliance-validation.html · https://aws.amazon.com/compliance/hipaa-eligible-services-reference/

---

### 4.4 Mailgun (Sinch)

**Verified facts (pricing + security, 2026-12-17)**

- **Pricing:**
  - **Free $0:** 3,000 emails/mo, **100/day**, 1 custom sending domain, 1 API key, 1-day log retention, 1 inbound route, ticket support.
  - **Basic from $15/mo:** 10,000 emails/mo included, no daily limit, 1 custom domain, 1 API key, 1-day log retention, 5 inbound routes, overage options.
  - **Foundation from $35/mo:** 50,000 emails/mo included, 1,000 custom domains, template builder/API, tracking/analytics/webhooks, 5-day log retention, 1-day message retention, full inbound routing.
  - **Scale from $90/mo:** 100,000 emails/mo included, SAML SSO, 5,000 email validations, dedicated IP pools, send-time optimization, live phone/chat support, 30-day log retention, up to 7-day message retention, scheduled analytics reports.
  - Overage rates tiered (e.g., Foundation 50K $1.30/1K, Foundation 100K $1.10/1K; Scale 100K $1.10/1K, 250K $0.90/1K, 500K $0.75/1K, 1M $0.50/1K, 2.5M $0.40/1K). Dedicated IPs **$59/IP/month**; 1 dedicated IP included with Foundation 100K, Growth and Scale. Free/Basic limited users; paid plans (except free/basic) unlimited users with 5 roles.
- **Features:** REST API + SMTP relay, inbound routing, email validation API/list validation, template builder, tracking/analytics/webhooks, dedicated IP pools, send-time optimization, log/message retention tiers, email testing (Email on Acid), deliverability services.
- **Compliance:** **SOC 2 Type II, ISO/IEC 27001, GDPR**; **HIPAA BAA available** via HIPAA Business Associate Addendum (last revised 2020-11-20; applies to the extent Mailgun meets the Business Associate definition and you purchase covered services); hosted on GCP; AES-256 at rest, TLS/HTTPS, 2FA, SAML, bug bounty, 365-day security log retention. (Sources: https://www.mailgun.com/security/, https://www.mailgun.com/legal/hipaa-baa/)
- **Status:** https://status.mailgun.com

**Fit for Cadelora:** Good **compliance-first alternative** to SES: HIPAA BAA, SOC 2 Type II, ISO 27001, GDPR, inbound routing, template builder, validation, dedicated IPs. At 50K emails/mo Foundation is **$35** (cheaper than Postmark ~$66–$68, more than Resend $20 or SES $8), and Scale $90 covers 100K with SAML SSO and dedicated IP pools. If Cadelora wants a SaaS email vendor that will sign a BAA without going full AWS-native, Mailgun is the strongest option here. Sinch ownership adds corporate complexity; trust center is Sinch-branded (`trust.sinch.com`), not Mailgun-only.

**Caveats:** HIPAA BAA is a legal addendum (not a certification of your configuration; verify covered services and whether you need a signed service order); pricing plan names/thresholds changed (Basic/Foundation/Scale); dedicated IP $59/IP/mo adds up; EU/US processing regions not clearly stated on the pricing page — confirm data residency/region options in DPA; log retention on lower tiers is only 1 day (bad for audit/debug).

**Sources:** https://www.mailgun.com/pricing/ · https://www.mailgun.com/security/ · https://www.mailgun.com/legal/hipaa-baa/ · https://status.mailgun.com

---

### 4.5 Loops

**Verified facts (pricing + docs + trust center, 2026-12-17)**

- **Pricing:** **Free $0:** up to **1,000 subscribed contacts**, **4,000 total marketing + transactional sends per rolling 30 days**, up to **10 emails/sec**, "Powered by Loops" branding. **Growth $49/mo:** up to **5,000 subscribed contacts** (plans from 5K to 1.5M contacts), **unlimited marketing sends and unlimited transactional sends**, up to **1,000 emails/sec**, no Loops branding; unlimited team members, no seat fees; unsubscribed contacts never count. **Enterprise custom:** 1.5M+ contacts, priority support, migration help, custom volumes.
- **Features:** one price for marketing, product, and transactional email; no per-send charges; contact-based pricing. **Transactional API:** create template in Loops editor, call Send transactional email API with template ID, recipient email, data variables; transactional emails do not include unsubscribe link and do not track opens/clicks; can send to any address (not added to Audience unless `addToAudience=true`); separate from marketing contacts. Marketing workflows/campaigns; API/SDK docs.
- **Compliance:** **SOC 2 Type 2** (trust.loops.so; report June 2025–June 2026), **DPA**, **Data Privacy Framework (DPF)** available; security page directs data-residency questions to their team (no explicit multi-region selector found). (Source: https://loops.so/security, https://trust.loops.so/)
- **Status:** https://status.loops.so

**Fit for Cadelora:** Attractive as a **lifecycle/marketing + transactional bundle for early SaaS**: $49/mo with 5K contacts and unlimited sends beats per-email pricing if you send high volumes and have modest contact counts. However, pricing scales with **contacts**, not sends, and transactional templates live in Loops' editor (less code-first than React Email/MJML in your repo); no HIPAA claim; enterprise data-residency/compliance depth is less transparent than SES/Mailgun/Postmark. Use Loops for marketing/product lifecycle (onboarding, trials, newsletters) and keep transactional billing/security mail on Resend/SES/Postmark.

**Caveats:** contact-based pricing can spike as the customer base grows; Free tier only 4K sends/30 days; transactional sends don't track opens/clicks (by design); marketing/transactional separation is less strict than Postmark message streams; no public HIPAA BAA claim found.

**Sources:** https://loops.so/pricing · https://loops.so/docs/transactional · https://loops.so/security · https://trust.loops.so/ · https://status.loops.so

---

### 4.6 Email comparison and cost scenarios

| | Resend | Postmark | Amazon SES | Mailgun | Loops |
|---|---|---|---|---|---|
| Free tier | 3,000/mo (100/day) | 100/mo | None (AWS Free Tier credits; sandbox 200/day) | 3,000/mo (100/day) | 1,000 contacts, 4,000 sends/30d |
| Entry paid | $20/mo 50K | $15/mo 10K Basic; $16.50 Pro; $18 Platform | $0.16/1K Essentials | $15/mo 10K Basic; $35/50K Foundation; $90/100K Scale | $49/mo 5K contacts, unlimited sends |
| 50K/mo cost | $20 | $66–$68.50 | $8 (Essentials); $116 (Pro) | $35 (Foundation) | $49 (if ≤5K contacts) |
| 100K/mo cost | $65 (Pro+overage) or $90 Scale | $132–$138 | $16 (Essentials); $124 (Pro) | $90 (Scale) | $49 (if ≤5K contacts) |
| Rate limit | 10 req/s per team; batch 100 | Unlimited emails/day on paid | Sandbox 1/s; production adjustable | Plan-dependent (not published) | 10/s free, 1,000/s Growth |
| Inbound | Yes (counts as transactional) | Yes (Pro/Platform) | Yes (Mail Manager, extra fees) | Yes (routes by plan) | No (transactional API/marketing) |
| Templates | React Email / HTML | Mustachio templates | SES templates/API | Template builder/API | Loops editor |
| Dedicated IPs | $30/mo add-on (Scale, >3,000/day) | From $50/mo at 300K+/mo | $15/mo/account + $0.08/1K managed; $24.95/IP standard | $59/IP/mo (1 included on higher plans) | Not listed |
| SOC 2 | Type II | Type 2 (first report Nov 2026) | SOC (AWS) | Type II | Type 2 |
| ISO 27001 | No | Not claimed | AWS ISO | Yes | Not claimed |
| HIPAA BAA | **No** | **No** | **Yes (AWS BAA)** | **Yes** | Not found |
| Data residency | Sending regions only; **data stored US** | Not clearly published | Region-based | Not clearly published | Via request |
| Verdict | **Recommended now** | Alternative (deliverability) | **Recommended enterprise/scale** | Alternative (HIPAA SaaS) | Alternative (lifecycle/marketing) |

**Email cost at 500K emails/mo (scale):** Resend Pro $20 + 450K×$0.90/1K = **$425** (or Scale $90 + 400K×$0.90 = $450); Postmark Platform $18 + 490K×$1.20 = **$606**; SES Essentials 500K×$0.16/1K = **$80** (Pro $105 + 500K×$0.22 = $215); Mailgun Scale $90 + 400K×$0.90/1K = **$450**; Loops $49 if contacts ≤5K (unlimited sends; pricing at higher contact tiers needs quote/calculator).

**Deliverability/DMARC notes:** All providers support SPF/DKIM/DMARC authentication; Postmark (DMARC Digests), Resend (deliverability insights), Mailgun (validation, dedicated IP pools), SES (Virtual Deliverability Manager, dedicated IPs). Authentication is Cadelora's responsibility (DNS records per sending domain, DMARC policy/reporting, suppression list handling, bounce/complaint webhooks). For multi-tenant sending, decide whether tenants bring their own domains (Resend domain limits; SES Tenants/identities; Mailgun 1,000 domains on Foundation) — this affects both pricing and reputation isolation.

---

## 5. Outbound webhooks

### 5.1 Svix

**Verified facts (pricing + docs + security, 2026-12-17)**

- **Products:** Svix Dispatch (webhook sending), Svix Stream (data streaming), Svix Ingest (webhook receiving), Svix Portal (embeddable webhook UI), Svix Play (testing).
- **Pricing:**
  - **Free $0:** embeddable webhooks UI, **50 messages/second**, **7-day payload retention**, **up to 50K messages/month**, Dispatch/Stream/Ingest.
  - **Basic from $20/mo:** everything in Free + **99.9% uptime SLA**, **200 messages/second**, **30-day payload retention**, **50K msgs/mo included then $0.0001 per message ($0.10/1K)**, white-label headers. Only attempted messages count; filtered-out messages and retries are free.
  - **Professional from $490/mo:** everything in Basic + **99.99% SLA**, **800 messages/second**, **90-day retention**, **unbranded application portal**, **static source IPs**, object storage endpoints (S3/Azure ABS/GCS), advanced RBAC.
  - **Enterprise custom:** everything in Professional + **99.999% SLA**, 24/7/365 on-call engineer, OIDC/SAML SSO, advanced auth (mTLS, OAuth), Snowflake/Azure/S3 endpoints, OpenTelemetry log streaming, **HIPAA compliance & BAA**, **on-prem options**, high-volume discounts.
- **Delivery semantics/retries:** exponential backoff schedule: **immediately, 5s, 5m, 30m, 2h, 5h, 10h, 10h** (≈27h+ total); **30s response timeout**; non-2xx/3xx treated as failure; receiver can abort retries with header `webhook-delivery: abort-message`; after exhaustion message marked failed and sender gets operational webhook `message.attempt.exhausted`; **endpoint disabled after 5 days of failures** (configurable); **manual retries, "Recover Failed", and "Replay Missing"** via portal or API. **Idempotency-Key** header supported for API requests; app portal uses short-lived magic-link sessions; consumers can inspect/replay.
- **Multi-tenant/portal:** applications (tenants) with per-tenant endpoints, event types/catalog, endpoint secrets, portal access per app; event catalog auto-generated from period-delimited event names; portal CSS injection/custom UI API.
- **Compliance/security:** SOC 2 Type II (annual), HIPAA attestation, PCI-DSS attestation, GDPR/CCPA; customer-chosen region for data locality; AES-256 at rest with HSM-managed keys; TLS 1.2/1.3; weekly backups + PITR; SSO/RBAC/audit logs. (Source: https://www.svix.com/security/)
- **Open source:** `svix/svix-webhooks` on GitHub is **MIT** (~3.5k stars, active 2026-12-17) — a self-hostable escape hatch / community edition.
- **Status:** https://status.svix.com

**Fit for Cadelora:** Best **managed** outbound webhook platform for Cadelora's product webhooks (`job.*`, `attempt.*`, `effect.unknown|resolved`, quota/dunning alerts). Embeddable portal gives tenants self-serve endpoint management, replay and delivery logs without Cadelora building UI. $20/mo Basic covers 50K events and 200 msg/s; pricing scales linearly at $0.10/1K. Enterprise has HIPAA BAA, on-prem, mTLS, 99.999% SLA. The MIT open-source server reduces lock-in.

**Caveats:** Basic is white-label headers only (unbranded portal requires Professional $490/mo); static source IPs require Professional; 30-day retention on Basic (90 on Pro); 200 msg/s on Basic may be limiting for large bursts; data-locality region selection is available (verify per-plan); per-message costs at 5M+ events/mo exceed self-host Outpost.

**Sources:** https://www.svix.com/pricing/ · https://docs.svix.com/retries · https://docs.svix.com/idempotency · https://docs.svix.com/app-portal · https://docs.svix.com/event-types · https://www.svix.com/security/ · https://status.svix.com

---

### 5.2 Hookdeck (Event Gateway + Outpost)

**Verified facts (pricing + docs, 2026-12-17)**

- **Two products:** **Event Gateway** (receive/inbound webhooks and events; routing, filtering, queueing/rate limiting, delivery groups, observability, retries) and **Outpost** (send/outbound webhooks and MCP events; event destinations, tenant management, topics/filters, user portal, operator events, test/CLI).
- **Event Gateway pricing:**
  - **Developer $0:** up to **10,000 events/mo**, 3-day retention, 1 user, SOC 2 compliance.
  - **Team from $39/mo:** everything in Developer + pay-as-you-go, 7-day retention, unlimited users, integrations (Slack, Discord, Teams, PagerDuty, Better Stack, incident.io, Sentry); metered events; includes 10K events and 100K discarded requests/mo; additional discarded requests +$2.50/M.
  - **Growth from $499/mo:** everything in Team + uptime/latency SLAs, 30-day retention, metrics export (Datadog/New Relic/Dynatrace/Prometheus), read-only role, SSO/SAML/SCIM, HIPAA compliance.
  - **Enterprise custom:** premium support/support manager, Slack Connect, custom security/compliance/SLAs/contracts.
  - **Event pricing:** as low as $0.35 per 100K with Enterprise volume pricing; listed PAYG **$1.00 per additional 100K** (i.e., $10/M) on the pricing page; includes **5 events/second throughput per destination** (project throughput; inbound always accepted; delivery above configured throughput is queued, not rejected; no dropping within retention window).
- **Outpost pricing (outbound):**
  - **Self-hosted: always free, Apache 2.0** (works on every cloud, minimal dependencies, community support).
  - **Starter (cloud) pay-as-you-go: $10 per million events; first 50K events free**; uncapped throughput, unlimited seats, 7-day retention, SOC 2 compliance, unbranded experience, OpenTelemetry.
  - **Growth: from $499/mo + $10/M events**; adds 99.99% uptime SLA, 30-day retention, read-only user role, SSO/SAML/SCIM, HIPAA compliance, multi-region (US, EU, Asia).
  - **Enterprise custom:** 99.999% SLA, custom retention, premium support, custom security/compliance/contracts.
  - **Features:** event destinations (webhooks, Hookdeck, AWS SQS/EventBridge/Kinesis/S3, GCP Pub/Sub, Azure Service Bus, RabbitMQ, Apache Kafka, Cloudflare Queues, MCP events); admin UI; custom headers/signatures/user-agent; multi-tenancy; topics; destination filters; manual retries (portal/API); automatic retries; custom retry strategies/exponential backoff; **tenant user portal** (white-label or custom UI); alerts; secret rotation; OTel logging/metrics; static IP add-on +$100; data retention 7/30/custom days; SOC 2 Type 2.
- **Delivery semantics/retries (Outpost docs):** **at-least-once** — consumers should dedupe using event `id` (same as publish `id` when set); Standard Webhooks headers/idempotency; automatic retries with exponential backoff base 2 by default, or custom `RETRY_SCHEDULE`; defaults **MAX_RETRY_LIMIT=10**, **RETRY_INTERVAL_SECONDS=30**; retry delays <10s raised to 10s; events tracked with status and all delivery attempts. (Source: https://hookdeck.com/docs/outpost/features/event-delivery)
- **Open source:** `hookdeck/outpost` is **Apache-2.0** (~1.1k stars, active 2026-12-16).
- **Status:** https://status.hookdeck.com

**Fit for Cadelora:** **Best cost/control option.** Outpost self-hosted on EKS uses Cadelora's own Postgres/infra (data stays in Cadelora's VPC, no per-event fee, Apache 2.0), or cloud Starter at $10/M with 50K free is extremely cheap at Cadelora's early volumes. Growth $499/mo adds SSO/SAML/SCIM, HIPAA, 30-day retention, 99.99% SLA and multi-region (US/EU/Asia) — strong enterprise story. Hookdeck Event Gateway is relevant if Cadelora also wants to **receive** third-party webhooks (e.g., Stripe, GitHub, customer systems) with queueing, rate limiting, filtering and observability. Multi-tenant tenant portal and topics/filters map directly to Cadelora's tenant model. At 5M events/mo, Outpost cloud is ~$49.50 vs Svix ~$515 (Basic) — a 10× cost difference; self-host Outpost is ~$0 + ops.

**Caveats:** Self-hosting Outpost means Cadelora owns uptime/scaling/queue/retention/upgrades (though it's Go/Postgres-friendly and lightweight). Cloud Starter only has 7-day retention and no SSO/HIPAA/multi-region (Growth $499/mo); static IP add-on +$100; tenant portal availability by tier should be confirmed (table lists "Tenant user portal" but tier gating is not explicit in extracted text); Event Gateway and Outpost are separate products/pricing. Retry default 10 attempts/30s base may be shorter than Svix's ~27h schedule — configure `RETRY_SCHEDULE` for billing-critical events.

**Sources:** https://hookdeck.com/pricing/ · https://hookdeck.com/outpost/pricing · https://hookdeck.com/docs/outpost/features/event-delivery · https://status.hookdeck.com · https://github.com/hookdeck/outpost

---

### 5.3 Convoy

**Verified facts (pricing + repo + homepage, 2026-12-17)**

- **Model:** webhook gateway for sending and receiving events; control/data plane architecture on PostgreSQL; advanced endpoint management, signatures/rolling secrets, SSRF prevention, dynamic filtering, endpoint circuit breaking, message broker support.
- **Pricing (self-hosted tab):**
  - **Community $0 forever:** open-source gateway, self-hosted; incoming & outgoing webhooks, automatic retries, message broker support, community support (Slack/GitHub).
  - **Premium $999/month (self-hosted):** adds **Portal Links**, webhook transformation with JS, Google OAuth, webhook catalogue, OpenTelemetry export, role-based access control, advanced webhook retention, endpoint circuit breaking, white-labeling, priority support.
  - **Enterprise custom:** SAML SSO, dedicated support & SLA, on-prem deployment support, custom contracts, solutions engineering, SOC 2 & compliance support.
  - **Cloud:** 14-day free trial (1 project, 1 org, 1 user, 100 events/day; self-host trial 2 projects/1 org/1 user/unlimited events); Cloud plan prices are **not published** on the pricing page ("Try Convoy Cloud"/contact). Free trial / FAQ says pricing is flat with throughput limits, no per-message metering, startup/volume discounts.
- **License:** `frain-dev/convoy` LICENSE is **Elastic License 2.0** (source-available, not OSI open source; restrictions on providing it as a managed service). ~2.9k GitHub stars, active 2026-12-14. "Open-source gateway" marketing should be read as source-available.
- **Compliance claims (homepage):** SOC 2 compliant, GDPR compliant, SSO & SAML, private networking, 99.999% uptime SLA, RBAC. Verify current audit reports in trust process. (Source: https://www.getconvoy.io/)
- **Status:** https://status.getconvoy.io

**Fit for Cadelora:** Technically solid (Go, Postgres, retries, signatures, filtering, circuit breaking, portal links), and self-host Community is free. But **Portal Links, transformations, RBAC, white-labeling, OTel and advanced retention are locked behind $999/mo Premium**, and the Elastic License 2.0 is less permissive than Svix (MIT) or Outpost (Apache 2.0) for a platform that might embed/offer webhook infrastructure. Cloud pricing opacity makes budgeting harder. **Alternative**, not first choice.

**Caveats:** Elastic License 2.0; Premium $999/mo is expensive relative to Svix Professional $490/mo or Outpost Growth $499/mo; Cloud pricing not public; license/feature gating can change.

**Sources:** https://www.getconvoy.io/pricing · https://www.getconvoy.io/ · https://github.com/frain-dev/convoy · https://raw.githubusercontent.com/frain-dev/convoy/main/LICENSE · https://status.getconvoy.io

---

### 5.4 Zapier

**Verified facts (2026-12-17)**

- **Pricing:** Free $0 **100 tasks/mo**; Professional **$19.99/mo 750 tasks**; Team **$69/mo 2,000 tasks**; Enterprise custom; tasks shared across Zaps; tiers scale to millions of tasks.
- **What it is:** no-code iPaaS connecting thousands of apps (triggers/actions, webhooks as one connector type). It is **not** webhook delivery infrastructure: no product-grade endpoint management, signing/secret rotation, retry schedule/SLA guarantees, DLQ/replay, tenant portal, or throughput commitments for Cadelora's own outbound events.
- **Fit for Cadelora:** **Avoid as infrastructure.** Could be offered as an optional customer-side integration (e.g., "send Cadelora events to Zapier") only if there is customer demand; it does not replace Svix/Hookdeck/Convoy. No compliance claims verified beyond Zapier's own trust program.

**Sources:** https://zapier.com/pricing

---

### 5.5 Outbound webhooks comparison and cost scenarios

| | Svix | Hookdeck Outpost | Convoy | Zapier |
|---|---|---|---|---|
| Model | Managed SaaS (+ MIT OSS server) | Managed cloud or **Apache 2.0 self-host** | Self-host or Cloud | iPaaS |
| Free tier | 50K msgs/mo, 50 msg/s, 7-day retention | Self-host free; cloud first 50K events free | Self-host Community free | 100 tasks/mo |
| Entry paid | Basic $20/mo (50K incl., $0.10/1K) | Starter $10/M events (50K free) | Premium $999/mo (self-host) | Professional $19.99/mo |
| 100K events/mo | $25 (Basic) | $0.50 (Starter) | Self-host infra / Cloud quote | n/a |
| 1M events/mo | $115 (Basic) | $9.50 (Starter); $508.50 (Growth) | Self-host infra / Cloud quote | n/a |
| 5M events/mo | $515 (Basic, 200 msg/s) or $985 (Pro, 800 msg/s) | $49.50 (Starter); $548.50 (Growth) | Self-host infra / Cloud quote | n/a |
| Signing | HMAC signatures, secret rotation | Custom headers/signatures, Standard Webhooks, secret rotation | Signatures, rolling secrets | Not product-grade |
| Retries | Immediate, 5s, 5m, 30m, 2h, 5h, 10h, 10h; 30s timeout | Default 10 retries, 30s base exponential; custom schedule | Automatic retries (configurable) | Zapier-level only |
| Portal | Embeddable/unbranded (Pro), replay/recover | Tenant user portal (white-label/custom UI) | Portal Links (Premium only) | No |
| Multi-tenant | Applications, per-tenant endpoints | Multi-tenancy, topics, filters | Projects/orgs; portal links premium | No |
| Compliance | SOC2 Type II, HIPAA attestation, PCI-DSS attestation, GDPR/CCPA; region choice | SOC 2 Type 2; HIPAA + multi-region on Growth; self-host = your compliance | SOC2/GDPR claims; SAML on Enterprise | Zapier trust program |
| Verdict | **Recommended (managed)** | **Recommended (cost/self-host)** | Alternative | Avoid as infra |

*Cost note:* Hookdeck Outpost Starter at 5M events = (5,000,000 − 50,000)/1,000,000 × $10 = $49.50/mo; Growth = $499 + $49.50 = $548.50. Svix Basic at 5M = $20 + (5,000,000 − 50,000) × $0.0001 = $20 + $495 = $515 (but 200 msg/s cap; Professional $490 + $495 = $985 for 800 msg/s, unbranded portal, static IPs, 90-day retention). Verify Svix overage billing details and Hookdeck tier feature gating in contract.

---

## 6. Notifications

### 6.1 Knock

**Verified facts (pricing + docs, 2026-12-17)**

- **Pricing:**
  - **Free $0:** up to **10,000 messages/mo** (a message = one delivery to one user on one channel; bounced/failed not counted), up to **500 guide recipients**, up to **500 agent credits**; unlimited stored profiles, workflows, broadcasts, in-app guides, delivery channels, team members; built-in multi-tenancy.
  - **Starter $250/mo + usage:** **50,000 messages/mo included then $0.005 each**; **2,500 guide recipients then $0.05 each**; 2,000 agent credits then $0.01/credit; remove Knock branding, email client previews, priority email support.
  - **Enterprise custom:** annual agreements, volume discounts, monthly notified-user pricing option, agent credit volume discounts; custom roles/permissions, per-customer branding and preferences, **i18n**, stream observability/analytics export (Datadog/Segment/warehouse), **SAML 2.0 SSO**, **SCIM**, priority support via Slack/email/call, enterprise SLAs, **HIPAA compliance/BAA**.
- **Features:** workflows (unlimited), workflow triggers, cross-channel routing, batching/digests, fetch from HTTP, conditional sending, scheduled workflows, user preferences (channel/category), in-app feeds, non-user recipients (e.g., Slack channel), end-to-end testing, email previews, API/CLI, translations (Enterprise), per-recipient feeds, multi-tenancy, data residency.
- **Data residency:** **US (Ohio, `us`) and EU (Frankfurt, `eu-central-1`)** on **every plan**; account region is chosen at signup and **cannot be moved later**; each region has separate hosts/API/SDK config. (Source: https://docs.knock.app/manage-your-account/data-residency)
- **Compliance:** SOC 2 Type 2, GDPR, CCPA, HIPAA compliant; regular pen tests; logs retained max 1 year; encryption at rest; TLS 1.2 internal. (Source: https://docs.knock.app/developer-tools/security)
- **Self-host:** none (SaaS only).
- **Status:** https://status.knock.app

**Fit for Cadelora:** Best-in-class **notification orchestration** if Cadelora wants user preferences, digests, in-app feeds, Slack/email/webhook routing, per-customer branding, i18n and multi-tenancy without building it. US/EU data residency on all plans is a strong enterprise selling point; HIPAA BAA on Enterprise. However, the jump from Free to **$250/mo Starter** is steep for early SaaS, and 50K messages included then $0.005 each gets expensive at 500K/mo (~$2,500/mo list). For Cadelora's current scope (transactional emails + in-app console + outbound webhooks), Knock is premature unless notification preferences/digests/in-app inbox become a differentiating feature.

**Caveats:** $250/mo minimum paid tier; no self-host; per-message pricing scales linearly; region immutable after signup; workflow/template/preferences model is vendor-specific (exit = rebuild workflows/templates/preferences; API export limited).

**Sources:** https://knock.app/pricing · https://docs.knock.app/developer-tools/security · https://docs.knock.app/manage-your-account/data-residency · https://status.knock.app

---

### 6.2 Novu

**Verified facts (pricing + repo + docs, 2026-12-17)**

- **Pricing (monthly; annual 10% off):**
  - **Free $0:** **10K workflow runs/mo**, every channel, unlimited subscribers, **5 workflows**, **2 environments**, **3 team members**, 24-hour activity feed, 99% uptime SLA.
  - **Pro $30/mo:** **30K workflow runs/mo**, then **$1.20 per 1K extra runs**; 20 workflows, 7-day activity feed, remove Novu branding, advanced email editor, higher rate limits, 99.9% SLA.
  - **Team $250/mo:** **250K workflow runs/mo**, then $1.20/1K extra; 100 workflows, up to 10 environments, unlimited team members, RBAC, 90-day activity feed, **600 RPS trigger limit**, 99.9% SLA.
  - **Enterprise custom:** 5M+ workflow runs/mo (annual billing), SSO/SAML, SCIM provisioning, **HIPAA BAA**, custom SLA, **self-hosted deployment**.
  - Model: "pay for the workflow, not every message in it" — fallback email/SMS/push inside a run cost nothing extra; runs are workflow executions.
- **Features:** every channel on every plan; `<Inbox />` real-time inbox component; `<Preferences />` per-user channel controls; digests and delays; code-first or visual workflows; topics and `<Subscription />`; HTTP step; block email editor; MFA/SSO; **US and EU regions**; 99% SLA Free / 99.9% from Pro.
- **Self-host/open source:** `novuhq/novu` is **MIT** (~40.5k stars, active 2026-12-17); self-host via Kubernetes/Helm; Enterprise Edition supports AWS/GCP/Azure/on-prem, multi-region or fully air-gapped, data never leaves your network. Pricing page lists "self-hosted deployment" as an Enterprise feature; the MIT core can be self-hosted community-style, but supported enterprise self-host is an Enterprise contract.
- **Status:** no public status page found at `status.novu.co` / `novu.co/status` on 2026-12-17 (HTTP 404/000) — ask vendor for status/SLA evidence.
- **Compliance:** SOC 2/GDPR/HIPAA BAA? Pricing page explicitly lists HIPAA BAA on Enterprise; US/EU regions; verify SOC 2 report via vendor trust process (not surfaced on pricing page).

**Fit for Cadelora:** Strong **cost/open-source alternative** to Knock: MIT core, self-host on EKS/K8s, $30/mo Pro for 30K runs (then $1.20/1K), $250/mo Team for 250K runs with RBAC/10 envs/600 RPS. If Cadelora wants notification workflows + in-app inbox with data staying in its VPC, Novu is the best fit. Cloud HIPAA BAA only on Enterprise; supported self-host is Enterprise-gated, so "free self-host" means operating the MIT core yourself.

**Caveats:** extra ops if self-hosting; enterprise features (SSO/SCIM/HIPAA/custom SLA/supported self-host) require Enterprise; run-based pricing can spike with high-frequency notifications; no public status page found; vendor-specific workflow/template model (though MIT license reduces lock-in).

**Sources:** https://novu.co/pricing/ · https://github.com/novuhq/novu · https://raw.githubusercontent.com/novuhq/novu/main/LICENSE

---

### 6.3 Courier

**Verified facts (2026-12-17)**

- **Pricing:**
  - **Developer free:** **10,000 sends/month**, journeys & broadcasts, MCP/CLI/SDKs, SSO via Google/GitHub, email & chat support.
  - **Business: $0.005 per send, pay-as-you-go** — charges for every send including the first 10,000 (e.g., 50,000 sends = $250/mo; 200,000 = $1,000/mo); includes AI translations, AI agent in journeys, device previews for email, **EU data residency**.
  - **Enterprise custom:** volume pricing below $0.005/send, dedicated Slack, observability integrations, RBAC, enterprise SLA, MSA/DPA/BAA/legal review, invoicing.
  - **Send definition:** one template sent to one recipient; delivering by email + SMS + push + Slack + in-app still counts as **one send**; test/custom environment sends count the same as production.
  - Add-on: Device Preview from **$25/month**.
- **Features:** notifications, journeys, broadcasts, digests/batching, multi-tenant support, i18n/AI translations, custom link tracking, observability/data warehouse integrations, log retention 30 days (Developer) / 90 days (Business) / 1 year (Enterprise), MFA, Google/GitHub SSO, custom SSO (Enterprise), RBAC (Enterprise), MCP server, CLI, SDKs.
- **Compliance:** **SOC 2 compliance, GDPR compliance, HIPAA program with BAA** (advertised in plan comparison; verify tier/eligibility in contract — BAA/legal review listed under Enterprise); **EU datacenter** on Business+; 2FA; log retention tiers.
- **Self-host:** none (SaaS).
- **Status:** https://status.courier.com

**Fit for Cadelora:** Simple, channel-agnostic per-send pricing with a generous 10K free tier and EU datacenter on Business. Good if Cadelora wants a single API for email/SMS/push/Slack/in-app and doesn't need Knock-level workflow/preferences sophistication. At 50K sends/mo it is $250/mo (same as Knock Starter's included 50K, but Courier charges from send #1 on Business); at 500K/mo list is $2,500/mo (Enterprise discounts needed). Multi-tenant support and HIPAA BAA are relevant for enterprise.

**Caveats:** per-send costs scale linearly; free 10K then Business charges for all sends (including first 10K); HIPAA BAA plan eligibility must be confirmed; no self-host; less developer-workflow-centric than Knock/Novu (journeys/broadcasts focus).

**Sources:** https://www.courier.com/pricing/ · https://status.courier.com

---

### 6.4 OneSignal

**Verified facts (2026-12-17)**

- **Pricing:** **Free $0**; **Growth from $19/mo**; **Professional custom**; **Enterprise custom**.
  - Free: **Email 10,000 sends/month**; mobile push up to **1,000 monthly active users** (then Growth $0.012/MAU); web push max 10,000 subscribers per send (Growth $0.004/subscriber); SMS/RCS available (purchasable); **3 active journeys** (5 Growth, 20 Professional, unlimited Enterprise); 6 audience segments; 6 data tags; no custom events/message event retention.
  - Growth: **20,000 free email sends/month, then $1.50/1,000 sends**; mobile push **$0.012/MAU**; web push **$0.004/subscriber**; 5 journeys; 10 segments; 10 tags; 30-day event retention; 30+ core integrations.
  - Professional: volume discounts, 20 journeys, 20 segments, 100 tags, 60-day retention, advanced marketing/analytics/experiments, advanced permissions.
  - Enterprise: unlimited personalization, reporting history, security & compliance features, custom SLA.
- **Positioning:** push-first customer engagement/messaging platform (mobile push, web push, email, SMS/RCS, in-app messages, journeys, segments, analytics). Not a developer notification orchestration/workflow product like Knock/Novu; no self-host; no per-message webhook/API-first workflow engine as core.
- **Compliance:** pricing page lists "Security & compliance" only under Enterprise; no SOC 2/HIPAA/GDPR claims visible on the pricing page — verify via trust center if considered.
- **Status:** https://status.onesignal.com

**Fit for Cadelora:** **Avoid** for Cadelora's notification needs. Cadelora's notifications are developer/product events (job failed, quota thresholds, invoice/dunning, approval, webhook failures) delivered via email, in-app, Slack, and webhooks — not mobile push marketing journeys. OneSignal's free mobile push cap (1K MAU) and pricing model don't fit a B2B developer tool.

**Sources:** https://onesignal.com/pricing · https://status.onesignal.com

---

### 6.5 Notifications comparison and cost scenarios

| | Knock | Novu | Courier | OneSignal |
|---|---|---|---|---|
| Free tier | 10K msgs/mo, 500 guide recipients | 10K runs/mo, 5 workflows, 2 envs | 10K sends/mo | 10K emails/mo; 1K mobile MAU |
| Entry paid | $250/mo Starter (50K msgs) | $30/mo Pro (30K runs) | $0.005/send PAYG | From $19/mo Growth |
| 50K sends/mo | $250 | $54 (Pro $30 + 20K×$1.20/1K) | $250 | Email: $19 + 30K×$1.50/1K = $64 (not workflow orchestration) |
| 500K sends/mo | $250 + 450K×$0.005 = $2,500 (or Enterprise) | Team $250 + 250K×$1.20/1K = $550 (or Enterprise) | $2,500 (Enterprise discount) | Quote |
| Channels | Email, SMS, push, Slack, in-app feeds, webhooks | Email, SMS, push, chat, in-app `<Inbox />`, HTTP step | Email, SMS, push, Slack, in-app | Mobile/web push, email, SMS/RCS, in-app |
| Preferences/digests | Yes (strong) | Yes | Digests/batching | Journeys/segments (marketing-oriented) |
| Multi-tenancy | Built-in | Yes (topics/tenants) | Yes | Audiences/segments |
| Data residency | US/EU on all plans (region immutable) | US/EU regions | EU datacenter (Business+) | Not stated |
| Self-host | No | MIT core; supported self-host Enterprise | No | No |
| Compliance | SOC 2 Type 2, GDPR, CCPA, HIPAA (Enterprise BAA) | HIPAA BAA Enterprise; verify SOC 2 | SOC 2, GDPR, HIPAA program with BAA (verify tier) | Security/compliance only listed on Enterprise |
| Verdict | **Recommended when orchestration needed** | **Alternative / recommended cost/self-host** | Alternative | Avoid |

**Recommendation for Cadelora notifications:** Build the first version in-house on the existing **NATS JetStream transactional outbox + Postgres** (event types, per-org/user preferences, email via Resend/SES, in-app feed in console, Slack/webhook delivery). This is consistent with Cadelora's "durable orchestration" identity and avoids a $250/mo+ vendor before product-market fit. When you need digest scheduling, cross-channel fallback, user preference center, i18n, per-customer branding and an embeddable in-app inbox, evaluate **Knock** (best UX/enterprise/compliance, US/EU residency) vs **Novu** (cheaper, MIT self-host, more ops). Keep notification event names and preference schema in Cadelora's own DB so a future vendor is swappable.

---

## 7. Cross-cutting risks and lock-in

### 7.1 Payments

| Risk | Detail | Mitigation |
|---|---|---|
| Fee stacking / effective take rate | Stripe payments 2.9%+$0.30 (+1.5% intl) + Billing 0.7% + Tax Basic 0.5% (or $90+/mo) + Radar from $10/mo; at $100K GMV all-in ≈4.3–4.8%; credit-grant applications now count toward Billing volume (GA H1 2026) | Model effective take rate per plan; prefer Tax Complete once filing/registration ops exceed $90+/mo; avoid unnecessary credit grants or price them in; negotiate volume pricing at $100K+/mo |
| Stripe UBB roadmap | Docs: Metronome is primary for new UBB; Meters API "basic", fully supported for existing; 100M events/mo included | Stay on Meters for now (fits `sandbox_usage_addon`), keep usage event schema provider-agnostic (`cadelora.usage_events`), monitor Metronome migration docs; don't couple entitlement logic to Stripe meter internals |
| Portal limitation | Customers cannot update subscriptions that use usage-based billing in Stripe Customer Portal (cancel only) | Build in-app plan change/proration preview + API-driven subscription updates (Cadelora already designs this); use Portal for payment methods/invoices/cancel |
| Tax liability | Tax Basic calculates/collects only; Cadelora remains merchant liable for registrations/filings/remittances; Tax Complete covers limited registration services (US, Canada federal simplified, EU non-Union OSS; partners elsewhere) and quotas; extra fees outside US | Track economic nexus thresholds; budget Tax Complete or a tax advisor; store tax IDs/invoices; keep Stripe Tax as calculation source but not legal advice |
| MoR dependency (Paddle/Creem/LS) | MoR owns buyer contract, invoices, support, tax; card data not portable; payout timing (Paddle monthly; Creem 1st/15th); Paddle UBB beta | If MoR chosen, negotiate exit/data-export terms; keep product entitlements in own DB; plan re-collection/migration; avoid LS (hard shutdown); treat Creem as non-enterprise |
| Vendor account risk | PSP holds/freezes, KYC changes, pricing changes | Reconciliation loop (already in Cadelora), webhook idempotency, dunning/grace states, backup PSP evaluation (Paddle/Stripe Managed Payments), legal review of MSA/DPA |
| Data residency | Stripe processes globally; India payment data localized; no general EU-only residency guarantee found | For EU-residency-sensitive customers, document Stripe subprocessors/DPA/SCCs; consider regional entity/Stripe EU contracting; don't promise EU-only storage without contract |

### 7.2 Email

| Risk | Detail | Mitigation |
|---|---|---|
| Deliverability/reputation | Shared IPs; domain auth (SPF/DKIM/DMARC) is customer responsibility; sandbox/quota limits (SES 200/day, 1/s) | Warm up domains; monitor bounce/complaint webhooks; dedicated IPs when volume justifies; use separate subdomains for transactional vs marketing; keep SES/Postmark/Resend adapter swappable |
| Compliance gaps | Resend: no HIPAA/BAA, no ISO 27001, US-only data storage; Postmark: no HIPAA/BAA, SOC 2 only since Nov 2026; Loops: no public HIPAA claim | Route HIPAA/enterprise-regulated traffic to SES (AWS BAA) or Mailgun (BAA); don't promise EU residency on Resend; verify DPAs/subprocessors |
| Rate limits/quotas | Resend 10 req/s per team (all plans), 100/day free, overage must be enabled; Postmark no tier 100–10K; SES sandbox; Mailgun 100/day free | Batch sends (Resend Batch up to 100), queue/outbox (already NATS), enable overage or alerts, request quota increases early |
| Template/vendor lock-in | React Email (Resend) is portable; Loops templates live in Loops editor; Postmark Mustachio templates are Postmark-specific; SES templates API-specific | Store email templates as code (React Email/MJML) in repo where possible; keep HTML/text fallbacks; use provider templates only for non-critical mail |
| Data retention | Resend 30 days; Mailgun Basic 1 day; Postmark 45 days default (up to 365 on Pro/Platform) | Export delivery logs/events to Cadelora's own store if audit requires; don't rely on vendor logs for compliance evidence |
| Multi-tenant domains | Resend domain limits (3 free/10 Pro/1,000 Scale; add-on 100 for $20/mo); SES Tenants/identities; Mailgun 1,000 domains on Foundation | Decide tenant-owned vs Cadelora-owned sending domains; isolate reputation per tenant; budget domain add-ons |

### 7.3 Outbound webhooks

| Risk | Detail | Mitigation |
|---|---|---|
| Delivery guarantees | All are at-least-once; duplicates/out-of-order possible; receivers must dedupe | Use stable event IDs + idempotency keys; document ordering caveats; retries + DLQ; provide replay in portal; sign with HMAC/Standard Webhooks and rotate secrets |
| Lock-in | Svix/Hookdeck hosted hold endpoint configs/secrets/logs; Convoy Premium features gated; license restrictions (Convoy Elastic License 2.0) | Abstract `WebhookDispatcher` interface; keep event schema/domain events in Cadelora (CloudEvents/Standard Webhooks); prefer MIT/Apache-2.0 components (Svix OSS, Outpost) for exit; export endpoint configs where API allows |
| Cost at scale | Svix $0.10/1K; Hookdeck Outpost $10/M; Convoy Premium $999/mo; self-host ops cost | Model at 1M/5M/50M events; Outpost self-host on EKS is cheapest at high volume; Svix Basic is cheap early but 200 msg/s cap |
| Ops burden | Self-hosting Outpost/Convoy means owning uptime, scaling, queue, DB, upgrades | Use managed Svix early; move to Outpost self-host when volume/compliance justifies; run in same EKS/Postgres with observability/SLOs |
| Multi-tenant portal | Tenants need endpoint management, replay, logs; white-labeling often paid tier | Svix Professional ($490) for unbranded portal; Hookdeck Growth ($499) for SSO/HIPAA/multi-region; Convoy Premium ($999) for Portal Links |

### 7.4 Notifications

| Risk | Detail | Mitigation |
|---|---|---|
| Premature cost | Knock paid starts at $250/mo; Novu Team $250/mo; Courier $250/mo at 50K sends | Build thin in-app/email/webhook notifications in-house first; adopt vendor when preferences/digests/inbox are product requirements |
| Lock-in | Workflows/templates/preferences/vendor-specific SDKs | Keep event taxonomy, user preferences and channel routing rules in Cadelora DB; choose MIT/self-hostable Novu if lock-in is a concern; avoid proprietary inbox components without abstraction |
| Compliance/residency | Knock US/EU on all plans (immutable region); Novu US/EU, HIPAA Enterprise; Courier EU datacenter Business+, HIPAA BAA program; OneSignal unclear | Pick region at account creation; confirm BAA/SOC 2 scope; keep PII out of notification payloads where possible; retention/log policy |
| Vendor viability | OneSignal push-first; Courier/Novu/Knock all venture-backed SaaS | Prefer vendors with public status/trust pages; Novu MIT provides self-host fallback |

---

## 8. Migration and exit notes

### 8.1 Payments

- **Stripe → another PSP/MoR:**
  - **Data export:** customers, subscriptions, invoices, credit notes, prices/products, coupons, tax IDs via API and Dashboard exports. Stripe Data Export custom plans charge $0.03/1K standard / $0.05/1K premium (pricing page footnote) — check before relying on bulk export.
  - **Card data cannot be exported (PCI).** Migration requires customer re-entry, network tokens/account updater support, or a PSP migration service. Paddle offers migration service; Stripe Managed Payments migration from Lemon Squeezy has an intake form.
  - **State:** export `cadelora.subscriptions`, entitlements, usage events and invoice history from Cadelora's own DB (source of truth), not just Stripe. Keep external IDs mapped.
  - **Webhooks:** decommission Stripe endpoints after cutover; keep a reconciliation window; re-point Checkout/Portal links.
- **Paddle → Stripe (or vice versa):** Paddle pricing FAQ says data is 100% yours and migratable; use API/reports for customers/transactions/subscriptions. Buyer/card data stays with Paddle as MoR; switching to Stripe requires new checkout/consent and possibly card re-collection. Paddle's event/notification model (event_id vs notification_id, 5s timeout) differs from Stripe's; rewrite webhook handler.
- **Chargebee/Recurly:** they sit over gateways; if gateway tokens stay with the same PSP, cards may not need re-collection, but catalogs, subscriptions, invoices, coupons, dunning, entitlements, and webhook configs must be migrated. Export via API/reports; plan a parallel-run period.
- **Lemon Squeezy:** must exit before **2027-03-31**; use LS export guide (customers, orders, subscriptions) and migration intake form; move to Stripe Managed Payments where available or another MoR/PSP; communicate to subscribers and re-collect cards where required.
- **Creem:** export via API/webhooks; MoR buyer records held by Creem; leaving means re-establishing merchant/tax obligations; no public evidence of bulk migration tooling.

**Design guardrail for Cadelora:** keep `cadelora.subscriptions`/entitlements authoritative; wrap provider calls behind a `BillingProvider` interface; store provider price/product IDs as external references; never hardcode Stripe meter IDs in domain logic; keep raw webhook event log for replay.

### 8.2 Email

- **Portability:** SMTP/API sending is highly portable; keep templates as code (React Email/MJML/HTML) in the repo, not only in vendor editors. Postmark Mustachio templates, Loops templates and SES templates are vendor-specific — keep source of truth in repo and render before send.
- **DNS:** migrating providers requires new DKIM/SPF/DMARC records per sending domain; plan DNS TTLs and warmup. Use a dedicated subdomain (e.g., `notify.`/`mail.`) so reputation can be isolated and switched.
- **Suppression/bounce data:** export suppression lists, bounces, complaints from current vendor (Resend/Postmark/Mailgun/SES) and import to new vendor; keep webhook ingestion into Cadelora's own table for audit.
- **Inbound:** inbound webhook/email payload formats differ (Resend inbound, Postmark inbound, Mailgun routes, SES Mail Manager). Wrap parsing in an `InboundEmailParser` interface.
- **Resend → SES/Postmark/Mailgun:** straightforward via existing email adapter; note Resend's US-only storage means EU/HIPAA migration is a compliance requirement, not just a vendor swap. SES requires production access (exit sandbox), identity/domain verification, and event destinations (SNS/EventBridge) instead of Resend webhooks.
- **Postmark → SES:** Postmark message streams/templates/inbound must be re-created; 45–365 day retention logs won't migrate; export message events via API if needed.
- **Loops:** contacts/audiences and templates live in Loops; transactional template IDs are referenced by API calls. Keep template content in repo or plan re-creation; export contacts via API.

### 8.3 Outbound webhooks

- **Endpoint configs/secrets:** Svix/Hookdeck/Convoy store tenant endpoints and signing secrets. Export via API where available; otherwise tenants must re-add endpoints and rotate secrets. Keep Cadelora's own endpoint registry as source of truth if possible (sync to provider), so switching providers doesn't lose tenant configuration.
- **Event schema:** define Cadelora events independently (CloudEvents/Standard Webhooks headers) and map to provider payloads. Standard Webhooks (used by Hookdeck Outpost, supported by Svix) reduces consumer-side migration work.
- **Svix → Hookdeck Outpost / Convoy:** re-register endpoints, re-issue secrets, replay not needed if event log kept in Cadelora DB (`cadelora.effect_*`, outbox). Svix MIT server can be self-hosted as an interim/exit path.
- **Hookdeck Outpost self-host:** Apache 2.0, runs on Postgres; if Cadelora self-hosts, exit to Svix/Convoy is a data/endpoint migration, not a rewrite. Back up Outpost DB; keep event payloads in Cadelora's own outbox for replay.
- **Convoy:** Elastic License 2.0 restricts offering it as a managed service; self-host to cloud migration is supported by vendor ("same gateway underneath, no lock-in"), but Portal Links/RBAC/transforms are Premium ($999/mo). Export endpoints/config via API; plan license review if embedding.

### 8.4 Notifications

- **Knock/Novu/Courier:** workflows, templates, user preferences, in-app feeds, logs are vendor-specific. Keep event names, preference schema, channel routing and recipient data in Cadelora's own DB; send events to provider with stable `transaction_id`/idempotency keys.
- **Knock:** no self-host; export logs via API/observability stream (Enterprise) and rebuild workflows on exit. US/EU region cannot be changed after signup — choose carefully.
- **Novu:** MIT core can be self-hosted (K8s/Helm); exit from cloud to self-host or vice versa is feasible but requires migrating workflows/subscribers/preferences via API/DB; Enterprise features (SSO/SCIM/HIPAA/custom SLA) are contract-gated.
- **Courier:** export logs via API; journeys/broadcasts/templates must be rebuilt; per-send pricing makes exit easy contractually (no minimums) but no self-host.
- **In-house first:** if Cadelora builds notifications on NATS/Postgres with an `NotificationProvider` interface, adopting/removing any vendor later is low-risk.

---

## 9. Marketing vs docs discrepancies (skeptical notes)

1. **Stripe usage-based billing:** Marketing/pricing says "power usage-based pricing" and lists basic UBB via Meters API; docs explicitly say **Metronome is primary/recommended for all new UBB integrations** and basic UBB (Meters) is a lower-level primitive for existing integrations. Stripe's own pricing page says basic UBB remains available with **up to 100M events/month included** — so Cadelora is fine on Meters for now, but the roadmap direction is Metronome. Also **credit-grant applications start counting toward Billing volume in GA H1 2026**, reversing the preview treatment (support article) — a cost surprise not prominent in marketing.
2. **Stripe Customer Portal:** Marketing calls it a complete self-service portal; docs limitation: subscriptions using **usage-based billing can only be cancelled, not updated** in the portal. Cadelora must own the plan-change UI.
3. **Paddle usage-based billing:** Paddle markets usage-based billing as a feature, but docs label it **early access (beta)** and **live accounts require joining a waitlist**; it is a prepaid allowance/balance model, not postpaid metered invoicing. Paddle also markets "no hidden fees" and "5% + 50¢ per Checkout transaction"; confirm whether local payment methods or high-volume/low-ticket cases change effective rates (page says bespoke pricing for <$10 products; custom for high volume).
4. **Lemon Squeezy:** Pricing page still shows 5% + 50¢ with a shutdown banner; Creem's comparison calculator lists LS at 7% + 50¢ for international premium cards — headline vs effective rate differs. More importantly, **LS stops processing payments 2027-03-31**; any comparison that treats LS as a viable long-term option is stale.
5. **Resend multi-region:** Marketing/docs say "send from four regions" and "multi-region"; docs clarify **region selection does not control where data is stored — all account data, logs, API records are stored in the US**. Also Resend's pricing FAQ says **API rate limit is the same on every plan** (10 req/s per team), and there are **no annual discounts**; "unlimited broadcast sending" is limited by contacts, not sends.
6. **Resend overage vs Scale:** At 100K emails/mo, Pro ($20) + 50K overage ($45) = **$65** vs Scale **$90**; Scale's extra $25 buys domains/webhooks/Slack/dedicated-IP eligibility, not lower email unit price (overage is $0.90/1K on both). Verify current pricing page before budgeting.
7. **Postmark pricing widget:** Default slider shows "10,000 emails Free $0.00/mo" but the actual free plan is **100 emails/month**; there is no tier between 100 and 10,000. Postmark's **first Postmark-specific SOC 2 Type 2 report is dated 2026-11-05** (new), and Postmark explicitly **cannot sign a HIPAA BAA**.
8. **Amazon SES pricing plans:** Marketing highlights "$0.16/1K" but that is **Essentials** (no dedicated IPs/managed VDM/tenants); **Pro adds $105/month per account per region** and Enterprise **$500/month per account per region**; dedicated IPs/validation/tenants/global endpoints are add-ons or plan-gated. New accounts with no metered activity since June 1, 2025 default to Essentials starting **2026-07-21**. Sandbox limits (200/day, 1/sec) still apply before production access.
9. **Mailgun pricing:** Free is 3,000/mo but only **100/day** and **1-day log retention**; Basic 10K is $15/mo but only 1 domain/1-day logs; Foundation $35/50K and Scale $90/100K are the realistic production tiers. HIPAA BAA is a legal addendum with conditions; dedicated IP is $59/IP/mo (1 included only on Foundation 100K/Growth/Scale). Plan names and thresholds have changed (Basic/Foundation/Scale) — re-check.
10. **Loops:** "One price for marketing, product, and transactional email" is contact-based; transactional sends are unlimited only on Growth+ (Free is 4,000 total sends/30 days), and transactional templates live in Loops' editor with no open/click tracking by design. Data-residency details are not published on the pricing page (security page routes residency questions to their team).
11. **Svix:** "Free" includes 50K messages/month but **50 msg/s** and **7-day retention**; **unbranded portal requires Professional $490/mo**; HIPAA BAA is Enterprise only; message overage $0.0001/msg ($0.10/1K) after 50K on paid plans. The OSS repo is MIT (good), but hosted enterprise features/limits differ.
12. **Hookdeck:** Event Gateway and Outpost are separate products with separate pricing; Growth $499/mo is where SSO/SAML/SCIM, HIPAA, 30-day retention and multi-region appear; Starter Outpost is only 7-day retention and no SSO/HIPAA; default Outpost retries are 10 attempts / 30s base (much shorter than Svix's ~27h schedule) — configure custom retry schedule for critical events. Static IP add-on +$100. Event Gateway "5 events/second per destination" is a per-destination throughput ceiling (queued, not rejected).
13. **Convoy:** Marketed as "open-source gateway", but the repo license is **Elastic License 2.0** (source-available, not OSI); **Portal Links, JS transformations, RBAC, OTel, white-labeling, advanced retention are Premium $999/mo**; Cloud pricing is not published on the pricing page (contact/trial only).
14. **Novu:** "Pay for the workflow, not every message in it" — extra runs are **$1.20 per 1K** after plan quota; Free is 5 workflows/2 envs/3 team; **self-hosted deployment** and HIPAA BAA/SSO/SCIM are listed under **Enterprise**; no public status page found at status.novu.co on 2026-12-17.
15. **Knock:** Free 10K messages/mo is generous, but the first paid tier is **$250/mo** (Starter, 50K messages then $0.005 each); guide recipients and agent credits are separate quotas; HIPAA BAA/SAML/SCIM/i18n are Enterprise; account region (US/EU) is immutable after signup.
16. **Courier:** Business is **$0.005 per send including the first 10,000** (so free 10K, then 50K = $250/mo, not $200); "one send" = one template to one recipient across channels; HIPAA program with BAA is advertised in plan comparison but BAA/legal review is listed under Enterprise — confirm eligibility/tier.
17. **OneSignal:** Free email is 10K sends/mo, but mobile push is capped at **1,000 MAU** and then $0.012/MAU; web push $0.004/subscriber; security/compliance features are listed only under Enterprise — it is a push/marketing engagement platform, not a developer notification orchestrator.
18. **Chargebee/Recurly:** Chargebee Flow is $0 + 0.80% of invoicing volume (or $99 + 0.65%, crossover $66K/mo) — compare against Stripe Billing 0.7% + payments; Chargebee is not an MoR. Recurly Starter is $249/mo + 0.9% after first $40K/mo billings; All-Access requires $1M billing volume minimum — enterprise sales motion, not self-serve early SaaS.
19. **Creem:** 3.9% + $0.40 is the lowest headline MoR rate found, and it claims usage-based billing/credit wallets/custom meters, but public compliance disclosures are thin (no SOC 2 Type II/ISO 27001 evidence found; third-party review notes limited disclosures and that the card processor isn't named). Don't equate low price with enterprise readiness.

---

## 10. Final recommendation for Cadelora's stage

### 10.1 Now (early SaaS, pre-Series A, AWS/EKS likely)

**Payments — keep Stripe, don't add a second billing platform.**
- Keep Stripe Checkout + Customer Portal + Tax + Invoicing + Billing + webhook FSM/reconciliation.
- Implement `sandbox_usage_addon` on **Stripe Meters API** (basic usage-based billing; 100M events/month included in Billing pricing). Model meters as sum/aggregate over normalized `cadelora.usage_events` (vCPU-seconds, GiB-seconds, exec calls, storage GiB-seconds, egress bytes) and report meter events idempotently (use deterministic event identifiers/`identifier` + timestamp; dedupe in your outbox).
- Build **in-app plan change/proration preview** (Stripe Portal cannot update UBB subscriptions). Use Stripe's subscription update/preview APIs and display charged-today/next-invoice/ongoing breakdown.
- Start with **Stripe Tax Basic** (0.5% no-code for Billing/Checkout/Invoicing or 50¢/tx API) and track economic nexus; move to **Tax Complete** when registrations/filings exceed the $90/mo tier or when selling into many jurisdictions. Budget 1-year contract.
- Enable **Smart Retries**, dunning emails, grace/past-due states, dispute handling (Cadelora already has 9-state FSM). Consider Radar Standard/Lite (Lite free with standard payments) for card testing/fraud.
- Use `stripe-mock` + test clocks for local/CI; keep test/live parity.
- **Do not** integrate Paddle now (UBB beta/waitlist, prepaid model), Chargebee/Recurly (cost/layer), Creem (compliance), Lemon Squeezy (shutdown). Re-evaluate **Stripe Managed Payments** (3.5% MoR) or **Paddle** only if/when global tax filing and buyer support become the bottleneck (e.g., B2C self-serve across 20+ countries). If so, pilot on a new product/region using the hybrid MoR option.

**Email — Resend now, SES as the enterprise/scale tier behind the existing adapter.**
- Keep the existing email adapter interface (Postmark/SES/Mailpit). Add **Resend** as a provider (SMTP/API) for transactional email: auth/magic links, receipts, dunning, quota alerts, invitations, webhook failure notices. Start on Free (3K/mo, 100/day) → Pro $20/mo (50K) when needed; enable pay-as-you-go overage or set quota alerts.
- Use React Email templates in-repo; ingest Resend webhooks (delivered/bounced/complained) into Cadelora's own delivery-events table; enforce suppression list before send.
- **Do not promise HIPAA or EU data residency on Resend** (not HIPAA/BAA, no ISO 27001, all account data stored in US). For any customer requiring HIPAA BAA or EU residency, route through **Amazon SES** (AWS BAA, regional data, SOC/PCI/FedRAMP/GDPR) — already in Cadelora's architecture. Start SES production access early (exit sandbox: 200/day, 1/sec), verify domains/DKIM/DMARC, configure event destinations (SNS/EventBridge) and bounce/complaint handling; use SES **Tenants** (1,000 included per region on Pro/Enterprise) if tenant-level reputation isolation is required.
- Alternative if you want a SaaS vendor with HIPAA BAA + SOC 2 + ISO 27001: **Mailgun** (Foundation $35/50K; BAA addendum). If deliverability is the top concern and HIPAA isn't needed: **Postmark** (Pro $16.50/10K, $1.30/1K overage; inbound/templates). If you need lifecycle marketing bundled cheaply: **Loops** Growth $49/mo (5K contacts, unlimited sends) alongside the transactional provider, not as the sole enterprise system of record.

**Outbound webhooks — Svix managed now; evaluate Hookdeck Outpost self-host as volume/compliance grows.**
- Integrate **Svix** (Basic $20/mo: 50K msgs, 200 msg/s, 30-day retention, 99.9% SLA, white-label headers) for product webhooks (`job.*`, `attempt.*`, `effect.unknown|resolved`, quota/dunning alerts). Use per-tenant Svix applications, event catalog with period-delimited names, HMAC signatures/secret rotation, retries (Svix schedule ~27h), idempotency keys, portal for endpoint management/replay.
- Keep Cadelora's domain event schema and outbox authoritative; map to Svix messages; store event IDs for dedupe/replay. If you need unbranded portal/static IPs, upgrade to Professional ($490/mo) or consider Hookdeck Outpost Growth ($499/mo) / self-host.
- **Strategic alternative:** Hookdeck **Outpost** (Apache 2.0) self-hosted on EKS with Postgres, or cloud Starter ($10/M events, first 50K free, 7-day retention, OTel, SOC 2). This is dramatically cheaper at 1M+ events/mo and keeps data in your VPC; Growth $499/mo adds SSO/SAML/SCIM, HIPAA, 30-day retention, 99.99% SLA, multi-region (US/EU/Asia). Budget engineering time for operating it (queue, retries, portal, upgrades). Use Hookdeck Event Gateway if you also need to receive third-party webhooks with queueing/rate limiting.
- Avoid **Convoy** unless you specifically need its Premium portal/transforms and accept Elastic License 2.0 + $999/mo; avoid **Zapier** as infrastructure.

**Notifications — build thin in-house now; defer Knock/Novu.**
- Implement notification events in Cadelora's NATS/Postgres outbox: event types, per-org/user channel preferences, dedupe/idempotency, retry, dead-letter, email (Resend/SES) + in-app console feed + Slack/webhook. This matches Cadelora's durable-orchestration positioning and avoids $250/mo+ vendor spend before need.
- Keep an `NotificationProvider` interface and event taxonomy so you can plug **Knock** (when you need workflows, digests, preferences center, in-app inbox, i18n, per-customer branding, US/EU residency, HIPAA Enterprise) or **Novu** (cost/self-host MIT core, $30/mo Pro 30K runs, $250/mo Team 250K runs, HIPAA Enterprise) later.
- Avoid **OneSignal** for this use case; **Courier** is an option only if a single per-send API for email/SMS/push/Slack/in-app is more important than workflow depth and you accept linear $0.005/send costs.

### 10.2 Next 6–12 months (approaching enterprise readiness)

- **Payments:** add tax registration/filing strategy (Stripe Tax Complete vs advisor), volume pricing negotiation with Stripe at $100K+/mo, formal dunning/grace/dispute runbooks, consider Radar Plus/Pro if fraud rises, and evaluate **Stripe Managed Payments** (hybrid MoR) for non-US B2C expansion. Keep Paddle as a benchmark/backup MoR; revisit when Paddle UBB reaches GA if Cadelora ever needs MoR + metered.
- **Email:** shift HIPAA/enterprise/EU-residency traffic to SES (or Mailgun) with BAA/DPA; add dedicated IPs/warmup for high-volume transactional; implement DMARC reporting and per-tenant sending domains (SES Tenants or Resend domain add-ons/Mailgun domains). Add Loops for lifecycle marketing if growth motion needs it.
- **Webhooks:** instrument event volume and delivery SLOs; if >1M events/mo or unbranded portal/HIPAA needed, compare Svix Professional ($490/mo) vs Hookdeck Outpost Growth ($499/mo) vs Outpost self-host on EKS (Apache 2.0, infra cost only). Add DLQ/replay runbooks and tenant-facing delivery logs/portal.
- **Notifications:** add digesting/preferences/in-app inbox only when customer demand is proven; run a bake-off between Knock and Novu (or self-host Novu) with data residency/HIPAA requirements in the RFP.

### 10.3 Enterprise-ready checklist (vendor questions before signing)

- **Payments:** SOC 2 Type II report date/scope, PCI Level 1 AOC, DPA/SCCs, subprocessor list, data residency options, Billing/Tax fee schedule, Meter event limits/overage, webhook SLA/retry/duplicate behavior, account freeze/risk policy, exit/data-export terms, support SLAs.
- **Email:** SOC 2 Type II + ISO 27001 scope, HIPAA BAA availability and covered services, GDPR DPA/DPF, data storage region (not just sending region), retention, subprocessors, dedicated IP/warmup policy, abuse/complaint handling, inbound data handling, SLA/uptime, status page/history.
- **Webhooks:** uptime SLA, delivery latency/throughput, retry schedule/timeout, duplicate/ordering semantics, signing algorithm/secret rotation, payload retention, static egress IPs, portal/white-labeling, multi-region/data residency, HIPAA BAA, on-prem/self-host license, export of endpoint configs.
- **Notifications:** workflow/run limits, per-channel pricing, preference/digest/in-app inbox features, multi-tenancy, i18n, US/EU residency, SOC 2/HIPAA BAA, self-host option/license, log retention, SLA/status page, export/migration support.

---

## 11. Sources (accessed 2026-12-17)

### Payments
- Stripe pricing: https://stripe.com/pricing
- Stripe Billing/Subscriptions pricing: https://stripe.com/billing/subscriptions/pricing
- Stripe usage-based billing docs: https://docs.stripe.com/billing/subscriptions/usage-based
- Stripe billing credits pricing support article: https://support.stripe.com/questions/billing-credits-pricing-understanding-credit-funding-and-applications
- Stripe Tax pricing: https://stripe.com/tax/pricing
- Stripe Radar pricing: https://stripe.com/radar/pricing
- Stripe Customer Portal docs/limitations: https://docs.stripe.com/customer-management
- Stripe webhooks docs: https://docs.stripe.com/webhooks
- Stripe security: https://docs.stripe.com/security
- Stripe Privacy Center (data processing/India localization): https://stripe.com/in/legal/privacy-center
- Stripe Managed Payments: https://stripe.com/managed-payments
- Stripe test clocks: https://docs.stripe.com/billing/testing/test-clocks
- Stripe status: https://status.stripe.com
- Paddle pricing: https://www.paddle.com/pricing
- Paddle usage-based billing (beta): https://developer.paddle.com/build/usage-based-billing
- Paddle webhooks/how webhooks work: https://developer.paddle.com/webhooks/about/how-webhooks-work
- Paddle webhooks overview: https://developer.paddle.com/webhooks/overview
- Paddle sandbox: https://developer.paddle.com/sdks/sandbox/
- Paddle SDKs: https://developer.paddle.com/sdks/
- Paddle payouts: https://www.paddle.com/help/manage/get-paid/when-and-how-do-i-get-paid
- Paddle trust center: https://trust.paddle.com
- Paddle SOC 2: https://www.paddle.com/legal/soc-2-compliance
- Paddle GDPR: https://www.paddle.com/legal/gdpr
- Paddle status: https://status.paddle.com
- Lemon Squeezy shutdown announcement: https://www.lemonsqueezy.com/blog/saying-goodbye-to-lemon-squeezy
- Lemon Squeezy pricing: https://www.lemonsqueezy.com/pricing
- Chargebee pricing: https://www.chargebee.com/pricing/
- Chargebee security: https://www.chargebee.com/security/
- Chargebee invoice docs: https://www.chargebee.com/docs/billing/1.0/invoices-credit-notes-and-quotes/invoice-overview
- Recurly pricing: https://recurly.com/pricing/
- Creem pricing: https://www.creem.io/pricing
- Creem DPA: https://www.creem.io/dpa
- Creem DSA: https://www.creem.io/dsa
- Creem docs (MoR): https://docs.creem.io/merchant-of-record/what-is
- Creem third-party review: https://www.airframe.ai/product/creem-io/analysis

### Email
- Resend pricing: https://resend.com/pricing
- Resend security: https://resend.com/security
- Resend usage limits/rate limit: https://resend.com/docs/api-reference/rate-limit
- Resend account quotas/limits: https://resend.com/docs/knowledge-base/account-quotas-and-limits
- Resend regions/data residency: https://resend.com/docs/dashboard/domains/regions
- Resend status: https://resend.com/status
- Postmark pricing: https://postmarkapp.com/pricing
- Postmark security: https://postmarkapp.com/security
- Postmark SOC 2 Type 2 announcement: https://postmarkapp.com/updates/postmark-has-its-first-soc-2-type-2-report
- Postmark HIPAA support article: https://postmarkapp.com/support/article/1041-is-postmark-hipaa-compliant
- Postmark status: https://status.postmarkapp.com
- Amazon SES pricing: https://aws.amazon.com/ses/pricing/
- Amazon SES quotas: https://docs.aws.amazon.com/ses/latest/dg/quotas.html
- Amazon SES compliance: https://docs.aws.amazon.com/ses/latest/dg/compliance-validation.html
- AWS HIPAA eligible services: https://aws.amazon.com/compliance/hipaa-eligible-services-reference/
- Mailgun pricing: https://www.mailgun.com/pricing/
- Mailgun security: https://www.mailgun.com/security/
- Mailgun HIPAA BAA: https://www.mailgun.com/legal/hipaa-baa/
- Mailgun status: https://status.mailgun.com
- Loops pricing: https://loops.so/pricing
- Loops transactional email docs: https://loops.so/docs/transactional
- Loops security: https://loops.so/security
- Loops trust center: https://trust.loops.so/
- Loops status: https://status.loops.so

### Outbound webhooks
- Svix pricing: https://www.svix.com/pricing/
- Svix retries: https://docs.svix.com/retries
- Svix idempotency: https://docs.svix.com/idempotency
- Svix app portal: https://docs.svix.com/app-portal
- Svix event types: https://docs.svix.com/event-types
- Svix security: https://www.svix.com/security/
- Svix open-source repo: https://github.com/svix/svix-webhooks
- Svix status: https://status.svix.com
- Hookdeck pricing: https://hookdeck.com/pricing/
- Hookdeck Outpost pricing: https://hookdeck.com/outpost/pricing
- Hookdeck Outpost event delivery/retries: https://hookdeck.com/docs/outpost/features/event-delivery
- Hookdeck Outpost repo: https://github.com/hookdeck/outpost
- Hookdeck status: https://status.hookdeck.com
- Convoy pricing: https://www.getconvoy.io/pricing
- Convoy homepage: https://www.getconvoy.io/
- Convoy repo: https://github.com/frain-dev/convoy
- Convoy license (Elastic License 2.0): https://raw.githubusercontent.com/frain-dev/convoy/main/LICENSE
- Convoy status: https://status.getconvoy.io
- Zapier pricing: https://zapier.com/pricing

### Notifications
- Knock pricing: https://knock.app/pricing
- Knock security: https://docs.knock.app/developer-tools/security
- Knock regions/data residency: https://docs.knock.app/manage-your-account/data-residency
- Knock status: https://status.knock.app
- Novu pricing: https://novu.co/pricing/
- Novu repo: https://github.com/novuhq/novu
- Novu license (MIT): https://raw.githubusercontent.com/novuhq/novu/main/LICENSE
- Courier pricing: https://www.courier.com/pricing/
- Courier status: https://status.courier.com
- OneSignal pricing: https://onesignal.com/pricing
- OneSignal status: https://status.onesignal.com

### Internal Cadelora references
- `ARCHITECTURE.md` (Stripe runtime, email adapter, sandbox metering/RunBudget, portal, effect ledger)
- `README.md` (billing FSM, webhook mapping, chapters 44/62)
- `research/06-billing-auth-admin.md`, `research/109-settings-auth-billing-portal-audit.md`

---

*Report compiled 2026-12-17. Pricing, plan names, limits and compliance certifications change frequently; re-verify against vendor pages and signed contracts/trust centers before making commitments.*
