# Multiple requests and error policies

## Concept demonstrated

Compare all-required client publication with partial results for two independent real HTTP GET requests.

## Run / inspect

```bash
npm ci
npm test
npm run build
npm start
```

Open http://localhost:3007. The built React UI and API share this Express origin. npm run server is the same server command; npm run dev is available with a development proxy, but use npm start for the dropped-connection demonstration. A proxy may turn an upstream connection failure into an HTTP 502, which is correctly classified as a received HTTP error. Start no other server on this port.

## What to observe

Load ok, then one-fails under Both required: the previously confirmed profile and notices remain with a dashboard error. Switch to Partial results and load one-fails: profile succeeds, notices show an error and status is partial. both-fail reports errors per panel and failed status. Retry ok to clear errors. slow allows cancellation of the group. Changing policy affects the next load.

## Explanation and limits

Promise.all rejects on the first failure without automatically cancelling other work. Neither request writes separately into the store. Promise.allSettled waits for both and makes each outcome available; the thunk chooses partial/failed/succeeded for the screen. Its lifecycle action can be fulfilled even when its assembled result reports failed panels. Atomic here means one client publication, not a transaction over server writes. Confirmed data is retained by the all-required policy; the partial policy replaces failed panels with their own errors. A shared AbortSignal and requestId prevent obsolete publication.

Follow src/api.js → src/store.js → src/app.jsx; server.js supplies reproducible HTTP scenarios and serves dist. API dependencies are injected so controlled promises can test ordering without timing assumptions. The UI keeps the scenario keys visible to match requests and store actions.

## Variations

Predict the state before running a scenario. Explain which layer owns classification, publication and visible feedback. Then describe what changes if the request is a write rather than a read.

## Validation

On 2026-11-26, clean offline installs, Node HTTP/store checks, ESLint core/JSX/hooks checks, Prettier and production builds pass on Node 24.5.0 in both locales. Node checks exercise real fetch against temporary Express servers and controlled stale-result ordering. Real Chrome checks also cover the rendered UI, success, relevant failure policies, cancellation and recovery against the built server. Browser checks use a temporary authoring harness; npm test runs the committed Node checks. The original five examples are unchanged by this addition.
