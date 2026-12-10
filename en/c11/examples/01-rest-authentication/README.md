# REST authentication

## Concept demonstrated

Authentication middleware turns a valid Bearer token into a trusted principal.

## Why this example is in the lecture

Makes the API decision and its trusted inputs observable.

## What to observe

Login as Mira, call /api/me, revoke the token and call again. A valid request returns 200; anonymous, forged, expired and revoked credentials receive 401. Tokens expire after one minute.

## Run / inspect

```bash
npm ci
npm start
npm test
```

`npm start` keeps the server running; run `npm test` in another terminal.

Open http://127.0.0.1:3000. The SPA uses real fetch and keeps its token only in page memory.

## Explanation

auth.mjs checks a real password hash, issues a random token and stores only its SHA-256 digest. Every protected request loads current identity and roles. Password hashing uses scrypt; hashing a high-entropy random token uses SHA-256. These have different threat models.

Local accounts are `ada`, `mira`, `alex`; the public demonstration password is `violet meadow quiet river`. In-memory storage and omitted attempt throttling are loopback-only simplifications. Do not deploy this server publicly.

## Variations

Compare an allowed and a denied case. Identify the server check that decides the outcome.

## Validation

npm test verifies the decisions above with real HTTP requests; Example 05 also tests TLS with a temporary certificate. Both locales were tested. Browser checks are recorded in the [validation record](../../../validation.md).
