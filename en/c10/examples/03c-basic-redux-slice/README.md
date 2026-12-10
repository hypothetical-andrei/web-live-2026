# Basic Redux Toolkit slice

## Concept demonstrated

Hand-written case reducers update a plain notification array through Redux Toolkit. No entity adapter is used.

## Why this example is in the lecture

Bridges the Context/reducer example (03b) and normalized entities (04). The domain stays the same while store ownership, subscriptions and Immer updates become visible.

## What to observe

- Mark a notification read: its row and the derived unread count update together.
- Add a notification: the click handler creates its ID and dispatches a payload; the reducer appends it.
- Reset: the reducer returns fresh initial data.
- The slice stores only items; there is no separately stored unread count.

## Run / inspect

```bash
npm ci
npm run dev
```

Open the URL Vite prints. In another terminal:

```bash
npm test
npm run build
```

## Explanation

`src/notifications-slice.js` defines initialState and the added, read and reset case reducers. We write these transition functions ourselves. createSlice generates their action creators and assembles the slice reducer; it does not infer our domain rules. For example, notificationsSlice.actions.read("n1") creates an action with type notifications/read and payload n1.

The added/read functions modify Immer drafts. Redux Toolkit produces immutable next state while preserving the previous state. This syntax belongs inside the slice; it does not permit mutating store state from components. ID generation happens in the click handler, outside reducers.

`src/main.jsx` creates the store with configureStore, supplies it through Provider, reads items with useSelector and sends actions through useDispatch. The unread count is calculated from the selected items. The state panel shows the plain array so it can be compared with ids/entities in Example 04.

## Variations

Trace read("n1") from its generated action through the reducer to the subscribed UI. Compare the explicit array find here with entity lookup in Example 04. Explain which reducer behavior is hand-written and which action boilerplate Toolkit supplies.

## Validation

Both locales pass locked installs, three reducer/store checks, Vite builds and real Chrome add/read/reset checks. Tests verify prior state is preserved, unrelated items retain identity, unknown IDs do not change state, reset supplies fresh data and store subscribers see derived updates. Lint and formatting checks are recorded in the unit authoring notes.
