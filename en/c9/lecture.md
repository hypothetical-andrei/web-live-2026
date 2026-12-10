# Lecture 09 — Routing, Forms and Full-Stack React

## Learning outcomes

By the end of this lecture, you should be able to compose nested routed components, restore list choices from URLs after reload, build a small persistence hook for browser preferences, manage form drafts and saving states, use confirmed API results, separate HTTP details into an adapter, and make direct links work through the production server.

## Follow one note from URL to saved data

Open a note at `/notes/42/edit`. The URL supplies the note ID. The component stores the text you are editing. The API response supplies the note actually saved by the server. Before any React code runs, the web server must deliver the application's HTML and JavaScript.

Keep those steps distinct. Typing does not save; starting a request does not confirm it; a route that works after a click may still fail on refresh. You will follow navigation, editing, saving, and direct page loading through concrete examples.

## URL state and client routing

### 1. Client routing changes the view without loading a new document

A **single-page application (SPA)** loads an initial document and updates its displayed view for in-app navigation. A **client router**, such as React Router, matches the browser location to components. The browser URL and history still exist: users can copy the URL, refresh, open it directly, or go Back.


`BrowserRouter` reads the route from the URL pathname; `HashRouter` reads it from the fragment after `#`. Both can render the same route tree, but the server receives different document paths. [The router comparison](examples/05b-router-types/) connects that choice to direct page loading.

### 2. URLs make states reproducible

A URL can be bookmarked, shared, refreshed, opened in a new tab, restored by history, and interpreted before React boots.

### 3. Path selects a screen

`/notes`, `/notes/new`, `/notes/:noteId`, and `/notes/:noteId/edit` represent distinct application states.

### 4. Read the resource ID from the matched path parameter

In `/notes/:noteId`, `:noteId` is a path parameter: the part of the path that varies. For `/notes/42?view=compact`, its value is `"42"`; the query parameter `view` has the separate value `"compact"`. Read the ID from the route rather than maintaining another selected-ID value that can disagree with the URL.

### 5. Compose routed screens inside a parent layout

A route tree describes component composition as well as URLs. A parent layout renders the shared heading and navigation, then `<Outlet />` renders the matched child. An index route is the default child at the parent's exact URL. Child paths are relative to their parent.

```jsx
<Route path="/notes" element={<NotesLayout />}>
  <Route index element={<List />} />
  <Route path=":noteId" element={<NoteLayout />}>
    <Route index element={<Overview />} />
    <Route path="history" element={<History />} />
  </Route>
</Route>
```

At `/notes/42/history`, NotesLayout contains NoteLayout, which contains History. Each layout needs its own Outlet. List and NoteLayout are alternative children of NotesLayout; Overview and History are alternative children of NoteLayout. They do not all render at once. The shared parent can also contain ordinary components, such as a toolbar or sidebar, alongside its Outlet. React Router chooses the routed child; ordinary JSX composes the rest of the screen.

### 6. Example — nested routed components

[nested routed components](examples/01-url-state-decoder/)

At `/notes/42/history`, both parent layouts surround the history content. The workspace heading remains visible when the routed child changes. A direct load of that URL reconstructs the component hierarchy; it does not restore arbitrary useState values after a document reload.

### 7. Example — paging, sorting and filtering after reload

[reloadable list state](examples/02-reloadable-list-state/)

At `/notes?filter=active&sort=title_desc&page=2`, the controls and results are derived from useSearchParams. Reloading or opening that URL in a new tab restores the same choices and rows for the same dataset. There is no second copy of page, sort or filter in useState that can disagree with the URL.

Follow this order: read and validate query values, filter the data, sort it, then select the page. Invalid values use safe defaults. A page beyond the available results displays the last valid page; the example leaves the entered URL unchanged. Changing filter or sort resets page to 1 and preserves the other query parameters. This prevents a filter change from leaving the user on a page that no longer exists.

Each explicit control change adds a history entry, so Back/Forward restores the previous choices. Links to note details carry the query, and the return link carries it back. Search parameters are not automatically preserved when a link changes the path; inspect the Link targets. React component state alone is lost on a full reload. URL parameters survive because the browser requests that URL again. localStorage can remember private preferences across visits, but is not included in a shared link; saved records still belong on the server. Unsaved form text does not belong in this list URL.

The example uses six fixed notes and filters/sorts them locally to isolate URL state. In a larger application, pass the same validated choices through the adapter to a paginated API. The URL restores the request choices, not a frozen copy of changing server data.

### 7a. Choose where state should live

Refreshing the document creates a new React component tree. A parent remaining mounted during client-side navigation can preserve its useState values, but a full reload or browser restart cannot rely on that component memory.

