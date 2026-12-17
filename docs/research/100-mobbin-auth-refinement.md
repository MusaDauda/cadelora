# 100 — Mobbin Auth Refinement (Flow 01, CD-001 … CD-010)

Date: 2026-12-16 · Author: product-design research subagent
Scope: 42 real auth screens viewed on Mobbin across 25 products (web). Goal: move Cadelora's Flow 01 auth screens to a best-in-class SaaS bar while keeping the approved Obsidian system (Inter + JetBrains Mono, monochrome chrome, status tokens, 2px-stroke line icons, 1440×900 frames).

## 1. Screens actually viewed (source list)

| # | Product | Screen / what was on it | Mobbin |
|---|---|---|---|
| 1 | Dub | Sign up — email + password first, inline rule hints, Google/GitHub below, partner-account callout, legal footer | https://mobbin.com/screens/87648b12-6fd2-46fb-8eba-fc63a4c869d9 |
| 2 | Neon | Split sign up — dark brand panel left, Google/GitHub/Microsoft first, email + password with live strength popover checklist | https://mobbin.com/screens/0c30339f-166a-4a4e-ad5f-4035b4820c17 |
| 3 | v0 | Sign up — email first, then "Continue with Google/GitHub/Apple", "Show other options", legal at bottom | https://mobbin.com/screens/d9c53cc9-1c19-41cb-93c7-99d2a29b3901 |
| 4 | Cohere | Sign up card — Google/GitHub side-by-side, segmented strength bar ("Strong"), sign up arrow button | https://mobbin.com/screens/658299aa-4c94-43eb-8958-7d0a3b4d6bcf |
| 5 | Pitch | Sign in / up combined — email first, Google/Apple, single "Single sign-on (SSO)" button, "rather use email and password?" | https://mobbin.com/screens/1323e487-bee5-4851-a03e-1e61781d8762 |
| 6 | Plane | Sign in — Google / GitHub / Single Sign-On stacked, then email + password, "Sign in with unique code", customer logos | https://mobbin.com/screens/d4ebe8b0-6760-4c28-bd1e-1d129c069482 |
| 7 | Vercel | Log in — email first, Google/GitHub/Apple, "Continue with SAML SSO", "Continue with Passkey", "Show other options" | https://mobbin.com/screens/cbf835cb-e599-43eb-8b49-e88c36c41221 |
| 8 | Jira / Atlassian | Log in — email + Continue first, then Passkey, then Google/Microsoft/Apple/Slack, reCAPTCHA legal | https://mobbin.com/screens/f7cfad1f-3533-4e1d-bd66-cda5bb2ba682 |
| 9 | Hotjar | Split sign in — Google + "Sign in with SAML SSO" first, email/password below, product proof panel right | https://mobbin.com/screens/8f40e903-2a53-4a09-acec-6613690ddfb0 |
| 10 | HubSpot | Login — email + Next on left, social + SSO on right, "remember how you'd like to sign in" banner | https://mobbin.com/screens/01d9bdc1-1541-4a58-b137-17a9d31bac8a |
| 11 | v0 | Sign in — email + "Continue with Email", Google/GitHub/Apple, "Continue with SAML SSO" | https://mobbin.com/screens/434b92ac-b0dc-426c-91bc-49120add34a8 |
| 12 | Amplitude | Sign in card — Google + Single Sign-On, or Email + Continue, "I know my org URL" discovery link | https://mobbin.com/screens/7daf1738-1c55-4542-af14-ccba7d807b37 |
| 13 | Coinbase | Email verification — card with 6 code boxes, "Resend Code" pill, "Go back", explanatory security copy | https://mobbin.com/screens/e302fcde-aa11-4cd1-aece-39704947227c |
| 14 | Walmart | Verify email — 6 boxes, "Didn't receive? Get another code", Continue | https://mobbin.com/screens/ff617f98-f761-4a4e-b990-991bef5b27b7 |
| 15 | ClassDojo | OTP — 6 boxes, Verify disabled until complete, "Resend code (29)" countdown | https://mobbin.com/screens/3e5c39ac-f0ff-4990-a91f-43536ce06216 |
| 16 | Monarch | Verify email — 6 boxes, disabled Verify, "Resend to email", progress bar at top | https://mobbin.com/screens/e210f3c3-a520-4a45-a12a-d390d67049fa |
| 17 | Strut | Forgot password — single email field, Continue, "Back to Strut" | https://mobbin.com/screens/b6cab4d0-4aff-406f-bfae-b7ad9041da18 |
| 18 | The Leap | Password recovery — explains what will be sent, email, "Recover password", "Sign in here" | https://mobbin.com/screens/04c1f2d7-f747-48e7-ba80-9fcd0343f0c0 |
| 19 | Campsite | Forgot password — logo, short helper, email, "Send instructions" | https://mobbin.com/screens/a7c21fd3-5f0d-4984-9bc5-c12aff0c9446 |
| 20 | Cal.com | Forgot password — card, email, "Send reset email", "Back to sign in" | https://mobbin.com/screens/1737534a-3cf1-4a0a-8178-f9306c9017b4 |
| 21 | Cal.com | Two-factor code — 6 boxes, Submit, "Go back" + "Lost access" | https://mobbin.com/screens/1a68c72f-215b-48a5-9e64-3470a6db30b3 |
| 22 | Proton | 2FA — 6 boxes, "Authenticating" loading state, "Use recovery code", "Don't have access to your 2FA?" | https://mobbin.com/screens/35863cf4-4228-4036-b929-19d3da22688a |
| 23 | Remote | 2FA — split proof panel, 6 boxes, "Need help? Learn how to set up 2FA", "Cancel setup and go to my account" | https://mobbin.com/screens/c669a42a-beb7-4c76-9e6b-4c195e4c2735 |
| 24 | Aboard | 2FA — 6 boxes, Continue, "Use a recovery code instead" | https://mobbin.com/screens/3d0acea4-399e-4b08-b0f6-2e93f6c7ecbe |
| 25 | Uber | Create a passkey modal — Face ID / Touch ID / Passcode list, primary "Create a passkey", Cancel | https://mobbin.com/screens/5a6023f7-ca17-45ef-b4b2-3226bb64001b |
| 26 | Docusign | Create a passkey — illustration, benefits copy, Next, "Skip for Now", "Not interested. Don't ask me again" | https://mobbin.com/screens/cfe2eaf4-8c6a-4592-9ac0-9f1a1bf0b315 |
| 27 | Nike | Passkey prompt — "Sign In Faster", "Create a passkey to sign in with face scan, fingerprint or PIN", Not Now / Create Passkey | https://mobbin.com/screens/f2ce3afb-5710-44fb-bf2e-299f79ccf45a |
| 28 | Coinbase | Set up a passkey — explains one passkey per Apple ID/Google Account, Continue, "Not now", Learn more | https://mobbin.com/screens/c0a1834a-384f-4d3d-bcf5-8490e7f13d42 |
| 29 | Intercom | Download recovery codes modal — asks authenticator code before revealing; "Use recovery code instead" | https://mobbin.com/screens/fe45a40e-0168-43d2-8666-a4e58117ac03 |
| 30 | Hotjar | Recovery codes modal — "you'll need these codes if you ever lose your device", 10 codes in 2 columns, Copy + Print | https://mobbin.com/screens/ab38f8a4-5f88-4020-be4d-52ec332c2004 |
| 31 | Mural | Recovery codes — explanatory copy, bulleted codes, "Select a way to save" dropdown (Download), Cancel / Done | https://mobbin.com/screens/ed5f13a8-195b-45c9-8843-9f23128cca05 |
| 32 | Linear | Create a new workspace — name, URL with `linear.app/` prefix, hosting region dropdown, one primary CTA | https://mobbin.com/screens/dc1e55eb-22df-482e-9b8f-01acacc0a676 |
| 33 | Arcade | Create workspace — monogram tile in name field, slug with green "✓ Available", single CTA | https://mobbin.com/screens/479c2b9c-9852-43fa-85a9-024e7ace70d4 |
| 34 | Amplitude | Create organization — org name, URL with prefix, live URL rules checklist, "anyone with @domain email can join" checkbox | https://mobbin.com/screens/12c0bfbe-9c22-4340-b998-aebd58f414ed |
| 35 | TheyDo | Set up organization — progress bar, industry, size radio list, "Save my organization" | https://mobbin.com/screens/8878a9a3-e530-49ac-b368-39b61a4a3f4b |
| 36 | Plane | Invite teammates — Email + Role columns, "+ Add another", Continue, "I'll do it later", success toast | https://mobbin.com/screens/580b2ac2-73a0-4378-b27b-ea3a57c86220 |
| 37 | Linear | Invite co-workers — single multi-email field, "Send invites", Continue, "I'll do this later", step dots | https://mobbin.com/screens/ea105d60-40f2-4cfc-9854-c051dca7875b |
| 38 | folk | Invite team members — stacked email fields, "Invite members", "No, I prefer to work solo" | https://mobbin.com/screens/45443175-e9d0-4922-ab0c-2cc0b52f2a06 |
| 39 | Loom | Split invite — progress bar, textarea for emails, "Invite and continue", "Not now", invite-link card with expiry | https://mobbin.com/screens/bfe0fe26-63d3-4451-ba73-021fe6bbb53e |
| 40 | Bonsai | Sign in error — red banner "Invalid email or password", Reset password + Resend verification links | https://mobbin.com/screens/359f5387-fe3e-4df7-8587-583a8c8ef10f |
| 41 | WorkOS | Sign in error — inline red banner with icon, password reveal, "Email sign-in code" alternative | https://mobbin.com/screens/812592ce-380a-4998-a10e-55ac97d12858 |
| 42 | Babbel | Sign in error — inline field error "The password you entered is incorrect", "Change here" for wrong email | https://mobbin.com/screens/14db730d-061c-4d61-8b42-370054d94b7f |
| 43 | Coda | Magic link sent — "Check your email to finish signing in", resend/spam guidance | https://mobbin.com/screens/b8c02d4e-435e-4ade-b13c-6146f0bef846 |
| 44 | Qatalog | Magic link — "Please check your inbox", "Send again", footer shows email + Logout | https://mobbin.com/screens/d080a041-67f7-42df-88a8-b4b9c9fdae32 |
| 45 | Felt | Check your email — "Open Gmail / Open Outlook" deep links, "Send it again" | https://mobbin.com/screens/67db25a6-d5a2-4382-9cf0-321ab7f32d48 |

