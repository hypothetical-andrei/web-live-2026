# HTTPS and CORS

## Concept demonstrated

TLS protects traffic; CORS controls cross-origin browser response sharing.

## Why this example is in the lecture

Makes the API decision and its trusted inputs observable.

## What to observe

Open http://127.0.0.1:4000 and log in. Inspect OPTIONS followed by POST or authenticated GET in DevTools. An unlisted origin receives no sharing grant. A request without Origin still needs its token.

## Run / inspect

```bash
npm ci
npm start
npm test
```

`npm start` keeps the server running; run `npm test` in another terminal.

Open http://127.0.0.1:4000. The SPA uses real fetch and keeps its token only in page memory.

## Explanation

The structure continues Example 02: `auth.mjs` owns shared state, `authentication.mjs` verifies tokens, `auth-router.mjs` handles login/logout under `/auth`, and `api-router.mjs` defines routes whose initial `router.use(authenticate)` applies authentication before every handler. Login is `POST /auth/tokens`; logout is `DELETE /auth/tokens/current`. `cors.mjs` exports the origin/preflight middleware. It runs before both routers and before authentication, so browser preflight does not require credentials.

server.mjs runs the SPA on port 4000 and REST API on port 3000. Authorization and JSON trigger browser preflight. The exact origin, methods and headers are allowed explicitly; cookies and credentials: include are unnecessary. CORS is not an API access-control mechanism for arbitrary clients. TLS mode serves both origins with HTTPS.

Local accounts are `ada`, `mira`, `alex`; the public demonstration password is `violet meadow quiet river`. In-memory storage and omitted attempt throttling are loopback-only simplifications. Do not deploy this server publicly.

The TLS test and certificate-generation command require `openssl` on PATH. Use Node.js 24 LTS.

### Local HTTPS

Generate a temporary certificate and start both servers with it:

```bash
npm run certs
TLS_KEY=.local-tls/key.pem TLS_CERT=.local-tls/cert.pem npm start
curl --cacert .local-tls/cert.pem -i https://127.0.0.1:3000/api/me
```

`generate-certs.mjs` creates `.local-tls/key.pem` (a private RSA-2048 key) and `.local-tls/cert.pem` (a self-signed certificate valid for one day, with SANs for `127.0.0.1` and `localhost`). Each run replaces the local pair; regenerate after expiry and restart both servers. These generated files are Git-ignored. No certificate is bundled. Without `TLS_KEY` and `TLS_CERT`, the servers run HTTP.

curl explicitly trusts the certificate and receives 401. For browser use, trust this local certificate in a separate test profile and open https://127.0.0.1:4000. Keep certificate verification enabled. Public deployments use a trusted issuer and automated renewal; the demo does not configure that infrastructure.

## Variations

Compare an allowed and a denied case. Identify the server check that decides the outcome.

## Validation

npm test verifies the decisions above with real HTTP requests; Example 05 also tests TLS with a temporary certificate. Both locales were tested. Browser checks are recorded in the [validation record](../../../validation.md).