| Location | Useful for | After reload or reopening |
| --- | --- | --- |
| Component state | Current interaction and unsaved input | Recreated when the document loads |
| URL query | Shareable page, sort and filter choices | Restored when that URL is opened |
| localStorage | This browser's remembered preferences | Read again on the same origin, if still available |
| Server | Saved application records | Retrieved through the API |

Do not copy the same active value into all four places. Choose its owner and define how defaults are selected. If you combine URL state with remembered preferences, explicit URL choices should take priority so a shared link behaves predictably. Use remembered preferences only for missing choices, then fixed defaults. Example 02 uses only the URL; the companion below uses only browser storage to make the difference visible.

### 7b. Reuse persistence logic in a custom hook

A **custom hook** is a function named with the `use` prefix that calls React hooks to provide reusable behavior. Here the repeated behavior is: read an initial preference, hold it in React state, and save later changes. The component still decides which controls to show.

```js
const [preferences, setPreferences, listSaved] = useLocalStorage(
  preferencesKey, defaults, isPreferences
);
const [compact, setCompact, compactSaved] = useLocalStorage(
  compactKey, false, isBoolean
);
```

Call the hook at the top level of the component, not inside an event handler or condition. The two calls reuse the logic but own separate state, stored under different keys. They do not create shared application state. Updating compact mode does not reset the remembered filter or page. Using the same storage key in two components would not automatically synchronize their React state; this hook does not implement subscriptions.

### 7c. Follow initialization, rendering and persistence

Initialization and persistence in [`useLocalStorage.js`](examples/02b-local-storage-hook/src/useLocalStorage.js):

```js
const [value, setValue] = useState(
  () => readStoredValue(key, initialValue, isValid)
);
useEffect(() => {
  setIsPersistent(writeStoredValue(key, value));
}, [key, value]);
```

The lazy initializer reads and validates storage when this hook mounts. It does not write during rendering. The setter updates React state and causes the component to render with the new value. The effect then synchronizes that value to storage. The setter supports functional updates, such as `setCompact(previous => !previous)`. Keep update functions free of storage writes; React can call them more than once during development checks.

Keep the key fixed while this hook is mounted; changing it is outside this small hook's contract. This is a browser-rendered Vite example, not an implementation for server rendering and hydration. Each mount reads the saved value; it is not a live subscription to external changes. The effect also saves the fallback on the first mount if saved data is missing or invalid.

### 7d. Example — remember preferences after reopening

[localStorage and a custom hook](examples/02b-local-storage-hook/)

With filter Active, descending title order, page 2 and Compact list enabled, the results are HTTP and Forms. Reloading or reopening the browser at the same address restores the controls and results when this origin's storage is retained. Unlike example 02, the choices are not in the URL, so copying the address to another browser does not carry them.

In DevTools → Application → Local Storage, the versioned keys `lecture09:list:v1` and `lecture09:compact:v1` hold JSON strings. The list object contains filter, sort and page; the other key holds a boolean. Changing the filter or sort resets page to 1. Restoring list defaults leaves compact mode unchanged. With a page beyond the available results, the reused list selector displays the last valid page without rewriting the stored number.

### 7e. Treat saved preferences as fallible input

JSON parsing can fail, and valid JSON can have the wrong shape. The example validates each loaded value and falls back to defaults for malformed or outdated data. A versioned key makes the expected format explicit; a future version may migrate old data or start from defaults. Both accessing storage and writing can throw. The hook catches those failures and reports that changes now last only in memory, rather than breaking the form.

localStorage stores strings for one origin: scheme, host and port. Changing the Vite port creates a different storage area, which is why the demonstration uses a fixed port. Storage normally survives browser sessions, but users can clear it, private sessions clear it on closing, and browser policy can block it. It is not a backup or cross-device account store. sessionStorage has a shorter lifetime tied to the page session. Store small preferences here, not credentials or the only copy of important records. Writes are synchronous, so avoid large or frequent writes.

This hook does not synchronize open tabs or multiple hook instances using the same key. A fuller store would need explicit change subscriptions and a conflict policy. Those are separate concerns; Lecture 13 covers browser storage more broadly. The lifecycle is: load → validate → render → update state → save → remount and read again.

### 8. Use links for navigation and navigate after an action

React Router's `Link` renders a link that supports client-side navigation; `NavLink` can also indicate the active route. Users still get link behavior such as opening another tab. Use `navigate(...)` when code must change the route after an outcome, such as a successful save, rather than making a clickable `div` impersonate a link.

### 9. Choose between adding and replacing a history entry

A **push** adds an entry: navigating from list to detail to edit leaves those locations available to Back. **Replace** substitutes the current entry, for example replacing the completed form URL with the saved detail URL. `navigate(url, { replace: true })` changes history; it does not prevent duplicate HTTP submissions. You still need submission guards and any server-side duplicate-request rules.