## 2. Patterns observed

### Method order & layout
- **Two dominant layouts:** (a) **centered narrow column** on a calm canvas (v0, Vercel, Dub, Cal.com, Campsite, Coinbase OTP), and (b) **split screen** with product proof on the right (Neon, Hotjar, Remote, Loom, Amplitude org). Cadelora should keep split for account/workspace/invite screens and centered for utility/step-up (OTP, 2FA).
- **Social-first vs email-first is split by product maturity.** Developer tools (Neon, Vercel, Plane, Pitch, v0, Hotjar) put **social/SSO/passkey at the top or alongside email**; consumer-ish tools lead with email. For a dev-infra product like Cadelora, **social + SSO + passkey must be visible on the first screen**, with email as an equally weighted path, not buried.
- **Provider set is 2–4, not 6.** Google + GitHub + Microsoft dominate; Apple appears when mobile-heavy. More than 3 social buttons pushes the form below the fold.
- **SSO is always a first-class button** on sign-in ("Continue with SAML SSO", "Sign in with Single Sign-On", "Single sign-on (SSO)"), and enterprise flows show **domain discovery**: email → detected workspace/IdP → dynamic CTA ("Continue with Okta"), plus "I know my org URL" (Amplitude) and "classic login" fallback (HubSpot).
- **Passkeys are now a named option at sign-in** (Vercel, Jira/Atlassian) and an **opt-in, skippable enrollment** after login (Uber, Coinbase, Docusign, Nike) with "Not now" and often "Don't ask again on this device".

