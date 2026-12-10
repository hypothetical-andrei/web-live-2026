# Example 08b — generic async error middleware

## Concept demonstrated

An action-agnostic middleware recognizes createAsyncThunk lifecycle actions and routes classified errors into reporting state. It imports no feature thunk and reads no feature state. Example 08a introduces middleware with a logger; this example contains only the error reporter.

## Run / inspect

```bash
npm ci
npm test
npm run build
npm start
```

Open http://localhost:3008. Express serves the built UI and API on the same origin. Development with npm run dev and npm run server is also available, but a proxy may turn an upstream dropped connection into HTTP 502; use the built server for the transport scenario.

## What to observe

transport produces the shared connection banner. app-error (422), server-error (503), and invalid-json produce feature errors. ok clears feedback. Cancelling slow produces no new error notice. Older results cannot produce stale feedback.

## Explanation and limits

src/error-middleware.js uses isPending/isFulfilled/isRejected and isRejectedWithValue for any createAsyncThunk operation. It normalizes structured {kind, code, status} payloads, application error-code strings and serialized thrown exceptions. Only a transport kind triggers the connection notice; an unclassified thrown exception is not presumed to mean offline.

The middleware forwards every action and preserves next(action)'s return value. A per-instance map tracks the latest requestId per action prefix, so unrelated operations stay independent. Ordinary actions, reporting actions, cancellation and condition rejections do not generate reports. A plain action named something/rejected without lifecycle metadata is not enough to match.

src/error-slice.js stores connectionProblem and featureError. src/store.js owns notes data/status and appends createErrorReporter() to the default middleware. There is no action logger in this example. The shared feedback is intentionally small: pending clears the feature error, and fulfilled clears feedback. This is a last-operation UI policy, not proof that every remote service is online or an error registry for every feature. Network failure, unavailable servers, browser restrictions and CORS can all prevent a usable response. No automatic retries are performed.

## Validation

On 2026-12-01, clean cached installs, five Node HTTP/store tests per locale, both production builds, ESLint and Prettier pass on Node 24.5.0. Tests cover real HTTP error classification, stale suppression, cancellation/recovery, unrelated thunks in an errors-only store, payload normalization and ordinary-action passthrough. Chrome checks verify all UI scenarios in both languages using the built server. Browser checks use a temporary authoring harness; npm test runs the committed tests.
