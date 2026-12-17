# Categories G+H — Billing/Entitlement UX & Auth/RBAC/Multi-Tenant Admin Consoles

Research for the Cadelora console (React 19): `/billing` (4-tier Free/$49 Pro/$199 Team/$999+ Enterprise, monthly/annual toggle, Checkout, proration preview, Customer Portal, worker-minute usage meter, dunning/grace/dispute states), `/login` `/signup` (passkeys, TOTP, OIDC/SAML SSO, clickwrap ToS/DPA), `/settings/sso`, `/settings/audit` (dual-logged break-glass audit), `/settings/privacy` (GDPR erasure), team roles viewer/developer/operator/admin/owner, last-admin lock, break-glass read-only banner, never-paywall guarantees, 8-state data views, WCAG 2.1 AA.

## Method & source notes

- Sources: official product docs, help centers, changelogs, and engineering blogs fetched Dec 15 2026 via websearch/webfetch. No Mobbin (handled by main session). All claims cite the vendor page they came from.
- Depth priority honored: Stripe Dashboard, Stripe Customer Portal, Paddle, Lago, Orb, Auth0, WorkOS, Clerk-style org management, Keycloak got the most material; the rest are solid secondary teardowns.
- Note on market moves: Metronome is now "a Stripe product" (usage-based billing runs through Metronome; Stripe Meters API keeps basic metering) — https://stripe.com/billing/usage-based-billing. Lemon Squeezy was acquired by Stripe (2024) but still operates its own dashboard/portal. Orb was acquired by Adyen (July 2026) per https://flexprice.io/questions/usage-based-billing-software-spend-visibility-usage-alerts.
- Caveat: screenshots couldn't be captured; UI details are reconstructed from documented flows, settings pages, and component docs, which are unusually rich for Stripe/Paddle/Lago/WorkOS/Stytch/Clerk.

---

## Category G — Per-company teardowns

### 1. Stripe Dashboard (Billing) — https://docs.stripe.com/dashboard

