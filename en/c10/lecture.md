# Lecture 10 — Client State and Frontend Architecture

## Learning outcomes

By the end of this lecture, you should be able to distinguish local, shared, derived, and server data; share state with a reducer and Context; explain Redux Toolkit stores and selectors; reject stale results; handle real fetch operations and grouped failures; distinguish middleware connection reports from application errors; and compare working implementations against requirements.

## Decide where to store each value

For a workshop page, a search field may need its own local text. Several cards and a summary may need the same saved-session IDs. The saved count can be calculated from those IDs. Session availability comes from the server.

Before adding Context or Redux, write down which component stores each value, which components read it, how it changes, and whether it should survive navigation. A **derived value** is calculated from existing data rather than stored separately. In this lecture, you first share state through React, then consider a store only when the application's coordination needs justify it.

## local state, lifting, reducers, and Context

### 1. Local state is a complete architecture

Input drafts, expanded rows, and widget tabs belong in the nearest component that owns their transitions and lifetime.

### 2. Lift only for shared coordination

When siblings need the same value, move it to their nearest common owner and pass values plus intent callbacks downward.

### 3. Pass props while they make the data flow clear

Passing a value and callback through a few components makes the relationship explicit. If many intermediate components only forward them without using them, Context may simplify access. The mere existence of props is not a reason to introduce global state.

### 4. Derived values are not new state

Unread counts, filtered arrays, selected entities, and remaining capacity are calculations from authoritative inputs.

### 5. Server authority remains distinct

Where a cache is exposed does not change who confirms resource state. Client state tracks lifecycle and cached representations.

### 6. Example — state ownership map

[state ownership map](examples/01-state-ownership-map/)

The parent owns the filter shared by the input and results. The visible list and count are calculated from the tasks and filter rather than stored separately.

### 7. Calculate the next state with a reducer

A **reducer** is a pure function receiving the current state and an **action**, an object describing what happened, then returning the next state. For example, `{ type: "session/toggled", id: "s1" }` describes a click on session s1. **Dispatch** means sending this action to the reducer through React's update function. This makes the same change easy to test without rendering a component.

### 8. Give actions names that describe the event

`session/toggled` says what happened, while a generic setter often exposes how state is stored. In a small local `useReducer` exercise, you can throw on an unsupported action to catch typos. Redux reducers are different: when state is undefined, initialize it; for actions they do not handle, return the current state. This includes unrelated actions intended for other slices.

### 9. `useReducer` does not create global state

It changes the transition interface; ownership remains in the component that calls it.

### 10. Example — reducer event trace

[reducer event trace](examples/02-reducer-event-trace/)

The session/toggled action changes enabled while preserving seats. The seat/incremented action changes seats while preserving enabled. The reducer calculates both transitions from the current state and action.

### 11. Use Context to pass a value through the component tree

A **Context** lets a descendant read a value supplied by a **provider** above it without passing that value through every intermediate component's props. A component that reads it is a consumer. Context distributes a value; it does not itself store state, fetch data, or implement a cache.

### 12. Store state in the component that renders the provider

Call `useState` or `useReducer` in a provider component, then pass its value and update function through Context. Separate state and dispatch contexts when that makes the interface clearer. A custom Hook such as `useWorkshopState` can read the context and give a clear error if the required provider is missing.

### 13. Provider instances must be isolated

Mutable module-global state couples independent trees, tests, and server renders.

### 14. Example — provider isolation

[provider isolation](examples/03-provider-isolation/)

Each provider owns a separate counter. Updating the first leaves the second unchanged even though both use the same component and Context definition.

### 14a. Example — a reducer hosted in Context

[Shared reducer through Context](examples/03b-context-reducer/)

The provider combines one useReducer instance with separate state and dispatch contexts:

```jsx
const [state, dispatch] = useReducer(
  notificationsReducer, undefined, createInitialState
);
return (
  <NotificationsStateContext value={state}>
    <NotificationsDispatchContext value={dispatch}>
      {children}
    </NotificationsDispatchContext>
  </NotificationsStateContext>
);
```