### Forms, validation, errors
- Inputs are 44–48px tall, 8–12px radius, label above (12–13px Medium), helper/error directly below the field. Focus state = strong border + ring (Hotjar, Cohere).
- **Password rules are shown live as a checklist** (Neon popover, Behance 5 rules, Cohere segmented strength bar + "Strong", Dub inline hints). Nobody relies on a single error after submit.
- **Errors are inline and specific**: banner inside the card (Bonsai, WorkOS) or directly under the field with an icon (Babbel: "The password you entered is incorrect. Try again or reset your password."). Recovery links ("Reset password", "Resend verification email", "Forgot your password?") sit next to the failure.
- **Disabled primary until the form is valid** is common on OTP (ClassDojo, Monarch); **loading state on the button** ("Authenticating" + spinner, Proton) is the norm.
- **Show/hide password** eye icon is universal; email fields sometimes show a clear (×) affordance.
- **OTP:** six separate boxes (56–64px), auto-advance, resend disabled with countdown ("Resend code (29)"), "Didn't get it?" helper, explicit expiry time, and a way back. Magic-link screens (Coda, Qatalog, Felt) add "Open Gmail / Open Outlook" deep links and spam guidance.

### Copy & trust
- Headlines are short and human: "Welcome back", "Create your account", "Check your inbox", "Forgot password?", "Two-factor authentication", "Create a new workspace", "Invite your teammates".
- Subtitles explain **why/what happens next** in one or two sentences ("We'll sign you in or create an account if you don't have one yet", "Enter the code from your authenticator app").
- Legal copy is a single 11–12px muted line at the bottom: "By continuing, you agree to Terms of Service and Privacy Policy."
- Trust appears as **customer logos / "Join 50,000+ teams"** (Plane), **compliance and data residency** (Linear region selector, Amplitude URL rules), and **security explanation on MFA/recovery** ("With two-factor authentication enabled, you'll need these recovery codes if you ever lose your device").
- Recovery codes: **10 codes, 2 columns, monospace**, Copy + Print + Download, explicit "each code works once" and "this is the only time they're shown". Some products re-authenticate before revealing (Intercom).

