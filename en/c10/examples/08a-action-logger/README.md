# Example 08a — a minimal Redux logger middleware

## Concept demonstrated

A counter demonstrates middleware as an extension around dispatch. logger-middleware.js logs each action and forwards it; the reducer still changes the counter.

## Run / inspect

```bash
npm ci
npm test
npm run build
npm run dev
```

Open the displayed Vite URL and the browser console.

## What to observe

Increment updates the counter and logs counter/incremented. Reset updates the counter and logs counter/reset. The logged objects are ordinary Redux actions; logging does not itself change state. There is no API or async lifecycle in this demonstration.

## Explanation

Follow src/logger-middleware.js → src/store.js → src/app.jsx. The store uses getDefaultMiddleware().concat(createActionLogger()), retaining defaults while appending the logger. next(action) forwards the action through the chain to the reducer, and returning its result preserves dispatch behavior. The optional log function allows tests to capture output instead of writing to the console.

The logger is after the default thunk middleware, so it sees dispatched plain actions rather than thunk functions. Whole-action console logging is intentionally visible for teaching; selecting appropriate logged fields in a real app is a separate policy. Example 08b adds generic async error reporting as a separate demonstration.

## Validation

On 2026-12-01, clean cached installation, two Node tests per locale, both production builds, ESLint and Prettier pass on Node 24.5.0. Tests verify state updates, log order, action identity, dispatch results and preservation of default thunk behavior. Chrome checks verify the counter and actual console logging in both languages. Browser checks use a temporary authoring harness; npm test runs the committed tests.