The notification list reads useNotifications() and dispatches `{ type: "notification/read", payload: "n1" }` through useNotificationsDispatch(). A separate summary reads the same state and derives the unread count. Neither consumer creates its own reducer instance. The provider owns state; the hooks only read context.

```text
list event → dispatch(action) → pure reducer → new provider state
→ state Context updates → list and summary render the same result
```

Marking n1 read changes both its row and the summary. Reset restores shared data but does not change the unread-only filter held locally by the list. The reducer copies changed data rather than mutating its input. Unknown or redundant actions return the current state. Each provider initializes fresh data, and the custom hooks report a missing provider explicitly.

### 14b. The bridge from Context/reducer to Redux

| Responsibility | This Context/reducer example | Basic Redux Toolkit slice (03c) |
| --- | --- | --- |
| State owner | useReducer in a mounted provider | configureStore creates a store outside individual components |
| Reading shared state | useNotifications reads state Context | useSelector subscribes to selected store values |
| Describing changes | dispatch with action objects | dispatch with action objects, often generated by a slice |
| Computing changes | Pure reducer with explicit immutable copies | Slice reducers with Immer-managed immutable updates |
| Derived data | selectUnreadCount computes from items | useSelector reads items; the unread count is calculated from them |
| Async operations | Handlers/effects outside the reducer, then ordinary actions | Middleware such as thunk supports async operations |

Context distributes a value; it does not add Redux middleware or selector-based subscriptions. Changing the state-context value notifies its consumers. Separate contexts keep state and dispatch dependencies distinct, but do not by themselves guarantee minimal rendering. This example has no persistence or automatic cross-route lifetime: state lasts while its provider remains mounted. Context can support asynchronous behavior with additional design; it is not inherently limited to synchronous applications.

The familiar part of Redux is the action → reducer → state flow. The architectural choice concerns state lifetime, subscriptions, shared coordination and tooling—not merely whether actions or reducers exist. Example 03c first moves the notifications into a plain Redux slice; Example 04 then introduces normalized storage.

## Intermezzo 1 — local, lifted, reducer, Context

- Which values stay local, which need a common parent, and which can be calculated?
- Does useReducer make state global?
- Which component owns the reducer when two Context consumers share it?

[u10-i1-* — Retrieval questions](intermezzo.gift)

## Redux threshold, normalized state, selectors

### 15. Centralization must solve a coordination problem

Useful signals include cross-route consumers, long lifetime, many coordinated transitions, shared normalized entities, shared async lifecycle, and event tooling needs.

### 16. Application size is not a criterion

Large applications still contain local drafts and disclosure flags. Centralize only the domain that benefits.

### 17. Follow an action through a Redux store

A Redux **store** holds state outside individual components. Components subscribe to relevant values and dispatch actions. The store calls reducers to calculate the next state, then notifies subscribers so the affected UI can render again. An action is data; asynchronous work is handled outside the reducer, for example by a **thunk**, a function dispatched through middleware that can await an API and dispatch more actions.

### 18. Use Redux Toolkit's helpers for specific jobs

A **slice** groups one domain's initial state, reducers, and generated action creators. `createSlice` builds that group; `configureStore` assembles the store; `createAsyncThunk` creates a thunk with pending/fulfilled/rejected actions; `createEntityAdapter` helps maintain records by ID. Learn what each helper does rather than adding all of them to every feature.

### 19. Keep slice reducers synchronous and focused on state

Redux Toolkit uses **Immer**, which lets a reducer edit a draft while producing an immutable next state. That syntax does not authorize mutation of arbitrary objects elsewhere. Keep API calls, HTTP response parsing, and JSX outside the reducer; it calculates state from the previous state and action.

### 19a. Example — a basic slice with explicit reducers

[Basic Redux Toolkit slice](examples/03c-basic-redux-slice/)