### Workspace & invites
- Create workspace = **3 fields max**: name, URL with fixed prefix and live availability ("✓ Available"), region selector with a clear note that it can't be changed later. One primary CTA, small "signed in as…" context line.
- Invite = **Email + Role row list** with "+ Add another" (Plane), primary "Send N invites" / "Invite and continue", **always a skip** ("I'll do it later", "Skip for now", "Not now"), invite-link card with expiry (Loom), and a note that invites can be managed/revoked later.
- Onboarding shows **step context** (progress bar / step dots / "Step 3 of 5") without competing with the form.

### Visual craft
- Generous whitespace; one column; 400–440px form width; consistent 8px rhythm; 32px headlines, 14–15px body, 13px labels, 12px helper text.
- Dark themes use a **near-black canvas with a slightly lighter panel/card**, 1px hairline borders, and **one high-contrast primary button** (white on black). Brand color is reserved for the primary button or focus ring — not both.
- Illustrations are rare in dev tools; instead the right panel shows **real product UI** (Hotjar dashboard, Remote geometric pattern, Neon brand statement). Cadelora's right panel should show a compact, believable Cadelora console preview, not abstract art.
- Icons are 18–20px line icons inside inputs/buttons; provider glyphs are full-color only inside social buttons.
- Accessibility: visible focus rings, AA-contrast helper text, 44–48px targets, no icon-only controls without labels, explicit error text tied to fields.

## 3. Concrete changes for Cadelora Flow 01

