# MFA trace for the runnable example

Goal: follow password → authenticator → API token using the actual routes in this example. Requests are made by the supplied SPA; the authenticator generates the second-factor code.

| Request | Server decision | Response |
| --- | --- | --- |
| POST /auth/login with Mira’s valid credentials, before enrollment | Create a random short-lived challenge and pending TOTP secret. Return a local QR code/URI and manual setup key. | 202, challengeId, expiresAt and enrollment; **no API token** |
| GET /api/cats using challengeId as Bearer | Challenges do not exist in the access-token store. | 401 |
| POST /auth/mfa with challengeId and wrong code | Keep authentication incomplete and count the account failure. | 401 invalid_code |
| POST /auth/mfa at or after challenge expiry | Delete the expired challenge. | 401 challenge_expired |
| POST /auth/mfa with a valid challenge and app code | Verify TOTP, confirm enrollment if needed, retain the accepted counter, consume the challenge and issue the API token. | 201, token and expiresAt |
| POST /auth/mfa reusing the consumed challenge | Reject its absent record. | 401 challenge_invalid |
| POST /auth/login after enrollment | Use the stored authenticator secret; do not return it. | 202, challengeId and expiresAt; no enrollment data |
| POST /auth/mfa with a code already accepted in that time step | Reject replay even with a new valid challenge. | 401 code_reused |
| GET /api/cats with the issued API token | Authenticate through the API router’s initial guard. | 200 |
| DELETE /auth/tokens/current with that token | Revoke only the presented API token. | 204; later API use gets 401 |

Challenges last two minutes; access tokens last one minute. Five failed password/code attempts impose a 30-second account lock (`429 retry_later`); starting another challenge does not reset failures. Token revocation remains available during that lock. A new password step replaces the pending challenge.

Enrollment is first-use bootstrap after password verification for a disposable local account. Restart resets all state; this is not a recovery/reset endpoint or a production enrollment policy. The TOTP shared secret is recoverable, unlike a password hash. Both factors are required after enrollment; password twice is not MFA. Codes remain phishable.