The same notification domain now lives in a Redux store, with a plain items array. We write the added, read and reset case reducers in notifications-slice.js. Adding pushes the supplied item, reading finds the item by ID and changes its read flag, and reset returns fresh initial data. No entity adapter is involved.

```js
read(state, action) {
  const item = state.items.find(item => item.id === action.payload);
  if (item) item.read = true;
}
```

createSlice generates the matching action creators and assembles the slice reducer. The transition logic above is ours: Toolkit does not infer what “read a notification” means. dispatch(notificationsSlice.actions.read("n1")) sends the generated notifications/read action with payload n1. Immer lets that case reducer edit a draft while preserving the previous state.

configureStore owns the state; Provider makes the store available; useSelector reads items; useDispatch sends actions. Marking one row read updates its status and the calculated unread count. Adding creates an ID in the click handler, outside the reducer. The next example replaces this manual array management with the entity adapter’s operations and generated selectors.

### 20. Store shared records once, indexed by ID

**Normalized state** separates record identity from views. Instead of copying the same notification into several lists, keep an ordered `ids` array and an `entities` object indexed by ID. You can read notification n1 as `entities["n1"]`. Several screens then read the same record, and updating it once updates their shared data.

### 21. Normalization is not mandatory

A small one-use array may be clearer. Use normalized state when identity and multi-view updates justify it.

### 22. Read and calculate values with selectors

A **selector** is a function that takes store state and returns a value, such as one notification, a filtered list, or an unread count. It reads without changing state. Derive those values rather than keeping separate copies that every update must synchronize.

### 23. Example — normalized state and selectors

[normalized state and selectors](examples/04-normalized-selectors/)

The entity adapter stores notifications by ID and orders them by createdAt. Marking one notification as read changes that record; the unread count is recalculated from the selected notifications.

### 24. Reuse a previous calculation only when it helps

**Memoization** reuses a computed result when its inputs match a previous call. This can avoid an expensive calculation or preserve an array/object reference for subscribers. A selector that simply reads one field often does not need it. Measure the problem before introducing extra caching.

## Intermezzo 2 — Redux and selectors

- When does shared state justify Redux?
- Why derive an unread count rather than store a second copy?

[u10-i2-* — Retrieval questions](intermezzo.gift)

## Asynchronous updates and architecture comparison

### 25. Async store state has phases

Represent idle, loading, succeeded, and failed; use per-entity status when mutations can overlap.

### 26. Inject the API adapter

Thunk dependencies should receive a domain adapter rather than importing raw `fetch` paths into slices.

### 27. Server confirmation remains authoritative

Fulfilled reducers publish returned entities. Optimistic updates require explicit rollback/conflict policy.

### 28. Accept the result only if its request ID is still current

1. On pending, record the new request's ID and loading state.
2. When a result arrives, compare its ID with the recorded one.
3. If it matches, apply the result or error and finish loading.
4. If a newer request has replaced it, ignore the old result.

If request B finishes before the older request A, A must not overwrite B's data when it finally arrives.

### 29. Example — latest request guard

[latest request guard](examples/05-latest-request-guard/)

A slow request takes 900 ms and a fast request takes 200 ms. If the fast request starts shortly after the slow one, its result appears first. The older result is ignored when it arrives because its request ID is no longer current. This example simulates requests with timers; it makes no HTTP calls.

### 29a. Example — a thunk with real fetch

[Real fetch lifecycle](examples/06-fetch-lifecycle/)

```text
component dispatches loadNotes
→ pending records requestId and loading
→ thunk calls the injected API adapter with its AbortSignal
→ adapter performs fetch and validates the HTTP response
→ fulfilled publishes confirmed data, or rejected records a classified failure
```

The API adapter checks response.ok: a received 422 or 503 does not make fetch reject automatically. A response that cannot be decoded as the expected JSON is a protocol failure. A fetch rejection without an HTTP response is a transport failure. Deliberate cancellation has its own path and is not a failed business operation.

