# Audit trail with Winston

## Concept demonstrated

Paired middleware captures request context, then records the processing result before sending the actual HTTP response. The authenticated identity comes from `req.user`.

## Why this example is in the lecture

Shows how allowed operations, denied operations and failures produce structured application history independently of a security scanner.

## What to observe

Log in as Mira, rename c1, attempt c2, then submit an empty name for c1. The outcomes are 200, 403 and 400. Log in as Alex and read the audit: the records identify Mira, the action, target, status, result code and duration. Mira cannot read the audit. An anonymous API request is also logged, with a null actor.

## Run / inspect

```bash
npm ci
npm start
```

Open http://127.0.0.1:3000. Use `mira` or `alex` with password `violet meadow quiet river`. Run `npm test` in another terminal. `AUDIT_LOG_DIR` optionally selects another log directory.

The default `logs/` directory is outside `public/` and ignored by Git. Each line in `audit-YYYY-MM-DD.log` is JSON. The audit viewer reads the latest 100 retained events, including gzip archives. `/api/audit` is protected by `audit:read`; it does not serve arbitrary files.

## Explanation

```text
beginAudit: request ID, timestamp and start time
  → auth/API routers
  → authentication sets req.user
  → permissions, resource checks and handler
  → res.locals.result, or next(HttpError)
  → errorResult turns errors into sanitized results
  → auditAndRespond logs the result, then sends it
```

`audit.mjs` contains the initial and final middleware. `beginAudit` runs before parsing/authentication and generates `X-Request-Id`. `auditOperation` labels a matched action and target before endpoint guards. `auditAndRespond` obtains the verified actor from `req.user` and logs an allowlisted result: status, outcome, server-selected result code and duration. It then sends JSON or the 204 response. Handler/guard code must follow this result pipeline rather than sending an early response.

Authentication remains the API router’s initial `router.use(authenticate)`. Authentication, permission and ownership denials call `next(HttpError)`; successful handlers set `res.locals.result` and call `next()`. The response body remains separate from the log: no passwords, raw tokens, arbitrary headers, query strings, request bodies or response bodies are copied. Login/logout also follow the pipeline; unexpected errors become `internal_error`, not stack traces.

`audit-log.mjs` configures [Winston](https://github.com/winstonjs/winston) with [DailyRotateFile](https://github.com/winstonjs/winston-daily-rotate-file): JSON format, daily filenames, rotation after approximately 1 MiB, gzip archives and seven-day retention for managed files. The rotation metadata file tracks retention; it is not the application audit itself. Success uses info, 4xx rejection uses warn, and 5xx failure uses error. File errors are reported separately without logging sensitive request data. Shutdown drains and closes the logger.

The logging call is made **before sending the response**, not in a finish listener. Winston writes asynchronously: enqueueing a record is not an fsync guarantee or evidence that the client received the response. File rotation is an operational facility, not tamper-proof storage or an atomic transaction with the cat update. Durable/compliance-grade history needs an explicit storage/failure policy; this local demonstrator does not claim one. Accounts/cats remain volatile, while log files survive restart until retention removes them.

## Variations

Compare successful rename, wrong owner, missing resource, invalid name and unauthenticated access. Match `X-Request-Id` to the event ID. Explain why a body claiming another actor cannot change attribution and why audit-reader access is separately authorized.

## Validation

`npm test` checks logging before headers, trusted actor attribution, sanitized processing results, no leaked credentials/bodies, auth/expiry/revocation, actual JSON persistence, size rotation, retention and gzip archive reading. Chrome checks cover the real audit UI and rotating-file output. See [validation](../../../validation.md).
