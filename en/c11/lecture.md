# Lecture 11 — Authentication, authorization and SPA security

## 1. The system we are protecting

A single-page application displays features and sends `fetch` requests to a REST API. The API owns the durable data and decides which operations are allowed. A user can change browser code, edit a request, or call the API without the SPA.

Our running domain is a cat registry. Members read the registry; cat administrators rename cats they own; auditors review operation history. “Administrator” describes a responsibility, not unrestricted ownership of every record.

## 2. What crosses the boundary

The API receives untrusted headers, route parameters, query strings and JSON. Even a request from the official SPA is input to verify. HTTPS protects the journey; it does not make the sender’s `ownerId` or `role` claim true.

For `PATCH /api/cats/c2`, the attacker might replace `c1` with `c2`, supply another owner ID, or bypass a hidden button. The relevant evidence comes from the authenticated identity and the cat record loaded on the server.

## 3. Three different questions

| Decision | Question | Trusted input |
| --- | --- | --- |
| Authentication | Who is calling? | Verified credential and current account |
| Feature authorization | May this user administer cats? | Server-maintained permission grants |
| Resource authorization | May this user rename this cat? | Permission plus the stored owner relationship |

A successful login answers the first question. It does not answer the other two. Permissions can describe scope: `cats:edit:own` is deliberately narrower than a hypothetical `cats:edit:any`.

## 4. The protected REST request

```text
SPA fetch + Bearer token
  → authentication middleware
  → feature permission
  → load resource
  → ownership rule
  → validate allowed changes
  → mutate and return JSON
```

Each denied stage stops before the write. Public login and health routes do not need a principal; protected routes do. Route composition makes the boundary visible and reusable instead of relying on every handler to remember every check.

## 5. Login proves a credential

The SPA sends a username and password to `POST /api/tokens` over HTTPS. The server verifies the stored password hash and checks that the account is enabled. On success it issues a random, bounded-lifetime token; an invalid login receives a uniform denial.

Example 01 keeps issuance at `/api/tokens`; Examples 02, 03, 05 and 06 separate public login into an auth router at `/auth/tokens` and apply authentication through an initial `router.use(authenticate)` inside the API router. Example 04 uses `/auth/login` to start MFA and `/auth/mfa` to issue the token only after the second factor; its API router starts with the same guard.

The raw password is not stored, returned, or logged. A user ID supplied by the browser is not a substitute for credential verification. Registration, recovery and external identity providers need additional flows beyond this small login demonstrator.

## 6. Bearer tokens in this course

```http
GET /api/me
Authorization: Bearer <opaque-random-token>
```

Possession of the token authorizes its presentation: a stolen token can be replayed until the server rejects it. Our token is opaque, not a JSON object of trusted browser claims. The server stores its digest with a user ID, expiry and revocation state.

REST does not imply JWT or the absence of server-side authentication state. This token record represents a login lifetime and can be called a session; it does not require server-rendered pages or cookie transport.

## 7. Authentication belongs in middleware

[Example 01 — REST authentication](examples/01-rest-authentication/) resolves the token for every protected request. Its middleware checks syntax, finds the hashed token, rejects expiry or revocation, then loads the current enabled account.

It attaches a public `principal` containing identity and roles, not password material or token records. Downstream handlers read that principal rather than accepting `req.body.role`. Repeated requests repeat the checks: a previous 200 does not authenticate a later request.

## 8. Denials have different meanings

| Response | Meaning in these APIs |
| --- | --- |
| 401 | No acceptable authentication; include a Bearer challenge |
| 403 | Identity accepted, operation or ownership denied |
| 404 | Resource absent under this API’s disclosure policy |
| 400 | Allowed operation, invalid requested data |

Example 03 returns 404 for a missing cat and 403 for another owner’s publicly listed cat. An API for private resources may deliberately use 404 to avoid confirming existence. Whatever the policy, a denial must not perform the mutation.

## 9. Expiry, revocation and reload