| Outcome | Error kind or metadata | Interpretation |
| --- | --- | --- |
| JSON success | fulfilled payload | Publish server data |
| HTTP 422, filter_not_allowed | http | The application rejected the requested filter |
| HTTP 503, service_busy | http | The service responded but could not complete the operation |
| HTTP 200 with invalid JSON | protocol | A response arrived in an unusable format |
| Connection dropped before a response | transport | The request received no HTTP response |
| User cancels | meta.aborted | Stop waiting without showing an application error |

The thunk uses rejectWithValue to pass a small serializable object with kind, code and status to reducers. Error instances and Response objects are not placed in Redux state. Both success and failure handlers check the active request ID. Confirmed data remains visible while reloading and after failure.

Dispatching a createAsyncThunk operation returns a promise that normally resolves to its final action, including a rejected action. A caller that needs try/catch around the result uses `.unwrap()`:

```js
try {
  const notes = await dispatch(loadNotes("ok")).unwrap();
  // Continue only with the confirmed result.
} catch (error) {
  // Handle a classified payload or cancellation when this caller needs it.
}
```

The example UI reads status and error from the store rather than adding a second error handler. The dispatched task also exposes abort(); its signal reaches fetch through the adapter. The request-ID guard remains necessary even when work is cancelled.

### 29b. Example — several requests need an explicit error policy

[Multiple-request errors](examples/07-multi-request-errors/)

The dashboard reads a profile and notices through two independent GET requests. The same failure scenario has different visible results depending on the product rule:

| Policy | Mechanism | If notices fail but profile succeeds |
| --- | --- | --- |
| Both results required | Promise.all | Publish neither new result; retain the previous confirmed dashboard and show a load error |
| Independent panels | Promise.allSettled | Publish the profile; show a notices error and mark the dashboard partial |

Promise.all rejects as soon as one input rejects. It does not automatically cancel the other request. The example has no per-request store writes: data is published only after the group succeeds. This provides one client update; it is not a transaction and cannot roll back server writes.

Promise.allSettled waits for every request and returns a fulfilled/rejected outcome for each. It does not decide how the screen should behave. The thunk maps those outcomes to profile, notices and per-panel errors. One success gives status partial; no successes gives failed. A retry with both responses clears old panel errors.

In the partial-results policy, the Redux thunk can dispatch fulfilled because it successfully assembled the outcomes even when the dashboard status is partial or failed. A lifecycle action describes completion of the thunk's work, not necessarily success of every HTTP request inside it.

Independent requests can run in parallel. A dependent request must wait for the data it needs from an earlier result. In either case, define what happens on failure, which confirmed data remains, and whether remaining work should be cancelled. Passing one AbortSignal to both requests lets the caller cancel the group; it does not turn either promise combinator into automatic cancellation. These examples perform reads only.

### 29b.1. Example — three awaits and one catch

[A simple chain of dependent requests](examples/07b-sequential-requests/)

```js
try {
  const participant = await extra.api.participant(scenario);
  const registration = await extra.api.registration(participant.id, scenario);
  const session = await extra.api.session(registration.sessionId, scenario);
  return { participant, registration, session };
} catch (error) {
  return rejectWithValue(error.code ?? "load_failed");
}
```

The next request uses an identifier from the previous response, so the calls run in order. A rejection jumps to catch and stops the remaining calls. The thunk needs no step variable or progress actions.

Each adapter method attaches its own error code:

| Failed operation | Adapter error code | User-facing message |
| --- | --- | --- |
| participant | participant_load_failed | Could not load the participant |
| registration | registration_load_failed | Could not load the registration |
| session | session_load_failed | Could not load the session |

All three server failure scenarios return HTTP 503/demo_failure. The adapter method knows the operation and gives the error a useful name. The thunk passes that string to rejected through rejectWithValue; the component maps it to a localized message. The slice needs only status, result and error.

