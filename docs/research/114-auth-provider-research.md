# 114 — Auth & Identity Provider Research for Cadelora

**Access date:** 2026-12-17 (all prices, limits, feature claims and compliance statements below were read on this date unless noted).
**Scope:** WorkOS (AuthKit, SSO/SAML, SCIM/Directory Sync, Audit Logs, passkeys/MFA, MCP Auth), Clerk, Auth0/Okta CIC, Stytch, Better Auth, Supabase Auth, Ory (Kratos/Hydra/Polis/Talos), Zitadel, Keycloak; plus MCP OAuth 2.1 authorization-server requirements (PKCE, DCR vs CIMD, RFC 8707 resource indicators, scopes, consent, audit).
**Method:** direct fetches of live pricing pages, vendor docs, security/compliance pages and sitemaps/llms indexes (curl + text extraction); Auth0 prices extracted from the pricing page's own embedded calculator JSON (`__NEXT_DATA__`); Stytch prices extracted from the pricing page calculator JSON + FAQ; WorkOS/Keycloak/Better Auth/Supabase docs read from their published markdown/llms exports. Discrepancies between marketing and docs/calculators are called out inline and in §9.
**Cadelora context used for fit:** Go control plane (`cadelora-api`), PostgreSQL 18 with `FORCE RLS`, Redis 7, NATS JetStream, MinIO, Stripe billing, multi-tenant console (org → workspace/tenant), AWS/EKS likely deployment target; blueprint already specifies a remote MCP server (`POST /mcp`, Streamable HTTP) with its own OAuth AS design (PKCE S256, CIMD first, DCR fallback, audience-bound 15m JWTs, rotating refresh, `cdlr_ai_` scoped PATs), plus own RBAC/role ceiling and workspace policy. Early SaaS that must be enterprise-ready (passkeys/MFA/SSO/SCIM, audit, data residency questions) without over-buying.

---

## 1. Executive summary + recommendation table

### 1.1 Top-line conclusions

1. **Recommended: WorkOS AuthKit (+ SSO + Directory Sync + Audit Logs) as the managed identity layer, while Cadelora keeps its own RBAC and API-key system in Postgres.** WorkOS is the only vendor in this set whose public pricing is effectively **$0 for up to 1,000,000 MAU** (then $2,500/mo per additional 1M), with SSO and SCIM/Directory Sync billed **per enterprise connection ($125/mo each, volume-discounted)** rather than per seat or per MAU. It ships passkeys, TOTP MFA, organizations, RBAC, audit logs, self-service Admin Portal, **org/user-scoped API keys with a widget + validation API**, and the most complete managed **MCP Auth** story: OAuth 2.1 AS with **CIMD (first) and DCR (fallback)**, configured **resource indicators (audience-bound tokens)**, org-scoped consent, refresh rotation, and a **Standalone/Connect mode** that lets Cadelora keep its existing login/session system and delegate only MCP OAuth. Caveats: AuthKit access tokens do **not** carry `amr`/`acr`/MFA-completion claims (step-up evidence needs a server-side challenge/record), passkeys are hosted-UI-only (no user self-service passkey management screen), password-hash exports are support-mediated, and no EU data-residency option is publicly documented.
2. **Best alternative: Clerk** for DX/UI and B2B Organizations, with MRU-based pricing ($0 Hobby to 50k MRU; Pro $25/mo incl. 50k MRU; $0.02/MRU beyond; B2B add-on $100/mo). It has passkeys, MFA, SSO, SCIM, RBAC, org/user API keys, CIMD+DCR for MCP, and password-digest exports. But it is **US-hosted only (no regional data residency), does not hold ISO 27001**, costs ~$1,025/mo at 100k MRU plus B2B/connection add-ons, caps orgs at 20 members without the B2B add-on, and Directory Sync billing starts 2027-01-01. Good second source / migration target, not the primary if EU residency or ISO 27001 enter enterprise deals.
3. **Avoid Auth0 as primary for this stage.** Features are strong (CIMD manual+dynamic in Early Access, DCR, RFC 8707 Resource Parameter Compatibility Profile, Token Vault, FGA, OBO token exchange, 6+ data regions, SOC 2 + ISO 27001/17/18 + HIPAA + PCI), but self-service list prices are 10–100× WorkOS at the same user counts: B2B Essentials is $300/mo at 1k MAU, $2,100/mo at 10k, $18,000/mo at 100k; B2B Professional is $800 / $2,400 / $24,000 per month. Free tier has no MFA/RBAC, and above ~$4,167/mo list you are pushed to sales.
4. **Avoid Stytch as primary.** Generous free tier (10k MAU, unlimited orgs, 5 SSO/SCIM connections, 1k M2M tokens, full RBAC/SSO/SCIM), but its pricing calculator implies **$0.20/MAU** after 10k (≈$18,000/mo at 100k MAU; its own FAQ text says $0.05 — a material discrepancy), it runs **US-only servers (no data residency)**, no ISO 27001 evidence found, Twilio is the parent, and its MCP "Connected Apps" makes **your app host the authorization endpoint** (Stytch hosts token/DCR endpoints) rather than giving you a turnkey AS.
5. **Avoid Zitadel for now.** Nice cloud UX (Free 100 DAU, Pro $100/mo for 25k DAU, passkeys/MFA, SCIM v2 inbound, orgs, actions/webhooks, data residency choices), but the server is **AGPL-3.0** (not Apache/MIT), 100k-DAU overage is opaque on the public pricing page ($50 per "priced unit" in the calculator), and **no MCP/CIMD/RFC 8707 documentation** was found. Revisit only for self-host/air-gapped with a commercial license.
6. **Self-hosting (Keycloak or Ory) is a strategic option, not a day-1 choice.** Keycloak is Apache-2.0 and has become a credible MCP AS (OAuth 2.1, PKCE, DCR RFC 7591, **CIMD** via `--features=cimd`, **RFC 8707 resource indicators** via `--features=resource-indicators`, MCP guide covering 2026-07-28, SCIM API promoted to supported, organizations, passkeys), but CIMD/resource-indicators are still **experimental**, there is no vendor compliance/SLA, and ops/upgrade load is real (Keycloak 27 is a breaking cleanup release, 2026-12-14). Ory (Kratos/Hydra/Keto/Polis/Talos, Apache-2.0 OSS) is the best OSS-plus-managed hybrid, but B2B organizations/SAML/SCIM are **Enterprise/OEL-only** and Ory Network Growth SSO is OIDC-only with max 3 orgs.
7. **Better Auth** is the most spec-current MCP OAuth implementation (OAuth 2.1 provider, RFC 9728 protected-resource metadata, resource-bound tokens, CIMD profile `mcp-2026-07-28`, DCR deliberately not implicit, consent page), MIT-licensed and now backed by Vercel (announced 2026-07-07), with a cheap managed "Infrastructure" tier (Free/$20/mo, SSO/Directory Sync $50/mo per connection). But it is **TypeScript/JS only** — Cadelora's Go control plane would need a Node auth sidecar, and self-hosting leaves compliance/SLA with Cadelora. Watch/reference, do not adopt as primary today.

### 1.2 Recommendation table

| Area | Vendor / option | Verdict | One-line reason |
|---|---|---|---|
| Managed identity | **WorkOS AuthKit + SSO + Directory Sync + Audit Logs** | **Recommended** | Free to 1M MAU; SSO/SCIM $125/connection/mo; passkeys/MFA/orgs/RBAC/API keys/audit/MCP Auth (CIMD+DCR+resource indicators, standalone mode). |
| Managed identity | Clerk | **Alternative** | Best UI/DX and B2B orgs; $25/mo Pro incl. 50k MRU; but US-only (no residency), no ISO 27001, add-on math at scale. |
| Managed identity | Auth0 / Okta CIC | **Avoid at current stage** (enterprise fallback) | Strongest compliance/regions and MCP features, but B2B list prices $300→$18,000/mo (1k→100k MAU); opaque above ~$4.2k/mo. |
| Managed identity | Stytch | **Avoid as primary** | Free to 10k MAU is great, but $0.20/MAU calculator (vs $0.05 FAQ), US-only, app-hosted MCP authorization endpoint, no ISO evidence. |
| Managed identity | Supabase Auth | **Avoid as primary** (viable if already on Supabase) | Cheap (Pro $25/mo incl. 100k MAU, SAML SSO), OAuth 2.1 server included, but no SCIM, no B2B orgs/RBAC, passkeys experimental, no end-user API keys. |
| Managed identity | Zitadel | **Avoid for now** | AGPL server, opaque 100k-DAU overage, no MCP/CIMD/RFC 8707 docs found. |
| Managed identity | Ory Network | **Alternative (enterprise / self-host path)** | ISO 27001 + SOC 2, PII homing/residency, Talos API keys, Polis SAML/SCIM; but SAML/SCIM/orgs only on Enterprise, per-aDAU cost climbs fast. |
| Self-hosted | **Keycloak** | **Alternative / exit path** | Apache-2.0, full SSO/SCIM/orgs/passkeys, MCP AS with CIMD + RFC 8707 (both experimental flags), no vendor compliance/SLA, ops + upgrade churn. |
| Self-hosted | Better Auth | **Watch / reference** | MIT, MCP-native (CIMD profile 2026-07-28, resource-bound tokens), $20/mo managed dashboard; TypeScript-only, you own security/compliance. |
| Own authz | **Cadelora RBAC + API keys + `cdlr_ai_` PATs in Postgres/RLS** | **Recommended to keep** | Vendor should be identity source of truth for users/orgs/SSO, not authorization source of truth; keeps lock-in low and audit/step-up under Cadelora control. |
| MCP OAuth AS | **WorkOS AuthKit/Connect (managed)** now; keep own Go AS design as exit; **Keycloak** if self-hosting later | **Recommended** | WorkOS covers CIMD-first, DCR fallback, RFC 8707 resource indicators, org-scoped consent, short access tokens, refresh rotation; standalone mode avoids user migration. |

---

## 2. MCP OAuth 2.1 requirements (what an authorization server must actually do)

Verified from the MCP specification (latest `2026-07-28`, plus `2025-11-25`):