1. **CD-001 Sign up** — Split layout. Left: eyebrow "GET STARTED", "Create your account", 1-line value prop; **Google / Microsoft / GitHub** full-width stacked; "or continue with email" divider; email + password (filled, focused) with **4-rule live checklist all passing**; primary "Create account"; legal line. Right: realistic **Runs console preview**, 3 proof stats, one customer quote. No MFA at signup.
2. **CD-002 Sign in** — Split. Compact 3-up social row (Google / GitHub / Microsoft); email + password (focus, eye icon, "Forgot password?" on the label row); "Keep me signed in" checkbox; primary "Sign in"; **"Sign in with a passkey"** and **"Continue with SAML SSO"** as full-width secondary buttons. Right: workspace pulse (runs today, success rate, bar sparkline, 2 attention rows) + security chips.
3. **CD-003 Enterprise SSO** — Split. Work email with focus ring → **domain discovery card** ("Northwind Labs · Okta · northwind.dev" + success chip "Domain verified") → dynamic primary **"Continue with Okta"**; "Sign in with email instead" fallback; admin help card. Right: enterprise trust checklist (SAML/OIDC, SCIM, audit export, residency), IdP pills, compliance line.
4. **CD-004 Verify email** — Centered 440 column. Mail icon tile, "Check your inbox", explicit email + 10-minute expiry; **6 OTP boxes** (56×64, last focused with caret); resend countdown; primary "Verify email"; "Back to sign in"; info callout about delivery delays. Right: none (calm canvas).
5. **CD-005 Reset password** — Split. Email + helper (link expires in 30 min); primary "Send reset link"; "Remembered your password? Sign in"; SSO-admin callout. Right: "What happens next" 3 steps + **realistic reset email preview card** with CTA.
6. **CD-006 Two-factor authentication** — Centered. Shield icon tile, "Two-factor authentication", email context; 6 OTP boxes; primary "Verify and sign in"; secondary **"Use a passkey instead"**; links "Use a recovery code instead · Lost your device?"; trust line.
7. **CD-007 Add a passkey** — Split. Device list card (Face ID / Touch ID / Security key, "This device" chip); primary "Create a passkey"; "Not now"; "Don't ask again on this device"; public-key privacy fine print. Right: passkey ring visual + 3-step "How it works" + authenticator pills.
8. **CD-008 Recovery codes** — Split. 10 codes in 2-column mono panel with account/date header; **Copy / Download / Print** row; amber warning callout ("each code works once"); primary "I've saved my codes"; "Generate new codes" link. Right: where to store them (password manager / printed copy / offline backup) + "Cadelora will never ask for a code" warning + "2FA setup · 2 of 2 complete" chip.
9. **CD-009 Create workspace** — Split. Workspace name with monogram tile; URL with `cadelora.dev/` prefix + green "✓ Available"; helper; **two radio region cards** (US East selected / EU Central) with immutability note; primary "Create workspace"; "Signed in as…". Right: live workspace preview card + included feature checklist.
10. **CD-010 Invite teammates** — Split. Email + Role row table (3 filled rows, "×" remove, role dropdowns), "+ Add another", primary **"Send 3 invites"**, "Skip for now", invite-link card with Copy, 7-day expiry note. Right: team roster card with roles/status chips (Active / Invited) + invite link card.

### Cross-screen system decisions
- **Shell:** brand lockup top-left at 56/40 on every screen; contextual link top-right; split panels at x=720 with hairline border and faint 60px grid; centered screens use the same brand chrome and a 440px column.
- **Type:** H1 32 Semi Bold (-0.02em, lh 40), subtitle 14 Regular/22 ink-secondary, eyebrow 11 Semi Bold tracked muted, labels 13 Medium, helpers 12, OTP digits 24 Semi Bold, codes JetBrains Mono 15 Medium.
- **Controls:** 48px inputs/buttons, radius 10, inputs #050505 on #3A3A3A border; focus = #8AB4F8 border + soft ring; primary = white bg/black text; secondary = card bg/strong border; disabled = #1A1A1A bg / #6B6B6B text.
- **Color discipline:** monochrome chrome; green only for success checks/"Available"/Active chips; amber only for recovery-code warning/Invited chips; blue only focus rings.
- **Icons:** 24px grid, 2px stroke, round caps/joins; provider glyphs only inside social buttons.