### 10. Test the URL through a direct request

Open or refresh the detail URL directly. If it only works after clicking from the list, check two possible causes: the component may rely on data passed only during navigation, or the production server may not return the initial document for that path. These are separate client and server problems.

## Intermezzo 1 — URL and history


- What belongs in the URL, and what stays in the form?
- Why does a nested layout need an Outlet?
- How do URL choices and localStorage preferences differ?

[u09-i1-* — Retrieval questions](intermezzo.gift)

## Forms, confirmed server data, and adapters

### 11. A form draft is local intent

Controlled fields can update immediately without changing the confirmed resource. Create/edit routes determine target and mode; the form owns temporary values.

### 12. Follow the save operation through its states

1. Keep the user's unsaved values in the draft.
2. Validate them before sending a request.
3. Show saving and disable repeated submission while it is pending.
4. On success, use the returned resource and then navigate.
5. On failure, show an accessible error and retain the draft for correction or retry.

A **state machine** names these states and permitted changes between them; here it helps you avoid showing success before the server replies.

### 13. Navigate only after success

Do not clear a draft or change route merely because a request was started. Wait for confirmed identity and normalized data.

### 14. Example — form navigation policy

[form navigation policy](examples/03-form-navigation-policy/)

An empty title produces validation feedback and leaves the draft available for correction. A valid title leads to `navigate(..., { replace: true })` after a simulated save with a delay and fixed ID 42. No HTTP request is sent. Replacing the history entry changes Back navigation; it does not confirm a server write.

### 15. Display the resource returned by the server

You may submit a title with surrounding spaces while the server trims it and assigns a new ID. Use that returned note as the saved value, not a copy of your submitted draft. The server can also apply defaults, permissions, or updates from other clients, so local intent alone does not establish saved state.

### 16. Keep three values separate

Confirmed resources, local draft, and request status have different owners and lifetimes. Combining them produces invented successes and lost retry state.

### 17. Example — authoritative server state

[authoritative server state](examples/04-authoritative-server-state/)

Editing changes the local draft. Saving sends a request to the Express API; only its normalized response replaces the displayed saved note.

### 18. Loading, empty, success, and error differ

Initial loading has no confirmed data. Refresh loading may retain useful data. Empty is successful data, not failure.

### 19. Keep older responses from replacing newer data

Cancel older requests and check that only the current request can update state. A test adapter, cached result, or nearly completed operation may still return after cancellation.

### 20. Put HTTP details in an API adapter

An **adapter** gives the component operations such as `list`, `create`, and `update` while handling URLs, `fetch`, headers, statuses, and JSON itself. For a response envelope such as `{ data: note }`, it extracts `note` before returning. The UI can then handle notes and user interaction without repeating HTTP parsing in each component.

### 21. Example — HTTP adapter contract

[HTTP adapter contract](examples/05-http-adapter-contract/)

The React UI loads the list through `api.list()` and opens a note through `api.get(id)`. Its controls and rendering use note data; URL construction, fetch, JSON parsing and HTTP status interpretation stay in the adapter.

```text
React component → api.get(id) → encoded HTTP request → Express
React component ← note or adapter error ← JSON response ← Express
```

The ID `a/b` is encoded by the adapter. The missing-note button demonstrates a real 404 converted into an adapter error and then a user-facing message. List and detail views have separate loading and error states; an empty list is a successful result. Old responses cannot replace the current selection because each effect cancels its request and checks whether it is still active.

### 22. Test the component and adapter separately

Pass the component a fake adapter whose promises you control to check loading, errors, and out-of-order replies. Then run the real adapter against an Express server on a local loopback address to check paths, headers, JSON, and statuses. The two tests answer different questions; neither replaces checking the assembled application.

## Intermezzo 2 — forms and server state


- Which values can change before the server confirms a save?
- What should remain after a failed save?
- Do two calls to a custom hook share React state?

[u09-i2-* — Retrieval questions](intermezzo.gift)

## Full-stack organization and deep links

### 23. Keep client and server boundaries explicit

```text
client/  React routes, components, adapter, styles
server/  Express application and process entry
tests/   UI-boundary and loopback checks
```

Shared commands can coordinate them without merging responsibilities.

### 24. A Vite proxy is development convenience

Proxying `/api` during development does not define production hosting. A production build is static files that some server/platform must deliver.

### 25. Build success answers one question

A successful build shows that the tools can generate application files. Tests with a fake adapter check UI logic; requests to a local server check API integration; a browser check shows whether the assembled application renders and works.

### 26. Direct deep links encounter two routers

```text
GET /notes/42
→ production server returns document
→ bundle loads
→ React Router matches detail route
```

In-app clicks can hide a broken first step.

