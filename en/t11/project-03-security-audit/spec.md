# Exercise Specification — Generated Web Security Audit

## Unit

Unit 11 — Authentication, Authorization and Web Security

## Learning objective

Repair the supplied security checks for origins, CSRF, database queries, rendered profile data, and secrets. Check that the supplied attacks fail while legitimate requests still work.

## Why this exercise exists

AI-generated security code is often plausible in isolation but unsafe at trust boundaries: reflective CORS, missing CSRF checks, string-built SQL, HTML interpolation, or fallback secrets. You need to connect a finding to an exploit trace, repair the smallest responsible module, and verify both security and intended behavior without presenting the exercise as a complete production security program.

## Prerequisites

- Authentication/authorization, Express middleware order, browser origins/cookies, SQL parameterization, HTML text/attribute contexts, configuration, and centralized errors.

## Starting context

You have received a deliberately small Express 5 “profile search” application with:

- preserved `evidence/generated-insecure-boundary.js`, never mounted by the repaired app, containing five labeled findings for comparison;
- supplied safe repository adapter that accepts only `{ sql, parameters }`, records calls, and rejects raw concatenated queries;
- supplied authenticated cookie principal, trusted-origin configuration, CSRF token source, profile fixtures, renderer shell, app/routes/error/server harness, and deterministic tests;
- incomplete `src/security-boundary.js`, exporting `loadSecurityConfig`, `corsForTrustedOrigin`, `requireCsrf`, `buildProfileSearch`, and `renderProfileCard`;
- one mounted search route, one cookie-authenticated profile-update route, and one server-rendered profile card route using only those exports.

The vulnerabilities are intentionally scoped teaching evidence. Passing this exercise is not a claim that the application is production-secure or that a security review is complete.

## Your task

Repair the supplied security checks for origins, CSRF, database queries, rendered profile data, and secrets. Check that the supplied attacks fail while legitimate requests still work.

Work in the supplied `student/` project. Change only `src/security-boundary.js`. The detailed requirements specify the cases, data shapes, and restrictions you must preserve. Use the supplied tests and startup instructions to check your work.

## Required behavior

- `loadSecurityConfig(env)` requires a nonblank `APP_SESSION_SECRET` of at least the documented byte/entropy proxy and a nonempty exact-origin allowlist; it never supplies a fallback, reads a committed file, or returns/logs the secret in public diagnostics.
- `corsForTrustedOrigin` emits `Access-Control-Allow-Origin` only for an exact configured origin, adds `Vary: Origin`, permits credentials only for trusted origins, handles preflight with the supplied method/header allowlist, and never reflects arbitrary or suffix-confused origins.
- Requests with no `Origin` remain valid for same-site/non-browser tooling where the route allows them; explicitly untrusted origins receive stable `403 origin_forbidden` before sensitive route work.
- `requireCsrf` protects cookie-authenticated unsafe methods only, comparing the supplied session token with `X-CSRF-Token` using the supplied constant-time comparator; safe methods and non-cookie API authentication follow the documented bypass. Missing/mismatched tokens return stable `403 csrf_failed` before repository mutation.
- `buildProfileSearch(term)` trims and length-bounds a string, then returns a constant SQL statement with placeholder parameters for the wildcard value; SQL metacharacters remain data and no raw term appears in SQL text.
- `renderProfileCard(profile)` escapes text and attribute contexts for name, biography, and avatar URL; it allows only supplied `https:` avatar URLs or a fixed local fallback and produces the exact semantic card shell without executable markup/URL injection.
- Public errors and diagnostics never include secret values, SQL internals, stack, CSRF/session tokens, or raw unexpected errors.
- Every control is pure or request-local, supports independent configurations, and forwards unexpected failures to sanitized centralized handling.

## Constraints

