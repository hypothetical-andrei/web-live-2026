# Real fetch lifecycle

## Concept demonstrated

Follow a real HTTP read through an injected adapter, createAsyncThunk, request-ID guards and a rendered React UI. Distinguish HTTP, protocol, transport and cancellation outcomes.

## Run / inspect

```bash
npm ci
npm test
npm run build
npm start
```

Open http://localhost:3006. The built React UI and API share this Express origin. npm run server is the same server command; npm run dev is available with a development proxy, but use npm start for the dropped-connection demonstration. A proxy may turn an upstream connection failure into an HTTP 502, which is correctly classified as a received HTTP error. Start no other server on this port.

## What to observe

Use ok to load a confirmed note. app-error returns 422/filter_not_allowed, server-error returns 503/service_busy, invalid-json returns unusable content, and transport deliberately closes the connection without a response. slow gives time to cancel. Previously confirmed data remains after failure.

## Explanation and limits

The adapter checks response.ok, parses the response and throws classified errors. The thunk uses rejectWithValue for serializable payloads. Reducers guard both success and failure by requestId, retain confirmed data, and treat abort as cancellation. dispatch(thunk) resolves to an action; use unwrap() when the caller needs a rejecting promise. This is a read-only fixed-data API, not a persistence exercise.

Follow src/api.js → src/store.js → src/app.jsx; server.js supplies reproducible HTTP scenarios and serves dist. API dependencies are injected so controlled promises can test ordering without timing assumptions. The UI keeps the scenario keys visible to match requests and store actions.

## Variations

Predict the state before running a scenario. Explain which layer owns classification, publication and visible feedback. Then describe what changes if the request is a write rather than a read.

## Validation

On 2026-11-26, clean offline installs, Node HTTP/store checks, ESLint core/JSX/hooks checks, Prettier and production builds pass on Node 24.5.0 in both locales. Node checks exercise real fetch against temporary Express servers and controlled stale-result ordering. Real Chrome checks also cover the rendered UI, success, relevant failure policies, cancellation and recovery against the built server. Browser checks use a temporary authoring harness; npm test runs the committed Node checks. The original five examples are unchanged by this addition.