- **OAuth 2.1 (draft-ietf-oauth-v2-1-13):** authorization servers **MUST** implement OAuth 2.1 with appropriate security for confidential and public clients. PKCE is mandatory; `2025-11-25` says clients MUST use **S256** when capable and MUST refuse to proceed if `code_challenge_methods_supported` is missing from AS metadata.
- **Client registration:** AS and clients **SHOULD** support **OAuth Client ID Metadata Documents (CIMD, draft-ietf-oauth-client-id-metadata-document-00)**; AS and clients **MAY** support **Dynamic Client Registration (RFC 7591)**, which is **deprecated** and retained only for backward compatibility with ASs that do not support CIMD. `2025-11-25` already introduced CIMD as the preferred path; `2026-07-28` makes the deprecation explicit.
- **Resource indicators / audience binding:** clients **MUST** implement RFC 8707 and include the `resource` parameter in **both** authorization and token requests, using the canonical URI of the MCP server. MCP servers **MUST** validate that access tokens were issued specifically for them as the intended audience (RFC 8707 §2); invalid/expired tokens get HTTP 401. This is the core defense against confused-deputy/token-replay across MCP servers.
- **Discovery:** Protected Resource Metadata (RFC 9728) on the MCP server (`WWW-Authenticate: Bearer resource_metadata=...`); AS metadata via RFC 8414 and/or OIDC Discovery; `iss` parameter in authorization responses (RFC 9207) is SHOULD in `2026-07-28`.
- **Scopes / consent / step-up:** AS metadata exposes scopes; clients use scope selection and step-up authorization on insufficient-scope errors; AS shows consent and binds the user + organization/tenant at consent time (Cadelora blueprint: tenant chosen at consent, scopes clamped by role ceiling and workspace policy). Audit logging of authorization, consent and token events is a product/compliance requirement even where the spec is silent.
- **Extensions:** Enterprise-Managed Authorization (ID-JAG) is an MCP extension for org-level approval that removes per-user consent prompts (Supabase supports it for its own MCP server on Team/Enterprise; WorkOS documents Cross App Access).

**Implication for Cadelora:** the MCP AS decision is mostly about (a) CIMD support (mandatory-ish now), (b) RFC 8707 `resource` → audience-bound tokens, (c) consent UI that can bind `org_id`/tenant and scopes, (d) refresh rotation/revocation, (e) audit. DCR-only providers are already behind the spec; DCR without abuse controls is a liability.

---

## 3. Vendor sections

### 3.1 WorkOS (AuthKit, SSO, Directory Sync, Audit Logs, MCP Auth)

**Verified pricing (workos.com/pricing, 2026-12-17):**

| Item | Price |
|---|---|
| AuthKit (user management: social, email+password, magic auth, MFA, passkeys, RBAC, org policies, JIT, API keys, CLI auth) | **$0/mo up to 1,000,000 MAU**; **$2,500/mo per additional 1M MAU** |
| Enterprise SSO (SAML + OIDC), per connection | **$125/mo** (1–15); $100 (16–30, 20% off); $80 (31–50, 36% off); $65 (51–100, 48% off) |
| Directory Sync (SCIM, HRIS), per connection | **$125/mo** (same volume ladder as SSO) |
| Audit Logs | $0/mo base; **log streaming $125/mo per SIEM connection**; **event retention $99/mo per million events stored** |
| Radar (bot/fraud) | first 1,000 checks free; $100/mo per 50k checks |
| Custom Domain (AuthKit/Admin Portal/email sender) | $99/mo |
| Support | Standard $0; **Scale $1,000/mo**; Enterprise custom |