Starting a load clears the old error but preserves the last confirmed result. Each await keeps its response in a local variable; no intermediate result is dispatched. A complete success publishes the participant, registration and session together. If any call fails, rejected receives the operation-specific code while the stored result remains exactly as it was before the sequence. Only status and error metadata change. There is no snapshot to restore because the domain data was never changed. The button stays disabled while loading, and a failed load can be retried. This focused example leaves concurrency, cancellation and detailed transport classification to the earlier demonstrations.

Example 07 combines independent requests. Example 07b awaits dependent requests. Ordinary async/await is sufficient for this short chain.

### 29c. Middleware sits between dispatch and reducers

Redux middleware wraps the next dispatch step. The shape is:

```js
const middleware = store => next => action => {
  const result = next(action);
  // Observe the action and updated state, or dispatch a separate notification.
  return result;
};
```

Calling next(action) forwards to the next middleware and eventually the reducer. Dispatching another action starts the chain again. A middleware that reports every action by dispatching another report can recurse forever; matching only the intended lifecycle actions avoids that loop. Returning result preserves the downstream dispatch return value.

The thunk middleware already allows functions to perform asynchronous work and dispatch lifecycle actions. The additional reporting middleware handles plain lifecycle actions. It does not fetch data or parse responses, and reducers remain synchronous. The store keeps Toolkit's default middleware and appends the reporter, so thunk handling and development checks are retained.

### 29c.1. Example 08a — a minimal action logger

[Action logger](examples/08a-action-logger/)

A small counter demonstrates middleware without requests or error classification. `logger-middleware.js` observes actions and forwards them:

```js
export const createActionLogger = (log = console.log) =>
  _store => next => action => {
    log(action);
    return next(action);
  };
```

Increment and Reset produce counter actions visible in the console. The logger does not change state; forwarding the action lets the reducer update the counter. The store appends the logger with getDefaultMiddleware().concat(createActionLogger()), retaining default behavior.

### 29c.2. Recognize asynchronous actions by their contract

```js
isPending(action)
isFulfilled(action)
isRejected(action)
isRejectedWithValue(action)
```

These matchers accept actions from any createAsyncThunk. An ordinary action named something/rejected is not enough: async metadata identifies the lifecycle. The reporter forwards every action but only interprets matching lifecycle events. It normalizes structured rejection payloads, application error-code strings, and serialized thrown errors. The transport/application distinction follows the shared error payload contract, not the action's feature name.

The reporting policy here clears a displayed feature error on a new operation and clears feedback on success. A success is not a universal connectivity test; this small example has one shared notice. Other applications can retain error feedback per operation or per service.

### 29d. Example 08b — generic async error middleware

[Generic async error reporting](examples/08b-error-middleware/)

| File | Responsibility |
| --- | --- |
| error-middleware.js | Route current errors to connection or feature feedback |
| error-slice.js | Store reporting state |
| store.js | Store notes data/status and configure the middleware chain |

The separate error example appends only its reporter:

```js
getDefaultMiddleware({ thunk: { extraArgument: { api } } }).concat(
  createErrorReporter(),
);
```


```text
adapter classifies the failure
→ thunk emits rejected with a serializable payload
→ notes reducer updates request status
→ error middleware routes the failure to reporting state
→ a global banner renders separately from feature errors
```

A transport failure produces the shared connection notice. A received 422 remains a feature error; a received 503 is a service failure, not proof of lost connectivity. Invalid JSON is also not evidence that the browser is offline. Those responses demonstrate that an HTTP response was received and clear this example's service-connection notice. A later success clears it too. The banner describes this service, not every possible internet connection.

The middleware uses Redux Toolkit lifecycle matchers for any createAsyncThunk operation, without importing loadNotes or reading a feature slice. A per-operation request-ID map prevents older failures from generating stale feedback while keeping unrelated operations independent. Cancellation does not raise or clear the banner, because it says nothing about whether the service is reachable. The component does not duplicate a transport error locally; it displays application/protocol errors beside the notes and the connection notice separately.

