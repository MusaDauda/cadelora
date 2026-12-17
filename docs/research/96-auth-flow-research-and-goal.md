# Auth Flow Research (Mobbin) + Senior-Design Goal

Date: 2026-12-16. **Mobbin is the #1 structural reference** for screens & flows; live-CSS tokens set the palette; Untitled UI v2 sets icon/logo guidance.

## 1. Findings — what products actually do at signup (Mobbin sample)

| Product | Signup method order | MFA at signup? |
|---|---|---|
| **Seline** | Google + GitHub buttons first → "or using email and password" (Name/Email/Password) → legal line | No |
| **Fabric** | "Sign up with Google" / "Sign up with Apple" first → email + password; inline error "This email is already in use" | No |
| **Behance** | Row of 5 social icons (Google/Facebook/LINE/Apple/Microsoft) → "Or — Sign up with email" + password with **live rules checklist** (green checks: 8+ chars, case mix, number/symbol, no email address, not common) — "Step 1 of 2" | No |
| **Fresha** | "Continue with Facebook / Google" → "or" → **email only (passwordless)** → "Continue" | No |
| **Quartz** (onboarding step 2) | Email already captured → set password → "Continue" | No |
| **Leonardo AI / StackAI / Vimeo / Duolingo** onboarding flows | social or email first, then profile/preferences steps | No |

**Where MFA actually appears (Mobbin):**
- **Wrike** — 2FA setup lives in **Personal settings → Security** (QR code OR secret-key option, 6-digit verify) — post-login, opt-in.
- **Intercom** — "Enable Two-factor Authentication" modal (QR + 6-digit) — settings-triggered, opt-in.
- **Vercel** — 2FA **code entry at login** (step-up, only when enabled) with "Continue with Passkey" + "Use a Recovery Code instead"; separate flow "Setting up two-factor authentication and passkey".

**Conclusion (answer to "how many implement MFA at signup"):** in the sampled set, **0 of 6+ products force MFA during signup**; social sign-in (Google/Apple/Microsoft/GitHub/Facebook) is the dominant first method, email+password second, passwordless email-code third. MFA is **opt-in via Settings → Security** and **step-up at login** when enabled (Vercel/Wrike/Intercom/GitLab/Remote/Twenty/Mailchimp/Patreon/Customer.io/YNAB/Wellfound/Magnific all have MFA screens — as settings or login step-up, not signup).

## 2. Cadelora auth flow (corrected)

1. **CD-001 Sign up** — social-first: `Continue with Google` · `Continue with Microsoft` · `Continue with GitHub` → "or" → email + password (live rules checklist) → legal line. No MFA.
2. **CD-004 Verify email** — 6-digit code (for email signup / verification), resend timer.
3. **CD-009 Create workspace** — name, URL, EU/US region (residency note).
4. **CD-010 Invite teammates** (skippable).
5. **CD-011–015 Onboarding** — API key → first run → worker → watch run → webhook.
6. **Security later (opt-in):** Settings → Security → 2FA authenticator (QR/secret key), passkeys, recovery codes; login step-up screen only when enabled.

## 3. Senior-designer bar (the goal — every screen must pass)

1. **Hierarchy:** one primary action per screen; title 20–24px Semi Bold; subtitle 13px muted; labels 12px Medium; 8px spacing rhythm.
2. **Density & rhythm:** 4/8px grid; consistent paddings (24 card, 16 inner, 8 gaps); 40–44px touch targets.
3. **Typography:** Inter for UI (Regular/Medium/Semi Bold/Bold), JetBrains Mono only for IDs/logs/payloads; sentence case; no all-caps except tiny section labels.
4. **Icons:** Untitled UI v2 style — 24px grid, 2px stroke, round caps/joins, currentColor; brand glyphs (Google/Microsoft/GitHub) in social buttons.
5. **Color:** monochrome chrome; status color only in chips/icons; focus ring visible; AA contrast everywhere.
6. **States:** every interactive element has hover/pressed/focus/disabled; every data screen shows 8-state coverage somewhere in the flow.
7. **Realistic content:** real-looking names, IDs, timestamps; empty states name the time window and give the next action.
8. **Flow completeness:** every step of a flow is designed (no jumps), including the success and error endings.
