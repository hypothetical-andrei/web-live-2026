# Passwords and authenticator-app MFA

## Concept demonstrated

A password verifies the first factor. A real time-based authenticator code completes the second factor before the API token is issued.

## Why this example is in the lecture

Makes enrollment, partial authentication and completed authentication observable through actual SPA-to-REST requests. The separate password script still demonstrates salted hashing.

## What to observe

1. Open the page and verify Mira’s supplied password. The API returns **202 and a challenge**, without an access token.
2. On this first login, scan the QR code with a TOTP-compatible authenticator app, or enter the setup key manually. Use a time-based account: SHA1, six digits, 30 seconds. Confirm with a code from the app.
3. Only a valid code returns **201 and an API token**. `/api/me` and `/api/cats` now succeed. A challenge ID presented as Bearer cannot enter the API.
4. Revoke the token and log in again. There is no enrollment key/QR this time: use the already enrolled app. A used time-step code is rejected; wait for its next code.
5. A pending challenge expires after two minutes. Five failed password/code attempts lock this disposable account for 30 seconds, including across newly started challenges. API tokens last one minute.

## Run / inspect

Use Node.js 24 LTS. In this directory:

```bash
npm ci
npm start
```

Open http://127.0.0.1:3000. The account is `mira`, password `violet meadow quiet river`. In another terminal:

```bash
npm test
npm run passwords
```

Restarting the server clears enrollment, tokens and counters. Remove the obsolete entry from the authenticator and enroll again. Reloading the page only loses the in-memory client token/challenge; it does not reset enrollment on the server. Keep the phone/server clocks reasonably synchronized. The phone does not need to connect to localhost: it computes codes locally from the secret and its clock.

## Explanation

- `passwords.mjs` retains salted scrypt derivation, verification and the illustrative selection policy. `example.mjs` remains the independent hashing script.
- `auth.mjs` owns disposable account/challenge/token state and the account-wide failure counter.
- `auth-router.mjs` exposes `POST /auth/login` and `POST /auth/mfa`; `DELETE /auth/tokens/current` verifies the token before revoking it. Attempt limiting covers login/MFA, so a lock does not prevent token revocation.
- `mfa.mjs` uses [OTPAuth](https://github.com/hectorm/otpauth) for the TOTP secret, provisioning URI and verification. [qrcode](https://github.com/soldair/node-qrcode) renders the URI as a PNG locally; no external QR service receives the secret. Enrollment is confirmed by an app-generated code before storing the active secret.
- `authentication.mjs` guards the API through the initial `router.use(authenticate)` in `api-router.mjs`. It consults only issued API tokens, never pending MFA challenges.
- One pending challenge per account bounds this demonstration. It is replaced by a new password step and consumed on success. A zero validation delta is valid. The accepted counter is retained to reject code reuse across different login challenges; a ±1 time-step window permits small clock drift.

The SPA never generates a TOTP code. It shows the enrollment secret only during first-time setup and clears the provisioning panel after completion. Later login responses do not disclose the secret. Tokens and challenges stay in page memory, and neither credentials nor provisioning data is logged.

This loopback-only, one-account demo uses public credentials and volatile stores. It is not a deployable identity service: real enrollment/reset/recovery needs stronger lifecycle controls, protected persistent storage and distributed/abuse-resistant limiting. TOTP requires a recoverable shared secret, protected at rest rather than password-hashed; codes are still phishable. Use HTTPS beyond this isolated local demonstration. See [RFC 6238](https://www.rfc-editor.org/rfc/rfc6238.html) and [OWASP MFA guidance](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html).

## Variations

Compare expired challenges with expired API tokens. Try a wrong code, a reused code and a fresh code from the next time step. Trace the same requests in [mfa-trace.md](mfa-trace.md). Explain why this local two-factor flow is not OAuth 2.0; the lecture discusses delegated access separately.

## Validation

`npm test` covers real HTTP enrollment/verification, QR/URI provisioning, challenge and token expiry, wrong/stale/reused codes, revocation, account-wide attempt limits, a published RFC test vector and the password checks. Browser evidence and dependency checks are recorded in [validation.md](../../../validation.md).