- **Console summary.** The reference merchant-side billing console. Billing section (dashboard.stripe.com/billing) manages subscriptions, invoices, usage-based billing, proration, dunning, and the customer portal config. Subscriptions auto-generate invoices per billing period; manual/off-cycle invoices can be created from the Dashboard or API (https://docs.stripe.com/billing/invoices/subscription).
- **Navigation & IA.** Sidebar-first IA: Payments, Balances, Customers, Product catalog (Products, Prices, Pricing tables), Billing (Subscriptions, Invoices, Meters, Alerts, Revenue recovery), Settings. Test/Live mode switch is a persistent top control; every URL has a `/test/` mirror — great pattern for a dev-tool like Cadelora. Tenant (account) switcher lives top-left with a dropdown exposing Settings, Invite a member, Quota Utilization (this is Auth0's pattern too — both use "top-left account chip → invite member → pending invitations list").
- **Key screens.**
  - **Subscriptions list** (dashboard.stripe.com/subscriptions): filterable table; overflow menu (⋯) per row for Cancel subscription / Don't cancel; **Export** button.
  - **Subscription detail**: status timeline, pending updates (subscription schedules), payment behavior, billing thresholds.
  - **Invoices list/detail**: status (Draft/Open/Paid/Void/Uncollectible), line items, hosted invoice page, email/resend, PDF.
  - **Customer detail**: subscriptions + invoices + payment methods + credit balance in one page.
  - **Billing alerts page** (Settings → Billing → Alerts): create usage alerts per meter.
  - **Pricing tables** (Product catalog → Pricing tables): Dashboard-built embeddable `<stripe-pricing-table>` web component.
- **Key flows.**
  - **Cancel subscription (Dashboard)**: row ⋯ menu → Cancel subscription → choose *immediately / end of period / custom date* → choose *prorated refund / full refund of last payment / no refund* → confirm. Reactivation = "Don't cancel" in the same ⋯ menu. Documented at https://docs.stripe.com/billing/subscriptions/cancel.md.
  - **Dunning config**: Settings → Billing → Subscription and emails → Manage failed payments: Smart Retries (ML-chosen retry times, recommended ~8 tries within 2 weeks), failed-payment emails, card expiry emails (https://docs.stripe.com/billing/revenue-recovery/smart-retries). Subscriptions auto-cancel after up to 8 failed attempts.
  - **Dispute handling**: Settings → Billing → Automatic → Manage disputed payments → "cancel immediately without prorating" or "cancel at end of period" (https://docs.stripe.com/billing/subscriptions/cancel.md#configure-automatic-cancellation-after-a-dispute). Directly relevant to Cadelora's dispute-hold banner.
  - **Usage alerts**: Billing Alerts page → Create alert → name (not customer-visible) → alert type = meter → unit threshold → Any customer / Specific customer → Create. Webhook fires on crossing. "One-time per-customer usage alert" triggers once per customer ever (https://docs.stripe.com/billing/subscriptions/usage-based/alerts).
  - **Billing thresholds** (invoice mid-cycle when accrued usage ≥ monetary threshold) are API-only — Dashboard supports monetary thresholds but **not** usage thresholds (https://docs.stripe.com/billing/subscriptions/usage-based/thresholds).
- **Notable UI patterns.** Modal flows with explicit choice steppers (cancel: when → refund → confirm); ⋯ overflow menus instead of inline buttons on tables; test/live parity; embeddable pricing table limited to **4 products per interval, up to 3 prices per product, 3 unique intervals**, with a "highlight a product" display setting (https://docs.stripe.com/docs/payments/checkout/pricing-table) — i.e., Stripe itself validates a 4-column plan grid (matches Cadelora's 4 tiers). Pricing table does NOT support usage-based pricing — Stripe pushes usage UI to Metronome/Usage Analytics API.
- **Borrow for Cadelora.** Test/live URL parity; ⋯ row menus; cancel flow with explicit when/refund choices and undo via "Don't cancel"; per-meter usage alerts with one-time-per-customer semantics; 4-column pricing table cap as a design constraint.
- **Avoid / gaps.** Usage thresholds not configurable in the Dashboard (API-only) — Cadelora should expose spike alerts (3x) in UI. The Dashboard is merchant-density-optimized, not a model for a customer-facing /billing page. Bulk cancel of live subscriptions is impossible in Dashboard (API only).
- **Sources.** https://docs.stripe.com/dashboard · https://docs.stripe.com/billing/subscriptions/cancel.md · https://docs.stripe.com/billing/subscriptions/usage-based/alerts · https://docs.stripe.com/billing/subscriptions/usage-based/thresholds · https://docs.stripe.com/billing/revenue-recovery/smart-retries · https://docs.stripe.com/payments/checkout/pricing-table · https://docs.stripe.com/billing/invoices/subscription

### 2. Stripe Customer Portal (end-user billing screen) — https://docs.stripe.com/customer-management

- **Console summary.** Stripe-hosted, no-code end-customer billing screen; live demo at https://billing.stripe.com/customer-portal-demo. The single best reference for Cadelora's /billing, though Cadelora will build it in-app.
- **Navigation & IA.** Simple two-level hosted page: current subscription(s) + payment methods + invoices + billing info. Configured entirely in Dashboard (Settings → Billing → Portal) with a **Preview** button that opens a read-only view of what customers see — a "config preview" pattern worth copying.
- **Key screens / features** (per https://docs.stripe.com/customer-management): update billing info incl. tax IDs; update payment methods; update subscriptions; pause/resume; cancel immediately or at period end; pay, download, view current and past invoices. Plus **cancellation deflection** (offer a coupon when they try to cancel; collect cancellation reasons via webhooks), deep links (`payment_method_update`, `subscription_cancel`, etc.), auto-localization (30+ languages by browser locale), branding (icon/logo/colors/business info).
- **Key flows.**
  - **Plan change in portal**: customer picks a new price; portal uses Subscriptions API for immediate changes and Subscription Schedules for at-period-end changes — the two are visibly distinct in UI. Max **10 products** offered in one portal config.
  - **Past-due handling (redesigned portal)**: on a `past_due`/`unpaid` subscription, customers **cannot cancel/update/reactivate from the details page** — instead the portal surfaces a *payment action* (update payment method, confirm payment, or open hosted invoice page). Cancellation is still possible via the `subscription_cancel` deep-link session. This is exactly Cadelora's "past-due grace banner with pay-now CTA" pattern: gate subscription changes, keep payment actions front and center (https://docs.stripe.com/customer-management).
  - **Cancellation page**: merchant-configured incentive (coupon) before final cancel; reasons collected after.
  - **Ephemeral sessions**: portal sessions expire 5 min after issuance, extend to 1h from last activity — Cadelora's "Manage billing in Stripe portal" link should be minted on click, not cached.
  - **Magic-link style access**: portal session created by backend; no portal iframe embedding allowed.
- **Notable UI patterns.** Trial-change behavior config (`continue_trial` vs default charge-now); pause with auto-resume duration; invoice-only portal support; per-feature enable/disable checklist in the merchant config UI (a literal feature matrix of what customers can do).
- **Borrow for Cadelora.** The past-due payment-action-first gating; cancellation deflection with coupon + reason capture; deep links into specific billing sub-flows; on-click portal session minting (5-min expiry); 10-product cap philosophy (fewer choices = clearer UI); preview-in-settings.
- **Avoid / gaps.** Customers **can't update** subscriptions that use usage-based billing, multiple products, trial offers, or send-invoice collection (https://docs.stripe.com/customer-management#limitations) — Cadelora's whole model is usage-based, so Cadelora must build the thing Stripe's portal refuses to. No iframe. No i18n control beyond browser locale.
- **Sources.** https://docs.stripe.com/customer-management · https://docs.stripe.com/customer-management/configure-portal · https://docs.stripe.com/customer-management/cancellation-page · https://docs.stripe.com/customer-management/portal-deep-links · https://docs.stripe.com/customer-management/integrate-customer-portal · https://stripe.com/blog/billing-customer-portal

### 3. Paddle — https://developer.paddle.com/concepts/sell/customer-portal

- **Console summary.** Merchant-of-record with a first-class customer portal included by default ("you don't need to do anything to turn it on"), plus a shadcn-registry component library for embedded billing UI (Paddle Billing SDK components). Portal available in 17+ languages across 200+ markets.
- **Navigation & IA.** Merchant dashboard (vendors.paddle.com): Products → Subscriptions → Transactions → Customers → Payouts/Reports. Customer portal: Payments (history) → Subscriptions → Payment methods → Billing details.
- **Key screens / flows.**
  - **Portal login**: magic link by email; merchants can mint authenticated links so customers skip login.
  - **Payments list**: itemized "payments" with one-click PDF invoice download.
  - **Plan change in portal** (https://developer.paddle.com/build/subscriptions/customer-portal-upgrades-downgrades): rule-based — *increases* in recurring total take effect immediately with prorated charge; *same-total* changes immediate, no charge; *decreases* apply at next renewal. A clear, teachable rule worth stealing verbatim.
  - **Cancellation**: portal launches merchant's default "Cancellation Flow" — survey + restated value prop + dynamic offer to stay (https://developer.paddle.com/concepts/retain/cancellation-flows-surveys).
  - **Proration engine**: calculated **to the minute**; `proration_billing_mode` = `full_immediately` | `full_next_billing_period` | `do_not_bill` — exposed as dashboard radio options when editing a subscription (https://developer.paddle.com/concepts/subscriptions/proration).
- **Notable UI patterns.**
  - **`plan-change-breakdown` component** (https://developer.paddle.com/sdks/components/plan-change-breakdown): the single best proration-preview spec found. An invoice-style financial breakdown split into three sections: **Charged today / Next invoice / Ongoing billing**, with a prominent human-readable summary line ("You'll be charged $12.50 today, then $99/mo from Jan 1"). Props: `breakdown` (from preview-subscription-update API; `undefined` renders a **skeleton loading state**), `collectionMode` ("automatic" → "Charged Today", "manual" → "Invoice Created" — the label adapts to payment mode!). Pairs with a compact **plan-change-preview** card; pattern = compact preview first, expand for full breakdown.
  - Prebuilt SDK components ship as `npx shadcn@latest add @paddle/...` — treat billing widgets as a component registry.
- **Borrow for Cadelora.** The 3-section proration preview (charged today / next invoice / ongoing) verbatim; the rule-based timing of upgrades vs downgrades; "Invoice Created" vs "Charged Today" adaptive labels; cancellation survey + dynamic offer; skeleton state on missing preview data.
- **Avoid / gaps.** Portal is magic-link-only (no SSO); proration `do_not_bill` can surprise customers with a big next invoice; MoR model means invoices/receipts are Paddle-branded by default.
- **Sources.** https://developer.paddle.com/concepts/sell/customer-portal · https://developer.paddle.com/sdks/components/plan-change-breakdown · https://developer.paddle.com/build/subscriptions/customer-portal-upgrades-downgrades · https://developer.paddle.com/concepts/subscriptions/proration · https://developer.paddle.com/build/usage-based-billing

### 4. Chargebee — https://www.chargebee.com/docs/billing/1.0/invoices-credit-notes-and-quotes/invoice-overview

- **Console summary.** Subscription-lifecycle specialist console (Subscriptions, Customers, Invoices, Credit Notes, Products, Settings), strongest in dunning workflows and no-code configuration. Widely described as powerful but less intuitive than Stripe's dashboard.
- **Navigation & IA.** Tabs: Subscriptions (front and center), Customers, Invoices, Products, Reports, Settings. Classic vs new UI coexist ("Classic UI Users" notes in docs).
- **Key screens.**
  - **Invoices tab**: columns = invoice number, status (Paid, Payment Due, Not Paid, Voided…), credits applied, customer, date, amount, **retry attempt** (dunning attempt count as a table column — unusual and useful); filter by customer/status/subscription/transaction; customize columns; sort; email; export CSV/PDF; bulk actions (Admin-only) (https://www.chargebee.com/docs/billing/1.0/invoices-credit-notes-and-quotes/invoice-overview).
  - **Customers page**: contact info, invoices, payment methods, tax details, subscriptions — Stripe-like 360 view.
- **Key flows.** Dunning is configured via dashboard "Dunning Schedule" (Day 0: fail → retry, per-step email templates, end-of-cycle behavior: fail invoice or leave past-due). Customer portal: v2 self-serve portal with **account timeline** view, invoice downloads, card update via hosted page, subscription cancel; open-source portal sample for in-app builds; CSS/HTML-level customization; multilingual (https://www.chargebee.com/subscription-management/customer-self-service-portal).
- **Notable UI patterns.** Retry-attempt column on invoices; account timeline in the customer portal (chronological event stream — great for Cadelora audit-style billing history); column customization on invoice tables; per-step dunning email schedule editor.
- **Borrow for Cadelora.** Timeline view of billing events in /billing; invoice table with retry attempt + credits applied columns; column-customizable invoice tables.
- **Avoid / gaps.** Dated, dense UI; Classic/new UI split confuses docs; portal customization requires CSS/HTML hacking.
- **Sources.** https://www.chargebee.com/docs/billing/1.0/invoices-credit-notes-and-quotes/invoice-overview · https://www.chargebee.com/subscription-management/customer-self-service-portal · https://www.chargebee.com/tutorials/customer-portal-sample · https://www.chargebee.com/blog/customer-self-service-portal

### 5. Recurly — https://docs.recurly.com/docs/subscription-dashboard

- **Console summary.** Admin Console with best-in-class **dunning analytics**: dedicated Dunning Effectiveness dashboards and Dunning Summary, plus a very explicit subscription status taxonomy.
- **Navigation & IA.** Subscriptions, Accounts, Plans, Invoices, Reports (MRR, churn, plan mix, revenue recovery), Configuration (Plans, Dunning, Email Templates, Gateways).
- **Key screens.**
  - **Subscription dashboard** with non-mutually-exclusive status filters: All / Renewing / Future start / Last billing period / Paused / Canceled / Expired / Trial / Paying. Note "Canceled" = will end at term close (still active now); "Expired" = churned (involuntary via failed dunning, or voluntary). This triad (active-but-canceling / expired-involuntary / expired-voluntary) is the cleanest subscription-state vocabulary found (https://docs.recurly.com/docs/subscription-dashboard).
  - **Dunning campaign editor**: campaigns contain three cycle types — **Payment Declined** (automatic), **Invoice Past Due** (manual), **Post-Trial Payment Declined**; each step links to an email template; campaigns assignable per-plan and per-account via a Dunning Campaign dropdown on the Plan/Account page (https://docs.recurly.com/recurly-subscriptions/docs/dunning-management).
  - **Dunning Effectiveness dashboard**: recovery rate KPIs, invoices past due, and recovery reasons grouped into **successful retries / customer updates (self-serve card fix) / manual / other** — plus "subscriptions saved" charts and dunning lifecycle by day (https://docs.recurly.com/recurly-subscriptions/docs/dunning-effectiveness).
  - **Invoice management**: email templates with PDF attachments (New Subscription, Payment Confirmation, Payment Declined, Invoice Past Due, Payment Refunded/Voided); "Resend Last Email" per invoice.
- **Key flows.** Change subscription: two-tab UI — **Immediately** vs **At next bill date or term renewal**, each listing exactly what can change in that mode (plan, price, quantity, add-ons vs collection method/notes always immediate) (https://docs.recurly.com/recurly-subscriptions/docs/change-subscription). Proration calculated to the second, displayed by day. Renewal reminders: Term Renewal, Bill Date, Annual, and **Mastercard-specific** reminder (legally required, must include cancel instructions, takes precedence when same-day). Hosted Account Management pages let subscribers view invoices, update payment details, redeem gift cards, cancel; Recurly claims +6 months LTV from saved subscribers.
- **Notable UI patterns.** Recovery-reason attribution chart (tells you which UX is working — retries vs self-serve portal vs manual); Mastercard compliance reminder as a first-class template type; two-tab change-timing UI; plan-level dunning campaign dropdown.
- **Borrow for Cadelora.** Recovery-reason analytics; explicit subscription status vocabulary; two-tab immediate vs at-renewal change UI; dunning step editor with per-step email templates; Mastercard cancel-instructions compliance reminder.
- **Avoid / gaps.** Dated visual design; email-centric recovery (Cadelora should also do in-app banners); manual/auto dunning split adds conceptual load.
- **Sources.** https://docs.recurly.com/docs/subscription-dashboard · https://docs.recurly.com/recurly-subscriptions/docs/dunning-management · https://docs.recurly.com/recurly-subscriptions/docs/dunning-effectiveness · https://docs.recurly.com/recurly-subscriptions/docs/change-subscription · https://recurly.com/product/subscriber-management

### 6. Zuora — https://docs.zuora.com/en/zuora-billing/manage-accounts-subscriptions-and-non-subscriptions/customer-accounts/customer-accounts-overview

- **Console summary.** Enterprise billing monolith (Orders, Bill Runs, Payment Runs, Invoice Settlement). Ops-team oriented; heavy on batch concepts. Useful mainly as an anti-pattern and for a few enterprise gems.
- **Navigation & IA.** Customers → Customer Accounts; Billing → Bill Runs, Payment Runs; Orders; Invoices; Settings (huge number of Billing Rules).
- **Key screens / flows.**
  - **Customer account page**: company/contacts/payment terms/payment methods + subscriptions & amendments, invoices, payments, refunds, credits, adjustments, MRR metric; actions via a **More menu** (cancel/delete account, create subscription, process payment/refund, adjust charges) (https://docs.zuora.com/en/zuora-billing/manage-accounts-subscriptions-and-non-subscriptions/customer-accounts/customer-accounts-overview).
  - **Customer Hierarchy**: parent/child accounts for org structure or usage rollup; navigate via "Navigate Hierarchy" link next to account name — enterprise multi-entity billing.
  - **Bill Run → post → email → Payment Run** workflow with recommended daily ops timing (bill run early morning, spot-check drafts, post, then payment run hours later). Invoices: Draft → Posted (locked, edits only via adjustment) → Canceled; standalone invoices up to 20 line items; **hide zero-amount invoice items** toggle for usage-heavy invoices (https://docs.zuora.com/en/zuora-billing/bill-your-customer/invoice-management/invoice-details-view).
  - **Batches**: accounts grouped into ≤50 billing batches (US/EMEA/APAC) so bill runs can target segments.
  - Account settings: Auto-Pay toggle, payment term, default payment method, **single immutable currency per account**, invoice delivery preference (Email with additional addresses / Print), communication profile.
- **Notable UI patterns.** Invoice PDF generation status displayed inline (N/A/Pending/Processing/Error) — an honest async-state pattern; hide-zero-line-items; currency immutability surfaced as a constraint; posted-invoice lock with adjustment-only edits.
- **Borrow for Cadelora.** "Hide zero-usage line items" on invoice views; PDF generation status states (maps to Cadelora's unknown/async states); explicit draft→posted locking semantics.
- **Avoid / gaps.** Everything else: batch thinking, SOAP-era IA, More-menu action dumps, no self-serve customer portal of note (Zuora's "Customer Portal" is a separate product/implementation effort). Not a UX model for a self-hosted dev tool.
- **Sources.** https://docs.zuora.com/en/zuora-billing/manage-accounts-subscriptions-and-non-subscriptions/customer-accounts/customer-accounts-overview · https://docs.zuora.com/en/zuora-billing/bill-your-customer/invoice-management/invoice-details-view · https://docs.zuora.com/en/basics/quick-start-tutorials/zuora-quick-start-tutorials/billing/billing-operations

### 7. Lago (open-source metering/billing) — https://getlago.com

- **Console summary.** Open-source (AGPLv3) usage-based billing engine with a self-hostable web app (`lago-front`) — the closest structural analog to Cadelora's situation (self-hosted billing console). Ruby on Rails backend; 11k GitHub stars. Modules: Usage Metering, Billing & Invoicing, **Credits & Spend Control (real-time balances, alerts, auto top-ups)**, Quotes & Order Forms, **Entitlements**, Cash Collection, Revenue Analytics, Revenue Recognition, Lago Embedded (white-label), Lago AI.
- **Navigation & IA.** Sidebar: Customers, Plans, Billable Metrics, Coupons, Credit Notes, Invoices, Wallets, Settings (from docs/CLI JSON: `lago plans create --input @plan.json`). Launch-week changelog cadence; a self-serve billing workflow guide traces a subscription "from usage to invoice, payment and Finance review" (https://getlago.com/platform/billing-invoicing).
- **Key screens.**
  - **Plan builder**: plan = name/code/interval (monthly/yearly)/amount_cents + `charges[]` array of `{billable_metric_code, charge_model}`; charge models: standard, graduated, package, percentage, tiered. Plan assign flow shows grouped charges — **Fixed recurring charges** (Subscription fee −10% Monthly) vs **Metered charges** (Seats / Credits / LLM Input Tokens / LLM Output Tokens / Compute), each with its own discount and periodicity (https://getlago.com/platform/billing-invoicing).
  - **Wallet/credits screen**: prepaid wallet with balance + activity ledger (credits purchased, invoiced, offered, voided) — transactions prepend to the activity list, balance updates live. "Agent spend control: fund agents with prepaid wallets and get alerted as balances run low" (https://getlago.com/platform/credits).
  - **Invoice generation**: automatic from subscription terms + usage charges, PDF download, or delegate invoicing to provider (Stripe/Adyen/GoCardless). Finance review before finalization is a supported step. Tax natively or via Anrok/Avalara. Credit notes and refunds supported.
  - **Progressive billing**: threshold-based billing (bill mid-cycle when accrued usage crosses a threshold) + pro-rations + **automated dunning campaigns** (https://docs.lago.dev → progressive billing).
- **Key flows.** Event ingestion (API/CLI/AI SDK wrapping OpenAI/Anthropic/Bedrock clients) → billable metrics aggregation → rating per plan charges → invoice → payment provider → sync to NetSuite/Xero/HubSpot/Salesforce. AI agent storefront: agents sign up, choose usage plan, buy credits.
- **Notable UI patterns.** Invoice example in marketing shows a real composite: "$99.00 Pro plan subscription fee, 250 units of API usage overage at $0.12 and a $21.00 credits top-up, for a $150.00 subtotal. Sales tax of 8% applies to the $99.00 fee, the $51.00 of other items is exempt" — mixed tax treatment per line item, visible in UI. Discounts shown inline per charge (−10%). Wallet activity ledger with running balance. Usage metrics screen with per-metric aggregation type.
- **Borrow for Cadelora.** The fixed-vs-metered charge grouping in the plan card; wallet balance + prepend-ledger for prepaid worker-minutes; per-line tax treatment display; Finance review gate before invoice finalization; threshold-based mid-cycle invoicing; the CLI/OpenAPI "configure billing from the terminal" angle fits Cadelora's dev audience (Lago even ships an MCP server + "build with AI agents" docs).
- **Avoid / gaps.** Merchant-side only (no end-customer portal of its own — uses Stripe/Adyen hosted pages); AGPL license considerations if Cadelora ever borrowed code; usage analytics screens are the customer's job to build.
- **Sources.** https://getlago.com · https://getlago.com/platform/billing-invoicing · https://getlago.com/platform/credits · https://github.com/getlago/lago · https://getlago.com/blog/6-steps-to-build-a-usage-based-billing-system · https://railway.com/deploy/lago-production-open-source-usage-based-billing-stripe-billing-alternative--lago-production

### 8. Metronome (usage-based billing, a Stripe product) — https://docs.metronome.com

- **Console summary.** Usage-first billing: contracts, commits, credits, drafts invoices that **update in real time as usage streams in**. Now powers Stripe's usage-based billing story (https://stripe.com/billing/usage-based-billing). Two console surfaces: Metronome's own dashboard + **embeddable customer dashboards** (invoices / usage / commits & credits) via iframe URLs.
- **Key screens.**
  - **Embeddable Invoice dashboard**: current + historical invoices (draft, finalized, voided; up to 100), with `dashboard_options`: `show_zero_usage_line_items`, `contract_id` filter, `invoice_type` (USAGE vs SCHEDULED), `invoice_status_filter` (VOID/FINALIZED/DRAFT/ALL) (https://docs.metronome.com/guides/customers-billing/optimize-customer-experience/customer-dashboards-and-reporting).
  - **Usage dashboard**: usage metrics for past 30/60/90 days, sliceable by event properties.
  - **Commits & credits dashboard**: grants with remaining + historical balances, grant/deduction history, access schedules, expiration.
  - **Notifications tab**: threshold notification builder (see flows).
- **Key flows.**
  - **Threshold notifications** (https://docs.metronome.com/guides/customers-billing/set-up-notifications/threshold-notifications): three families — **Commit & Credit** (balance ≤ amount, or percentage remaining; combined commit+credit variants; per-seat balances), **Spend & Usage** (`spend_threshold_reached` on usage-based spend in the billing period, before commit/credit drawdown; `usage_threshold_reached` per billable metric; used to "power logic for offering upgrades once a customer approaches a certain usage cap"), **Invoice total** (net invoice after credits ≥ threshold). UI creation: Notifications tab → Create Notification → choose type → configure threshold + custom-field targeting → choose whether to include customers *already* past threshold or only future crossers → select customers → Save. Alerts evaluated on every usage event; webhooks fire within minutes. Real-time status queryable via `POST /v1/customer-alerts/get`.
  - **Customer dashboards guidance** (their own UX doctrine, quote-worthy): customers want "granular usage visibility" (decompose by product/feature to find cost centers), "up-to-date spend visibility … before getting charged, preventing surprises," "commitment tracking" (remaining balance to decide whether to buy more or throttle), and metering transparency to "build trust." All API calls must be proxied through your backend (`Your Frontend App ↔ Your Backend Service ↔ Metronome APIs`) — never expose tokens client-side.
  - **Billing console**: customers view invoices with line-item breakdowns, outstanding balances, trigger payments, update payment methods, track billing cycle in-product; usage invoices "update continuously in real time."
- **Notable UI patterns.** "Already-meets-threshold vs only-on-crossing" choice at alert creation (prevents alert storms); per-billable-metric usage alerts (Cadelora: worker-minutes metric); draft invoice as a live spend meter; commit ledger with drawdown history; embeddable iframes with `color_overrides` for white-labeling.
- **Borrow for Cadelora.** The whole threshold-notification model — Cadelora's 70/85/95% + 3x spike alerts map 1:1 to Metronome's percentage/absolute/spend alert types; live "draft invoice" as the usage meter's underlying concept; commit/credit ledger for prepaid worker-minutes; "before credits" vs "after credits" spend distinction for QuotaGuard caps.
- **Avoid / gaps.** Enterprise-heavy concepts (contracts, negotiated commits) exceed Cadelora's needs; dashboards are iframe-embeds not source-available components.
- **Sources.** https://docs.metronome.com/guides/customers-billing/optimize-customer-experience/customer-dashboards-and-reporting · https://docs.metronome.com/guides/customers-billing/set-up-notifications/threshold-notifications · https://metronome.com/blog/make-billing-part-of-the-product-experience · https://stripe.com/billing/usage-based-billing · https://docs.metronome.com/api-reference/customers/get-an-embeddable-customer-dashboard

### 9. Orb (usage-based billing) — https://docs.withorb.com

- **Console summary.** "The revenue design company" — SQL-defined metrics, cost/spend alerting with unusually precise semantics, prepaid credit ledgers. Acquired by Adyen July 2026.
- **Key screens.**
  - **Customer page → subscription card** shows an **alerts card**: which alerts triggered during the current billing period *and the time each threshold was exceeded* (https://docs.withorb.com/product-catalog/configuring-alerts). Trigger history visible per subscription — rare and valuable.
  - **Credits**: prepaid balance with daily grouped ledger entries ("each day's usage for a specific price, invoice, and credit block is represented as a single ledger entry") (https://docs.withorb.com/product-catalog/prepurchase).
- **Key flows.**
  - **Cost vs spend alerts** (https://docs.withorb.com/usage-alerting/spend-alerts): `cost_exceeded` evaluates the **running draft invoice total (net of credits)**; `spend_exceeded` evaluates **rated spend = sum of usage line-item subtotals in one currency, BEFORE credit drawdown, before invoice-level adjustments (discounts/minimums/maximums), before currency conversion, before taxes**. Use spend alerts "when you want to know what a customer consumed, independently of how it's paid for." Up to 50 spend alerts per subscription, one per currency+price_filters combination; `price_filters` can scope a cap to inference usage and exclude a platform fee. Webhook `subscription.spend_exceeded` fires **only for the highest threshold** if several are crossed in rapid succession (anti-spam detail worth copying).
  - **Balance alerts** (https://docs.withorb.com/usage-alerting/balance-alerts): explicit state transitions — `> 0 → 0` = `customer.credit_balance_depleted`; `≥ threshold → below threshold` = `customer.credit_balance_dropped`. Alert on depletion (threshold implicitly 0) or on a non-zero threshold.
  - **Threshold invoicing** already issued in the period doesn't reduce the spend-alert value.
  - **Plan-level vs subscription-level alerts**: create at plan level, Orb propagates to every subscription on that plan version; disable per-subscription.
- **Notable UI patterns.** Alert-trigger history with timestamps on the subscription card; documented distinction between consumption (gross) and invoice (net) alerting; only-highest-threshold webhook; daily-grouped credit ledger entries (compact ledger).
- **Borrow for Cadelora.** Expose alert triggers with *when-crossed* timestamps in the usage meter UI; alert on gross worker-minutes (spend) rather than only on billed amount; fire only the highest crossed threshold; plan-level alert defaults (70/85/95/3x configured per plan, overridable per workspace); grouped daily ledger for prepaid minute packs.
- **Avoid / gaps.** Spend alerts are API-created only ("The dashboard displays them but has no creation flow for them") — Cadelora should beat this by making alert config a UI feature; enterprise pricing (quote-only).
- **Sources.** https://docs.withorb.com/usage-alerting/spend-alerts · https://docs.withorb.com/usage-alerting/balance-alerts · https://docs.withorb.com/product-catalog/configuring-alerts · https://docs.withorb.com/product-catalog/prepurchase · https://docs.withorb.com/self-serve/product-access

### 10. Maxio — https://docs.maxio.com

- **Console summary.** B2B SaaS billing (ex-Chargify/Maxio Advanced Billing) with a strong **Billing Portal** and SaaS metrics. Sidebar: Home, Billing, Products, Customers, Payments, Reports, Finance, Development, Settings, Integrations.
- **Key screens.**
  - **Home dashboard**: "+30 new users, 15 invoices sent, 3 overdue" style stat rail — overdue count surfaced at nav level. Bronze/Silver plan cards with trial (Free 14 days), setup fee, tax, coupon (WELCOME10, never expires, stackable: no) shown inline.
  - **Billing Portal** (https://docs.maxio.com/billing/billing-portal): three-part model — how subscribers get in (invite email, magic-link-ish personalized URL, or admin opening it live), what they can do, what you control. Customer task table: **Cancellations** (immediately / at period end / with reason), **Products** (view/edit current purchase; metered products can't be edited), **My Account** (contact info, payment method, statements), **On Hold** (pause/resume), **Plan Details** (current balance, **estimated next billing amount**, billing details), **Plan Changes** ("Preview costs associated with moving to a new plan, **including proration**"), **Coupons**. Merchants toggle each capability; branding incl. custom CSS; **"Admin access: open a customer's portal yourself. Any action you take is live."**
  - **Invoice landing page**: public page where customer downloads PDF or **pays online**; "Preview and Send" modal with template selector + rendered preview pane.
  - **Proforma invoices**: preview of next renewal's charge (Relationship Invoicing).
- **Key flows.** Dunning: global cadence or per-product rules; retries for automatic, past-due notices for remittance; **"Account status: customer accounts can remain active while payment remains past due, or you can choose to restrict access once the dunning process resolves"** — the grace-period/restricted-mode toggle, stated as a product feature (https://www.maxio.com/billing/saas-billing-software). Usage: 71% cycle usage meter + real-time event graph in marketing screenshots; "Give customers visibility: break down usage and billing details so customers understand what they consumed, what they owe, and where they can expand."
- **Notable UI patterns.** "Estimated next billing amount" on the portal plan card; admin "open portal as admin, actions are live" with the warning label; per-capability portal toggle matrix; invoice landing page with pay-online CTA; overdue count in home stats; dunning end-state = access-restriction choice.
- **Borrow for Cadelora.** "Estimated next invoice" preview; dunning end-state choice (keep active vs restrict) — Cadelora's grace/restricted distinction; portal capability toggle matrix as the design basis for "which billing actions are self-serve"; admin-live-session warning copy.
- **Avoid / gaps.** Legacy Chargify IA (hover-menu driven: "locate the customer, hover over the Invoices drop-down"); metered products can't be edited in portal (same gap as Stripe).
- **Sources.** https://docs.maxio.com/billing/billing-portal · https://docs.maxio.com/billing/billing-portal/overview/understand-the-billing-portal · https://www.maxio.com/billing · https://www.maxio.com/billing/saas-billing-software · https://docs.maxio.com/billing/invoicing/settings/manage-invoices-settings · https://docs.maxio.com/billing/invoicing

### 11. FastSpring — https://developer.fastspring.com/docs/home-dashboard-overview

- **Console summary.** Merchant-of-record for digital products; Home dashboard is a genuinely good small-merchant landing: global search, account balance + next payout cards, recent activity tabs (Refunds / Chargebacks / Renewing Subscriptions / **Overdue Subscriptions**), each tab with its own search, sortable columns, clickable rows, CSV export.
- **Key screens.** Home; Revenue dashboard (net sales, refunds, geography, "subscription renewals" revenue); Subscription dashboard (MRR, Active Customers, Activations, Churn with **Customer Churn Rate vs Revenue Churn Rate** toggle); Trials dashboard; Retention dashboard; Orders/Subscriptions lists. Global search accepts order ID, email, last-4 card digits, wildcard names (`Ande*`). "No Data Available" placeholder explained in FAQ — explicit empty-state handling.
- **Key flows.** Subscription types: **Automatic-Renewal**, **Managed** (merchant/API-initiated charges — for usage-based rebills), **Manual-Renewal** (no stored payment; customer pays via portal before expiry or it cancels). Mid-cycle upgrades with automatic proration credits; pausing; grandfathered plans; automated dunning + card updater + localized emails. **Consumer account-management portal**: hosted, drop-in, users upgrade/downgrade/update payment/pause "without a single line of code"; embedded via Store Builder Library. B2B Digital Invoicing: quotes with eSignature + payment acceptance inside the quote.
- **Notable UI patterns.** Four-tab recent-activity table with per-tab search + CSV export; account balance/payout as clickable cards that navigate; drill-down KPI tiles ("click MRR to open detailed report with historical comparisons and segmentation"); churn-metric toggle.
- **Borrow for Cadelora.** "Overdue subscriptions" as a first-class home-dashboard tab; KPI tiles that link to drill-downs; per-tab search + export on activity tables; documented "No Data Available" empty state.
- **Avoid / gaps.** Consumer-software flavor (license keys, downloads); MoR branding on invoices; last-4-card-digit search is a PCI smell.
- **Sources.** https://developer.fastspring.com/docs/home-dashboard-overview · https://developer.fastspring.com/docs/subscription-dashboard · https://fastspring.com/subscription-management/ · https://fastspring.com/docs/subscriptions-overview · https://customer-portal.graebert.com/help_en_graebert/help_files/english/html/t_fastspring_purchases.html (an embedded FastSpring purchases screen in a customer's app — good example of vendor portal embedded via deep links)

### 12. Lemon Squeezy (now Stripe) — https://docs.lemonsqueezy.com/help/online-store/customer-portal

- **Console summary.** MoR for digital/SaaS products with two distinct customer-facing surfaces: **My Orders** (global, cross-store order history at app.lemonsqueezy.com/my-orders) and the **Customer Portal** (per-store billing portal at `https://[STORE].lemonsqueezy.com/billing`). Acquired by Stripe 2024; still operating.
- **Key screens / flows.**
  - **My Orders**: email magic-link login → all orders + subscriptions + downloadable files/links across every Lemon Squeezy store they've bought from. New file uploads propagate to past purchases; deleted files revoke access.
  - **Customer Portal**: view active + expired subscriptions with license keys and files; full billing history; **change between subscription products**; **pause/unpause, cancel/resume**; add/edit/delete payment methods and **assign different payment methods to different subscriptions**; update billing info + tax ID. Customization screen in merchant dashboard: toggle each feature/data shown, **live preview** of the portal as you toggle, choose which products/variants customers may switch between, set the "Back" link to your app (https://docs.lemonsqueezy.com/help/online-store/customer-portal).
  - **Access**: unsigned URL (magic-link login) or **signed URL from the API** (`urls.customer_portal`, valid 24h; also `urls.update_payment_method` deep link). Recommended pattern: request a fresh URL when the user clicks "Billing" in your app, then redirect — same as Stripe's on-click session minting (https://docs.lemonsqueezy.com/guides/developer-guide/customer-portal).
  - **Subscription statuses**: Active, On Trial, **Paused**, Past Due, **Unpaid ("all renewal retries have failed; may be in dunning")**, Cancelled (valid until period end), Expired. Explicit guidance: "Your customers should retain access to your app or product in all statuses apart from 'Expired'" — a clean access-policy rule stated in product terms (https://www.lemonsqueezy.com/docs/help/products/subscriptions).
  - **Proration in dashboard options**: "Apply changes with proration" / "Apply changes with proration and invoice immediately" / "Apply changes without proration" — plain-language radio options (maps to `invoice_immediately` / `disable_prorations` API flags).
- **Notable UI patterns.** Live-preview portal customizer with per-feature toggles + allowed-upgrade-target picker + back-link; per-subscription payment method assignment; cross-store order hub; plain-language proration radios; the "retain access in all statuses except Expired" rule.
- **Borrow for Cadelora.** The plain-language proration radio trio (use exactly these three labels in Cadelora's plan-change preview); per-subscription payment method assignment (rare, useful for teams); live-preview customization screen pattern for anything Cadelora lets orgs configure; the access-retention rule as explicit policy ("your queues keep draining in all billing states except hard-cancel/Expired").
- **Avoid / gaps.** Consumer-pro flavor (license keys); no SSO/RBAC concepts at all — useless for Category H; 24h signed URL is long-lived compared to Stripe's 5-min sessions.
- **Sources.** https://docs.lemonsqueezy.com/help/online-store/customer-portal · https://docs.lemonsqueezy.com/help/online-store/my-orders · https://docs.lemonsqueezy.com/guides/developer-guide/customer-portal · https://www.lemonsqueezy.com/docs/help/products/subscriptions · https://docs.lemonsqueezy.com/guides/tutorials/customer-portal-for-saas · https://www.lemonsqueezy.com/blog/subscriptions-just-got-a-refresh

---

## Category H — Per-company teardowns

### 1. Auth0 Dashboard (organizations, users, roles) — https://auth0.com/docs/manage-users/organizations

- **Console summary.** The canonical B2B IAM dashboard: tenants → organizations → members/roles/connections, plus tenant-level dashboard-access RBAC for your own team. Redesigned navigation ("improved information architecture and more structured layout").
- **Navigation & IA.** Sidebar: Applications, Authentication (Database/Social/Enterprise/Passwordless), **Organizations**, User Management (Users, Roles), Branding (Universal Login, Custom Domains, Email), Actions, Monitoring (Logs), Settings. Top-left tenant chip with dropdown: Settings, **Invite a member**, **Quota Utilization** (https://auth0.com/docs/get-started/dashboard).
- **Key screens.**
  - **Organization detail**: tabs = Overview, **Members**, **Invitations**, **Connections** (+ branding per org). Editor-Organizations role gets R/W on List/Overview/Members/Invitations/Connections and read-only on Users/Roles/Connections (feature-access matrix documented per role: https://auth0.com/docs/get-started/manage-dashboard-access/feature-access-by-role).
  - **Members view**: member rows → member detail → **Assign role** (multi-role, additive). Organization roles are **separate from tenant RBAC roles and only apply when logging in via that Organization** — clean scoping semantics (https://auth0.com/docs/manage-users/organizations/configure-organizations/add-member-roles).
  - **Invitations view**: Invite Members → pick Application → enter email(s) → optionally pick connection + pre-assign an org-scoped role → Send Invite(s). Pending invitations list with ⋯ → Remove invitation / **Copy invitation link**. Accepted invitations mark email verified. Email-only delivery, or generate URL only if you send it yourself; invitee must use the invited email (https://auth0.com/docs/manage-users/organizations/configure-organizations/send-membership-invitations).
  - **Just-in-time membership**: auto-add users on login via an enabled org connection.
- **Key flows.** Org creation → invite first members → (optional) enable per-org connections (branded federated login per customer) → assign roles. Tenant member management: Settings → Tenant Members → Add Member → email + role(s) → Invite; multiple roles combine permissions; MFA available for dashboard members. **Dashboard access roles** are a goldmine for Cadelora's own-console RBAC naming: Admin, Editor - Connections, Editor - Key Management, Editor - Organizations, Editor - Specific Apps, Editor - Users, Viewer - Users, Viewer - Config Settings (https://auth0.com/docs/get-started/manage-dashboard-access/add-dashboard-users).
- **Notable UI patterns.** Role-by-feature access matrix published as docs (use as the template for Cadelora's permission matrix doc/screen); per-org connections tab (each customer's IdP configured in the same screen shape Cadelora needs for /settings/sso); invitations list with pending state + copy-link; org-scoped vs tenant-scoped role separation; quota utilization in the account menu.
- **Borrow for Cadelora.** Invitation flow shape (app selection + email + optional role pre-assignment + pending list + copy link); org-scoped roles semantics ("operator in org A ≠ operator in org B"); role-permission matrix table; JIT membership via SSO connection; the Editor/Viewer role naming grammar ("Editor - Users", "Viewer - Config") maps neatly onto Cadelora's viewer/developer/operator/admin/owner.
- **Avoid / gaps.** Org Roles feature was Early Access for a long time; organizations can't be everything to everyone (docs warn about planning membership strategy); heavy tenant/org/connection concept stack is confusing without onboarding.
- **Sources.** https://auth0.com/docs/get-started/dashboard · https://auth0.com/docs/manage-users/organizations · https://auth0.com/docs/manage-users/organizations/organizations-overview · https://auth0.com/docs/manage-users/organizations/configure-organizations/send-membership-invitations · https://auth0.com/docs/manage-users/organizations/configure-organizations/add-member-roles · https://auth0.com/docs/get-started/manage-dashboard-access/add-dashboard-users · https://auth0.com/docs/get-started/manage-dashboard-access/feature-access-by-role

### 2. Okta Admin — https://help.okta.com/en-us/Content/topics/security/administrators-admin-comparison.htm

- **Console summary.** Enterprise admin console with the most granular standard-role permission matrix in the industry (Super Admin, Org Admin, Group Admin, App Admin, Read-only Admin, Mobile Admin, Help Desk Admin, Report Admin, API Access Management Admin, Group Membership Admin, Access Requests Admin, Access Certifications Admin…). Also custom admin roles = Admin + Role + **Resource set** triple.
- **Key screens.**
  - **Standard administrator roles and permissions** page: giant permission × role matrix with footnoted scoping (\* = only groups the admin manages; ° = can act on super admins). Notable rules documented inline: "Super admin is the only role that can manage users or groups with admin privileges"; "Admin roles can't be assigned to groups with more than 5,000 members"; "Group rules don't work with admin groups" (prevents delegated-admin privilege escalation) (https://help.okta.com/en-us/Content/topics/security/administrators-learn-about-admins.htm).
  - **Auditor (Read-Only) mode**: a *modifier* applied to any user/group's admin assignment — restricts to read-only across console AND API. "Don't enable for a group containing active super admins … immediately revokes their global modification privileges" (https://help.okta.com/en-us/Content/topics/security/custom-admin-role/auditor-admin-setting.htm).
  - **Admin role assignment reports**: console-only (API unsupported).
- **Key flows.** Assign role: user or group principal + role + optional resource targets; only super admin manages privileged principals; deactivation/reactivation edge cases documented (roles from group membership reactivate with the group).
- **Notable UI patterns.** Read-only as a *mode modifier* rather than a role — directly analogous to Cadelora's break-glass read-only banner; escalation-prevention rules as product constraints; group-scoped delegated admin ("Group Admin manages only their groups"); 5,000-member cap on admin groups surfaced in docs.
- **Borrow for Cadelora.** Read-only mode as an overlay on any session (break-glass = "Auditor mode" for the whole workspace); explicit anti-escalation rules in the RBAC model (admins can't grant roles they don't hold — Keycloak does this too); publishing the permission matrix as documentation.
- **Avoid / gaps.** Matrix sprawl (13+ roles) is overwhelming for a 5-role product; the console itself is famously dense; don't replicate the group-rule/admin-group complexity.
- **Sources.** https://help.okta.com/en-us/Content/topics/security/administrators-admin-comparison.htm · https://help.okta.com/en-us/Content/topics/security/administrators-learn-about-admins.htm · https://help.okta.com/en-us/Content/topics/security/custom-admin-role/custom-admin-roles.htm · https://help.okta.com/en-us/Content/topics/security/custom-admin-role/auditor-admin-setting.htm · https://help.okta.com/en-us/Content/topics/security/administrators-read-only-admin.htm

### 3. WorkOS (organizations, SSO connections, directory sync, Admin Portal) — https://workos.com/docs/admin-portal/guide

- **Console summary.** Two consoles: (a) the WorkOS dashboard (dev-side: organizations, connections, redirects, API keys), (b) the **Admin Portal** — a hosted, guided, per-organization configuration UI for *your customers' IT admins* to verify domains, configure SSO (SAML/OIDC) and Directory Sync, renew SAML certificates, and view audit logs. The Admin Portal is the best-in-class SSO setup wizard reference.
- **Navigation & IA.** Dashboard: Organizations list → org detail (domains, connections, members). Widgets: `<OrganizationSwitcher />`, `<AdminPortalSsoConnection />` embeddable React components (https://workos.com/docs/widgets/organization-switcher).
- **Key screens.**
  - **Admin Portal setup link generation**: dashboard org → "Invite IT contact" → select features (Domain Verification / SSO / Directory Sync / Log Streams / Audit Logs) → Next → enter IT contact emails or "Copy setup link". **Only one active link at a time; valid 30 days or until configured; "Manage" button revokes before issuing a new one** (https://workos.com/docs/admin-portal/a-setup-link-from-workos-dashboard). Portal links generated via API are ephemeral: **expire 5 minutes after issuance**; `intent` param scopes the session (`sso`, `dsync`, `audit_logs`, `domain_verification`, `certificate_renewal`).
  - **Admin Portal SSO screen**: IdP details + connection status, metadata configuration (view/edit), **"Test sign-in" button**, **Sessions list** (recent SSO sessions by timestamp, sortable by `state`; click a session → request/response detail — an SSO debugger inside the end-user wizard), and **"Reset Connection"** with confirm prompts (https://workos.com/docs/admin-portal/c-using-admin-portal/managing-sso-connections).
  - **Domain verification flow**: DNS TXT record instructions to prove domain ownership; verified domain required before SSO activates (unless org allows any domain).
  - **Organization Switcher widget**: dropdown of orgs the user can access; **"If an organization requires SSO or MFA, the user will be redirected to reauthorize with the new organization"** on switch — the security-recheck-on-switch pattern (https://workos.com/docs/widgets/organization-switcher).
- **Key flows.** Admin Portal session is **scoped to one organization; organizations may only have one connection**. IdP-specific walkthrough docs are embedded per step so IT admins self-serve without vendor support. Audit Logs intent exposes your org's audit trail to the customer's IT contact.
- **Notable UI patterns.** Feature-checkbox link generation; one-active-link rule with revoke; 5-minute ephemeral portal links (same hygiene as Stripe portal sessions); "Test sign-in" inside the setup UI; session request/response debugger; reset-connection with prompts; reauth-on-org-switch; per-IdP contextual instructions (Okta vs Entra vs Google Workspace wizards).
- **Borrow for Cadelora.** Everything about /settings/sso: scoped ephemeral setup links, feature checkboxes, test-connection button, session debugger, reset flow, per-IdP instructions, domain verification as a gate; reauth-on-org-switch for Cadelora's org switcher; "one active setup link" rule.
- **Avoid / gaps.** WorkOS dashboards are developer/IT-facing only — no end-user billing; single-connection-per-org limit is restrictive (Cadelora may want multiple SSO connections).
- **Sources.** https://workos.com/docs/admin-portal/guide · https://workos.com/docs/admin-portal/a-setup-link-from-workos-dashboard · https://workos.com/docs/admin-portal/c-using-admin-portal/managing-sso-connections · https://workos.com/docs/widgets/organization-switcher · https://workos.com/docs/reference/admin-portal/portal-link · https://workos.com/docs/authkit/sso

### 4. Keycloak Admin Console — https://www.keycloak.org/docs/latest/server_admin

- **Console summary.** Open-source IAM with a fully redesigned React + PatternFly admin console (new console default since v19, old removed v21). Self-hostable — same situation as Cadelora. Realms = isolated management spaces (users, credentials, roles, groups, clients). Organizations feature added to realms (2024–25).
- **Navigation & IA.** Top-left **realm dropdown** (switch/create realm; master realm is top-level); left nav grouped **Manage** (day-to-day: Clients, Client scopes, Roles, Users, Groups, Sessions, Organizations, Events) vs **Configure** (initial-setup functions), plus a **Dashboard** with monitoring + common-task shortcuts; Events/Import/Export moved into Dashboard (documented IA redesign: https://github.com/keycloak/keycloak-community/blob/main/design/admin-console-new-information-architecture.md).
- **Key screens.**
  - **Realm settings**: General (Display Name, enable/disable User Registration, Remember Me, Email as Username), Tokens (lifespan, signature algo, timeouts), Endpoints links (well-known OIDC/SAML URLs) shown on the first tab (https://medium.com/keycloak/keycloak-new-ui-realm-client-configuration-b57baa9da9f4).
  - **Clients**: create client (Client ID + type OIDC/SAML), import XML/JSON metadata, export configs.
  - **Roles**: composite roles redesigned — **associated realm + client roles in one table** (client roles prefixed with client name), separated into its own **Associated roles tab** with prominent **Add role / Remove** CTAs and fuzzy **search** (redesign rationale: https://www.redhat.com/en/blog/keycloak-ui-architecture).
  - **Admin permissions**: realm-level roles like `view-realm`, `view-users`, `view-clients`, `view-events`, `manage-users`, `manage-clients`, `manage-identity-providers`, `query-groups`, `query-users`, `impersonation`. **"Admins with the manage-users role will only be able to assign admin roles to users that they themselves have"** — the no-privilege-escalation rule, in an open-source product (https://www.keycloak.org/docs/latest/server_admin/index.html).
  - **Account Console v3** (end-user): personal account page, user-profile-driven attributes.
- **Key flows.** Create realm → configure user registration/remember-me → create client (OIDC or SAML, import metadata) → define roles/groups → assign. Dedicated per-realm admin consoles at `/admin/{realm-name}/console` with the `realm-management` client defining admin role set.
- **Notable UI patterns.** "General controls grouped together, advanced functionality in its own tab" per page; **inline explanatory text on every page** ("What is the difference between a role and a group?" answered on-screen); **Learn More buttons linking to the exact doc topic**; consistent save interactions across all features; accessibility as a redesign goal (WCAG 2 AA contrast, accessible form labels, unique focusable IDs — documented explicitly: https://developers.redhat.com/articles/2023/11/20/6-improvements-red-hat-build-keycloak-admin-console); realm dropdown as the multi-tenant switcher.
- **Borrow for Cadelora.** Manage-vs-Configure nav split; inline micro-documentation on settings screens + contextual "Learn more" links; associated-roles table with prefixed client roles; no-escalation role-granting rule for Cadelora's role management (an operator can only grant roles ≤ their own); realm-style workspace isolation; explicit WCAG-AA commitments in the redesign notes (matches Cadelora's a11y bar).
- **Avoid / gaps.** Still engineer-dense; realm/client/client-scope/scope-mapping jargon stack; Organizations feature UI went through multiple UX-issue cycles (GitHub #29016, #28735); PatternFly look reads "enterprise Linux."
- **Sources.** https://www.keycloak.org/docs/latest/server_admin/index.html · https://developers.redhat.com/articles/2023/11/20/6-improvements-red-hat-build-keycloak-admin-console · https://www.redhat.com/en/blog/keycloak-ui-architecture · https://github.com/keycloak/keycloak-community/blob/main/design/admin-console-new-information-architecture.md · https://medium.com/keycloak/keycloak-new-ui-realm-client-configuration-b57baa9da9f4 · https://www.keycloak.org/2024/03/keycloak-2400-released.html · https://www.univention.com/blog-en/2024/10/navigating-the-keycloak-admin-console

### 5. Microsoft Entra admin center — https://entra.microsoft.com

- **Console summary.** 65+ built-in roles, administrative-unit scoping, PIM just-in-time elevation, and the most developed "least privilege" doctrine.
- **Key screens.**
  - **Roles & admins** (Identity → Roles & admins → All roles): Service filter to narrow roles; **PRIVILEGED label** on sensitive roles; **warning banner when privileged role assignments exceed 10**; "Compare roles" — select up to three roles and diff their permissions side-by-side (from M365 admin center docs, same shell) (https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/best-practices).
  - **User → Assigned roles → Add assignments**: pick role → **Assignment type: Active or Eligible** (P2) — eligible roles require the user to *elevate* just-in-time; per-assignment date ranges; eligible and active roles listed separately on the user profile (https://learn.microsoft.com/en-us/entra/fundamentals/how-to-assign-roles-to-users).
  - **Least privileged role by task** reference table published as docs (https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/delegate-by-task).
  - **Administrative units**: scope a role to a subset of users/groups (e.g., Groups Administrator over one AU only).
  - **Global Administrator guardrail**: "A Global Administrator cannot remove their own Global Administrator assignment. This is to prevent a situation where an organization has zero Global Administrators" — the **last-admin lock, implemented at the platform level** (https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/permissions-reference).
- **Notable UI patterns.** PRIVILEGED badges; count-threshold warning banner (>10 privileged assignments); role comparison view; active vs eligible role assignment split; last-admin self-demotion block; "least privileged role by task" as a lookup; recommend Global Admin < 5 people.
- **Borrow for Cadelora.** Last-admin lock semantics straight from Entra (owner can't demote self if they're the last owner — Cadelora requirement); PRIVILEGED-style badge on owner role; compare-roles view for Cadelora's 5 roles; count warnings ("this workspace has 9 admins — that's a lot"); eligible-vs-active as a future break-glass model (break-glass credentials are *eligible*, must be activated with reason).
- **Avoid / gaps.** 65 roles is absurd for Cadelora; admin-center chrome is heavy; PIM is a separate licensed product.
- **Sources.** https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/best-practices · https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/permissions-reference · https://learn.microsoft.com/en-us/entra/fundamentals/how-to-assign-roles-to-users · https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/delegate-by-task · https://learn.microsoft.com/en-us/microsoft-365/admin/add-users/assign-admin-roles

### 6. Stytch — https://stytch.com/docs

- **Console summary.** B2B-first auth with the most explicit **RBAC policy model** (Resources × Actions × Roles) and drop-in **Admin Portal** React components. Their own dashboard's Team/Access Settings/SSO/SCIM pages are *built with* the Admin Portal components — dogfooding as proof.
- **Key screens.**
  - **Dashboard roles for your own team** (workspace-level): Admin, Developer, **Support Manager**, **Support Agent**, No Access — with a published permission matrix (Manage Live API Keys: Admin only; Test API keys: Admin+Developer; Impersonate Users: Admin/Developer/Support Manager; Trigger Password Resets + Revoke Sessions: everyone incl. Support Agent). Distinctly support-graded roles (https://stytch.com/docs/workspace-management/dashboard-roles).
  - **Admin Portal components** (https://stytch.com/docs/api-reference/b2b/frontend-sdks/react/prebuilt-ui/admin-portal/overview): `AdminPortalMemberManagement` (invite + manage members), `AdminPortalOrgSettings` (auth methods, JIT provisioning), `AdminPortalSSO` (self-serve SAML/OIDC connections), `AdminPortalSCIM`. RBAC-aware out of the box: "only Members with permission to `search` on `stytch.member` will be able to view and search for Members."
  - **RBAC policy dashboard** (stytch.com/dashboard/rbac): create Resources (with actions), Roles (permission collections with wildcards `*`); default resources `stytch.self`, `stytch.organization`, `stytch.member`, `stytch.sso`, `stytch.scim`; default roles `stytch_member` (auto-assigned to all, undeletable) and `stytch_admin` (auto-assigned to org creator, editable).
  - **Member management**: members uniquely identified by email *within an org*; roles additive (cumulative permissions).
- **Key flows.**
  - **Implicit role assignment**: by email domain ("all @stytch.com members get `developer`"), by SSO connection, or by SSO connection + IdP group ("via a specific SAML connection AND in `engineering` IdP group → developer"). Implicit roles **revoke automatically when the condition no longer matches** (https://stytch.com/docs/multi-tenant-auth/enterprise-ready/rbac/assigning-roles-to-members). This is the cleanest IdP-group→role mapping model found.
  - **SSO**: discovery by org (pick among active connections) or by email (`sso.discoverConnections` prioritization); Multi-Org SSO with **External SSO Connections** shared between orgs via Admin Portal UI ("New Connection → Add an external connection → input ConnectionID + owning OrganizationID").
  - **Enforcement doctrine**: gate UI client-side (`useStytchIsAuthorized('documents','read')` to disable/hide buttons) AND authorize server-side always.
- **Notable UI patterns.** Dogfooded admin components; support-graded dashboard roles; implicit role rules that auto-revoke; external/shared SSO connections UI; published per-role permission matrix; undeletable base role.
- **Borrow for Cadelora.** Support Manager/Support Agent distinction → Cadelora's "operator" could split into read-support vs act-support later; IdP-group→role mapping with automatic revoke (Cadelora's SAML group mapping for viewer/developer roles); resource-action RBAC naming for Cadelora's audit log action taxonomy (`jobs:redrive`, `queues:pause`); org-scoped member uniqueness; making the same member-management component power both the app and the vendor dashboard.
- **Avoid / gaps.** RBAC policy is JSON-doc-shaped — building a full policy editor UI is overkill for 5 fixed roles; don't expose policy editing to customers in v1.
- **Sources.** https://stytch.com/docs/workspace-management/dashboard-roles · https://stytch.com/docs/api-reference/b2b/frontend-sdks/react/prebuilt-ui/admin-portal/overview · https://stytch.com/docs/multi-tenant-auth/enterprise-ready/rbac/assigning-roles-to-members · https://stytch.com/docs/multi-tenant-auth/enterprise-ready/rbac/create-rbac-policy · https://stytch.com/docs/b2b/guides/sso/external-connections

### 7. Frontegg — https://frontegg.com/product/admin-portal

- **Console summary.** Embeddable Admin Portal ("admin box") for B2B SaaS: team management, groups, security, API tokens, webhooks, audit logs, subscription — toggled per module in a visual **Builder**. The entitlements angle (roles + permissions + plans + feature flags in one engine) is unique among Category H.
- **Key screens.**
  - **Builder → Self-service portal**: click modules to activate; changes published per environment; users only see modules they have permissions/entitlements for — **feature visibility AND role permission both required** ("even if a feature is turned on in the Builder, a user must have a role with permissions granting read or write … or they must be entitled") (https://developers.frontegg.com/ciam/guides/admin-portal/intro).
  - **Workspace modules** (https://developers.frontegg.com/ciam/guides/admin-portal/workspace-modules): Account details (company name, address, website, **timezone, currency**), Users (invite, invite links, assign roles, enable/disable users, revoke sessions, resend activation), Groups, SSO config, SCIM provisioning, **Audit logs**, API tokens, Webhooks.
  - **Roles page (self-service)**: end-customer admins create custom roles — name, description, "Copy permissions from" dropdown to seed from an existing role, then assign permissions. Vendor classifies each permission as **Assignable / Always / Never** for tenant delegation (https://frontegg.com/blog/self-service-role-configuration).
  - **Permissions**: fixed `fe.`-prefixed keys (`fe.secure.read.users`, `fe.secure.write.users`, `fe.secure.delete.users`, `fe.secure.read.audits` → Audit logs tab, `fe.secure.read.samlConfiguration`, `fe.secure.read.tenantApiTokens` …) each mapped to a portal location — a published permission→UI-location table (https://developers.frontegg.com/ciam/guides/authorization/rbac/permissions).
  - **Users dashboard** (management side): KPIs (new/active accounts, company domains), per-user row: accounts, apps, roles, verification status, MFA enrollment.
- **Notable UI patterns.** Module toggle Builder (compose your own admin portal); Assignable/Always/Never permission classification for delegation; permission key → screen-location mapping table; invite-by-link that grants the *inviter's* role ("shareable link which signs the new member in at the same role as whoever created the link" — convenience with an escalation caveat); vendor-defined + tenant-defined role layering; "delegated administration without privilege escalation" doctrine.
- **Borrow for Cadelora.** The Builder pattern for Cadelora's *self-hosted* nature: let the instance owner toggle which console modules exist; permission key→UI location mapping as internal design discipline; assignable-permission classification for future custom roles; invite links with role = inviter's role (but cap at operator — never auto-admin); audit-log + API-token + webhook modules as the default workspace module set.
- **Avoid / gaps.** Frontegg's breadth (entitlements + billing + auth in one) creates concept soup; `fe.` fixed permission list can't be edited (fine, but rigid); invite-link role inheritance is an escalation risk if links are forwarded.
- **Sources.** https://frontegg.com/product/admin-portal · https://developers.frontegg.com/ciam/guides/admin-portal/intro · https://developers.frontegg.com/ciam/guides/admin-portal/workspace-modules · https://developers.frontegg.com/ciam/guides/authorization/rbac/permissions · https://developers.frontegg.com/ciam/guides/authorization/rbac/roles · https://frontegg.com/blog/self-service-role-configuration · https://frontegg.com/guides/user-role-and-permission

### 8. Descope — https://docs.descope.com

- **Console summary.** Flow-based auth vendor with rich tenant/RBAC/audit tooling and embeddable **Admin Widgets** (User Management, Role Management, Audit, Tenant Profile) for your app.
- **Key screens.**
  - **Tenants page**: create/update/activate/disable tenants via three-dot row menu; filters ("every disabled tenant"); **sub-tenants** with hierarchy and role inheritance options; custom tenant attributes (text/numeric/boolean/single/multi select/date/month-day) on a dedicated tab; tenant detail tabs: Authentication Methods (tenant policies "can only be **more restrictive** than the project policy — you cannot loosen requirements at the tenant level"), Authorization (tenant-level roles + mark project roles as default for the tenant), Styling, Users, Settings (https://docs.descope.com/management/tenant-management/tenant).
  - **RBAC**: project-level roles (shared across tenants) vs tenant-level roles; same user can hold different roles per tenant; **Tenant Admin** role bundles SSO Admin, User Admin, and Impersonate permissions; a **SCIM** role appears when a SCIM access key exists; Super User permission for full system access (https://docs.descope.com/authorization/role-based-access-control).
  - **SSO group mapping**: IdP groups → roles (RBAC) and/or → FGA relations, independently; **Default roles** when no group matches; **"Override roles"** toggle — additive by default, or replace the user's tenant roles on every login/sync (https://docs.descope.com/sso/sso-mapping). SSO Setup Suite link generation per tenant from the Tenant Profile widget.
  - **Audit**: `UsersRolesAssociationsModified` events with `operation` (add/remove/set/recalculate), affected user IDs and login IDs, tenant scoping; per-change-type tenant events recording **new and previous values** (`TenantForceSSOModifiedEventData`: `force_sso`, `old_force_sso`, `force_sso_exclusions`, `old_force_sso_exclusions` …) — before/after audit fields (https://docs.descope.com/audit-trails-and-integrations). Audit Widget with configurable visible event types + export.
  - **Dashboard (company) roles**: Admin, Developer, **Support** (read auth/flows/connectors; R/W users, access keys, tenants, audit), **Auditor** — plus granular permission scopes (Agentic Hub View, Audits View, User Access Policy Edit…) (https://docs.descope.com/management/company-settings).
- **Notable UI patterns.** Before/after values in every audit event; audit events with operation verbs (add/remove/set/recalculate); tenant policy can only tighten; Override-vs-add role mapping toggle; tenant-scoped audit search; SCIM role auto-materializing; audit widget with event-type visibility config + export.
- **Borrow for Cadelora.** **Dual-logged audit with old_value/new_value for every settings change** — exactly Cadelora's "dual-logged break-glass audit trail" requirement; operation-verb event taxonomy; "tenant policies may only be more restrictive" rule for org-level MFA/SSO enforcement; Auditor dashboard role; audit export.
- **Avoid / gaps.** Flow-builder conceptual overhead; FGA/ReBAC layer beyond Cadelora's scope.
- **Sources.** https://docs.descope.com/authorization/role-based-access-control · https://docs.descope.com/management/tenant-management/tenant · https://docs.descope.com/sso/sso-mapping · https://docs.descope.com/audit-trails-and-integrations · https://docs.descope.com/widgets/admins · https://docs.descope.com/management/company-settings

### 9. Corbado (passkeys) — https://docs.corbado.com

- **Console summary.** Passkey-first auth with the deepest **passkey UX doctrine** found anywhere: a catalogue of **28 passkey UI flows** with acceptance criteria, plus a Management Console with adoption analytics. Products: Corbado Connect (embed in existing app) and Corbado Complete.
- **Key screens.**
  - **Passkey List component** (`CorbadoConnectPasskeyList`, profile/account section): lists passkeys with **device it was created on + last used** metadata; delete; append new; error states specified per case: unsupported device, passkey-already-exists, abort, API error — a component-level error-state spec (https://docs.corbado.com/corbado-connect/web-ui-components/corbadoconnectpasskeylist).
  - **Passkey Management flow spec** (https://docs.corbado.com/passkey-ui-flows/native/passkey-management): empty state when no passkeys; entries show authenticator/passkey-provider name **resolved from AAGUID, with a neutral name when no trusted mapping exists instead of guessing**; revoke is irreversible → confirm modal; **server deletion ≠ credential-manager cleanup** — stale passkeys may keep appearing in Conditional UI until the Signal API is honored, "this can make the settings screen appear broken" → reconcile list from server state, treat signaling as best-effort. Six enumerated error states (load fail, user abort, API error, delete fail, already exists, no passkey support — "omit or disable only the add action with an accurate explanation; keep the server-side list and revoke actions available").
  - **Management Console**: Device analytics, Login analytics, Activation analytics, **Passkey Funnel** (process mining of authentication: append flows, login paths, fallback rates, abort analysis), Event monitoring, User & process search, **User management** (blacklist problematic users, delete corrupted passkeys for support), **Gradual Rollout** (phase passkeys by IP, OS, or % of users), **Passkey Intelligence** (context rules: device capabilities and available authenticators decide whether creation is offered) (https://docs.corbado.com/corbado-connect/management-console/overview).
  - **Config**: **passkey pop-up frequency** (prompt users without a passkey after login — every login up to once every 3 months); **cross-device authentication strategy** = Minimize / Standard / Maximize (matrix defining CDA availability at signup vs login) (https://docs.corbado.com/corbado-complete/overview/configuration/passkey-configuration).
  - **Analytics reporting**: passkey login success, fallback usage (no passkey vs unavailable vs **manual fallback** — users who *choose* not to use an available passkey), append screen views, skip rates, DAU/MAU; passkey auth-time histogram benchmarked **against average password auth time** (https://docs.corbado.com/corbado-connect/management-console/analytics/reporting).
- **Notable UI patterns.** Frequency-capped passkey prompts; cross-device strategy matrix; AAGUID-resolved authenticator names with neutral fallback; explicit "deletion is server-side revocation, credential-manager cleanup is best-effort" honesty; error states enumerated per flow; funnel analysis incl. manual-fallback metric; gradual rollout by rule.
- **Borrow for Cadelora.** /login + /settings/security passkey UX wholesale: prompt frequency setting, passkey list with device + last-used, revoke with confirm, the six error states, conditional-UI login, cross-device strategy naming; benchmark passkey vs password auth time in Cadelora's own analytics copy.
- **Avoid / gaps.** Passkey-only focus (no billing); 28-flow catalogue is more than Cadelora needs — pick login, conditional login, append-after-login, list/manage, delete-confirm.
- **Sources.** https://docs.corbado.com/passkey-ui-flows/native/passkey-management · https://docs.corbado.com/passkey-ui-flows/overview · https://docs.corbado.com/corbado-connect/management-console/overview · https://docs.corbado.com/corbado-complete/overview/configuration/passkey-configuration · https://docs.corbado.com/corbado-connect/management-console/analytics/reporting · https://docs.corbado.com/corbado-connect/web-ui-components/corbadoconnectpasskeylist · https://docs.corbado.com/corbado-connect/management-console/analytics/funnel-analysis

### 10. Passage (passkeys, by 1Password) — https://docs.passage.id

- **Console summary.** Passkey Complete (full IdP) and Passkey Flex (add passkeys to existing auth). Console + embeddable custom elements: `<passage-auth>`, `<passage-login>`, `<passage-register>`, `<passage-profile>` — one-line web-component integration.
- **Key screens.**
  - **Console app creation**: "Embedded login experience" vs hosted; fields = Authentication Origin, Redirect URL; App ID copy-from-dashboard.
  - **Auth settings page**: configure login methods — passkeys (default), SMS/email one-time codes, magic links, social (Google/Apple/GitHub); fallbacks **configurable as fallback or primary** (https://passage.1password.com/product/passkey-complete).
  - **Passkey Flex dashboard** (https://docs.passage.id/flex/dashboard): Total users with passkeys; **Monthly active users ("used to determine monthly billing")**; passkey authentication time histogram (median, average, and **static average-password benchmark**); incomplete passkey events over time ("a spike may be cause for investigation"); usage by platform; usage over time with period-over-period % change and register/login toggles.
  - **Add-passkey flow**: `canRegisterPasskey()` helper **conditionally renders the button** only when the device/browser can create a passkey; backend mints a transaction ID; `passkey.register(transactionID)` triggers WebAuthn; nonce verification; external ID mapping between your DB and Passage (https://docs.passage.id/flex/add-passkey).
- **Notable UI patterns.** MAU-as-billing-metric dashboard parity (usage meter that mirrors the bill — Cadelora should show worker-minutes the same way); capability-gated buttons (`canRegisterPasskey`); incomplete-event monitoring as a health metric; web-component API for auth UI.
- **Borrow for Cadelora.** Conditionally rendering passkey actions on capability detection; "incomplete auth events" as a status-page/diagnostics metric; the passage-profile element pattern → Cadelora settings/security page as a mountable region; period-over-period change chips on usage charts.
- **Avoid / gaps.** Consumer-weighted (no orgs/RBAC/SSO-tenant model at Passage's level); no billing console beyond MAU count.
- **Sources.** https://docs.passage.id/complete/elements · https://docs.passage.id/flex/dashboard · https://docs.passage.id/flex/add-passkey · https://passage.1password.com/product/passkey-complete · https://docs.passage.id/getting-started/quickstart

### Clerk-style org management (bonus depth, cross-cutting reference) — https://clerk.com/docs/guides/organizations/overview

- **Console summary.** Not on the assigned list but the assignment's named reference for org-management UX. Prebuilt component trio: `<OrganizationSwitcher />`, `<OrganizationProfile />`, `<CreateOrganization />` (+ `<OrganizationList />`), all embeddable as modal or page (`organizationProfileMode: 'modal' | 'navigation'`).
- **Key screens.**
  - **`<OrganizationProfile />` tabs** (https://clerk.com/docs/react/reference/components/organization/organization-profile): **General** (org info; members see *Leave organization*; admins additionally see *Update profile*, *Verified domains* (add domain; auto-join or request-to-join by email domain), *Delete organization*); **Members** (member list with join dates + roles; admin actions: invite, change role, remove; nested tabs for **Invitations** and **Requests**); **Billing** (plans, payment methods, statements/payment history); **Security** (self-serve SSO — appears only for members holding `org:sys_entconns:manage` when self-serve SSO is enabled; plus self-serve Directory Sync); **API keys** (create/rotate/revoke).
  - **`<OrganizationSwitcher />`**: dropdown of joined orgs + optional Personal Account; handles create + manage + switching; **updates the active org in the session so your app enforces the right permissions**; supports different roles per org; multi-tab safe ("work with different Organizations simultaneously across multiple tabs … always ensuring security and correctness of Organization-specific data for each browser context").
  - **Dashboard Organizations page** (vendor side): org detail with members, invitations, subscriptions, payments, settings; org analytics ("spot which Organizations are growing, staying active, or dropping off").
- **Key flows / rules.**
  - **Creator Role**: org creator auto-assigned a designated Creator role (default `org:admin`) which **must** include `org:sys_memberships:manage`, `org:sys_memberships:read`, `org:sys_profile:delete`; Creator Role is reassignable but not deletable while designated — a generalized last-admin lock (https://clerk.com/docs/guides/organizations/control-access/roles-and-permissions).
  - **Default Role**: pre-filled in invitations, used for verified-domain enrollment; reassignable, not deletable while designated.
  - **Membership model**: "Membership required" (default for B2B) vs "Membership optional" (personal workspace + orgs, for hybrid B2C→B2B).
  - **Role Sets**: roles available in the dropdown are limited to the org's assigned Role Set.
  - Three ways to add members: invitations (bottom-up, role-controlled), verified domains (company-wide auto-join or request-approval), enterprise SSO connections (top-down, IT-managed) — explicitly combinable ("manual invitations for contractors alongside domain-based enrollment for employees").
- **Notable UI patterns.** Role-gated tab visibility (Security tab only appears with SSO permission); admin-only vs member-only actions on the same screen; invitations + requests as sibling tabs; Verified domains with auto-join/request modes; Creator-role floor permissions; active-org-per-tab semantics.
- **Borrow for Cadelora.** The `<OrganizationProfile />` tab structure is nearly a wireframe for Cadelora's settings area (General/Members/Security/API keys); role-gated tabs; invitations & requests tabs; verified-domain auto-join; Creator-role minimum permissions = Cadelora's owner floor (`manage members`, `read members`, `delete org`) + last-owner lock; org switcher with per-tab session scoping.
- **Avoid / gaps.** Clerk is a hosted dependency — Cadelora is self-hosted, so borrow patterns, not architecture; Personal Accounts concept is extra scope.
- **Sources.** https://clerk.com/docs/guides/organizations/overview · https://clerk.com/docs/guides/organizations/create-and-manage · https://clerk.com/docs/react/reference/components/organization/organization-profile · https://clerk.com/docs/guides/organizations/control-access/roles-and-permissions · https://clerk.com/docs/guides/organizations/configure · https://clerk.com/components/organization-switcher

---

## Cross-console patterns

### Pricing / upgrade flows
- **Plan grid caps at 4**: Stripe pricing table hard-caps 4 products/interval, 3 prices/product (docs.stripe.com/payments/checkout/pricing-table). Cadelora's 4 tiers fit the proven maximum.
- **Billing-interval toggle** is universal (monthly/annual with save badge); Stripe's own Billing pricing page shows annualized tiers with "Save 11–18%" chips per tier — put the savings % on the card, not just the toggle.
- **Proration preview = 3 sections** (Paddle `plan-change-breakdown`): Charged today / Next invoice / Ongoing billing, with a human-readable summary sentence and a compact-preview→expand pattern. Skeleton state when preview API is pending. Labels adapt to collection mode ("Charged Today" vs "Invoice Created").
- **Change timing rules, stated simply** (Paddle): upgrades immediate + prorated charge; same-total immediate free; downgrades at renewal. Lemon Squeezy's dashboard radios: "Apply changes with proration / with proration and invoice immediately / without proration." Recurly uses a two-tab Immediately vs At-renewal UI listing what can change in each mode.
- **Cancellation**: Stripe/Recurly/Lemon Squeezy/Maxio all converge on immediate vs at-period-end (+ reason capture); Stripe portal adds deflection (coupon offer + reasons via webhook); Paddle adds survey + dynamic offer. Post-cancel undo = "Don't cancel"/reactivate until period end.
- **Enterprise tier**: universally "Contact us / Custom" — never a Checkout button on the $999+ card.

### Usage meters
- **Threshold alert families** (Metronome): balance ≤ amount, % remaining, spend in period, per-metric usage, invoice total. Config includes "alert customers already past threshold vs only future crossers."
- **Gross vs net** (Orb): rate consumption before credits vs draft-invoice total after credits — pick the metric the customer can act on.
- **Trigger history on the subscription card** (Orb): each alert + timestamp it was crossed; only highest threshold fires webhook when several cross at once.
- **Live draft invoice** (Metronome): usage meter is really a draft invoice updating in real time; "up-to-date spend visibility … preventing surprises" is their stated #2 customer need.
- **Wallet ledger** (Lago/Orb): balance + prepend activity list (purchases, deductions, voids), daily-grouped entries.
- **Capacity-gated meter UX** (Passage): dashboard metric that mirrors billing (MAU) — Cadelora's worker-minutes meter should likewise be *the* billing number, not an approximation.

### Grace / dunning / restricted states
- **Status vocabulary** (Recurly + Lemon Squeezy): Active → Past Due (first decline) → Unpaid (retries exhausted) → Canceled-at-period-end → Expired. Paused is orthogonal. Lemon Squeezy's policy line: "retain access in all statuses apart from Expired."
- **Payment-action gating** (Stripe portal redesign): past_due/unpaid subscriptions can't be *changed* — UI replaces plan actions with payment actions (update card / confirm payment / pay hosted invoice). Cancellation remains possible.
- **End-of-dunning choice** (Maxio): keep account active while past due, or restrict access when dunning resolves — an explicit product setting, i.e., grace vs restricted is a configurable policy, which is exactly Cadelora's grace-banner → restricted-mode arc.
- **Dispute hold** (Stripe): automatic subscription cancellation on dispute is configurable (immediate-no-prorate vs at-period-end) — Cadelora's dispute-hold banner should freeze plan changes and new spend while showing a resolve path.
- **Recovery analytics** (Recurly): attribute recoveries to retries vs customer self-serve updates vs manual — justifies the in-app "fix payment method" banner.
- **Compliance reminder** (Recurly): Mastercard-mandated reminder must include cancellation instructions — copy to keep in mind if Cadelora bills cards directly.

### Invoices
- Table columns that earn their place: number, status, date, amount, **credits applied**, **retry attempt** (Chargebee), PDF, pay-now link. Filters by status/customer; column customization; CSV export; email/resend.
- **Hide zero-usage line items** (Zuora) — essential for usage-heavy invoices.
- **Invoice landing page** (Maxio): public page to download PDF or pay online — good model for emailed invoice links.
- **Async PDF status inline** (Zuora): N/A / Pending / Processing / Error — an honest sub-state within the "loading/unknown" family.
- **Finance review before finalize** (Lago) + **draft → posted lock** (Zuora): editing allowed pre-finalization, adjustments only after.

### Roles & permissions
- **The permission-matrix-as-documentation** pattern (Auth0, Okta, Stytch, Frontegg all publish theirs): role × feature table with R/W/RO cells.
- **No-privilege-escalation rule** (Keycloak, Auth0 dashboard): an admin can only grant roles they themselves hold; Okta adds structural rules (admin groups can't be rule-driven; 5,000-member cap).
- **Last-admin locks**: Entra blocks Global Admin self-demotion when last; Clerk's Creator Role has floor permissions and can't be deleted while designated — Cadelora: block owner self-demotion when last owner, with an explicit error state.
- **Read-only as a mode, not a role** (Okta Auditor mode; Aperium's "Write actions are blocked while you are viewing as another user") — matches Cadelora's break-glass read-only banner.
- **Role-gated UI** (Clerk Security tab; Stytch RBAC-aware Admin Portal; Frontegg module + permission double-gate): hide or disable by permission client-side, always enforce server-side.
- **Support-graded roles** (Stytch Support Manager/Agent, Descope Support/Auditor): non-destructive writes allowed (reset password, revoke session) without config access.
- **IdP-group→role mapping with auto-revoke** (Stytch implicit rules; Descope additive-vs-override toggle).

### SSO setup
- **Scoped, ephemeral setup links** (WorkOS): one active link per org, 30-day or until-configured, revoke-and-regenerate; API portal links expire in 5 minutes; `intent` scopes the session.
- **Guided per-IdP wizards with embedded instructions** (WorkOS Admin Portal): DNS TXT domain verification gate; "Test sign-in" button; session request/response debugger; "Reset Connection" with prompts.
- **More-restrictive-only tenant policies** (Descope): org-level auth policy can tighten but never loosen the instance policy.
- **Domain verification as prerequisite** (WorkOS, Clerk verified domains): auto-join or request-to-join by email domain.
- **SSO enforcement + exclusion list** (Descope Tenant Profile: `force_sso`, `force_sso_exclusions`) — break-glass accounts can be excluded from forced SSO, which is exactly how Cadelora should keep local break-glass logins working when SSO is enforced.

### Audit logs
- **Dual-identity rows** (impersonation doctrine, aggregated): every event records actor + effective subject + tenant + reason; start/end events bracket the session; Harness shows remaining session time in the banner and emails the impersonated user; Aperium blocks writes during view-as; Appwrite returns `impersonatorUserId` for banner rendering; agenticboilerplate's five rules (never impersonate another admin; never self; time-box; banner on every page; audit both ends).
- **Before/after values** (Descope): every settings change logs `field`, `new`, `old` — the strongest audit-detail model found.
- **Operation verbs** (Descope add/remove/set/recalculate; Appwrite ImpersonationStarted/Ended/Revoked): consistent, greppable event names.
- **Filters**: by event type, actor, tenant, external ID; export; event-type visibility config (Descope Audit Widget).
- **Append-only, separate storage** (AppMaster doctrine): "keep audit storage separate from everyday admin tools so a single compromised account cannot erase its own tracks" — Cadelora's dual-logged requirement maps to writing audit rows to both the app DB and an append-only sink.

### Passkeys / MFA
- **Prompt frequency settings** (Corbado: every login → once per 3 months) instead of nagging every session.
- **Cross-device strategy matrix** (Corbado Minimize/Standard/Maximize).
- **Capability-gated buttons** (Passage `canRegisterPasskey()`): render passkey actions only when the device can do them; on unsupported devices disable *only the add action* with an accurate explanation, keep list/revoke available.
- **Passkey list metadata**: authenticator name from AAGUID (neutral fallback, never guess), created-on device, last used; revoke with irreversible-confirm modal; stale credential honesty (server revocation ≠ credential-manager cleanup).
- **Conditional UI login** (autofill passkey in the email field) + explicit fallback links.
- **Error-state catalogue per flow** (Corbado's 6 states for passkey management; Passage incomplete-events monitoring).
- **Auth-time benchmarking** (Passage histogram vs password average; Corbado login analytics) — passkey speed is a marketing asset inside the settings screen.
- **MFA enrollment UX**: Auth0 dashboard supports MFA for dashboard members; Frontegg user rows show MFA-enrollment status; tenant MFA policies that only tighten (Descope).

---

### 8-state coverage matrix (applied to Cadelora screens)

The requirement that every data view renders 8 explicit states (loading, empty, partial, stale, unknown-after-timeout, error incl. 402, conflict, forbidden) has partial precedent across the studied consoles. Mapping each state to the closest observed pattern:

| State | Closest observed pattern | Vendor / source |
|---|---|---|
| Loading | Paddle `plan-change-breakdown` renders a skeleton when `breakdown` is `undefined`; Auth0/Stripe tables show row skeletons | developer.paddle.com/sdks/components/plan-change-breakdown |
| Empty | FastSpring "No Data Available" placeholder with FAQ explaining why (new store / no transactions / no matching activity); Corbado empty passkey list state | developer.fastspring.com/docs/home-dashboard-overview · docs.corbado.com/passkey-ui-flows/native/passkey-management |
| Partial | Zuora invoice PDF status N/A/Pending/Processing/Error shown inline; Stripe usage alerts note that evaluation includes pre-existing usage; Orb "threshold invoices already issued don't reduce the spend-alert value" | docs.zuora.com/…/invoice-details-view · docs.withorb.com/usage-alerting/spend-alerts |
| Stale | Orb shows the time each alert threshold was crossed on the subscription card; Metronome notes alerts are evaluated "within minutes" of usage events — timestamped data is treated as possibly-lagging | docs.withorb.com/product-catalog/configuring-alerts · docs.metronome.com/…/threshold-notifications |
| Unknown (timeout) | WorkOS SSO session list lets you click a session to see the IdP request/response; Descope LoginStarted/LoginStartedFailed events mark in-flight auth — a "still waiting on IdP" UI state | workos.com/docs/admin-portal/c-using-admin-portal/managing-sso-connections · docs.descope.com/audit-trails-and-integrations/audit-events |
| Error (incl. 402) | Stripe portal's past-due payment-action card replaces plan controls; Lemon Squeezy Unpaid status is a first-class subscription state; Paddle plan-change errors surface in the preview step before confirm | docs.stripe.com/customer-management · lemonsqueezy.com/docs/help/products/subscriptions |
| Conflict | Stripe "scheduled update in place" blocks portal subscription edits until removed; Recurly overlapping status filters; Frontegg "Changes must be published to each environment separately" | docs.stripe.com/customer-management · docs.recurly.com/docs/subscription-dashboard · developers.frontegg.com/ciam/guides/admin-portal/intro |
| Forbidden | Okta Auditor (Read-Only) mode blocks writes across console AND API; Aperium "Write actions are blocked while you are viewing as another user"; Clerk Security tab hidden without `org:sys_entconns:manage`; Stytch Admin Portal gated on `search` on `stytch.member` | help.okta.com/…/auditor-admin-setting.htm · clerk.com/docs/react/reference/components/organization/organization-profile · stytch.com/docs/…/admin-portal/overview |

### Billing state machine implied by the sources

Distilled from Recurly's status filters, Lemon Squeezy's status list, Stripe's `past_due`/`unpaid` handling, Maxio's dunning end-state choice and Stripe's dispute-cancellation options:

1. **trialing** — full access; portal change may end trial unless `continue_trial` (Stripe).
2. **active** — full access; plan changes allowed; upgrade immediate-prorated, downgrade at renewal (Paddle rule).
3. **past_due (grace)** — first payment failure; **amber banner**; payment-method update is the primary CTA; plan changes gated (Stripe portal) but jobs keep running (Lemon Squeezy access rule); retries continue on schedule (Stripe Smart Retries ~8 tries/2 weeks; Recurly retry schedule); dunning emails per step.
4. **unpaid (retries exhausted, pre-restriction)** — **red banner** with days-remaining; pay-now CTA; still not restricted until policy fires (Maxio end-of-dunning choice).
5. **restricted (post-grace)** — read-only/limited console for workloads (Cadelora's QuotaGuard-style enforcement); global banner; **billing, invoices, export, cancellation, security, GDPR erasure remain fully usable** (never-paywall); recovery = payment succeeds → back to active; or plan downgrade to Free.
6. **disputed (hold)** — separate banner; plan changes frozen; resolve path (respond/submit evidence) shown; cancellation behavior configurable per Stripe's two options.
7. **canceled-at-period-end** — Recurly "Canceled" / Lemon Squeezy "Cancelled": still active until term close, "Don't cancel" undo button visible (Stripe dashboard pattern), reactivation allowed up to period end.
8. **expired** — only state where access is not retained (Lemon Squeezy rule); data export + erasure still reachable.

Conflict state to model explicitly: **scheduled change already pending** (Stripe: "customers can't update subscriptions that have an update scheduled … if the portal configuration allows updates at the end of the billing period, customers can remove the scheduled update in the portal") → Cadelora should show a "Scheduled change: downgrade to Pro on Mar 1 · Cancel change" card rather than letting a second change silently overwrite.

### Comparison matrix — which console to look at for which Cadelora screen

| Cadelora surface | Primary references | Secondary references |
|---|---|---|
| /billing plan grid + interval toggle | Stripe pricing table (4-product cap) · Stripe Billing pricing page (Save % chips) | Maxio plan cards (trial/setup fee/coupon inline) |
| Proration preview modal | Paddle `plan-change-breakdown` + `plan-change-preview` | Maxio portal "preview costs incl. proration" · Lemon Squeezy proration radios · Recurly two-tab change UI |
| Usage meter + 70/85/95% + 3x alerts | Metronome threshold notifications (types, targeting, already-met) · Orb spend vs cost alerts + trigger timestamps | Lago wallet ledger · Passage MAU dashboard parity |
| Past-due / grace / dispute banners | Stripe portal past-due payment-action gating · Maxio dunning end-state choice · Stripe dispute auto-cancel settings | Recurly recovery-reason analytics · Chargebee retry-attempt column |
| Invoices table | Chargebee invoice columns/filters/export · Zuora hide-zero-items + PDF status | Maxio invoice landing page (pay online) |
| Customer Portal handoff | Stripe portal sessions (5-min ephemeral, deep links) · Lemon Squeezy signed URL on-click | Paddle portal deep links |
| /login + /signup passkeys/MFA/SSO | Corbado passkey flow catalogue + error states · Passage capability gating | Stytch SSO discovery by email · Descope more-restrictive-only tenant policy |
| /settings/sso | WorkOS Admin Portal (setup link, test sign-in, session debugger, reset) | Descope SSO Setup Suite + force_sso exclusions · Frontegg tenant SSO self-service |
| Team members / roles / last-admin | Clerk OrganizationProfile (tabs, Creator role floor) · Entra last-admin lock + PRIVILEGED label | Keycloak no-escalation rule · Auth0 invitation flow + role-permission matrix · Stytch implicit roles |
| /settings/audit + break-glass | Descope before/after audit fields · Harness/Appwrite dual-identity impersonation rows | Okta Auditor read-only mode · Aperium write-block banner |
| Org switcher | WorkOS OrganizationSwitcher (reauth on switch) · Clerk active-org per tab | Auth0 org-scoped roles semantics |

## Concrete recommendations for Cadelora

### /billing
1. **Layout**: header row = current plan card (name, interval, renewal/next-invoice date, "Estimated next invoice" à la Maxio) + status chip; below, **usage meter card**; then plan grid; then invoices; then payment method + portal link. Banners (past-due grace, dispute hold, restricted mode) render above everything.
2. **Plan grid**: 4 columns (Free / Pro $49 / Team $199 / Enterprise "Contact us"), monthly⇄annual toggle with per-card "Save X%" chips; current plan card marked "Current" with disabled CTA; downgrade CTAs read "Switch at renewal"; upgrade CTAs read "Upgrade now".
3. **Plan change flow**: select plan → **proration preview modal using Paddle's 3-section breakdown** (Charged today / Next invoice / Ongoing billing) + one-sentence summary ("You'll be charged $18.40 today for the rest of this cycle, then $199/mo") + Lemon-Squeezy-style radio for proration behavior where applicable. Preview API pending → skeleton (Paddle spec). Confirm → success toast with "effective immediately / at renewal on <date>".
4. **Usage meter (worker-minutes)**: progress bar with **threshold ticks at 70/85/95%** and a separate **3x-spike indicator** (Metronome model: fire only the highest threshold crossed in a burst; Orb model: show each crossed threshold with its timestamp). Under the bar: "X of Y worker-minutes used · resets <date> · projected overage $Z". States: 8 standard states plus **402 quota hard cap** rendering inline with the upgrade CTA (Stripe-style error card, not a dead table). Usage never paywalls the *screen* — only new job admission.
5. **Dunning states**: past_due → amber grace banner ("Payment failed — retrying on <date>. Update payment method") with Update-card CTA front and center (Stripe portal pattern: gate plan *changes*, surface *payment* actions); unpaid → red banner with days-remaining and Pay-now; dispute → distinct hold banner freezing plan changes. Restricted mode (post-grace) = global console banner, but **billing, invoices, export, cancellation, GDPR erasure, and security settings stay reachable** (never-paywall): render restricted-state nav with locked modules visibly disabled + tooltip, never hidden.
6. **Invoices table**: number, status (Draft/Paid/Past due/Void), date, amount (Intl currency via `Intl.NumberFormat` with account currency), credits applied, retry attempt, PDF (async status N/A/Pending/Processing/Error à la Zuora), pay-online link. "Hide zero-usage lines" toggle. CSV export.
7. **Stripe integration specifics**: mint the Customer Portal session **on click** (5-min ephemeral), never cache; label the button "Manage billing in Stripe →"; support deep links (`update_payment_method`, `subscription_cancel`) for banner CTAs; treat Stripe's portal limits (usage-based subs can't be *changed* there) as the reason Cadelora owns plan-change UX in-app and delegates only payment-method/invoice-download to the portal.

### /login and /signup
8. **Login**: email field with conditional-UI passkey autofill; passkey button when capable (`canRegisterPasskey`-style gating); TOTP as step-up; SSO button routed by org (email → discover org's connections, Stytch model); org-required SSO redirects with a "your workspace requires SSO" notice; break-glass local login exempted via an SSO exclusion list (Descope pattern). All 8 states apply (forbidden = SSO-required org on local login; unknown = IdP timeout after N seconds with "Continue waiting / Go back").
9. **Signup**: passkey-first create; TOTP enrollment with QR + backup codes (reveal-once, confirm-entry); clickwrap ToS/DPA checkbox (or scroll-to-acknowledge) gating the submit; org creation inline (Clerk flow) naming the creator **owner** with Creator-role floor permissions; invite-first-members step.
10. **Passkey management** (settings/security): list with authenticator name (AAGUID-resolved, neutral fallback), device, last used; add (capability-gated); revoke with irreversible-confirm; Corbado's six error states implemented; prompt-frequency setting for append-after-login.

### /settings/* (org management)
11. **Structure after Clerk**: Members (invite w/ role picker at invite time — Frontegg finding: picking role at invite prevents over-privileged defaults), Invitations (pending list + copy link + revoke), Roles & permissions (matrix view of the 5 roles with compare; PRIVILEGED badge on owner), Security (SSO, MFA policy — org policy may only tighten instance policy), API keys (create/rotate/revoke), Audit.
12. **Roles**: viewer/developer/operator/admin/owner. Enforce: owner can't demote self when last owner (Entra/Clerk lock) with an explicit error state + "invite another owner first" CTA; admins can only grant roles they hold (Keycloak/Okta no-escalation); invite links grant at most the inviter's role, capped at admin.
13. **/settings/sso**: WorkOS Admin Portal structure — generate scoped setup link (one active, revoke/regenerate, expiry shown), DNS TXT domain verification gate, per-IdP wizard (Okta/Entra/Google), **Test sign-in** button, session list with request/response detail for debugging, Reset Connection with confirm. OIDC + SAML tabs. `force_sso` toggle with exclusion list for break-glass accounts.
14. **/settings/audit**: table of actor, action (verb-taxonomy `jobs:redrive`, `roles:assign`, `sso:reset`, `breakglass:start`…), target, tenant, time, IP; **before/after values** on settings changes (Descope); impersonation/break-glass rows carry both identities + reason + session duration (Harness model); dual-written to Postgres + append-only sink; filters by actor/action/tenant/time; export. Immutable: no edit/delete UI at all.
15. **Break-glass UX**: enter read-only mode → **persistent banner on every page** ("Break-glass active — read-only. Started by <actor> at <time> for <reason>. Ends in <mm:ss> / End session"), writes disabled server-side with friendly "blocked in read-only mode" errors (not just hidden buttons — Okta Auditor-mode semantics), session time-boxed, dual-logged start/end, owner notified. Prefer read-only "view as" over full impersonation wherever possible (industry consensus: read-only default, second-person approval for write sessions).
16. **/settings/privacy (GDPR erasure)**: typed-confirm (type the org name), staged flow (anonymize → schedule deletion → purge), visible in every billing state, with audit rows carrying before/after.
17. **Org switcher** (multi-org users): dropdown with orgs + roles per org; on switch, **reauthorize if the target org requires SSO/MFA** (WorkOS); active-org scoped per tab (Clerk); never-paywall: switcher stays available in restricted mode.

### Cross-cutting
18. **State discipline**: every data view implements the 8 states explicitly; borrow async-PDF-status (Zuora) and "No Data Available" with explanation (FastSpring) for empty; timeout → "unknown" with retry, never an infinite spinner; 402 renders the quota card with upgrade CTA inline.
19. **A11y**: adopt Keycloak's redesign bar as the checklist — WCAG 2 AA contrast, labeled inputs, unique focusable IDs, alt text; keyboard-complete member tables and audit filters; banners are `role="status"`/`role="alert"` as appropriate.
20. **Money**: `Intl.NumberFormat` with the workspace's currency; show tax treatment per line item (Lago's mixed-tax invoice); keep the worker-minute unit visible alongside currency projections.

---

## Appendix A — Source index (flat)

**Stripe**
- https://docs.stripe.com/dashboard
- https://docs.stripe.com/billing
- https://docs.stripe.com/billing/invoices/subscription
- https://docs.stripe.com/billing/subscriptions/cancel.md
- https://docs.stripe.com/billing/subscriptions/usage-based/alerts
- https://docs.stripe.com/billing/subscriptions/usage-based/thresholds
- https://docs.stripe.com/billing/subscriptions/usage-based/implementation-guide
- https://docs.stripe.com/billing/revenue-recovery/smart-retries
- https://docs.stripe.com/billing/revenue-recovery
- https://docs.stripe.com/customer-management
- https://docs.stripe.com/customer-management/configure-portal
- https://docs.stripe.com/customer-management/cancellation-page
- https://docs.stripe.com/customer-management/portal-deep-links
- https://docs.stripe.com/customer-management/integrate-customer-portal
- https://docs.stripe.com/payments/checkout/pricing-table
- https://docs.stripe.com/products-prices/manage-prices
- https://stripe.com/blog/billing-customer-portal
- https://stripe.com/blog/three-ways-our-usage-based-billing-product-is-unique
- https://stripe.com/billing/usage-based-billing
- https://stripe.com/billing/pricing
- https://support.stripe.com/questions/billing-customer-portal

**Paddle**
- https://developer.paddle.com/concepts/sell/customer-portal
- https://developer.paddle.com/sdks/components/plan-change-breakdown
- https://developer.paddle.com/build/subscriptions/customer-portal-upgrades-downgrades
- https://developer.paddle.com/concepts/subscriptions/proration
- https://developer.paddle.com/build/usage-based-billing
- https://developer.paddle.com/concepts/retain/cancellation-flows-surveys

**Chargebee / Recurly / Zuora / Maxio**
- https://www.chargebee.com/docs/billing/1.0/invoices-credit-notes-and-quotes/invoice-overview
- https://www.chargebee.com/subscription-management/customer-self-service-portal
- https://www.chargebee.com/tutorials/customer-portal-sample
- https://www.chargebee.com/blog/customer-self-service-portal
- https://docs.recurly.com/docs/subscription-dashboard
- https://docs.recurly.com/recurly-subscriptions/docs/dunning-management
- https://docs.recurly.com/recurly-subscriptions/docs/dunning-effectiveness
- https://docs.recurly.com/recurly-subscriptions/docs/dunning-summary
- https://docs.recurly.com/recurly-subscriptions/docs/change-subscription
- https://docs.recurly.com/recurly-subscriptions/docs/invoice-management
- https://docs.recurly.com/recurly-subscriptions/docs/renewal-reminder
- https://docs.recurly.com/recurly-subscriptions/docs/plans
- https://recurly.com/product/subscriber-management
- https://docs.zuora.com/en/zuora-billing/manage-accounts-subscriptions-and-non-subscriptions/customer-accounts/customer-accounts-overview
- https://docs.zuora.com/en/zuora-billing/bill-your-customer/invoice-management/invoice-details-view
- https://docs.zuora.com/en/basics/quick-start-tutorials/zuora-quick-start-tutorials/billing/billing-operations (redirects to /en/basics/… billing-operations)
- https://docs.zuora.com/en/zuora-billing/manage-accounts-subscriptions-and-non-subscriptions/customer-accounts/create-and-import-customer-accounts/billing-and-payment-information-for-customer-accounts
- https://docs.maxio.com/billing/billing-portal
- https://docs.maxio.com/billing/billing-portal/overview/understand-the-billing-portal
- https://docs.maxio.com/billing/billing-portal/using/use-the-maxio-billing-portal
- https://docs.maxio.com/billing/invoicing/settings/manage-invoices-settings
- https://docs.maxio.com/billing/invoicing
- https://www.maxio.com/billing
- https://www.maxio.com/billing/saas-billing-software

**Lago / Metronome / Orb / FastSpring / Lemon Squeezy**
- https://getlago.com
- https://getlago.com/platform/billing-invoicing
- https://getlago.com/platform/credits
- https://github.com/getlago/lago
- https://getlago.com/blog/6-steps-to-build-a-usage-based-billing-system
- https://docs.metronome.com/guides/customers-billing/optimize-customer-experience/customer-dashboards-and-reporting
- https://docs.metronome.com/guides/customers-billing/set-up-notifications/threshold-notifications
- https://docs.metronome.com/api-reference/customers/get-an-embeddable-customer-dashboard
- https://metronome.com/blog/make-billing-part-of-the-product-experience (metronome.com/blog/make-billing-part-of-the-product-experience)
- https://docs.withorb.com/usage-alerting/spend-alerts
- https://docs.withorb.com/usage-alerting/balance-alerts
- https://docs.withorb.com/product-catalog/configuring-alerts
- https://docs.withorb.com/product-catalog/prepurchase
- https://docs.withorb.com/self-serve/product-access
- https://developer.fastspring.com/docs/home-dashboard-overview
- https://developer.fastspring.com/docs/subscription-dashboard
- https://fastspring.com/subscription-management/
- https://fastspring.com/docs/subscriptions-overview
- https://fastspring.com/merchant-of-record
- https://fastspring.com/docs/digital-invoicing-overview
- https://docs.lemonsqueezy.com/help/online-store/customer-portal
- https://docs.lemonsqueezy.com/help/online-store/my-orders
- https://docs.lemonsqueezy.com/guides/developer-guide/customer-portal
- https://docs.lemonsqueezy.com/guides/tutorials/customer-portal-for-saas
- https://www.lemonsqueezy.com/docs/help/products/subscriptions
- https://www.lemonsqueezy.com/blog/subscriptions-just-got-a-refresh
- https://www.lemonsqueezy.com/blog/introducing-the-self-service-customer-portal

**Auth0 / Okta / WorkOS / Keycloak / Entra**
- https://auth0.com/docs/get-started/dashboard
- https://auth0.com/docs/manage-users/organizations
- https://auth0.com/docs/manage-users/organizations/organizations-overview
- https://auth0.com/docs/manage-users/organizations/configure-organizations/send-membership-invitations
- https://auth0.com/docs/manage-users/organizations/configure-organizations/add-member-roles
- https://auth0.com/docs/manage-users/organizations/create-first-organization
- https://auth0.com/docs/get-started/manage-dashboard-access/add-dashboard-users
- https://auth0.com/docs/get-started/manage-dashboard-access/feature-access-by-role
- https://help.okta.com/en-us/Content/topics/security/administrators-admin-comparison.htm
- https://help.okta.com/en-us/Content/topics/security/administrators-learn-about-admins.htm
- https://help.okta.com/en-us/Content/topics/security/custom-admin-role/custom-admin-roles.htm
- https://help.okta.com/en-us/Content/topics/security/custom-admin-role/auditor-admin-setting.htm
- https://help.okta.com/en-us/Content/topics/security/administrators-read-only-admin.htm
- https://developer.okta.com/docs/api/openapi/okta-management/guides/roles
- https://workos.com/docs/admin-portal/guide
- https://workos.com/docs/admin-portal/a-setup-link-from-workos-dashboard
- https://workos.com/docs/admin-portal/c-using-admin-portal/managing-sso-connections (managing-sso-connections)
- https://workos.com/docs/widgets/organization-switcher
- https://workos.com/docs/reference/admin-portal/portal-link
- https://workos.com/docs/authkit/sso
- https://www.keycloak.org/docs/latest/server_admin/index.html
- https://developers.redhat.com/articles/2023/11/20/6-improvements-red-hat-build-keycloak-admin-console
- https://www.redhat.com/en/blog/keycloak-ui-architecture
- https://github.com/keycloak/keycloak-community/blob/main/design/admin-console-new-information-architecture.md
- https://medium.com/keycloak/keycloak-new-ui-realm-client-configuration-b57baa9da9f4
- https://www.keycloak.org/2024/03/keycloak-2400-released.html
- https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/best-practices
- https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/permissions-reference
- https://learn.microsoft.com/en-us/entra/fundamentals/how-to-assign-roles-to-users
- https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/delegate-by-task
- https://learn.microsoft.com/en-us/microsoft-365/admin/add-users/assign-admin-roles

**Stytch / Frontegg / Descope / Corbado / Passage / Clerk / impersonation**
- https://stytch.com/docs/workspace-management/dashboard-roles
- https://stytch.com/docs/api-reference/b2b/frontend-sdks/react/prebuilt-ui/admin-portal/overview
- https://stytch.com/docs/multi-tenant-auth/enterprise-ready/rbac/assigning-roles-to-members
- https://stytch.com/docs/multi-tenant-auth/enterprise-ready/rbac/create-rbac-policy
- https://stytch.com/docs/b2b/guides/sso/external-connections
- https://frontegg.com/product/admin-portal
- https://developers.frontegg.com/ciam/guides/admin-portal/intro
- https://developers.frontegg.com/ciam/guides/admin-portal/workspace-modules
- https://developers.frontegg.com/ciam/guides/authorization/rbac/permissions
- https://developers.frontegg.com/ciam/guides/authorization/rbac/roles
- https://frontegg.com/blog/self-service-role-configuration
- https://docs.descope.com/authorization/role-based-access-control
- https://docs.descope.com/management/tenant-management/tenant
- https://docs.descope.com/sso/sso-mapping
- https://docs.descope.com/audit-trails-and-integrations
- https://docs.descope.com/audit-trails-and-integrations/audit-events
- https://docs.descope.com/widgets/admins
- https://docs.descope.com/management/company-settings
- https://docs.corbado.com/passkey-ui-flows/native/passkey-management
- https://docs.corbado.com/passkey-ui-flows/overview
- https://docs.corbado.com/corbado-connect/management-console/overview
- https://docs.corbado.com/corbado-complete/overview/configuration/passkey-configuration
- https://docs.corbado.com/corbado-connect/management-console/analytics/reporting
- https://docs.corbado.com/corbado-connect/web-ui-components/corbadoconnectpasskeylist
- https://docs.corbado.com/corbado-connect/management-console/analytics/funnel-analysis
- https://docs.passage.id/complete/elements
- https://docs.passage.id/flex/dashboard
- https://docs.passage.id/flex/add-passkey
- https://passage.1password.com/product/passkey-complete
- https://docs.passage.id/getting-started/quickstart
- https://clerk.com/docs/guides/organizations/overview
- https://clerk.com/docs/guides/organizations/create-and-manage
- https://clerk.com/docs/react/reference/components/organization/organization-profile
- https://clerk.com/docs/guides/organizations/control-access/roles-and-permissions
- https://clerk.com/docs/guides/organizations/configure
- https://clerk.com/components/organization-switcher
- https://developer.harness.io/harness-platform/use-harness-platform/platform-access-control/user-impersonation
- https://appwrite.io/docs/products/auth/impersonation
- https://oneuptime.com/blog/post/2026-01-30-impersonation-implementation/view
- https://www.lochana.co/blog/admin-impersonation
- https://appmaster.io/blog/secure-admin-impersonation-controls-audit-scope
- https://fullstackhero.net/docs/guides/operator-impersonation

## Appendix B — Confidence & gaps

- **High confidence (documented UI mechanics)**: Stripe portal/pricing-table/cancel/alert flows, Paddle plan-change-breakdown, Recurly status taxonomy + dunning campaigns, WorkOS Admin Portal flows, Auth0 org invitations/roles, Keycloak IA + admin roles, Clerk OrganizationProfile tabs, Stytch Admin Portal + RBAC, Descope tenant/audit fields, Corbado passkey states, Passage dashboard metrics, Metronome/Orb alert semantics, Lago plan/charge model.
- **Medium confidence (reconstructed from docs/marketing screenshots, not live UI)**: Chargebee visual layout (third-party reviews note "not the most intuitive dashboard"), Zuora's current "reinvented" invoice page visuals, Maxio Home dashboard card contents, FastSpring consumer-portal appearance, Okta console visual treatment of Auditor mode, Entra "Compare roles" exact UI (documented in M365 admin center docs, same shell), Frontegg Admin Portal visual styling.
- **Not verified live**: real screenshots of any console were not captured in this pass; no pricing-page A/B details for Paddle/Chargebee/Recurly/Zuora/Maxio/FastSpring/Lemon Squeezy consoles beyond what is quoted above; Orb's dashboard alert-creation gap is per docs (spend alerts API-only) and may change.
- **Deliberately excluded**: Mobbin flows (main session owns that); code-level implementation details (component internals, API payloads beyond what shapes UX).