No HTTP response can result from a network outage, an unavailable server, browser restrictions or CORS. The middleware cannot infer the exact cause or diagnose a user's internet connection from a fetch rejection. navigator.onLine is a hint rather than proof that this API is reachable.

The demonstration deliberately closes a socket without a response. It runs against the built app served directly by Express. A development proxy may convert an upstream connection failure into an HTTP 502; in that case the browser did receive an HTTP response from the proxy. Error handling must describe the boundary actually observed, not assume every failure means offline. This example reports failures without automatic retries; retries need a separate bounded policy and a decision about whether the operation is safe to repeat.

### 30. Separate state, effect adapter, and presentation

State owns invariants/transitions/selectors; adapters own protocols; presentation owns accessible UI and local interaction.

### 31. Compare implementations that meet the same requirements

A **candidate** is one implementation you are considering. First check behavioral parity: do both candidates perform the same required user actions correctly? Then check required capabilities, such as state surviving route changes or inspectable action history. Only after eliminating unsuitable candidates should you compare the extra concepts, dependencies, and coordination code each needs.

### 32. Report when none of the supplied candidates fits

If neither supplied implementation supports the required asynchronous coordination or history, report that no candidate meets the requirements. Do not select one merely because it has fewer files. This is a conclusion about those implementations, not a claim that Context cannot support asynchronous code with additional design.

### 33. Metrics need representative evidence

Line count is not maintainability; render count is not performance without a representative benchmark; familiarity is not universal team cost.

### 34. Record reasons and rejected alternatives

Architecture decisions should link requirements to the chosen owner and name why eligible alternatives cost more.

## Intermezzo 3 — async and architecture evidence

- Why must the current request ID be checked before applying a result?
- When should two requests publish together, and when can one panel succeed alone?
- Why should a received 422 not produce an offline warning?
- How can the same HTTP status produce a specific error for each step?
- What must two implementations satisfy before comparing their simplicity?

[u10-i3-* — Retrieval questions](intermezzo.gift)

## Synthesis

```text
derive if possible
→ keep local if one owner
→ lift to nearest common owner
→ use Context for subtree access
→ use centralized store for genuine application-domain coordination
```

Choose the smallest eligible owner, not the most powerful library.

## Common failure modes

- Treating all prop passing as a defect.
- Globalizing drafts and disclosure flags.
- Storing derived arrays/counts.
- Using Context as an undefined async cache.
- Mutable state shared between provider/store instances.
- Route identity duplicated in Redux.
- HTTP paths/statuses inside slices.
- Stale async publication.
- Treating HTTP 422/503 or cancellation as proof of lost connectivity.
- Assuming Promise.all cancels outstanding requests.
- Swallowing lifecycle actions or losing dispatch return values in middleware.
- Optimistic changes without rollback.
- Redux chosen because the app is “large.”
- Comparing candidates without behavioral parity.

## Relation to the tutorial

Shared Application State introduces a Context/reducer boundary while preserving local state. Redux Toolkit Variant centralizes only normalized cross-route notifications. Architecture Comparison evaluates working candidates from explicit scenario evidence.

## AI-assisted development considerations

Ask an agent to inventory state facts before proposing libraries. Review Context for isolation and scope; Redux for injected adapters, normalized identity, request guards, stable selectors, and modern APIs; comparisons for hidden preference and missing parity.

## References

- React sharing-state, Context, and reducer documentation.
- Redux Toolkit and React Redux documentation.

- [Redux state, actions, and reducers](https://redux.js.org/tutorials/fundamentals/part-3-state-actions-reducers).
- [Redux thunks](https://redux.js.org/usage/writing-logic-thunks).

- [Redux Toolkit: createAsyncThunk](https://redux.js.org/toolkit/api/createAsyncThunk)
- [Redux middleware](https://redux.js.org/understanding/history-and-design/middleware)
- [MDN: Using Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- [MDN: Promise.allSettled](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled)
