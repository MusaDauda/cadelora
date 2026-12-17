Title: Multi-Factor Authentication – AuthKit – WorkOS Docs

URL Source: https://workos.com/docs/authkit/mfa

Published Time: 2026-12-17

Markdown Content:
Add an additional layer of security to your application.

## Introduction

[](https://workos.com/docs/authkit/mfa#introduction)

Multi-Factor Authentication (MFA) is an additional method of securing your application. MFA adds a layer of security during sign in that requires a user to provide an additional time-based one-time password (TOTP).

Hosted AuthKit’s built-in MFA uses authenticator-app codes (TOTP), not SMS. For SMS-based MFA, use the standalone [MFA API](https://workos.com/docs/mfa), which supports US phone numbers only. This is a separate integration: your application manages factor enrollment, challenges, and verification rather than AuthKit handling the flow automatically.

## Getting started

[](https://workos.com/docs/authkit/mfa#getting-started)

AuthKit will make the necessary API calls to handle first-time configuration of users’ MFA factors automatically, and validate one-time codes as part of the authentication flow.

### Enabling MFA

[](https://workos.com/docs/authkit/mfa#enabling-mfa)

In the [WorkOS Dashboard](https://dashboard.workos.com/environment/authentication/features), open **Authentication → Features** and select **Enable** on the **Multi-factor auth** card. In the dialog, select **Optional** or **Required**, then select **Save changes**.

When set to **Required**, for password, email-code, and social OAuth sign-ins, new and existing users must set up an authenticator app and verify a one-time passcode before authentication completes. A [user-verified passkey](https://workos.com/docs/authkit/passkeys#multi-factor-auth) satisfies the MFA requirement without a separate TOTP challenge.

When set to **Optional**, AuthKit requires MFA for users based on their [organization and domain policies](https://workos.com/docs/authkit/organization-policies). Turning off an organization or domain policy MFA requirement does not stop MFA prompts for users who have already enrolled in MFA. To stop MFA prompts for a user who has enrolled in MFA but no longer requires MFA, delete their TOTP factor with the [Delete Factor API](https://workos.com/docs/reference/mfa/factor/delete) or with **Reset Multi-Factor Auth** on the user’s page in the WorkOS Dashboard.

The environment-wide MFA requirement does not apply to SSO users. However, if an organization requires MFA, SSO completed through a different organization’s connection (including a parent organization’s) does not waive that requirement.

![Image 1: Dashboard showing how to enable MFA](https://images.workoscdn.com/images/861dbad3-97a2-483b-a119-d1253c73879b.png?auto=format&fit=clip&q=80)

![Image 2: AuthKit displaying MFA configuration](https://images.workoscdn.com/images/31fcbe12-63c2-47e2-9685-d45fe4d41fb5.png?auto=format&fit=clip&q=80)

## Verifying MFA in your backend

[](https://workos.com/docs/authkit/mfa#verifying-mfa-in-your-backend)

AuthKit does not expose a built-in claim or session field that tells your backend that a specific session (`sid`) completed MFA:

*   AuthKit access tokens do not include built-in `amr` (authentication methods), `acr` (authentication assurance), or MFA-completion claims.
*   The SDK `Session` object has no MFA-completion field. Its `authMethod` describes how the session was initiated, not whether a second factor was verified. Session status and timestamps are not MFA evidence either.
*   WorkOS Connect ID tokens do not include `amr`, `acr`, or `auth_time`. Do not apply AuthKit access-token claims to Connect ID tokens.

The [`auth_time` claim](https://workos.com/docs/authkit/reauthentication) in an AuthKit access token records the user’s most recent active authentication, not which factors were used. Refreshing tokens does not advance it. Neither `auth_time`, `iat`, nor an enrolled factor proves that a particular session completed TOTP. Adding a static custom claim does not provide that proof.

### What Required MFA guarantees

[](https://workos.com/docs/authkit/mfa#what-required-mfa-guarantees)

With MFA set to **Required**, AuthKit enforces TOTP verification before completing a new password, email-code, or social OAuth sign-in. For these flows, successful authentication means the requirement was satisfied. With Hosted AuthKit, this means a successful server-side authorization-code exchange and normal [session-token validation](https://workos.com/docs/authkit/sessions#access-token), not simply reaching your callback URL.

Keep these limits in mind:

*   **Passkeys:** User verification satisfies the MFA requirement without a separate TOTP code.
*   **SSO:** AuthKit’s environment-wide Required MFA setting does not apply to SSO users. An [organization’s MFA requirement](https://workos.com/docs/authkit/organization-policies#requiring-mfa-for-an-organization) is waived only for SSO through that organization’s own connection. Enforce the appropriate policy at the identity provider; successful SSO alone does not identify the factors it used.
*   **Other session sources:** Do not extend this sign-in guarantee to imported or impersonated sessions, or authentication delegated to your own system.
*   **Existing sessions and refresh:** Enabling Required MFA is not proof about an existing session. Token refresh does not perform another MFA challenge.

This enforcement guarantee is not a session-bound record of the factor used or its verification time.

### When you need session-bound evidence

[](https://workos.com/docs/authkit/mfa#when-you-need-session-bound-evidence)

If your backend must explicitly verify TOTP completion for a session, capture the verification in a flow your backend controls:

*   **Use a custom sign-in UI.** Integrate the [AuthKit MFA API](https://workos.com/docs/reference/authkit/mfa) and [Authenticate with TOTP](https://workos.com/docs/reference/authkit/authentication/totp). Track the successful TOTP step through any remaining authentication requirements, then associate it with the resulting authenticated user and session.
*   **Keep Hosted AuthKit and add a TOTP challenge.** From your backend, [list the authenticated user’s factors](https://workos.com/docs/reference/authkit/mfa/list-auth-factors), select their TOTP factor, [create a challenge](https://workos.com/docs/reference/mfa/challenge/create), and [verify the code](https://workos.com/docs/reference/mfa/challenge/verify), requiring `valid: true`. You can reuse the factor enrolled through Hosted AuthKit, but must request a fresh, unused code. This proves the new challenge, not the earlier hosted challenge, and does not add an MFA claim to the JWT.

Bind the challenge and your short-lived verification record to the environment, authenticated user, session ID, organization when applicable, and factor ID. Derive session identifiers from a validated token, not client-supplied values. Enforce an attempt deadline and record verification server-side before granting protected access. Deny access when the record is missing or expired, and invalidate it when the session ends or the factor is reset.

## Integrating via the API

[](https://workos.com/docs/authkit/mfa#integrating-via-the-api)

If you’d prefer to build and manage your own authentication UI, you can do so via the AuthKit [Multi-Factor API](https://workos.com/docs/reference/authkit/mfa).

Examples of building custom UI are also [available on GitHub](https://github.com/workos/authkit).

[Magic Auth Maximize user experience and security with passwordless authentication Up next](https://workos.com/docs/authkit/magic-auth)