- **Cost at 1k / 10k / 100k MAU:** **$0/mo** for AuthKit at all three (well under the 1M free cap). A typical early enterprise mix (1 SSO + 1 SCIM connection) = **$250/mo**; 10 SSO + 10 SCIM customers = **$2,500/mo**, independent of how many users those customers have.
- **B2B orgs/workspaces:** Organizations + memberships, per-org auth policies (allowed domains, MFA, SSO), JIT provisioning, roles/permissions on sessions, org-scoped API keys, Admin Portal for customer IT admins to self-configure SSO/SCIM.
- **SSO/SAML/OIDC:** SAML and OIDC enterprise connections; self-serve setup via Admin Portal.
- **SCIM/directory sync:** Directory Sync (SCIM v2 + HRIS providers: Entra ID, Okta, Google Workspace, JumpCloud, Rippling, etc.) with normalized users/groups and webhooks (`dsync.*`).
- **Passkeys/WebAuthn:** supported in hosted AuthKit; **hosted UI only** ("Passkey authentication is currently only available with the hosted UI in AuthKit"); no end-user self-service screen to view/rename/add/remove passkeys (deletion via Dashboard); configure custom domain before enabling passkeys (passkeys are domain-bound); progressive enrollment available; a user-verified passkey satisfies required MFA without a TOTP challenge.
- **TOTP/MFA:** AuthKit built-in MFA is TOTP authenticator apps (not SMS); SMS MFA is a separate standalone MFA API and **US phone numbers only**. Environment-wide MFA can be Optional or Required; org/domain policies can require MFA; **environment-wide Required MFA does not apply to SSO users** (SSO via another org's connection does not waive an org MFA requirement).
- **MFA evidence caveat (important for Cadelora step-up):** AuthKit access tokens have **no `amr`, `acr`, or MFA-completion claim**; `auth_time` is last active authentication, not MFA time; sessions don't expose an MFA-completion field. To prove session-bound TOTP completion you must run a challenge from your backend (list factors → create/verify challenge → record server-side) or use a custom sign-in UI with the AuthKit MFA API.
- **Session management:** JWT access tokens (validate via JWKS at `https://api.workos.com/user_management/<clientId>/.well-known/openid-configuration`), refresh token rotation with replay grace period, configurable max session length, access-token duration, inactivity timeout; `sid`, `org_id`, `role`, `permissions` claims; refresh can switch organization via `organization_id`; logout endpoint kills session.
- **RBAC/roles:** roles + permissions attached to org membership, emitted in session claims; FGA (fine-grained authorization) available as a separate product.
- **API keys:** **first-class AuthKit feature** — organization-scoped and user-scoped API keys with configurable permission sets, an API Keys Widget, create/list/validate/delete API, keys revoked when the owning membership is deleted, and API-key usage auditing. This is a genuine "keep your own API keys?" alternative, though Cadelora's `cdlr_ai_` PATs and MCP tokens remain better kept in Cadelora's own DB for lock-in/audit reasons.
- **Webhooks/events:** Events API + webhooks (`dsync.*`, `organization.*`, `user.*`, `session.*`, authentication events), event stream/log streams.
- **User export/migration:** dashboard CSV export of profile fields (email, name, verification status); **password hashes are never available via API/dashboard** — must be requested from WorkOS support and delivered via secure file transfer (bcrypt/scrypt/argon2/pbkdf2 formats supported). WorkOS publishes migration guides from Auth0, Clerk, Stytch, Supabase, Better Auth, Cognito, Firebase, Descope.
- **Data residency:** no data-residency option is documented on the pricing page or docs index; the "on-prem deployment" guide is about **your app** running on-prem while still calling WorkOS cloud (static API key per customer environment; Cloudflare IP allowlists). Treat EU residency as an open question for sales.
- **Compliance:** SOC 2 Type 2 certified, GDPR & CCPA compliant, annual third-party pen tests, external code audits; **HIPAA BAA available on enterprise plans** (workos.com/security FAQ).
- **Self-host option:** none for AuthKit (SaaS only); on-prem means customer-hosted app + WorkOS cloud.
- **Rate limits:** general 6,000 requests/60s per API key; AuthKit user management 1,000 reads and 500 writes per 10s per environment; SSO authorize 1,000/60s per connection; Directory Sync 4 req/s.
- **MCP OAuth AS (WorkOS AuthKit for MCP / WorkOS Connect):**
  - OAuth 2.1 AS compatible with the latest MCP spec: **PKCE, DCR, CIMD, scopes, tool-level permissions**, discovery, JWT validation.
  - **CIMD is off by default** and must be enabled in Dashboard → Connect → Configuration; **DCR can be enabled for backwards compatibility** with clients that don't yet support CIMD. CIMD creates one Connect application per metadata-document URL (reused/updated on each auth request); DCR creates a new `client_` app per registration (needs cleanup).
  - **Resource indicators:** per-environment resource indicators are configured and validated; a **default resource indicator** can be set for clients that omit `resource`; wildcard resource indicators supported (e.g. `https://app.example.com/mcp/org/*`); tokens carry `aud` matching the resource. **WorkOS does not tie the org in the resource URI to `organization_id`** — your MCP server must check the token's `org_id` claim against the org in the URI and reject mismatches.
  - **Scopes/consent:** dynamically registered (CIMD/DCR) clients can only request standard OIDC scopes (`openid`, `profile`, `email`, `offline_access`) by default; custom permission scopes require configuring environment-wide default scopes. Consent is per application authorization, with `organization_id` hinting; access tokens default to **5 minutes**; refresh tokens tied to the user's authorization (`offline_access`), rotated, revocable.
  - **Standalone MCP Auth (Standalone Connect):** keep your existing login and user store; AuthKit redirects to your Login URI, your app authenticates, calls the completion API, and AuthKit handles OAuth consent/token issuance. No user migration needed.
  - **Pricing for MCP Auth:** no separate line item on the public pricing page; it rides on AuthKit/Connect (MAU-based, free ≤1M MAU). Confirm with sales.
- **Discrepancies/caveats:** marketing says "AuthKit free up to 1 million users" — true, but SSO/SCIM/Audit streaming/retention/custom domain are separately priced per connection/usage; "passkeys & MFA" is hosted-UI-only and lacks MFA claims; "on-prem" does not mean self-hosted auth; no documented EU residency.

### 3.2 Clerk

**Verified pricing (clerk.com/pricing, 2026-12-17):**

| Plan | Price | Included |
|---|---|---|
| Hobby | $0 | 50,000 MRU per app, 3 dashboard seats, 100 MRO, 20 members/org, 1-day logs, 1k API-key creations + 100k verifications/mo, 2.5k M2M creations + 100k verifications/mo; **no passkeys, no MFA, no SSO, no branding removal** |
| Pro | **$25/mo** ($20/mo billed annually) | 50,000 MRU/app included; **1 SSO connection** + **1 Directory Sync connection** per app; passkeys, MFA, custom session lifetime, 7-day logs, remove branding, SMS auth; MRU overage: 50,001–100k **$0.02/mo each**, 100,001–1M **$0.018**, 1M–10M $0.015, 10M+ $0.012 |
| Business | **$300/mo** ($250/mo annual) | Everything in Pro + 10 dashboard seats ($20/mo extra), **SOC 2 report**, enhanced dashboard roles, 30-day application/admin logs, advanced attack protection |
| Enterprise | Custom (annual) | 99.99% SLA, custom log retention, log sinks to SIEM, **HIPAA BAA**, premium support, migration support |
| B2B Authentication add-on | **$100/mo** ($85/mo annual) | Unlimited members per org (vs 20), verified domains + auto-invites, **custom roles & role sets**; 100 MRO included/app, then 101–1,000 **$1/mo each**, 1,001–10k $0.90, 10,001–100k $0.75, 100k+ $0.60 |
| SSO / Directory Sync extra connections | $75/mo each (2–15), $60 (16–100), $48 (101–250) | Directory Sync connection billing **starts 2027-01-01** |

- **Cost at 1k / 10k / 100k MAU (Pro, monthly):** 1k = **$25/mo**; 10k = **$25/mo**; 100k = $25 + 50,000×$0.02 = **$1,025/mo** (per app). Add B2B add-on $100/mo when orgs exceed 20 members/custom roles, plus MRO overage, plus $75/mo per extra SSO/SCIM connection. Business = $300/mo for SOC 2 report access.
- **B2B orgs/workspaces:** Organizations with memberships, roles/permissions, invitations, verified domains, auto-join/request-to-join, org-level SSO, org switcher, organization profile component. Without the B2B add-on: 20 members/org, only basic RBAC (Admin/Member + custom permissions) and 100 MRO included.
- **SSO/SAML/OIDC:** SAML, OIDC, EASIE (Google/Microsoft) enterprise connections; self-serve SSO from the Organization Profile Security tab.
- **SCIM/directory sync:** Directory Sync (SCIM or Google Workspace) with custom attribute mapping, group→role mapping, self-serve setup; counted separately from SSO connections; paid connections begin 2027-01-01.
- **Passkeys/WebAuthn:** supported on Pro/Business (not Hobby); WebAuthn registration/sign-in.
- **MFA:** TOTP authenticator apps + SMS + backup codes on Pro/Business; application-wide MFA enforcement toggle; not on Hobby.
- **Sessions:** short-lived 60-second session tokens with server-side verification and background refresh; custom session lifetime (5 minutes–10 years) on Pro; device tracking/revocation; simultaneous sessions; satellite domains $10/mo each.
- **RBAC/roles:** basic RBAC + custom permissions on all plans; custom roles/role sets (up to 10 custom roles) require the B2B add-on.
- **API keys:** machine authentication product — **user-scoped or Organization-scoped API keys with granular scopes**, create/list/revoke via SDK, UI components; **$0.001 per creation** (1,000 free/mo), **$0.00001 per verification** (100,000 free/mo); Hobby limited to free tier. M2M tokens separately (2,500 creations/100k verifications included, then $0.001/$0.00001).
- **Webhooks:** user/org/session/billing webhooks for data sync; application logs + admin logs (Business: 30-day retention).
- **User export/migration:** dashboard CSV export **includes password digests and TOTP secrets** (no backup codes); CLI/Backend API export includes metadata; Clerk CLI migration from Auth0, Cognito, Firebase, Supabase, WorkOS, Better Auth, Auth.js; migration assistance included on Enterprise.
- **Data residency:** **not offered** — Clerk's security page states "Regional data residency: Not offered — US-hosted. Some subprocessors in other regions. EU/UK/Swiss data transferred under DPF."
- **Compliance:** SOC 2 Type 2 since 2022-05-06 (report on Business+), HIPAA BAA on Enterprise, GDPR via EU-U.S. DPF (UK/Swiss extensions), CCPA; **ISO 27001 not held**; PCI not applicable.
- **Self-host option:** none (SaaS only).
- **MCP OAuth AS:** Clerk acts as OAuth AS for MCP; **CIMD** supported (public clients, always PKCE S256 + consent, publish CIMD opt-in, allow/restrict scopes per client, unknown clients configurable); **DCR** supported but **off by default**, adds `offline_access` automatically, consent enforced, and Clerk explicitly warns about unauthenticated registration endpoint abuse; default scopes configurable for clients that omit `scope`. **No documentation found for RFC 8707 `resource` parameter/audience-bound tokens** in Clerk's OAuth implementation or MCP guides — verify before relying on Clerk as Cadelora's MCP AS. Agent-management features include Agent Tasks/browser sessions, agent session restriction, `@clerk/mcp-tools` instrumentation.
- **Discrepancies/caveats:** Hobby is marketed as "most authentication features" but excludes passkeys, MFA and SSO; "1 SSO + 1 Directory Sync connection included" on Pro, but Directory Sync billing starts 2027-01-01; MRO billing only counts orgs with ≥2 members and a retained user (a workspace that lives only in Cadelora's DB is not billed); no data residency and no ISO 27001.

### 3.3 Auth0 / Okta CIC

**Verified pricing (auth0.com/pricing calculator data, 2026-12-17; monthly list; annual multiplier = 11):**

| Plan | Included | 1k MAU | 10k MAU | 100k MAU |
|---|---|---|---|---|---|
| Free | 25,000 MAU, 1 enterprise connection, 5 orgs, 1 custom domain, self-service SSO, passkeys; **no MFA, no RBAC** | $0 | $0 | n/a (25k cap) |
| B2C Essentials | 500 MAU base; $0.10/MAU, 30% volume discount from 500 | **$70/mo** | **$700/mo** | **$7,000/mo** (list; above $4,167/mo custom threshold) |
| B2C Professional | 500 MAU base; $0.24/MAU, discounts 9.17% @2.5k, 16.67% @5k, 33.33% @7.5k | **$240/mo** | **$1,600/mo** | **$16,000/mo** (list) |
| B2B Essentials | $0.30/MAU, discounts 6.67% @2.5k, 13.34% @5k, 23.34% @7.5k, 30% @10k, 36.67% @20k; unlimited orgs, 3 enterprise connections, SCIM, self-service SSO, RBAC, MFA | **$300/mo** | **$2,100/mo** | **$18,000/mo** (list) |
| B2B Professional | $1.00/MAU, discounts 20% @1k, 52% @2.5k, 70% @5k, 76% @7.5k; 5 enterprise connections, custom DB, token exchange, security center | **$800/mo** | **$2,400/mo** | **$24,000/mo** (list) |
| Enterprise | custom; 99.99% SLA, private deployment add-on, enterprise rate limits, HIPAA BAA add-on | — | — | — |

- Extras: extra enterprise connection **$100/mo**; RPS boost (50 RPS) $6,250/mo; Auth0 for AI Agents/Token Vault add-on ($193/mo at 500 to $104,500/mo at 100k per the calculator); M2M tokens (5,000 included on Professional, add-on); API calls $0.004 each beyond included on Professional/B2B.
- **B2B orgs/workspaces:** Organizations with members, roles, invitations, discovery domains, org-level connections, org-scoped client grants, org templates; Organizations count: 5 (Free), 10 (Essentials/Professional), unlimited on B2B plans/custom.
- **SSO/SAML/OIDC:** Enterprise Connections (SAML, OIDC, Okta Workforce, Entra ID, Google Workspace, etc.), Home Realm Discovery on B2B Professional, self-service SSO (B2B plans).
- **SCIM/directory sync:** **Inbound SCIM** for SAML/OIDC/Okta Workforce/Entra ID connections (provisions users and groups into Auth0); Google Workspace via Directory Sync. Docs say plan/custom agreement **must include Enterprise Connections**. Pricing page marketing lists "New SCIM" on Free while the calculator's Free feature JSON has no `scim` key — treat SCIM on Free as unverified.
- **Passkeys/WebAuthn:** included on all plans (Free+).
- **TOTP/MFA:** Pro MFA factors on Essentials+; Enterprise MFA factors + Adaptive MFA add-on on Professional+; third-party MFA provider; CIBA; Free has no MFA.
- **Sessions:** session management, long-lived sessions (Enterprise), continuous session protection (Enterprise), OIDC back-channel logout (Enterprise), refresh token rotation; Okta Universal Logout.
- **RBAC/roles:** role management on Essentials+ (not Free); org-level roles; Fine-Grained Authorization (FGA) as a separate product (Auth0/Okta FGA, public or private cloud).
- **API keys/M2M:** M2M applications and tokens (Professional+), Token Vault, client credentials; no end-user API-key widget product (you build API keys).
- **Webhooks/log streams:** Event Streams (1/3/4/8 by plan), log streaming to Datadog/Splunk/AWS/Azure, 1/5/10/30-day log retention.
- **User export/migration:** User Import/Export extension; bulk import/export via Management API; Auth0 publishes migration guides and WorkOS/Clerk publish importers from Auth0.
- **Data residency:** tenant region chosen at creation — **US, EU, AU, JP** documented in tenant/CDN docs; AI processing also covers SG/KR; private cloud add-on on AWS.
- **Compliance:** SOC 2 Type 2 (all 5 trust criteria), **ISO 27001/27017/27018**, HIPAA BAA (not on Azure deployments), PCI DSS, GDPR.
- **Self-host option:** no; Private Cloud (dedicated deployment) add-on.
- **MCP OAuth AS ("Auth for MCP"):** OAuth 2.1 + OIDC, PKCE, metadata discovery, **CIMD registration in two modes — manual import and CIMD with dynamic registration (Early Access)**; **DCR supported**; **Resource Parameter Compatibility Profile** (optional tenant toggle) makes Auth0 honor RFC 8707 `resource` when `audience` is absent; audience/resource-scoped access tokens; consent and per-client permissions; On-Behalf-Of token exchange for first-party APIs; **Token Vault** for third-party API tokens; FGA tool-level access; CIBA; audit logs. CIMD clients are strict third-party apps (Rules unsupported; login fails if tenant has active Rules — migrate to Actions).
- **Caveats:** price cliff and opacity (list prices above ~$4,167/mo go to sales; annual multiplier 11); Free plan lacks MFA/RBAC; Free tenants inactive 150 days are scheduled for permanent deletion; CIMD dynamic is Early Access; resource parameter support is an opt-in profile, not default; enterprise features (private deployment, enterprise MFA, HIPAA BAA) are add-ons.

### 3.4 Stytch

**Verified pricing (stytch.com/pricing + embedded calculator JSON, 2026-12-17):**

| Item | Price |
|---|---|
| Free ("Pay as you go", starting $0) | **10,000 MAU/agents**, unlimited organizations, **5 SSO or SCIM connections**, **1,000 M2M tokens**, 10,000 fingerprints; full authn/authz suite (OAuth, SSO, sessions, RBAC), org-level primary+secondary auth policies, SCIM provisioning/deprovisioning + role management, JIT controls, prebuilt UI + admin portal, org-level MFA controls, org switching |
| Additional MAU/agent | **$0.20/MAU** per the calculator's `perUnitPrice` (its FAQ text says "$0.05 after your plan's free MAU allotment" — discrepancy, see §9) |
| Additional SSO/SCIM connection | **$125/connection/mo** |
| Additional M2M token | **$0.005/token** |
| Fingerprints | 10,000 included; **$0.005 each** (minimum 200k/month on enterprise?) |
| Customizable brand & login experience / remove Stytch branding | **$99/mo** fixed |
| Enterprise | Custom: discounted rates, 99.99% uptime SLA, private Slack, migration support, **HIPAA/BAA**, advanced fraud protection |

- **Cost at 1k / 10k / 100k MAU:** 1k = **$0**; 10k = **$0**; 100k = 90,000 × $0.20 = **$18,000/mo** per the calculator (or **$4,500/mo** if the $0.05 FAQ figure is the real rate — must be confirmed in writing). Connections beyond 5: $125/mo each.
- **B2B orgs/workspaces:** Organizations with members, unlimited on all plans; org discovery, org switching, per-org auth policies (primary + secondary methods), org-level MFA controls, JIT provisioning by approved domains, metadata.
- **SSO/SAML/OIDC:** SSO connections (SAML/OIDC) with per-org JIT controls, role assignment from SAML; "Standalone SSO" can be added without migrating existing auth.
- **SCIM/directory sync:** SCIM 1.x/2.0 connections (Okta, Entra ID) with provisioning, deprovisioning, automatic role management; counted in the same 5 free / $125 connections bucket.
- **Passkeys/WebAuthn:** supported (B2B and Consumer), full passkey lifecycle; TOTP and SMS/WhatsApp OTP MFA; step-up authentication; intermediate sessions.
- **Sessions:** session tokens + JWTs, custom claims, hydrate/validate/revoke, org session exchange, intermediate sessions, configurable lifetime.
- **RBAC/roles:** RBAC policy with resources/actions, roles, permissions; SAML role assignment; enforcement helpers.
- **API keys/M2M:** M2M tokens (client credentials) with 1,000 free then $0.005 each; no end-user self-service API-key product found in docs (use M2M or build your own).
- **Webhooks:** event webhooks; audit/activity via events; connected-app authorization views/revocation.
- **User export/migration:** user deletion/data export via support and APIs (GDPR right to erasure via support@stytch.com); migration support on Enterprise.
- **Data residency:** **US-only servers** — Stytch's compliance doc states strict data localization "is not possible" with Stytch; self-certifies EU-U.S. DPF (UK/Swiss extensions), SCCs in DPA.
- **Compliance:** SOC 2 Type II, HIPAA/BAA on Enterprise, GDPR/DPF; no ISO 27001 evidence found. Stytch is now part of **Twilio** (Twilio responsible for overall data governance/compliance).
- **Self-host option:** none.
- **MCP OAuth AS ("Connected Apps"):** Stytch provides APIs/SDKs/UI components so **you build and host your own authorization server** (your app hosts the Authorization Endpoint and login/consent UI); Stytch hosts the token endpoint and an **opt-in DCR endpoint** (RFC 7591), supports **CIMD (Beta)** where Stytch fetches/validates client metadata at authorization, PKCE for public clients, custom scopes/resources, refresh tokens, user/org-level revocation, pre-registration. MCP server integrations documented for Cloudflare Workers and Vercel.
- **Caveats:** per-MAU price discrepancy ($0.20 vs $0.05); US-only; app-hosted authorization endpoint means consent/UI/audit work stays with Cadelora; no ISO; Twilio ownership adds M&A roadmap risk.

### 3.5 Better Auth

- **License/ownership:** MIT (`LICENSE.md`, Copyright 2024-present Bereket Engida); **joined Vercel** (announced 2026-07-07) — Vercel says it keeps auth open source and framework/platform agnostic. TypeScript/JavaScript only (Next.js, Nuxt, SvelteKit, Astro, Hono, etc.); no Go SDK/server.
- **Core features (self-hosted, free):** sessions, email/password, social providers, email OTP/magic links, passkeys, 2FA (TOTP), organization plugin (teams, roles, invitations, access control, multi-session, org API keys), SSO plugin (OIDC + SAML 2.0, SLO, domain verification, private_key_jwt), SCIM plugin (inbound SCIM 2.0 users/groups; requires a DB adapter with native interactive transactions — D1 cannot run SCIM), API key plugin, JWT plugin, OAuth Provider plugin, MCP plugin, admin, captcha/HIBP security plugins.
- **Managed "Better Auth Infrastructure" pricing (better-auth.com/pricing, 2026-12-17):** Starter **$0** (1 dashboard seat, 10k audit logs/mo, 1-day retention, 1k security detections/mo); Pro **$20/mo** (unlimited seats, 20k audit logs then $0.0001/event, 10k detections then $0.001/event, **1 SSO connection then $50/mo per connection**, **1 Directory Sync connection then $50/mo per connection**, email $0.001, SMS $0.09, 7-day retention); Enterprise custom (custom retention, log drain, custom dashboard domain, Slack, implementation assistance); dashboard custom domain $25/mo, log drain $25/mo. The framework itself is free; this is optional infrastructure (dashboard, audit logs, security detection, self-service SSO/Directory Sync onboarding).
- **MCP OAuth AS (most spec-current design in this set):** `@better-auth/mcp` turns your server into an OAuth 2.1 authorization server + protected resource: serves RFC 9728 protected-resource metadata, resource-bound access tokens, `/oauth2/authorize`, `/oauth2/token`, `/oauth2/register` (DCR only when explicitly enabled), `/oauth2/userinfo`, login page + consent page config, JWT plugin required (JWKS, disable JWT `/token` route to avoid session-JWT/access-token confusion). Companion `@better-auth/cimd` supports **Client ID Metadata Documents** with a profile pinned to **MCP 2026-07-28 / CIMD draft-00**; **DCR is deprecated by MCP and never enabled implicitly**. No MCP Task/enterprise-managed-authorization docs reviewed.
- **B2B orgs/SSO/SCIM:** yes via plugins; self-service SSO/SCIM onboarding UI is a paid Infrastructure feature, not in the free plugin.
- **Data residency/compliance:** self-hosted → wherever you deploy (your DB, your cloud); Better Auth Inc. is not the processor for self-hosted deployments; managed Infrastructure compliance/regions not documented on the pricing page (verify).
- **Fit for Cadelora:** good reference implementation and potential sidecar for MCP OAuth if Cadelora ever runs a Node/TS auth service; not a drop-in for the Go control plane, and self-hosting pushes all security/compliance/SLA onto Cadelora.

### 3.6 Supabase Auth

**Verified pricing (supabase.com/pricing, 2026-12-17):**

| Plan | Auth entitlements |
|---|---|
| Free $0 | 50,000 MAU included, 50,000 third-party MAUs, basic MFA (TOTP), 24-hour auth audit logs, social OAuth, **OAuth 2.1 Server included**, **no SAML SSO**, no custom domain |
| Pro **$25/mo** | **100,000 MAU included**, then **$0.00325/MAU**; 100,000 third-party MAUs included; **SAML 2.0 SSO: 50 MAUs included, then $0.015/MAU**; advanced MFA (phone) $75/mo first project + $10/mo per additional project; auth audit logs 7 days; custom domain $10/domain/mo; auth hooks (custom access token JWT, send email/SMS); OAuth 2.1 Server included |
| Team **$599/mo** | 100,000 MAU included then $0.00325/MAU; 28-day auth audit logs; platform audit logs; org SSO (contact); predefined project-scoped roles |
| Enterprise | Custom |

- **Cost at 1k / 10k / 100k MAU:** Free **$0** up to 50k; Pro **$25/mo** at 1k, 10k and 100k (100k included). SAML SSO on Pro is included for 50 SSO MAUs, then $0.015/MAU (e.g. 1,000 SSO users = ~$14.25/mo extra).
- **B2B orgs/workspaces:** **no built-in B2B organizations/workspaces/RBAC** in Supabase Auth — users only; Cadelora must model orgs/roles in its own DB (which it already does) and use RLS/custom access token hooks.
- **SSO/SAML/OIDC:** SAML 2.0 SSO (Pro+); OIDC enterprise SSO via custom OAuth/OIDC providers (docs list "Enterprise SSO — SAML 2.0, Custom OAuth/OIDC Providers"); Supabase Auth itself is an OAuth 2.1/OIDC identity provider.
- **SCIM/directory sync:** **not supported** — no SCIM docs page (404) and no SCIM entry in the docs index.
- **Passkeys/WebAuthn:** supported but **experimental** ("API may change without notice", opt-in client flag, requires recent SDK versions); requires confirmed non-anonymous user.
- **TOTP/MFA:** TOTP (basic, included) + phone MFA (advanced, paid add-on); MFA verification hook.
- **Sessions:** JWT sessions with refresh token rotation, user sessions, session timeouts; access tokens are Supabase JWTs with `user_id`, `role`, `client_id` claims so RLS applies.
- **RBAC/roles:** only the Postgres `role` claim + RLS; no auth-product role/permission model; custom access token hook for claims.
- **API keys:** Supabase anon/publishable and service-role/secret keys for Supabase APIs only; **no end-user API-key product** — keep Cadelora's own.
- **Webhooks/hooks:** Auth hooks (custom access token, send email/SMS, MFA verification, password verification, before-user-created) + database webhooks; auth audit logs; platform audit logs (Team+).
- **User export/migration:** Admin API list/get/delete users; docs on migrating users (bcrypt hashes portable); export docs for user data.
- **Data residency:** project deployed to one primary AWS region; many specific regions incl. EU (e.g. `eu-central-2` Zurich), UK, US, Asia; docs warn general "Europe" grouping may include non-EU (London/Zurich) — choose a specific region for jurisdiction.
- **Compliance:** SOC 2 Type 2 (annual), HIPAA (BAA available; HIPAA projects; controls not supported out-of-the-box in self-hosted), GDPR docs.
- **Self-host option:** Supabase Auth (GoTrue) is **MIT-licensed**; self-hosting Auth/OAuth server/passkeys documented, but HIPAA controls and managed guarantees do not transfer.
- **MCP OAuth AS:** OAuth 2.1 server included on all plans, PKCE mandatory, OIDC discovery, standard scopes (`openid`, `email`, `profile`, `phone`), JWKS, **dynamic client registration optional** for MCP clients, **custom authorization/consent UI that you build**, tokens are Supabase JWTs so RLS applies, refresh rotation; **no CIMD documentation found**; no separate charge (sign-ins count as MAU). Enterprise-managed authorization (ID-JAG) exists for **Supabase's own MCP server** on Team/Enterprise (not a general AS feature for Cadelora's server).
- **Caveats:** no SCIM, no B2B org/RBAC model, passkeys experimental, no end-user API keys, no CIMD, DCR open to any client once enabled, built-in email rate limit 2/hour on every plan (configure custom SMTP/hook), built-in SMS 30/hour.

### 3.7 Ory (Kratos / Hydra / Keto / Polis / Talos)

**Verified pricing (ory.sh/pricing, 2026-12-17):**

| Plan | Price | Included |
|---|---|---|
| Developer (SaaS) | $0 | dev/eval, 2 dev environments, no production env, social/password/passkeys/passwordless/MFA/hardware MFA, OIDC/OAuth provider, DCR, compliance certs listed |
| Production (SaaS) | **$770/year (~$64/mo)** | 1 prod + 3 staging envs, **$21/mo included credit**, **$0.14/aDAU/mo**, **$0.007/M2M token/mo**, **$0.00009/permission check**, PII region storage selection, no SLA |
| Growth (SaaS) | **$9,350/year (~$779/mo)** | Everything in Production + **$255/mo credit**, **$0.12/aDAU/mo**, **B2B Organizations (max 3)**, **B2B SSO (OIDC only)**, 2 prod + 5 staging envs, 30-day analytics, support |
| Enterprise (SaaS) | Custom | **One-click SAML SSO, SCIM, Directory Sync**, unlimited orgs, multi-tenant production envs, multi-region failover, intelligent PII homing, live event streaming, 99.99% SLA, committed-use discounts |
| Ory Open Source | $0 | Apache-2.0 Kratos/Hydra/Keto/Oathkeeper/etc.; self-host, CLI, community support |
| Ory Continuous Security License | Custom | CVE patch delivery with SLAs for self-hosted OSS |
| Ory Enterprise License (OEL) | Custom | Self-hosted enterprise build: Helm charts, Console Lite, **B2B Organizations**, admin onboarding portal, premium support/SLAs, multi-region, purpose-based retention |

- **Approximate cost at 1k / 10k / 100k aDAU** (base + usage − included credit): Production ≈ **$183 / $1,443 / $14,043 per month**; Growth ≈ **$644 / $1,724 / $12,524 per month**. (Base is annual; converted to monthly. Confirm how the monthly credit is applied in the invoice calculator; Ory's pricing table lists it as "Included Monthly Credit".)
- **B2B orgs/workspaces:** B2B Organizations on Growth (max 3) and Enterprise (unlimited); self-hosted B2B Organizations require OEL (not in OSS).
- **SSO/SAML/OIDC:** Growth has B2B SSO **OIDC only**; **one-click SAML SSO is Enterprise-only**; Ory Polis (formerly BoxyHQ Jackson) provides enterprise SAML/OIDC SSO and an Admin Portal.
- **SCIM/directory sync:** **Enterprise-only** (SCIM + Directory Sync); Ory Polis includes Directory Sync.
- **Passkeys/WebAuthn:** supported on all plans including Developer (Kratos); hardware MFA supported; MFA/TOTP, passkeys, passwordless email/SMS, social, password, breached-password detection, brute-force/credential-stuffing protection.
- **Sessions:** configurable session duration, JWT sessions, JWT session webhook, privileged sessions, low-latency edge auth (Production+).
- **RBAC/roles:** Keto fine-grained permission API and permission checks ($0.00009/check); Ory Talos for API keys.
- **API keys:** **Ory Talos Secure API Keys** — issue, verify, rotate, revoke, import user/service API keys with scopes, rate limits, IP restrictions, and key-activity audit; separate product for Ory Network.
- **Webhooks/actions:** Actions and webhooks on all plans; live event streaming on Enterprise.
- **User export/migration:** user import and bulk import supported on all plans; zero-downtime migrations on Production+; migration guides (e.g. off Auth0).
- **Data residency:** PII region storage selection on Production/Growth/Enterprise; intelligent PII homing and PII region migration on Enterprise; Ory separates personal data from operational data and documents PII location/homing.
- **Compliance:** **ISO 27001:2022** and **SOC 2 Type 2** certified; GDPR; pricing page lists compliance readiness for GDPR, PSD2, PCI-DSS, SOC 2, FIPS 140-3 (and OEL FIPS 140-3 mode).
- **Self-host option:** yes — OSS Apache 2.0 (Kratos/Hydra/Keto), OEL commercial for production Helm charts/console/enterprise features; FIPS mode available.
- **MCP OAuth AS:** Hydra OAuth2/OIDC with PKCE, per-client audience allow-list and RFC 8707 resource indicators (`requested_resources` exposed in consent requests; granted consent audience); pricing table lists OIDC Dynamic Client Registration as available on all plans, but Hydra's client guide documents admin-API client management and no RFC 7591 endpoint walkthrough; **no CIMD support found**; Ory publishes MCP guides (browser login via Hydra OAuth with tool-level consent, API keys via Talos) for OSS/OEL/Network. Good but not as turnkey as WorkOS/Keycloak for MCP CIMD.
- **Caveats:** B2B orgs/SAML/SCIM are effectively Enterprise-priced; per-aDAU pricing is expensive at 100k compared to WorkOS's free AuthKit; DCR/CIMD docs thin; OSS self-host needs OEL for B2B features.

### 3.8 Zitadel

**Verified pricing (zitadel.com/pricing and /pricing/detail, 2026-12-17):**

| Plan | Price | Included |
|---|---|---|
| Free | **$0/mo** | Unlimited users, unlimited organizations, **100 DAU**, 3 identity providers, 1 instance, 5,000 Management API requests, 1 admin, 1-day audit trail, 30-min logs, data residency EU/US/CH/AU, MFA/passkeys/recovery codes |
| Pro | **$100/mo** | **25,000 DAU included**, 3 IdPs included, 1 custom domain, 500,000 Management API requests, 3 admins, 2-week audit trail, 1-day logs, 99.5% SLA, business-hours support; **SLA add-on +$999/mo** → 99.95% SLA + 24/7 support + 1h critical response |
| Enterprise Cloud / Self-Hosted | Custom | Unlimited DAU, custom support SLA up to 99.99%, TAM, volume discounts, commercial license, security questionnaires, air-gapped option |

- Calculator unit prices (from the Pro calculator): **DAU $50 per priced unit** (unit size not stated on the page; likely per 1,000 DAU — confirm), extra external IdP **$100**, 500k Management API requests **$100**, admin beyond 3 **$20**, custom domain **$50**, SLA add-on **$999/mo**.
- **Cost at 1k / 10k / 100k DAU:** 1k = **$100/mo**; 10k = **$100/mo**; 100k = **$100 + overage** (≈ **$3,850/mo** if the $50 unit is per 1,000 DAU — verify with Zitadel). Free covers only 100 DAU.
- **B2B orgs/workspaces:** organizations/multi-tenancy, delegated access management (grant orgs self-management of role subsets), self-service orgs managing users/access/SSO/security policies, branding per organization, organization domains, domain discovery.
- **SSO/SAML/OIDC:** external identity providers (OIDC/SAML/OAuth), hosted or self-deployed login; SSO optional on paid plans.
- **SCIM/directory sync:** **SCIM v2.0 service provider** (`https://${CUSTOM_DOMAIN}/scim/v2/{orgId}`) for inbound provisioning; LDAP support; both listed in pricing detail.
- **Passkeys/WebAuthn:** passkeys, MFA, recovery codes, password/lockout policies — included (no extra charge per features page).
- **Sessions:** OIDC/OAuth sessions, Session API, token exchange & impersonation, refresh tokens.
- **RBAC/roles:** project roles, org-level roles, delegated administration; management API; service users/M2M with PATs/JWT.
- **API keys:** service accounts/service users with personal access tokens and JWT keys for machine access; no end-user self-service API-key widget found.
- **Webhooks/actions:** Actions v2 (custom code on API calls/events/functions), HTTP module/webhooks on triggers.
- **User export/migration:** Management API v2 / user import/export; audit trail and logs.
- **Data residency:** Free/Pro: **EU, US, Switzerland, Australia** storage choice; Enterprise custom; self-host anywhere.
- **Compliance:** pricing detail lists **GDPR, CCPA, ISO 27001, SOC 2 Type II** (ISO/SOC 2 marked n/a for Enterprise Self-Hosted), DORA and FIPS 140-3 add-ons, custom compliance add-on, custom MSA.
- **Self-host option:** yes, but server repository is **AGPL-3.0** (GNU Affero GPL v3) — copyleft obligations for modified network services; commercial license available under Enterprise.
- **MCP OAuth AS:** no MCP, CIMD, DCR, or RFC 8707 resource-indicator documentation found in the docs export (`zitadel.com/docs/llms-full.txt`); supports PKCE/OIDC/SAML/token exchange for normal apps. Not recommended as Cadelora's MCP AS without custom work.
- **Caveats:** AGPL; opaque DAU overage unit; no MCP/CIMD docs; 99.5% SLA base; smaller ecosystem.

### 3.9 Keycloak (self-hosted)

- **License/project:** **Apache License 2.0**; CNCF incubating project; latest release **26.8.3 (2026-12-15)**; Keycloak 27 is announced as a "Major Cleanup Release" with breaking changes (2026-12-14 blog). No official managed Keycloak cloud from the project (third-party managed providers exist, not evaluated here).
- **Pricing:** software is free; cost is infrastructure (EKS pods, Postgres, HA, upgrades, on-call) and engineering time. No per-MAU or per-connection fees, no vendor SLA/compliance attestation.
- **B2B orgs/workspaces:** Organizations feature (since 2024) with organization domains, shared identity providers across organizations, organization groups/role inheritance, organization invitation management, delegated organization administration.
- **SSO/SAML/OIDC:** full OIDC/OAuth 2.0/SAML 2.0 SSO, identity brokering (OIDC/SAML/social), identity provider mappers, front/back-channel logout.
- **SCIM/directory sync:** **SCIM API promoted from preview to supported** in current 26.x release notes (users/groups, multivalued attributes, fine-grained admin permissions in search filters); LDAP/Active Directory user federation.
- **Passkeys/WebAuthn:** supported (passkeys integration supported since 26.4; WebAuthn policy options; passkeys in default username forms).
- **TOTP/MFA:** OTP/TOTP, WebAuthn, recovery codes, conditional authenticators, step-up authentication for SAML clients.
- **Sessions:** SSO sessions, session management in account console, admin/account session controls.
- **RBAC/roles:** realm/client roles, groups, fine-grained admin permissions (v2), Authorization Services (policy-based fine-grained authorization), AuthZen (experimental).
- **API keys:** no built-in end-user API-key product; use service accounts/client credentials or Cadelora's own API keys.
- **Webhooks/events:** event listeners/SPIs and outbound HTTP via extensions; admin events stored in DB; no first-class webhook product.
- **User export/migration:** partial export/import (realm/users JSON), Admin REST API, user storage SPI/federation; bulk migration requires scripting.
- **Data residency:** self-host anywhere (EKS/VPC/region of choice); no vendor data processing.
- **Compliance:** none from the project — Cadelora would own SOC 2/ISO/HIPAA scope for the auth tier.
- **MCP OAuth AS (official guide "Integrating with Model Context Protocol (MCP)"):** compliance table for MCP `2026-07-28` / `2025-11-25`: OAuth 2.1 supported; RFC 8414 metadata supported; **RFC 8707 Resource Indicators — experimental (`--features=resource-indicators`)**; RFC 9207 issuer identification supported; **RFC 7591 DCR supported**; **CIMD — experimental (`--features=cimd`)**; guide documents Claude Code and VS Code using CIMD with PKCE public-client flows and localhost callbacks; client registration service supports OpenID Connect client metadata (DCR) with initial access tokens and client registration policies.
- **Caveats:** operational burden (HA, upgrades, DB, key rotation, backup), breaking-change cadence, CIMD/RFC 8707 experimental, no vendor compliance/SLA, DCR endpoint needs registration policies, no built-in user API keys/webhooks.

### 3.10 Quick feature matrix

| Capability | WorkOS | Clerk | Auth0 | Stytch | Supabase | Ory | Zitadel | Keycloak | Better Auth |
|---|---|---|---|---|---|---|---|---|---|
| B2B orgs/workspaces | ✅ Organizations + policies | ✅ Organizations (20-member cap w/o add-on) | ✅ Organizations | ✅ Unlimited | ❌ (build yourself) | ⚠️ Growth max 3 / Enterprise unlimited | ✅ Orgs + delegation | ✅ Organizations | ✅ plugin |
| SSO SAML/OIDC | ✅ SAML+OIDC | ✅ SAML/OIDC/EASIE | ✅ SAML/OIDC | ✅ SAML/OIDC | ⚠️ SAML (Pro+), OIDC via custom providers | ⚠️ Growth OIDC only; SAML Enterprise | ✅ OIDC/SAML | ✅ SAML/OIDC | ✅ plugin (OIDC+SAML) |
| SCIM/directory sync | ✅ $125/conn/mo | ✅ (billing starts 2027-01-01) | ✅ (Enterprise Connections) | ✅ (5 free, then $125) | ❌ | ❌ Enterprise only | ✅ SCIM v2 inbound | ✅ SCIM API supported | ✅ plugin |
| Passkeys/WebAuthn | ✅ hosted UI only | ✅ Pro+ | ✅ all plans | ✅ | ⚠️ experimental | ✅ all plans | ✅ | ✅ | ✅ plugin |
| TOTP/MFA | ✅ TOTP; SMS separate US-only | ✅ Pro+ | ✅ Essentials+ (not Free) | ✅ | ✅ TOTP; phone add-on | ✅ | ✅ | ✅ | ✅ plugin |
| Session management | ✅ configurable + rotation | ✅ 60s tokens, custom lifetime | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| RBAC/roles | ✅ roles/permissions in session; FGA separate | ⚠️ custom roles via B2B add-on | ✅ Essentials+; FGA separate | ✅ | ❌ (RLS/claims) | ✅ Keto permissions | ✅ roles/org roles | ✅ roles + AuthZ | ✅ org plugin |
| End-user API keys | ✅ org/user API keys + widget | ✅ user/org API keys | ❌ (build own; M2M tokens) | ❌ (M2M tokens only) | ❌ | ✅ Talos API keys | ⚠️ service users PAT/JWT | ❌ | ✅ API key plugin |
| Webhooks/events | ✅ Events API + webhooks | ✅ webhooks | ✅ event streams/log streams | ✅ events/webhooks | ⚠️ Auth hooks + DB webhooks | ✅ actions/webhooks | ✅ Actions/webhooks | ⚠️ SPI/events | ✅ hooks |
| User export (password hashes) | ⚠️ CSV self-serve; hashes via support | ✅ dashboard CSV incl. digests+TOTP | ✅ import/export extension/API | ⚠️ API/support | ✅ Admin API | ✅ import/export | ✅ API/import | ✅ partial export/import | ✅ your DB |
| Data residency | ❓ not documented | ❌ US-only | ✅ US/EU/AU/JP | ❌ US-only | ✅ many AWS regions | ✅ PII region (Prod+); Enterprise homing | ✅ EU/US/CH/AU | ✅ self-host anywhere | ✅ self-host anywhere |
| Compliance | SOC 2 Type 2, GDPR/CCPA, HIPAA BAA (Ent.) | SOC 2 Type 2, HIPAA BAA (Ent.), DPF; no ISO | SOC 2, ISO 27001/17/18, HIPAA, PCI, GDPR | SOC 2 Type 2, HIPAA BAA (Ent.), DPF; no ISO found | SOC 2 Type 2, HIPAA BAA, GDPR | ISO 27001, SOC 2 Type 2, GDPR | ISO 27001, SOC 2 (cloud), GDPR/CCPA | none (self-host) | none (self-host) |
| Self-host | ❌ | ❌ | ❌ (Private Cloud add-on) | ❌ | ✅ Auth MIT (no HIPAA) | ✅ OSS Apache 2.0 / OEL | ✅ AGPL-3.0 / commercial | ✅ Apache 2.0 | ✅ MIT |
| MCP CIMD | ✅ (enable in dashboard) | ✅ (opt-in publish) | ✅ manual + dynamic (Early Access) | ✅ Beta | ❌ not documented | ❌ not found | ❌ not found | ✅ experimental flag | ✅ plugin (profile 2026-07-28) |
| MCP DCR | ✅ opt-in fallback | ✅ opt-in (off by default) | ✅ | ✅ opt-in | ✅ optional | ✅ per pricing table (docs thin) | ❌ not found | ✅ supported | ✅ only when explicitly enabled |
| MCP RFC 8707 resource/audience | ✅ resource indicators + default/wildcard | ❓ not documented | ✅ Resource Parameter Compatibility Profile (opt-in) | ⚠️ custom scopes/resources; RFC 8707 not explicit | ⚠️ RLS/JWT claims; `resource` not documented | ✅ `requested_resources`/audience allow-list | ❓ not found | ✅ experimental flag | ✅ resource-bound tokens |

---

## 4. Decision criteria matrix

Weights reflect Cadelora: early SaaS, enterprise-ready, Go control plane, AWS/EKS, own RBAC/API keys, MCP OAuth.

| Criterion | Weight | WorkOS | Clerk | Auth0 | Stytch | Supabase | Ory | Zitadel | Keycloak | Better Auth |
|---|---|---|---|---|---|---|---|---|---|---|
| Cost at 1k/10k/100k MAU (list, incl. SSO+SCIM) | High | **$0 / $0 / $0** + $125/conn | $25 / $25 / $1,025 + $100 B2B + $75/conn | $300–800 / $1.6k–2.4k / $16k–24k (B2C/B2B Pro) | $0 / $0 / ~$18k (or $4.5k) | $25 / $25 / $25 | ~$183 / $1.4k / $14k (Prod) | $100 / $100 / ~$3.85k | infra only | infra only |
| Enterprise features (SSO/SCIM/audit/orgs) | High | ✅ native, connection-priced | ✅ (SCIM billing 2027) | ✅ | ✅ | ❌ SCIM/orgs | ⚠️ Enterprise-only | ✅ | ✅ | ✅ plugins |
| Passkeys + MFA + step-up evidence | High | ✅ hosted only; ⚠️ no amr/acr claims | ✅ | ✅ | ✅ | ⚠️ passkeys experimental | ✅ | ✅ | ✅ | ✅ |
| Own RBAC/API keys retained | High | ✅ (vendor RBAC optional; own API keys easy) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| MCP OAuth AS fit (CIMD, RFC 8707, consent, audit) | High | **✅ best managed** (CIMD+DCR+resources+standalone) | ⚠️ CIMD+DCR; RFC 8707 undocumented | ✅ strong (CIMD EA, resource profile, Token Vault) | ⚠️ app-hosted authz endpoint | ⚠️ DCR only, custom consent UI | ⚠️ RFC 8707 yes, DCR thin, no CIMD | ❌ no docs | ✅ strong but experimental flags | ✅ reference implementation |
| Data residency (EU/US) | High (enterprise) | ❓ not documented | ❌ US-only | ✅ US/EU/AU/JP | ❌ US-only | ✅ regions | ✅ | ✅ | ✅ self-host | ✅ self-host |
| Compliance (SOC2/ISO/HIPAA/GDPR) | High | SOC2, GDPR, HIPAA BAA | SOC2, HIPAA BAA, DPF; no ISO | SOC2, ISO 27001/17/18, HIPAA, PCI | SOC2, HIPAA BAA, DPF; no ISO | SOC2, HIPAA, GDPR | ISO 27001, SOC2, GDPR | ISO 27001, SOC2 (cloud) | none | none |
| Operational burden (small team on EKS) | Medium | Low | Low | Low–medium | Low–medium | Low (if already on Supabase) | Medium | Medium (self-host AGPL) | High | Medium–high |
| Lock-in / exit cost | Medium | Low–medium (standard OIDC, CSV export, hash export via support) | Low–medium (CSV with hashes) | Medium (export extension, Auth0-specific Actions/Rules) | Medium (US-only, app-hosted AS) | Low–medium (MIT self-host) | Low (OSS, standard OIDC) | Medium (AGPL, Zitadel APIs) | Low (OSS, standard protocols) | Low (MIT, your DB) |
| Vendor viability/roadmap | Medium | Strong (AuthKit, MCP, Vault) | Strong (Vercel ecosystem) | Strong but Okta pricing/roadmap risk | Medium (Twilio) | Strong | Medium | Medium | Strong community | Strong (Vercel-backed) |

---

## 5. Final recommendation

### 5.1 Should Cadelora use managed auth or self-host?

**Use managed identity for authentication (users, org membership, SSO, SCIM, passkeys/MFA, sessions) and keep authorization (RBAC, role ceilings, API keys, PATs, tenant/workspace policy, audit) in Cadelora's Postgres/RLS.** Self-hosting Keycloak/Ory now would add HA/upgrade/security ops to a small team before product-market fit, and would put Cadelora's own SOC 2/ISO scope around the identity tier. Keep the OIDC/OIDC boundary clean (standard OIDC + SCIM, no vendor-specific session format in Cadelora's DB) so a later move to Keycloak (EKS) or Ory is a migration, not a rewrite.

### 5.2 Which managed vendor?

**Primary: WorkOS AuthKit + SSO + Directory Sync + Audit Logs.**
- AuthKit is free to 1M MAU; enterprise SSO and SCIM are $125/connection/mo (volume-discounted), which matches Cadelora's likely shape (few enterprise customers, many users) far better than per-MAU/per-seat pricing.
- Native orgs, passkeys, TOTP MFA, RBAC claims, audit logs, self-service Admin Portal, API keys widget, and **the most complete managed MCP Auth**: CIMD first, DCR fallback, resource indicators/default audience, org-scoped consent, 5-minute access tokens, refresh rotation, standalone mode that preserves Cadelora's login/session.
- Negotiate/verify in writing before signing: (1) **EU data residency** (not publicly documented); (2) **MFA/step-up evidence** — AuthKit tokens lack `amr`/`acr`, so Cadelora must run its own TOTP challenge + server-side verification record for sensitive actions (already aligned with Cadelora's step-up design), or use custom UI + AuthKit MFA API; (3) passkey self-management is hosted-UI-only today; (4) password-hash export is support-mediated (plan an exit runbook); (5) MCP Auth pricing is not a separate line item — confirm it is covered by AuthKit MAU pricing; (6) SSO users bypass environment-wide Required MFA (enforce MFA at the IdP or per-org policy).

**Alternative: Clerk** if Cadelora prioritizes prebuilt UI/components and B2B Organizations over data residency/ISO, and if user counts stay under ~50k MRU for a while (then Pro is $25/mo). Budget for the B2B add-on ($100/mo), SSO/SCIM connections ($75/mo each after the first; Directory Sync billing starts 2027-01-01), and $0.02/MRU above 50k (~$1,025/mo at 100k MRU). Do not use Clerk as MCP AS unless it confirms RFC 8707 `resource`/audience support.

**Not recommended as primary:** Auth0 (10–100× cost at 10k–100k MAU; free tier lacks MFA/RBAC; enterprise pricing opaque), Stytch (per-MAU ambiguity $0.20 vs $0.05; US-only; app-hosted MCP authorization endpoint), Supabase (no SCIM/orgs/RBAC; passkeys experimental), Zitadel (AGPL, opaque DAU overage, no MCP/CIMD docs), Keycloak/Ory self-host day 1 (ops/compliance burden).

### 5.3 Keep own RBAC and API keys?

**Yes.** Keep:
- Cadelora's `tb` schema RBAC/role ceiling/workspace policy and `FORCE RLS` as the authorization source of truth; map WorkOS org/user IDs to Cadelora orgs/tenants (store `workos_org_id`/`workos_user_id`), and treat WorkOS `role`/`permissions` claims as identity hints only (or keep WorkOS roles in sync for Admin Portal display).
- Cadelora's `cdlr_ai_` PATs, API key hashing/rotation/scopes/rate limits and audit in Postgres. Optionally use WorkOS API Keys widget/validation for a fast customer-facing key UI later, but keep the authoritative key records and audit in Cadelora so an auth-vendor swap does not invalidate customer keys. (WorkOS API keys are org/user-scoped and revocable on membership deletion — a useful secondary surface, not the system of record.)
- Audit: emit Cadelora domain audit events to Cadelora's own audit store (and optionally stream WorkOS Audit Logs to the same SIEM; retention beyond 30 days is $99/mo per million events stored, log streaming $125/mo per connection).

### 5.4 MCP OAuth AS decision

- **Recommended now: delegate MCP OAuth to WorkOS AuthKit/Connect in Standalone mode** (keep Cadelora's login/session; AuthKit handles discovery, consent, CIMD/DCR client registration, resource indicators/audience-bound tokens, refresh rotation, revocation, audit). Configure: CIMD enabled (primary), DCR enabled only for backward compatibility; per-environment resource indicators for `https://mcp.cadelora.dev/mcp` (and `/mcp/{tenantSlug}` wildcard if used); default resource indicator; environment default scopes limited to the custom scopes Cadelora exposes; bind `organization_id` at consent and **validate `org_id` claim against the tenant/org in the resource URI** on every MCP request (WorkOS explicitly does not tie them); keep 15-minute-or-shorter access tokens and rotating refresh; emit MCP consent/authorization events into Cadelora's audit.
- **If Cadelora wants zero vendor dependency for MCP auth (or WorkOS terms fail): keep the existing Go AS design** (PKCE S256, CIMD first, DCR fallback with registration policies/rate limits, RFC 8707 `resource` → audience-bound 15m JWTs, rotating refresh, consent UI binding org/tenant/scopes, RFC 9728 protected-resource metadata, RFC 8414 AS metadata, audit). This is defensible but is a security-sensitive surface (CIMD fetch SSRF protections, DCR abuse, consent CSRF, token replay) — only do it if Cadelora invests in tests/threat modeling.
- **If self-hosting later: Keycloak** is the best OSS AS for MCP today (CIMD + RFC 8707 behind feature flags, DCR supported, PKCE, official MCP guide for 2026-07-28), with the caveat that CIMD and resource indicators are experimental and you own HA/upgrades/compliance. **Better Auth's MCP plugin** is the best reference design if Cadelora ever adds a TS sidecar. **Ory Hydra** supports audience/RFC 8707 and DCR per pricing, but CIMD is absent and B2B/SCIM require Enterprise/OEL; **Zitadel** lacks MCP/CIMD/RFC 8707 docs.

---

## 6. Risks, lock-in and migration notes

| Risk | Detail / mitigation |
|---|---|
| WorkOS data residency gap | No public EU residency documentation; on-prem doc only covers customer-hosted app calling WorkOS cloud. Mitigation: get EU residency/DPA/subprocessor commitments in writing before enterprise EU deals; if refused, Clerk is worse (US-only), so fallback is Auth0 EU region or self-hosted Keycloak/Ory. |
| WorkOS MFA evidence gap | AuthKit tokens have no `amr`/`acr`/MFA-completion claim; `auth_time` is not MFA time; SSO bypasses environment-wide MFA. Mitigation: Cadelora-side TOTP challenge + server-side verification record bound to session/org/factor for sensitive actions (step-up), enforce MFA at IdP for SSO orgs; don't rely on JWT claims alone for step-up. |
| WorkOS passkeys UX gap | Hosted-UI-only, no user self-service passkey management (delete via dashboard); domain-bound (configure custom domain before production). Mitigation: use custom domain early; accept dashboard-mediated passkey removal or use custom UI + AuthKit MFA API later. |
| WorkOS password export friction | CSV export has no password hashes; hashes only via support request. Mitigation: keep a documented exit runbook, verify export SLA in contract, retain standard OIDC so sessions can be re-established; consider periodic profile CSV exports to Cadelora's own DB. |
| WorkOS MCP org/resource mismatch | AuthKit doesn't tie `org_id` to the org in the resource URI. Mitigation: enforce `token.org_id == URI org/tenant` and `aud` check in the MCP server middleware; reject agent tokens (`sub_profile == "ai_agent"`) where not appropriate. |
| Clerk US-only + no ISO 27001 | Security page explicitly says no regional data residency and no ISO 27001. Mitigation: only choose Clerk if EU residency/ISO are not enterprise blockers; budget B2B add-on, connection fees, and MRU overage at 100k (~$1,025/mo). |
| Clerk Directory Sync billing cliff | Free/Pro "1 Directory Sync connection included" but paid billing starts 2027-01-01; extra connections $75/mo. Mitigation: model SCIM cost per enterprise customer in pricing. |
| Auth0 cost cliffs / opacity | List prices rise to $7k–$24k/mo at 100k MAU; above ~$4,167/mo list goes to sales; Free lacks MFA/RBAC; Free tenants deleted after 150 inactive days; CIMD dynamic is Early Access; resource parameter is opt-in profile. Mitigation: avoid as primary; if used for enterprise compliance/regions, negotiate multi-year enterprise pricing and test CIMD/RFC 8707 in a dev tenant first. |
| Stytch price ambiguity + US-only + Twilio | Calculator implies $0.20/MAU vs FAQ $0.05; US-only servers; no ISO; app hosts authorization endpoint; Twilio parent. Mitigation: get written quote before considering; not primary. |
| Supabase gaps | No SCIM, no B2B orgs/RBAC, passkeys experimental, no end-user API keys, no CIMD, custom consent UI, built-in email 2/hour. Mitigation: only if Supabase is already the platform and Cadelora keeps orgs/RBAC/API keys/SCIM elsewhere; use Pro $25/mo with custom SMTP. |
| Ory/Zitadel/Keycloak self-host | Ops/HA/upgrades, no vendor compliance, Keycloak 27 breaking changes, CIMD/RFC 8707 experimental in Keycloak, Ory B2B orgs/SAML/SCIM Enterprise-only, Zitadel AGPL. Mitigation: treat as strategic exit/on-prem option; budget SRE time; use managed Ory Network Enterprise or commercial Zitadel license if self-host is required. |
| Better Auth lock-in (reverse) | MIT + your DB = low lock-in, but TS-only, self-managed security, managed Infrastructure compliance/regions undocumented. Mitigation: use as reference for MCP OAuth design; consider only for a TS edge/sidecar, not the Go control plane. |
| MCP spec drift | MCP `2026-07-28` deprecates DCR and prefers CIMD; clients MUST send RFC 8707 `resource`; servers MUST validate audience. Mitigation: require CIMD + RFC 8707 from any AS; keep DCR behind an opt-in flag; monitor MCP spec changes; test with Claude/ChatGPT/Codex/Cursor clients. |
| Vendor M&A / roadmap | Stytch→Twilio, Better Auth→Vercel, Okta/Auth0 pricing changes, Ory license tiers, Zitadel AGPL. Mitigation: standard OIDC/SCIM + own user/org mapping + own RBAC/API keys/audit keep switching cost bounded. |

---

## 7. Discrepancies between marketing and docs/calculators (explicit)

1. **WorkOS:** "AuthKit free up to 1 million users" is accurate for MAU, but SSO ($125/connection/mo), Directory Sync ($125/connection/mo), Audit Logs streaming ($125/mo/SIEM connection), retention ($99/mo per million events), custom domain ($99/mo) and Scale support ($1,000/mo) are separate. "Passkeys & MFA" are hosted-UI-only, and MFA claims (`amr`/`acr`) are absent from tokens. "On-prem" is not self-hosted AuthKit. No EU residency documented.
2. **Clerk:** Hobby "most authentication features" excludes passkeys, MFA and SSO (Pro+). "1 SSO + 1 Directory Sync connection included" on Pro, but Directory Sync billing starts 2027-01-01. No data residency and no ISO 27001 (security page states both explicitly). Clerk's MCP docs describe CIMD/DCR but do not document RFC 8707 `resource`/audience binding.
3. **Auth0:** Pricing page top says Free includes "New SCIM" and "1 Enterprise Connection", but the calculator's Free feature JSON has no `scim` key; Auth0's SCIM docs say the plan/custom agreement must include Enterprise Connections. Free lacks MFA and RBAC. CIMD with dynamic registration is Early Access. RFC 8707 requires enabling the Resource Parameter Compatibility Profile (not default). CIMD strict third-party clients fail if tenant Rules are active.
4. **Stytch:** Pricing calculator config lists `perUnitPrice: 0.2` for B2B/B2C MAU (=> $0.20/MAU after 10k), while the pricing FAQ's SMS example says the base MAU rate is "$0.00 or $0.05 after your plan's free MAU allotment". At 100k MAU that is $18,000/mo vs $4,500/mo — get a written quote.
5. **Supabase:** OAuth 2.1 Server and passkeys are "included" on Free/Pro, but passkeys are labeled experimental, DCR is optional and open to any client, and there is no CIMD support documented; SAML SSO is listed as "50 included then $0.015 per MAU" on Pro (not "unlimited"); no SCIM anywhere.
6. **Ory:** Pricing table lists OIDC Dynamic Client Registration on all plans, but Hydra's client guide documents admin-API client registration and no RFC 7591 endpoint walkthrough; CIMD is not documented. B2B Organizations on Growth is capped at 3 and SSO is OIDC-only; SAML/SCIM/Directory Sync are Enterprise-only.
7. **Zitadel:** Pricing detail shows a $50 "unit price" for DAU overage but does not state the unit size on the page; the pricing page says "25,000 DAU included" without publishing overage math. ISO 27001/SOC 2 are listed for cloud plans (n/a self-hosted), while the docs export has no compliance claims and no MCP/CIMD/RFC 8707 documentation.
8. **Keycloak:** "Serving as an authorization server in MCP" is real (26.5+ and 26.8 MCP guide), but both CIMD and RFC 8707 resource indicators are **experimental** feature flags, not default; SCIM API was preview until recently; no vendor compliance.
9. **Better Auth:** "Enterprise ready: SSO, SAML 2.0, SCIM, directory sync" plugins are MIT/self-hosted, but self-service SSO onboarding UI, audit logs, security detection and Directory Sync management are in the paid Infrastructure tier; managed Infrastructure compliance/data residency is not documented.

---

## 8. Pricing summary at a glance (monthly list, 1k / 10k / 100k users)

| Vendor / plan | 1k | 10k | 100k | Notes |
|---|---|---|---|---|
| **WorkOS AuthKit** | $0 | $0 | $0 | Free ≤1M MAU; SSO $125/conn/mo; SCIM $125/conn/mo; log streaming $125/mo; retention $99/mo per 1M events |
| **Clerk Pro** | $25 | $25 | $1,025 | 50k MRU included/app, $0.02/MRU 50k–100k; +$100 B2B add-on, +$75/mo extra SSO/SCIM connections; Business $300 (SOC 2) |
| **Auth0 B2C Essentials** | $70 | $700 | $7,000 (list) | 500 MAU base; $0.10/MAU, 30% discount ≥500; custom above $4,167/mo |
| **Auth0 B2C Professional** | $240 | $1,600 | $16,000 (list) | $0.24/MAU with volume discounts |
| **Auth0 B2B Essentials** | $300 | $2,100 | $18,000 (list) | $0.30/MAU; unlimited orgs, 3 enterprise conns, SCIM, MFA, RBAC |
| **Auth0 B2B Professional** | $800 | $2,400 | $24,000 (list) | $1.00/MAU with volume discounts |
| **Stytch** | $0 | $0 | $18,000 (calculator) / $4,500 (FAQ $0.05) | 10k MAU free; 5 SSO/SCIM connections; $125/conn; 1k M2M tokens; $0.005/token |
| **Supabase Pro** | $25 | $25 | $25 | 100k MAU included; $0.00325/MAU after; SAML SSO 50 MAU then $0.015/MAU; phone MFA $75/mo; no SCIM |
| **Ory Network Production** | ~$183 | ~$1,443 | ~$14,043 | $770/yr base + $21/mo credit + $0.14/aDAU/mo |
| **Ory Network Growth** | ~$644 | ~$1,724 | ~$12,524 | $9,350/yr base + $255/mo credit + $0.12/aDAU/mo; B2B orgs max 3, OIDC SSO only |
| **Zitadel Pro** | $100 | $100 | ~$3,850 (if $50/1,000 DAU) | 25k DAU included; overage unit needs confirmation; SLA add-on $999/mo |
| **Keycloak (self-host)** | infra | infra | infra | Apache 2.0; ops/SRE cost; no vendor SLA/compliance |
| **Better Auth (self-host)** | $0 + infra | $0 + infra | $0 + infra | MIT; managed Infrastructure $0/$20/mo; SSO/SCIM connections $50/mo each on Pro |
| **Zitadel self-host** | infra + commercial license | infra | infra | AGPL-3.0 server; commercial license for enterprise |

---

## 9. Sources (all accessed 2026-12-17)

**WorkOS**
- https://workos.com/pricing
- https://workos.com/pricing.md
- https://workos.com/security
- https://workos.com/support-plans
- https://workos.com/legal/sla
- https://workos.com/docs/authkit
- https://workos.com/docs/authkit/passkeys
- https://workos.com/docs/authkit/mfa
- https://workos.com/docs/authkit/sessions
- https://workos.com/docs/authkit/api-keys
- https://workos.com/docs/authkit/migrations
- https://workos.com/docs/authkit/mcp
- https://workos.com/docs/authkit/organization-policies
- https://workos.com/docs/audit-logs
- https://workos.com/docs/audit-logs/platform-audit-logs
- https://workos.com/docs/migrate/export-from-workos
- https://workos.com/docs/on-prem-deployment
- https://workos.com/docs/reference/rate-limits
- https://workos.com/mcp
- https://workos.com/docs/llms.txt

**Clerk**
- https://clerk.com/pricing
- https://clerk.com/security
- https://clerk.com/docs/guides/ai/agent-management.md
- https://clerk.com/docs/guides/configure/auth-strategies/oauth/how-clerk-implements-oauth.md
- https://clerk.com/docs/guides/development/machine-auth/api-keys.md
- https://clerk.com/docs/guides/development/migrating/export-from-clerk.md
- https://clerk.com/docs/guides/configure/auth-strategies/enterprise-connections/directory-sync.md
- https://clerk.com/docs/guides/configure/auth-strategies/enterprise-connections/self-serve-sso.md
- https://clerk.com/docs/guides/ai/mcp/build-mcp-server.md
- https://clerk.com/docs/llms.txt

**Auth0 / Okta CIC**
- https://auth0.com/pricing (embedded pricing calculator JSON: B2C/B2B Essentials/Professional, Free, Enterprise)
- https://auth0.com/docs/secure/data-privacy-and-compliance/data-processing.md
- https://auth0.com/docs/secure/data-privacy-and-compliance/data-processing
- https://auth0.com/docs/get-started/auth0-overview/create-applications/cimd-overview
- https://auth0.com/docs/get-started/applications/dynamic-client-registration
- https://auth0.com/docs/authenticate/protocols/scim/configure-inbound-scim
- https://auth0.com/docs/secure/ai-agents/auth-for-mcp (redirects to https://auth0.com/ai/docs/mcp/overview)
- https://auth0.com/ai/docs/mcp/why-auth-for-mcp
- https://auth0.com/docs/llms-full.txt (resource parameter compatibility profile, SCIM, compliance, regions)

**Stytch**
- https://stytch.com/pricing (embedded calculator JSON + FAQ)
- https://stytch.com/docs/guides/connected-apps/overview
- https://stytch.com/docs/_llms/documentation.txt
- https://stytch.com/docs/llms-full.txt (Connected Apps, DCR/CIMD, data compliance, US-only servers, Twilio)
- https://stytch.com/blog/oauth-client-id-metadata-mcp/
- https://stytch.com/blog/announcing-new-pricing-and-self-serve-options/

**Better Auth**
- https://www.better-auth.com/
- https://www.better-auth.com/pricing
- https://www.better-auth.com/docs/plugins/mcp
- https://www.better-auth.com/docs/plugins/sso
- https://www.better-auth.com/docs/plugins/scim
- https://www.better-auth.com/docs/plugins/organization
- https://www.better-auth.com/docs/plugins/passkey
- https://www.better-auth.com/docs/plugins/api-key
- https://www.better-auth.com/docs/plugins/2fa
- https://www.better-auth.com/blog/better-auth-joins-vercel
- https://raw.githubusercontent.com/better-auth/better-auth/main/LICENSE.md (MIT)

**Supabase**
- https://supabase.com/pricing
- https://supabase.com/docs/guides/auth/oauth-server
- https://supabase.com/docs/guides/auth/oauth-server/mcp-authentication.md
- https://supabase.com/docs/guides/platform/sso/enterprise-mcp-authorization.md
- https://supabase.com/docs/guides/auth/passkeys.md
- https://supabase.com/docs/guides/auth/rate-limits.md
- https://supabase.com/docs/guides/platform/regions.md
- https://supabase.com/docs/guides/security/soc-2-compliance.md
- https://supabase.com/docs/guides/security/hipaa-compliance.md
- https://supabase.com/docs/guides/platform/security
- https://raw.githubusercontent.com/supabase/auth/master/LICENSE (MIT)

**Ory**
- https://www.ory.sh/pricing
- https://www.ory.com/docs/security-compliance/compliance-and-certifications
- https://www.ory.com/docs/security-compliance/personal-data-location
- https://www.ory.com/docs/guides/mcp/hydra-oauth
- https://www.ory.com/docs/hydra/guides/audiences
- https://www.ory.com/docs/polis
- https://www.ory.com/docs/hydra/guides/oauth2-clients
- https://www.ory.com/docs/llms.txt

**Zitadel**
- https://zitadel.com/pricing
- https://zitadel.com/pricing/detail
- https://zitadel.com/features
- https://zitadel.com/docs/llms-full.txt
- https://raw.githubusercontent.com/zitadel/zitadel/main/LICENSE (AGPL-3.0)

**Keycloak**
- https://www.keycloak.org/ (26.8.3 release, CNCF incubating, 27 breaking changes blog)
- https://www.keycloak.org/docs/latest/release_notes/index.html
- https://www.keycloak.org/docs/latest/server_admin/index.html
- https://www.keycloak.org/securing-apps/mcp-authz-server
- https://www.keycloak.org/securing-apps/client-registration
- https://www.keycloak.org/sitemap.xml
- https://raw.githubusercontent.com/keycloak/keycloak/main/LICENSE.txt (Apache 2.0)

**MCP specification**
- https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization
- https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization
- https://modelcontextprotocol.io/specification/2026-07-28/changelog
- https://blog.modelcontextprotocol.io/posts/client_registration/

**Repo context**
- `ARCHITECTURE.md` (§6 LLM/MCP integration edge: OAuth AS `/oauth/*`, PKCE S256, CIMD first, DCR fallback, audience-bound 15m JWTs, rotating refresh, `cdlr_ai_` PATs, tenant chosen at consent, scopes clamped by role ceiling/workspace policy)
- `workos-security.md`, `workos-audit.md`, `workos-mfa.md` (prior WorkOS docs captures used as cross-checks)
