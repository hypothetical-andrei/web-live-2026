# Example 07b — a simple chain of dependent requests

## Concept demonstrated

Three consecutive await calls load a participant, their registration and the registered session. Each API method supplies a meaningful error code, so one catch can report the failed operation without tracking steps.

## Run / inspect

```bash
npm ci
npm test
npm run build
npm start
```

Open http://localhost:3017. Express serves the built React app and read-only API. npm run dev with npm run server is also available for development.

## What to observe

| Scenario | Requests made | Adapter code | Message |
| --- | --- | --- | --- |
| ok | participant → registration → session | None | Participant and session are displayed |
| participant-fails | participant | participant_load_failed | Could not load the participant |
| registration-fails | participant → registration | registration_load_failed | Could not load the registration |
| session-fails | participant → registration → session | session_load_failed | Could not load the session |

Select a scenario and load. Inspect DevTools Network to see where the requests stop. The server uses the same HTTP 503/demo_failure for all three failure scenarios. The adapter operation gives that failure its meaningful code. The last confirmed result stays visible beside the error. Select ok and load again to retry; the previous error is cleared.

## Explanation and limits

Read src/store.js first: three awaits, one returned result and one catch calling rejectWithValue(error.code). The adapter in src/api.js owns paths, fetch and operation-specific codes. The component in src/app.jsx maps the code to a localized message. It does not interpret HTTP responses or maintain a step list.

The slice stores only status, result and error. The error payload is a string, not an Error object. Pending clears the old error and keeps the confirmed result; fulfilled is the only action that replaces the result; rejected records the code and preserves that result. Responses from earlier successful calls stay in local variables until the complete sequence succeeds. A failure therefore leaves domain data as it was before all calls; only status/error change. Later requests do not start after a rejection because execution jumps to catch. No extra library, progress actions or custom workflow are needed. The Load button is disabled while loading; concurrent requests and cancellation are separate topics covered by earlier examples. This small example does not implement those policies.

The API methods intentionally group failures by operation for user-facing messages. Examples 06 and 08 retain the more detailed HTTP/protocol/transport classification when that distinction is needed. There are only GET requests and fixed teaching data here.

## Variations

Predict the requests visible after each failure. Explain why await is needed before using participant.id and registration.sessionId. Identify how to add a fourth dependent operation and give its adapter method an appropriate error code.

## Validation

On 2026-12-01, seven Node tests per locale, both production builds, ESLint core/JSX/hooks and Prettier pass on Node 24.5.0. Tests cover real HTTP order, each failure's stopping point and error code, retry, returned IDs, adapter network/response failure labels and the fallback code. Real Chrome verifies all four scenarios, localized messages, actual request counts and retry. Browser validation used a temporary harness; npm test runs the committed Node checks. Dependencies and server behavior are unchanged.

Preservation checks seed a confirmed result before each real HTTP failure and assert its identity during loading and after rejection. A controlled later-call failure also verifies that no subscriber ever observes an earlier call's partial result.
