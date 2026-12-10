# Example 03b — reducer state hosted in Context

## Concept demonstrated

A provider calls useReducer once and exposes its state and dispatch through separate contexts. Descendant components read the same state and dispatch event objects without forwarding those values through props. This prepares the action/reducer/state model used by Redux later.

## Run / inspect

```bash
npm ci
npm test
npm run build
npm run dev
```

## What to observe

- The list and summary start with two unread notifications.
- Mark a notification read: its button becomes disabled and the summary changes immediately. Both components observe the same provider-owned state.
- Enable Show unread only: this display choice stays in the list's local useState, and read notifications disappear.
- Reset notifications: the shared data and unread count reset, while the local filter stays enabled.
- Read every visible notification: the summary reaches zero and an empty-state message appears.

## Explanation and limits

Follow src/notifications.js (initial data, pure reducer, derived-count selector), src/notifications-context.jsx (provider and guarded consumer hooks), then src/app.jsx (separate consumers). State is created in the provider, not in the custom consumer hooks or mutable module globals. Each provider mount creates separate state. The reducer returns new containers for a changed record and preserves unchanged records; it returns the same state for unknown or redundant actions. Reset creates fresh initial state. The unread count is never duplicated in stored state.

The analogy to Redux is component → dispatch(action) → reducer → new state → consumers. The difference is ownership: useReducer belongs to the mounted React provider; Redux keeps state in a store created by configureStore. Context distributes values; it does not supply Redux middleware, useSelector subscriptions or persistence. A context-state change notifies consumers of that context; this example does not promise field-level subscription optimization. Separate dispatch context keeps the dispatch dependency distinct from the changing state value.

These hooks require NotificationsProvider and report a clear error if it is missing. dispatch accepts reducer action objects; async work can run in a handler or effect outside the reducer, followed by ordinary actions. This example does not implement thunk middleware or HTTP requests. All state is in memory and resets when its provider is recreated. Example 04 revisits notifications with Redux Toolkit, normalized records and selectors.

## Variations

Add a notification/unread event while preserving immutability and deriving the count. Explain which components should observe that change. Predict what happens if two separate providers contain the same consumers, or if a consumer is outside every provider.

## Validation

On 2026-12-01, clean offline installs, three reducer/Context checks per locale and both Vite production builds pass on Node 24.5.0. ESLint core/JSX/hooks and Prettier checks pass. Reducer tests check immutability, unchanged references, redundant/unknown actions and reset; Context tests check provided state/dispatch and missing-provider errors. Real Chrome checks validate list/summary updates, local filtering, reset and the empty view in both locales. Browser validation used a temporary authoring harness; npm test runs the committed Node checks.