The API, not a browser countdown, enforces expiry. Example tokens last one minute; the tutorial uses one hour. Logout revokes the presented token. Current account data is loaded again, so disabling an account or changing its roles affects the next request.

The SPA keeps the raw token in page memory. Reloading loses it; that does not revoke the server record. Lecture 09’s local-storage hook is appropriate for display preferences, not an automatic choice for bearer secrets. Script-readable persistent storage increases the consequences of XSS. A real login-persistence design needs an explicit credential-storage and renewal policy.

## 10. Example 01: one credential lifecycle

The single-page UI makes real API calls. Mira logs in, `/api/me` returns her current identity, revocation succeeds, and the next request is denied. A forged role header cannot turn her into a different user.

Compare two endings: reload the page while the server token is still valid, or keep the page open until the token expires. Both eventually show 401, but for different reasons. The tests use an injected clock to check the exact expiry boundary without waiting. The in-memory store keeps the example small; the tutorial stores token records in SQLite.

## 11. Intermezzo 1 — identity and lifetime

Questions `u11-i1-*` in [intermezzo.gift](intermezzo.gift).

Which data establishes identity? What happens after revocation, on reload, and at the exact expiry boundary?

## 12. Permissions describe actions and scope

A permission is an application-defined capability such as `cats:read`, `cats:edit:own` or `audit:read`. The spelling has no built-in magic; server code gives it meaning.

A narrow grant is easier to reason about than “is superuser.” A future global-edit capability would need a separate explicit grant and rule. New routes are denied unless deliberately covered. The permission check decides whether the user may attempt a kind of operation; the resource check determines which records qualify.

## 13. Roles make grants manageable

A role groups permissions for a responsibility. Assigning a person to `cat-admin` avoids maintaining the same permission list separately for every administrator. Revoking the role removes that source of grants.

The SPA can ask `/api/capabilities` which features to show. It might omit an audit view for a user without `audit:read`. This improves the interface; it does not enforce the API policy. A direct `fetch` to the hidden feature still reaches authentication and permission middleware.

## 14. Composition is explicit

| Role | Direct grants | Inherits |
| --- | --- | --- |
| member | cats:read | — |
| cat-admin | cats:edit:own | member |
| auditor | audit:read | — |

Mira has `cat-admin`; Alex has `cat-admin` and `auditor`. The example unions their expanded grants and removes duplicates. There are no negative grants or implicit “admin means everything” rules. Unknown roles grant nothing; configuration cycles are rejected. Composition is optional: the tutorial intentionally starts with a flat role map.

## 15. Example 02: features follow capabilities

[Example 02 — roles and permissions](examples/02-roles-permissions/) gives Ada only reading, Mira cat-administration features, and Alex administration plus audit review. The returned capability list and middleware use the same permission map.

`server.mjs` mounts the auth router at `/auth` and protects the API with `app.use("/api", createApiRouter(authenticate))`. The API router starts with `router.use(authenticate)`; a router-wide role guard would follow it, before endpoint permission checks. Authentication lives in `authentication.mjs`; feature permission middleware stays in `access-control.mjs`. Login uses `POST /auth/tokens`, outside the protected API. Logout uses the auth router too, with its own token check.

The direct-call button remains visible even when the administration feature is hidden. Ada receives 403 from that request. Mira’s administration response says `owned-cats-only`: this announces a scope, but has not yet authorized any particular cat. UI changes and permission changes must be tested separately.

## 16. Ownership is a relationship

`cat.ownerId === principal.id` relates a trusted record to a verified identity. Neither side comes from the browser’s ownership claim. The browser may choose a target ID; the server decides whether the chosen record is accessible.

Knowing an ID is not a grant. Sequential IDs and UUIDs both require authorization. This is the object-level access problem: a role check may correctly admit Mira to the route and still need to refuse her chosen resource. [OWASP authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) treats relationship checks and per-request enforcement as essential.

## 17. Example 03: two administrators, two owners

[Example 03 — resource ownership](examples/03-resource-ownership/) uses this decision table:

| Caller | Has cats:edit:own? | Owns c1? | Rename c1 |
| --- | --- | --- | --- |
| Anonymous | — | — | 401 |
| Ada | No | No | 403 |
| Mira | Yes | Yes | 200 |
| Alex | Yes | No | 403 |

For c2, the ownership results reverse between Mira and Alex. Tests also submit forged `ownerId` and `role` fields: they cannot grant access or transfer ownership. A denied rename leaves the original name intact.

## 18. Only the permitted change reaches storage

In Examples 03 and 06, `api-router.mjs` composes permission middleware, `loadCat(cats)` and `requireOwner` from `resource-access.mjs`. Loading attaches `req.cat`; the ownership middleware compares the stored owner with the authenticated principal. The final handler receives an authorized resource.

The PATCH handler accepts a name, not an arbitrary replacement cat. After authentication and permission checks, it loads the record, checks its stored owner, validates the name and updates that field alone.

Spreading `req.body` into a database update could let a permitted name change become an ownership or privilege change. Allowing one action does not authorize every submitted field. The runnable example keeps these stages adjacent so the ordering and write boundary are easy to inspect.

## 19. The same policy must cover other paths

Private lists, exports, counts and bulk updates need the same ownership restriction as individual reads and writes. Filtering private data only after it has reached the SPA is too late. In a persistent implementation, constrain the query by the trusted owner or another permitted relationship.

The example deliberately permits every authenticated member to read the public registry. A private registry would have a different read rule. With concurrent ownership changes, a database write must preserve the authorization condition atomically, through a conditional update or appropriate transaction; an earlier check alone can become stale.

## 20. Reasonable password selection

Prefer long, unpredictable passwords generated by a manager or independently selected passphrase words. Permit spaces, paste and password managers. Check new passwords against a meaningful list of common or compromised values; length alone does not make a predictable phrase safe.