- JavaScript ESM, Express 5.1.0, Node.js LTS, native fetch, supplied parameterized repository, pinned lock file.
- Implement only `src/security-boundary.js`; preserve insecure evidence, routes, repository, authentication/session fixture, config contract, renderer shell expectations, tests, and dependencies.
- Add no CORS/CSRF/template/validation/SQL/security package; the point is to inspect the small boundaries, not to recommend custom controls over established production libraries.
- Do not mount/import the insecure evidence, weaken tests, accept wildcard credentialed CORS, use substring/regex origin trust, concatenate SQL, interpolate raw HTML, allow `javascript:`/data avatar URLs, compare secrets with ordinary equality, or provide a default secret.

## Observable completion criteria

- Preserved exploit traces show arbitrary-origin credential exposure, CSRF mutation, injection payload, stored/reflected XSS payload, and fallback-secret startup in the evidence mode.
- Repaired traces reject or safely encode the same inputs while normal trusted-origin/search/update/render behavior remains healthy.
- Repository captures prove parameter binding and zero mutation after failed origin/CSRF checks.
- Configuration/error/log captures contain no secret or token material; independent configs do not bleed.
- Categorized checks/audit pass and only `src/security-boundary.js` changes.

## Validation plan (for course authors)

### Baseline checks

- Supplied repository parameter-binding contract, routes/app/server, auth principal/session-CSRF source, renderer shell, config fixtures, and centralized errors work with known safe probes.
- Insecure evidence independently reproduces each labeled finding and remains explicitly unmounted.

### Objective checks

- Required secret/allowlist validation, no fallback/leak, and independent configs.
- Exact trusted-origin credentialed CORS, `Vary`, preflight, absent-origin handling, and hostile/suffix-origin denial.
- Safe/unsafe cookie-auth CSRF matrix, constant-time comparator invocation, stable denial, and mutation short-circuit.
- Parameterized bounded search for normal, wildcard, quote/comment, and type/length inputs.
- Text/attribute/URL-context encoding for normal and XSS protocol/markup payloads.
- Forwarded unexpected failures, stable public errors, and source bans for each insecure pattern.

### Regression checks

- Authentication and authorization remain separate supplied boundaries.
- Health, safe search/update/card behavior, malformed JSON, unknown routes, and later requests remain healthy.
- Insecure evidence stays byte-identical, unmounted, and clearly labeled non-production.
- No new dependency, committed secret, environment dump, or security-completeness claim appears.

## Authoring note — preparing the starter

After reference validation, copy the reference and replace only `src/security-boundary.js` with adapters delegating to the preserved insecure evidence plus a prominent unavailable/audit marker. The application and exploit demonstrations remain runnable; safe infrastructure baselines pass, while objective security checks fail with the five documented findings.

The insecure evidence is identical in both trees and demonstrates defects rather than revealing repaired controls. No secure implementation is duplicated in tests, fixtures, comments, generated output, or alternate modules.

## Codex task

> Repair the supplied security checks for origins, CSRF, database queries, rendered profile data, and secrets. Check that the supplied attacks fail while legitimate requests still work. Change only `src/security-boundary.js`. Read this specification and the supplied code before editing. Follow the required behavior, exact inputs/outputs, and restrictions here. Keep the tests and supplied infrastructure unchanged. Run the documented checks and report what passes, what fails, and why. Explain your changes so I can inspect them.

## Debugging / extension task

- Change exact origin membership to `origin.endsWith("example.test")`, try `https://notexample.test`, explain the suffix-confusion bypass, then restore parsed exact origins and the hostile-origin regression.

## Out of scope

- Full CSP deployment, rate limiting, account lockout, password/session implementation, database driver internals, DOMPurify/template-engine integration, key rotation, secret manager provisioning, penetration testing certification, or production security sign-off.

## Supplied browser client

A complete browser client is supplied in `public/` in both versions. It calls the real backend and displays HTTP responses and asynchronous results. Keep the client unchanged while implementing the existing objective. The page must remain available in the starter and show the backend’s deliberate incomplete/error responses rather than contain a second implementation of the missing work. Native HTML, CSS, fetch and WebSocket APIs require no added frontend dependency. Verify the successful interaction and at least one denied or failed interaction in the browser.
