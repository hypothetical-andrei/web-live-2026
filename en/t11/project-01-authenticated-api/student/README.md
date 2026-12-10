# Bearer Token Authentication

Implement the middleware that identifies the user making each request. Login and token issuance are already supplied.

Change only `src/authentication.js`. Read [the specification](../spec.md) and follow the supplied imports and route registrations.

## Run the API

Use Node.js LTS. Run `npm ci`, then `npm start`. The API listens at `http://127.0.0.1:3000`. Set `PORT` to select another port. Keep the server running in its terminal and use another terminal for tests.

The supplied database uses Sequelize and SQLite. It creates `data/auth.sqlite` on first start and preserves users and token records across restarts. `SQLITE_STORAGE` selects another file. Tests use fresh databases in memory or disposable temporary files. The three local teaching users are:

| Email | Password | Role |
| --- | --- | --- |
| `ada@example.test` | `correct horse` | `member` |
| `mira@example.test` | `correct horse` | `moderator` |
| `alex@example.test` | `correct horse` | `admin` |

These are disposable teaching accounts. Password hashing and verification are supplied. SQLite stores token hashes, not the raw tokens returned by login.

## Trace a request

Use a REST client or curl:

1. Send `POST /api/tokens` with JSON `{"email":"ada@example.test","password":"correct horse"}`. Copy `data.token` from the `201` response.
2. Send `GET /api/me` with `Authorization: Bearer <token>`. Once implemented, the response contains only the current public user fields.
3. Repeat without the header: expect `401`, even after a successful login or authenticated request.
4. Send `DELETE /api/tokens/current` with that header: expect `204`.
5. Repeat `GET /api/me` with the revoked token: expect `401`.

Every protected request carries its own credentials. Middleware looks up the token and the current user again; it does not rely on a previous request or a cookie. The database keeps expiry and revocation information. Revocation ends access for that token, not for every token belonging to the user.

## Your implementation

Read the header, validate the stored token and its current user, then attach the public principal for downstream handlers. A missing, invalid, expired or revoked credential produces `401`; a database failure goes to centralized error handling. Keep raw tokens, token hashes and password fields out of the principal and public errors.

Use the injected clock for expiry checks. Trace exactly when the middleware sends a response and when it calls `next()`; a denied request must not reach the protected handler.

## Check your work

Run `npm run test:baseline`, `npm run test:objective`, and `npm run test:regression`. `npm test` runs all categories. In the starter, three baseline and three regression tests pass; nine objective tests fail because the middleware returns a focused `501` placeholder. The current-user and revocation routes become usable after authentication is implemented. All 15 tests pass in the reference.

Ask Codex to read the consumers and propose a small change in the permitted file. Inspect the diff, run the checks yourself, and ask it to trace an allowed request and a denied request. Do not change the tests or supplied infrastructure to make a failure disappear.

## Explain and extend

Issue two tokens and revoke only one. Explain why the other remains valid, why authentication is repeated for every request, and why the principal uses current database data.

Keep the exercise scoped: no cookies, cookie-session middleware, JWT, or persistent browser token storage. The separate security audit retains a cookie-authenticated CSRF example to study that different mechanism.

## Use the supplied browser client

Run `npm start` and open `http://127.0.0.1:3000/`. Serve the page from the backend rather than opening the HTML file directly. Run projects one at a time on the default port or choose different ports.

Log in as a supplied account, request the current user, revoke the token, and repeat the protected request. Forgetting a token clears only this tab’s memory; revoking it changes the database. The client never stores tokens in localStorage, sessionStorage or cookies, and masks issued token values in the response log.

The complete client is in `public/` and is supplied unchanged in both versions. Keep it unchanged while doing the middleware/coordinator/lifecycle exercise. The response log shows real statuses and errors, including the starter’s intended failures. It does not substitute a working implementation for missing student code.

## Supplied password parameters

The supplied helper uses scrypt with `N=2^17`, `r=8`, `p=1` and a 256 MiB memory ceiling. The learning objective and sole implementation file remain as specified above. Public accounts are fixtures. If you have a database created with the earlier edition’s parameters, use a fresh demo file: `SQLITE_STORAGE=data/auth-v2.sqlite npm start`. Existing-password migration is outside this exercise.
