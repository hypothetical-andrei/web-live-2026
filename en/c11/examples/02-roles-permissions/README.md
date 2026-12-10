# Roles and permissions

## Concept demonstrated

Roles group capabilities; composition combines explicit grants.

## Why this example is in the lecture

Makes the API decision and its trusted inputs observable.

## What to observe

Log in as Ada: the administration feature is hidden, but its direct-call button remains available to demonstrate a 403. Mira gets cat administration; Alex also gets audit review.

## Run / inspect

```bash
npm ci
npm start
npm test
```

`npm start` keeps the server running; run `npm test` in another terminal.

Open http://127.0.0.1:3000. The SPA uses real fetch and keeps its token only in page memory.

## Explanation

The files separate the responsibilities: `auth.mjs` owns shared account/token state; `authentication.mjs` exports the authentication middleware; `access-control.mjs` owns permissions. `api-router.mjs` declares protected features, while `auth-router.mjs` provides public `POST /auth/tokens` and authenticated `DELETE /auth/tokens/current`. The API router begins with `router.use(authenticate)`, so every API route requires a principal. A router-wide role guard, when needed, follows authentication; endpoint permissions remain in route definitions. The SPA uses the separate auth URLs for login/logout.

access-control.mjs expands cat-admin → member and unions Alex’s cat-admin + auditor roles. /api/capabilities shapes the UI; the same server-side map protects routes. No role name grants unlisted privileges. This example selects a feature; Example 03 checks a particular resource.

Local accounts are `ada`, `mira`, `alex`; the public demonstration password is `violet meadow quiet river`. In-memory storage and omitted attempt throttling are loopback-only simplifications. Do not deploy this server publicly.

## Variations

Compare an allowed and a denied case. Identify the server check that decides the outcome.

## Validation

npm test verifies the decisions above with real HTTP requests; Example 05 also tests TLS with a temporary certificate. Both locales were tested. Browser checks are recorded in the [validation record](../../../validation.md).
