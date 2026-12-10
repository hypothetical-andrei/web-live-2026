# Resource ownership

## Concept demonstrated

A feature permission is necessary but does not establish ownership.

## Why this example is in the lecture

Makes the API decision and its trusted inputs observable.

## What to observe

Mira may rename c1 but receives 403 for c2. Alex has the same administration capability and owns c2. Ada cannot rename either cat. The denied operation leaves the resource unchanged.

## Run / inspect

```bash
npm ci
npm start
npm test
```

`npm start` keeps the server running; run `npm test` in another terminal.

Open http://127.0.0.1:3000. The SPA uses real fetch and keeps its token only in page memory.

## Explanation

The structure continues Example 02: `auth.mjs` owns shared state, `authentication.mjs` verifies tokens, `auth-router.mjs` handles login/logout under `/auth`, and `api-router.mjs` defines routes whose initial `router.use(authenticate)` applies authentication before every handler. Login is `POST /auth/tokens`; logout is `DELETE /auth/tokens/current`. `resource-access.mjs` separately loads the trusted cat into `req.cat` and enforces ownership before the route handler changes its name.

The PATCH route authenticates, checks cats:edit:own, loads the cat, compares its stored ownerId, validates the requested name and writes only the name. Body ownerId and role claims are ignored. Both users are cat administrators; neither gets a global bypass. The public listing is a deliberate domain rule, not a template for private data.

Local accounts are `ada`, `mira`, `alex`; the public demonstration password is `violet meadow quiet river`. In-memory storage and omitted attempt throttling are loopback-only simplifications. Do not deploy this server publicly.

## Variations

Compare an allowed and a denied case. Identify the server check that decides the outcome.

## Validation

npm test verifies the decisions above with real HTTP requests; Example 05 also tests TLS with a temporary certificate. Both locales were tested. Browser checks are recorded in the [validation record](../../../validation.md).