### 26a. BrowserRouter and HashRouter change what reaches the server

| Router | Detail URL | Document path sent to the server |
| --- | --- | --- |
| BrowserRouter, hosted below /browser | /browser/notes/42 | /browser/notes/42 |
| HashRouter, hosted below /hash | /hash/#/notes/42 | /hash/ |

The browser does not send URL fragments in HTTP requests. With HashRouter, React reads /notes/42 from the fragment after the document loads. With BrowserRouter, the hosting server must be able to deliver the application document for /browser/notes/42. The /browser prefix is configured as basename; the route tree itself still uses /notes/:noteId.

HashRouter can work on a static host without navigation rewrite rules because the document path stays the same. It still needs accessible HTML and JavaScript. It does not fix API failures or missing assets. BrowserRouter provides path-based URLs when hosting can support their direct loading. MemoryRouter keeps locations in memory for uses such as tests; it does not provide a reloadable browser URL.

### 26b. Example — the same UI with two router types

[BrowserRouter and HashRouter](examples/05b-router-types/)

Both entry pages render the same components, Links and Routes. Only the router wrapper differs:

```jsx
<BrowserRouter basename="/browser"><App /></BrowserRouter>
// In the separate hash entry:
<HashRouter><App /></HashRouter>
```

On the built static-only server, following a Link reaches note 42 in both versions. Refreshing /browser/notes/42 returns 404 because no file exists at that path; refreshing /hash/#/notes/42 still loads the detail screen. The server receives /hash/, without the fragment. Enabling the browser navigation fallback makes the BrowserRouter refresh work too.

The difference appears in the document request, not just the address bar. A development server can hide missing production fallback rules. Example 06 explains how that fallback can return the document without masking missing assets or API responses.

### 27. Choose the server response in a deliberate order

A **deep link** is a URL into the application, such as a note detail page. A **SPA fallback** sends the app's `index.html` for a navigation path that has no file of its own. In the production example, decide in this order:

1. Handle API routes, including their API not-found response.
2. Serve a real static file if it exists.
3. For an otherwise unhandled eligible HTML `GET`/`HEAD` navigation, send `index.html`.
4. Return a normal missing-resource response for other requests.

Use the request's method, path, and accepted representation to decide eligibility. Do not turn every missing script or API call into a successful HTML response.

### 28. Missing assets must remain missing

Returning `200 text/html` for `/assets/missing.js` turns a clear 404 into a distant JavaScript syntax error and corrupts cache semantics.

### 29. API misses must remain API responses

Unknown `/api` routes, mutations, and JSON clients must not receive the SPA document.

### 30. Example — SPA fallback matrix

[SPA fallback matrix](examples/06-spa-fallback-matrix/)

An HTML deep link receives the app document. A missing script, unknown API route and JSON request retain their appropriate missing-resource responses.

### 31. Server fallback and client catch-all differ

The server fallback delivers the app document. The client catch-all renders an in-app not-found view after React starts.

### 32. Test production-style delivery

Build, serve through the intended fallback stack, directly request a detail URL, then test missing assets, API misses, mutations, and JSON Accept headers.

## Intermezzo 3 — deep-link delivery


- Why must missing scripts and API routes keep their own responses?
- How does server fallback differ from a client catch-all?
- What document path reaches the server for a HashRouter detail URL?

[u09-i3-* — Retrieval questions](intermezzo.gift)

## Synthesis

```text
URL identity → server document delivery → client route match
→ local draft/event → adapter request → confirmed server result
→ state update → navigation/history decision
```

For each step, identify the function that runs and the result you can check.

## Common failure modes

- Local booleans replacing URL state.
- Mirroring route IDs in state.
- Body identity overriding path identity.
- Navigating before confirmation.
- Erasing retryable drafts on failure.
- Replacing confirmed data with every refresh spinner.
- Assuming abort prevents stale settlement.
- Fetch/status/path details inside components.
- Treating the Vite proxy as production hosting.
- Universal index fallback for assets and APIs.
- Testing only in-app clicks.

## Relation to the tutorial

Routed Notes makes URL state canonical. Full-stack CRUD isolates the adapter and authoritative server state. Deep-Link Failure Repair implements a narrow production fallback after comparing preserved failure modes.

## AI-assisted development considerations

Require routes, state owners, adapter contract, history semantics, failure states, and direct-navigation checks before editing. Review for duplicated identity, non-semantic navigation, optimistic invention, broad effects, stale publication, HTTP leakage into UI, and universal fallback rules.

## References

- React Router, React controlled-input/effect, Express static/fallback, and Vite production documentation.

- [React Router: BrowserRouter](https://reactrouter.com/api/declarative-routers/BrowserRouter)
- [React Router: HashRouter](https://reactrouter.com/api/declarative-routers/HashRouter)
