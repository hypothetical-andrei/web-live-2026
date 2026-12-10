# Exercise Specification — Bearer Token Authentication

## Learning objective

Authenticate each request using a Bearer token stored as a hash in SQLite. Implement Express authentication middleware.

## Starting context

You receive an Express REST API, Sequelize + SQLite users and hashed opaque tokens, password verification, login (`POST /api/tokens`), token revocation (`DELETE /api/tokens/current`), current-user route (`GET /api/me`), and tests. Project 2 also supplies authentication, report routes, and a role-to-permission map. Each project runs independently; completing another project is not required.

No cookies carry authentication; token records are server-side login state. Every protected request carries its own token. Database-backed token validity is server data; requests remain independently authenticated. The raw random token is returned only on issuance, while SQLite stores its SHA-256 hash, user ID, expiry and revocation timestamp. This is an opaque-token exercise, not JWT.

## Your task

Change only `student/src/authentication.js`. Export `createAuthentication({ repository, now })`, returning asynchronous Express middleware. `now` is an injected function returning a Date.

## Required behavior

- Read only `Authorization: Bearer <token>`. Accept a case-insensitive Bearer scheme and one 43-character base64url token separated by one space. Reject missing, malformed, and unsupported headers. Cookies, query strings, and bodies never provide credentials.
- Use `repository.findToken(rawToken)`; the repository hashes the token before querying SQLite. Reject absent, revoked, or expired tokens, including expiry exactly at `now()`.
- Load the token's user through `repository.findUserById(token.userId)` on every request. Reject absent or disabled users. Use their current database role; never trust body-supplied identity or role.
- On success attach a frozen public projection `{ id, email, displayName, role }` as `request.principal`, attach the stored token's ID as `request.authenticatedTokenId`, and call `next()` exactly once. Do not expose password fields, token hashes, or raw tokens in the principal.
- All credential denials return `401` with error code `authentication_required` and a `WWW-Authenticate: Bearer` challenge, without calling the protected handler. Unexpected repository errors go to `next(error)` and sanitized centralized handling.
- Requests do not inherit authentication from earlier requests. Token lookup and user lookup happen again on each request. Revocation, disablement, and role changes affect the next request.

## Supplied infrastructure

Login checks the supplied password hash, issues a fresh random 32-byte token for one hour, and returns `{ data: { token, tokenType: "Bearer", expiresAt } }` with `Cache-Control: no-store`. Invalid credentials receive the same `401 invalid_credentials` response. Logout revokes only the presented token and returns `204`. A later request with that token receives `401`. Login does not revoke other independently issued tokens. Public errors omit database internals and credentials.

`npm start` uses `data/auth.sqlite`; `SQLITE_STORAGE` selects another file. Tests use isolated in-memory SQLite databases. The seeded disposable users `ada@example.test` (member), `mira@example.test` (moderator), and `alex@example.test` (admin) all use password `correct horse`. They are local teaching fixtures.

## Constraints and completion

JavaScript ESM, Express, Sequelize + SQLite, Node.js LTS, supplied dependencies and lock file. Preserve the database, password/token helpers, routes, tests and error handling. Do not introduce cookie-session middleware, cookies, JWT, persistent browser token storage, or client-supplied privileges.

Run `npm ci`, `npm run test:baseline`, `npm run test:objective`, and `npm run test:regression`. Start the API with `npm start`. Verify login, a protected request with the returned Bearer token, a request without it, revocation, and denial after revocation. For Project 2 also compare member, moderator, and administrator access. Only the stated middleware file may change.

## Validation plan — course authors

Baseline: SQLite schema, password verification, issuance, hashed token lookup, persistence across reopen, and health route. Regression: malformed JSON, unknown routes, stable login denial, no cookies, sanitized unexpected errors, and supplied utilities remain healthy. Objective: header parsing, expiry, revocation, current database identity, safe projection, isolated requests and error forwarding. The starter keeps infrastructure tests passing while objective tests fail at the removed middleware.

## Codex task

> Read this specification and the supplied routes and tests. Implement only src/authentication.js. Preserve supplied infrastructure. Run each test category and trace one allowed and one denied request. Explain which trusted data each decision uses; I will inspect the diff.

## Debugging / extension

Log in twice, revoke one token, and verify that the other still works. Explain why a previous successful request cannot authenticate a later request without a token.

## Author-only derivation

Validate the reference, copy it to the starter, and replace only the authentication factory with middleware returning a focused 501 authentication_not_implemented error. Baseline and unrelated regression checks remain healthy. No completed implementation of the removed responsibility belongs elsewhere in that starter.

## Out of scope

Registration, password recovery, MFA, OAuth, rate limiting, production deployment, cookie/CSRF controls, resource ownership policies, and browser token storage. The separate Security Audit project retains its cookie-authenticated CSRF comparison case.

## Supplied browser client

A complete browser client is supplied in `public/` in both versions. It calls the real backend and displays HTTP responses and asynchronous results. Keep the client unchanged while implementing the existing objective. The page must remain available in the starter and show the backend’s deliberate incomplete/error responses rather than contain a second implementation of the missing work. Native HTML, CSS, fetch and WebSocket APIs require no added frontend dependency. Verify the successful interaction and at least one denied or failed interaction in the browser.

## Supplied password parameters

The supplied helper uses scrypt with `N=2^17`, `r=8`, `p=1` and a 256 MiB memory ceiling. The learning objective and sole implementation file remain as specified above. Public accounts are fixtures. If you have a database created with the earlier edition’s parameters, use a fresh demo file: `SQLITE_STORAGE=data/auth-v2.sqlite npm start`. Existing-password migration is outside this exercise.
