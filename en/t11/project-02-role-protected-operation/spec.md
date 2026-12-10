# Exercise Specification — Role and Permission Middleware

## Learning objective

Implement reusable role and permission middleware, then trace how authentication and authorization protect the supplied REST routes.

## Starting context

You receive an Express REST API, Sequelize + SQLite users and hashed opaque tokens, password verification, login (`POST /api/tokens`), token revocation (`DELETE /api/tokens/current`), current-user route (`GET /api/me`), and tests. Project 2 also supplies authentication, report routes, and a role-to-permission map. Each project runs independently; completing another project is not required.

No cookies carry authentication; token records are server-side login state. Every protected request carries its own token. Database-backed token validity is server data; requests remain independently authenticated. The raw random token is returned only on issuance, while SQLite stores its SHA-256 hash, user ID, expiry and revocation timestamp. This is an opaque-token exercise, not JWT.

## Your task

Change only `student/src/authorization.js`. Export `requireRole(...roles)` and `requirePermission(...permissions)`, each returning Express middleware. The role-to-permission map and authentication middleware are supplied.

## Required behavior

- `requireRole(...roles)` permits a principal whose current role matches any configured role. Roles are exact names, not an implicit hierarchy. The role check does not inspect permission names.
- `requirePermission(...permissions)` requires every configured permission from the supplied role-to-permission map. Unknown principal roles have no permissions. Do not duplicate the map or grant administrators an unlisted permission.
- Both functions reject an empty configuration or unknown configured role/permission by throwing TypeError when the middleware is created. Do not accidentally open a route because of a typo or empty list.
- Missing `request.principal` returns `401 authentication_required` and a Bearer challenge. An authenticated user lacking access gets `403 forbidden`. Denial never calls `next()` or the route handler. Allowance calls `next()` exactly once and does not modify the principal.
- Read identity and role only from `request.principal`, established by the supplied Bearer-token middleware. Ignore role, permission, and owner claims in request bodies, query strings, and unrelated headers.
- Supplied routes compose authentication before authorization: report listing requires `report:read`; resolution requires `report:resolve`; administrative user listing requires role `admin`. Members can read, moderators can read and resolve, administrators can do all supplied operations.
- Keep ownership separate: these routes do not implement private per-owner reports. A role or permission check alone is not an ownership check. Supplied report handlers own missing-report and invalid-state responses.

## Supplied infrastructure

Login checks the supplied password hash, issues a fresh random 32-byte token for one hour, and returns `{ data: { token, tokenType: "Bearer", expiresAt } }` with `Cache-Control: no-store`. Invalid credentials receive the same `401 invalid_credentials` response. Logout revokes only the presented token and returns `204`. A later request with that token receives `401`. Login does not revoke other independently issued tokens. Public errors omit database internals and credentials.

`npm start` uses `data/auth.sqlite`; `SQLITE_STORAGE` selects another file. Tests use isolated in-memory SQLite databases. The seeded disposable users `ada@example.test` (member), `mira@example.test` (moderator), and `alex@example.test` (admin) all use password `correct horse`. They are local teaching fixtures.

## Constraints and completion

JavaScript ESM, Express, Sequelize + SQLite, Node.js LTS, supplied dependencies and lock file. Preserve the database, password/token helpers, routes, tests and error handling. Do not introduce cookie-session middleware, cookies, JWT, persistent browser token storage, or client-supplied privileges.

Run `npm ci`, `npm run test:baseline`, `npm run test:objective`, and `npm run test:regression`. Start the API with `npm start`. Verify login, a protected request with the returned Bearer token, a request without it, revocation, and denial after revocation. For Project 2 also compare member, moderator, and administrator access. Only the stated middleware file may change.

## Validation plan — course authors

Baseline: SQLite schema, password verification, issuance, hashed token lookup, persistence across reopen, and health route. Regression: malformed JSON, unknown routes, stable login denial, no cookies, sanitized unexpected errors, and supplied utilities remain healthy. Objective: role and permission composition, any-role/all-permission semantics, invalid configuration, 401 versus 403, hostile claims, isolated requests and protected-handler call counts. The starter keeps infrastructure tests passing while objective tests fail at the removed middleware.

## Codex task

> Read this specification and the supplied routes and tests. Implement only src/authorization.js. Preserve supplied infrastructure. Run each test category and trace one allowed and one denied request. Explain which trusted data each decision uses; I will inspect the diff.

## Debugging / extension

Change a user role in SQLite after issuing a token. Verify that the next request uses the new permissions. Explain why hiding an administrative button cannot replace these middleware checks.

## Author-only derivation

Validate the reference, copy it to the starter, and replace only both authorization factories with middleware returning a focused 501 authorization_not_implemented error. Baseline and unrelated regression checks remain healthy. No completed implementation of the removed responsibility belongs elsewhere in that starter.

## Out of scope

Registration, password recovery, MFA, OAuth, rate limiting, production deployment, cookie/CSRF controls, resource ownership policies, and browser token storage. The separate Security Audit project retains its cookie-authenticated CSRF comparison case.

## Supplied browser client

A complete browser client is supplied in `public/` in both versions. It calls the real backend and displays HTTP responses and asynchronous results. Keep the client unchanged while implementing the existing objective. The page must remain available in the starter and show the backend’s deliberate incomplete/error responses rather than contain a second implementation of the missing work. Native HTML, CSS, fetch and WebSocket APIs require no added frontend dependency. Verify the successful interaction and at least one denied or failed interaction in the browser.

## Supplied password parameters

The supplied helper uses scrypt with `N=2^17`, `r=8`, `p=1` and a 256 MiB memory ceiling. The learning objective and sole implementation file remain as specified above. Public accounts are fixtures. If you have a database created with the earlier edition’s parameters, use a fresh demo file: `SQLITE_STORAGE=data/auth-v2.sqlite npm start`. Existing-password migration is outside this exercise.