The example accepts 15–128 Unicode code points and does not require character-class mixtures or routine password changes. A real blocklist is larger than its two-item teaching fixture. The policy follows [NIST password guidance](https://pages.nist.gov/800-63-4/sp800-63b.html#passwordver). Do not estimate a human-chosen password’s entropy by pretending every character was uniformly random.

## 21. Salt and expensive derivation

A fresh random salt makes equal passwords produce different stored hashes and prevents reuse of one precomputed table across all accounts. The salt is stored with the hash; it is not a secret key. A deliberately expensive password KDF raises the cost of each offline guess after a database leak.

Use a maintained password-hashing implementation, with a chosen work cost. A fast SHA-256 password hash is unsuitable. By contrast, the examples hash random 32-byte tokens with SHA-256: those tokens are generated with high entropy rather than chosen by people.

## 22. Example 04: observable password storage

[Example 04 — passwords and MFA](examples/04-passwords-mfa/) hashes one password twice. The salts and hashes differ; the correct password verifies against either record, and a wrong one fails. Verification derives a candidate using the stored salt and compares equal-length byte buffers with `timingSafeEqual`.

The asynchronous built-in scrypt uses an explicit memory/work cost from [OWASP storage guidance](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html). Store algorithm and parameters for future upgrades. Benchmark legitimate verification under realistic load; “make it arbitrarily expensive” can exhaust the server. Password selection policy applies when choosing a password, not as a reason to reject a previously valid login.

## 23. Intermezzo 2 — authorization and password storage

Questions `u11-i2-*` in [intermezzo.gift](intermezzo.gift).

Combine two roles, check a forged ownership claim, order the router guards, and distinguish password derivation from random-token hashing.

## 24. Online guessing needs a different control

A salted hash helps when records are stolen. Online guessing reaches the real login service, so production authentication also needs attempt throttling, abuse monitoring and safe recovery. Uniform “invalid credentials” responses avoid directly revealing whether the username exists.

The teaching APIs are bound to loopback and use public disposable accounts. They intentionally omit a production abuse-control system. A dummy verification path reduces obvious timing differences for unknown users, but is not a proof that a complete HTTP login has constant execution time.

## 25. MFA with an authenticator app

[Example 04](examples/04-passwords-mfa/) now runs a real two-factor REST flow. The first valid password step creates a two-minute challenge, not an API token. First use also supplies a locally generated QR code and manual setup key. A compatible authenticator app stores the shared TOTP secret and generates six-digit codes that change every 30 seconds; the SPA does not generate them.

`POST /auth/mfa` verifies the app’s code with OTPAuth. Only success confirms enrollment, consumes the challenge and issues the API token. The API router’s initial authentication guard rejects a challenge ID presented as Bearer. Later password steps return a challenge without revealing the enrolled secret again. The [request trace](examples/04-passwords-mfa/mfa-trace.md) follows these actual endpoints.

The server remembers the last accepted time-step counter, so a used code cannot complete another challenge. It allows small clock drift, expires challenges and limits failed attempts across fresh challenges. A code is still phishable. This local account resets on server restart; real enrollment, secret protection, device loss and recovery need a deliberate lifecycle. The secret must be recoverable for TOTP verification, unlike a password hash.

## 26. OAuth 2.0: delegate access to an API

Suppose a separate cat-calendar SPA needs limited access to Mira’s cat registry. OAuth 2.0 lets an authorization server issue a scoped access token to that client. Mira authenticates with the provider rather than giving the calendar her registry password. The provider may perform MFA as part of its own login.

| Participant | Responsibility |
| --- | --- |
| Resource owner | Mira, who authorizes delegated access |
| Client | The SPA requesting access |
| Authorization server | Authenticates/obtains authorization and issues tokens |
| Resource server | Our REST API, which validates access and enforces policy |

These protocol participants are different from application roles such as `cat-admin`. The existing local `/auth` examples issue their own tokens; they are not OAuth servers. [OAuth 2.0 framework, RFC 6749](https://www.rfc-editor.org/rfc/rfc6749.html).

## 27. A SPA uses authorization code with PKCE

A SPA is a public client: a `client_id` identifies it, but a bundled client secret cannot remain confidential. Use a maintained provider SDK for authorization code with PKCE, with exact registered redirects and a transaction-bound `state` value. The SDK creates a random verifier, sends its SHA-256-derived `S256` challenge in the authorization request, and supplies the original verifier only when exchanging the returned code. A stolen code alone is insufficient for that exchange. [PKCE, RFC 7636](https://www.rfc-editor.org/rfc/rfc7636.html).

```mermaid
sequenceDiagram
    actor User as Mira
    participant SPA
    participant AS as Authorization server
    participant API as REST API
    SPA->>AS: Redirect: code challenge, state, scope, redirect_uri
    User->>AS: Sign in, MFA and approval if required
    AS-->>SPA: Callback: authorization code and state
    Note over SPA: Validate state and recover transaction verifier
    SPA->>AS: Token endpoint: code and code_verifier
    AS-->>SPA: Access token; ID token when using OIDC
    SPA->>API: Authorization: Bearer access_token
    API-->>SPA: Resource or denial according to API policy
```

The redirect reloads the document: the SDK must retain and consume short-lived transaction data across that round trip. PKCE does not protect a compromised SPA from XSS. Follow current [OAuth security practice, RFC 9700](https://datatracker.ietf.org/doc/html/rfc9700): prefer this flow over implicit token delivery or forwarding a user’s password through the client.

## 28. OpenID Connect adds login identity

OAuth 2.0 describes delegated access; OpenID Connect (OIDC) adds an identity layer. A “sign in with a provider” integration typically uses OIDC and requests `openid`. Alongside an access token, the client can receive an **ID token**, whose audience is the client. A provider SDK validates its signature, issuer, audience, expiry and the requested transaction nonce before treating it as login evidence.

An **access token** is for the intended resource API. An ID token is not a substitute for it in `Authorization: Bearer`. Decoding a JWT is not validation. Link a verified external identity using the issuer and subject pair, then map it to the application’s account and policy; an unverified email or browser role field is not that mapping. [OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html).

## 29. Provider scopes do not replace ownership

A provider-issued token changes the credential-validation step, not the need for authorization. The API accepts only tokens intended for this API from a trusted issuer, with the appropriate lifetime and grants. Depending on the provider contract, validation uses signed-token verification or authenticated introspection of an opaque token. The API does not simply accept any token that a browser presents.

A scope such as `cats:read` limits delegated access; application roles organize grants, and ownership selects the permitted records. A broad-looking scope or successful provider login does not make Alex the owner of Mira’s cat. After authentication, router-wide role checks and endpoint permission/ownership checks still run in the same order. Integrating a provider requires provider/client/API configuration; the local MFA demo does not pretend to implement that protocol.

## 30. HTTPS protects the connection

TLS encrypts traffic in transit and protects its integrity; certificate verification authenticates the server endpoint. Passwords and Bearer tokens need HTTPS outside the isolated loopback demonstration. The SPA and API must both avoid insecure mixed-content requests.

TLS does not authorize a cat rename, encrypt the database at rest, or make XSS harmless. Behind a TLS-terminating reverse proxy, protect the proxy-to-API path according to the deployment and trust forwarded headers only from configured proxies. Public certificates need issuance and renewal; disabling certificate verification defeats an important part of the protection.

## 31. CORS is a browser boundary

An origin is scheme + host + port. `http://127.0.0.1:4000` and `http://127.0.0.1:3000` are different origins. The browser’s same-origin policy restricts reading responses; CORS allows the API to grant deliberate exceptions.

An exact allowlist prevents granting response access to an arbitrary hostile origin. Authorization headers and JSON requests commonly require a preflight: the browser asks about method and headers before sending the actual cross-origin request. Some other requests can still be sent without preflight. Non-browser clients do not enforce CORS. [MDN CORS guide](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS).

## 32. Example 05: separate the two protections

[Example 05 — HTTPS and CORS](examples/05-https-cors/) runs a SPA on port 4000 and its API on 3000. The API allows that exact SPA origin, handles OPTIONS and still requires the Bearer token for `/api/me`. A lookalike or alternate origin is refused.

The separate `cors.mjs` middleware runs before the auth and API routers. OPTIONS is answered before token authentication; the actual protected API request still needs its token.

The same servers have an HTTPS mode with a temporary local certificate. A TLS test proves that explicit local trust succeeds while an untrusted certificate fails. A CORS test proves that an allowed origin without a token still receives 401. TLS, CORS and authentication answer three different questions.

## 33. Cookies and CSRF: the short comparison

A SPA can also use cookie-based authentication. With cookies, the browser may attach credentials automatically. `Secure` restricts transport, `HttpOnly` restricts ordinary script access, and `SameSite` controls aspects of cross-site sending. These attributes solve different problems.

For cookie-authenticated mutations, consider CSRF: a hostile page can induce requests carrying ambient credentials. SameSite, origin checks and anti-CSRF tokens belong to that design; CORS alone does not stop every unwanted write. Our Bearer examples attach credentials explicitly and do not use cookies. Tutorial Project 3 keeps a separate cookie/CSRF comparison, not a replacement architecture for Projects 1–2.

## 34. SPA security still includes input and output

SQL parameters keep untrusted values separate from query syntax; ORM use does not excuse interpolated raw queries. Validation of a search term does not replace parameter binding.

React text rendering or DOM `textContent` treats a cat’s name as text. Raw HTML insertion changes the boundary and needs appropriate sanitization; an encoded URL can still have an unsafe scheme. XSS can read in-memory tokens or make requests as the victim. Keep real secrets on the server: Vite-exposed variables ship to browsers, and default fallback secrets are not a deployment strategy. Tutorial Project 3 supplies concrete query, output, URL and configuration repairs.

## 35. An operation can leave evidence

An audit event answers “who attempted what, on which resource, when, and with what result?” The initial `beginAudit` middleware generates a request ID and captures the start time. Authentication then populates `req.user`; the later result middleware reads that verified identity. A client-supplied actor field is not evidence.

The result includes HTTP status, a server-selected processing code, outcome and duration. Log these allowlisted fields, not passwords, tokens or whole request/response bodies. Audit access is itself a permission. Retention and access limits matter because operation history contains personal and business data. A useful event may describe a denied operation or a failed process as well as a successful change.

## 36. Example 06: a rotating audit trail

[Example 06 — audit trail](examples/06-audit-trail/) uses paired middleware. `beginAudit` runs before authentication; `auditAndRespond` runs after routing and error handling. Guards call `next(HttpError)` on denial, successful handlers set `res.locals.result`, and the final middleware logs the result **before** sending the response. Both ordinary results and sanitized errors follow that path.

Mira’s rename of c1 produces `cat_renamed`; the attempted rename of c2 produces `not_owner`. Both identify Mira from `req.user`. Alex can read the retained events through `audit:read`; Mira cannot. Unexpected failures are recorded as failed with `internal_error`, without internal exception details.

Winston writes JSON with a daily rotating-file transport: approximately 1 MiB per size rotation, gzip archives and seven-day retention. Files survive application restart and stay outside the public directory. Logging is asynchronous: a queued record is not an fsync guarantee, proof of delivery or an atomic transaction with the data change. Audit logging and vulnerability discovery are separate worked examples because producing application history and probing unsafe boundaries have different mechanisms and evidence.

## 37. Example 07: OWASP ZAP needs a real target

[Example 07 — vulnerable ZAP target](examples/07-zap-target/) is a separate loopback-only application with synthetic data. Its public REST list and discoverable preview form let ZAP explore without a login flow. `/preview?name=...` deliberately interpolates raw input into HTML; `/preview-safe` encodes that same value. A harmless browser marker proves execution only in the vulnerable version.

The [ZAP walkthrough](examples/07-zap-target/zap-review.md) starts with passive inspection, then scopes Protected-mode active testing to this local target. A validation scan found reflected XSS (**40012**) on `name`, as well as missing-header findings. Inspect the request, response and evidence rather than treating every alert as an unquestionable conclusion. The safe comparison fixes the injection; it does not make the entire target a repaired application.

The lecture has seven distinct examples after separating audit history from scanner discovery. Active scans send attack inputs and belong only on an authorized disposable target. A scanner still cannot infer that Mira must not rename Alex’s cat: that rule needs explicit policy tests with two valid identities. The tutorial retains the separate repair exercise; do not turn this target into a production template.

## 38. Evidence for a security change

A reviewable finding connects an attacker-controlled value to a sensitive decision or sink. Evidence includes a normal successful request, an adversarial request, the responsible check and proof that a denied write left data unchanged.

Ask Codex for a bounded change and inspect the resulting middleware order and trusted data sources. Exercise missing, malformed, expired and revoked credentials; insufficient permissions; another owner; forged fields; and ordinary allowed behavior. Dependency audits, ZAP findings and policy tests complement each other. None replaces the application’s access model, and an agent’s assurance is not a verification result.

## 39. Intermezzo 3 — MFA, provider access and security evidence

Questions `u11-i3-*` in [intermezzo.gift](intermezzo.gift).

When may MFA issue an API token? Which token follows a PKCE/OIDC exchange? Do TLS and CORS authenticate the user? What evidence comes from audit logging versus ZAP?

## 40. Connection to the tutorial

| Tutorial project | Responsibility | Lecture connection |
| --- | --- | --- |
| Authenticated API | Implement Bearer authentication middleware | Example 01; supplied salted password helper |
| Role-protected Operation | Implement role and permission middleware | Example 02; flat roles rather than composition |
| Security Audit | Repair origin, CSRF, query, output and secret boundaries | Browser comparison and Example 07 scanner method |

The tutorial’s native SPA clients call the real REST backends. Its first two projects use Sequelize/SQLite and opaque tokens; the third retains a separate cookie fixture for the audit. Ownership is a complete lecture example and an optional extension, not a hidden new tutorial requirement. MFA and durable audit history are also outside the existing exercise completion criteria.
