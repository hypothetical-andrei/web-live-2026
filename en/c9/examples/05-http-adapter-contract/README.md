# HTTP adapter with a React UI

## Concept demonstrated

The React component calls api.list() and api.get(id). The adapter builds URLs, encodes IDs, parses JSON, extracts data and converts unsuccessful HTTP responses into errors. The UI handles notes, loading and user-facing messages.

## Run / inspect

```bash
npm ci
npm test
npm run build
```

Start the Express API in one terminal:

```bash
npm run server
```

Start Vite in another terminal and open its displayed URL:

```bash
npm run dev
```

Vite forwards /api to the API on port 3001. npm start remains an alias for starting only the API; the UI is served by Vite. Stop other examples using port 3001 first.

## What to observe

- The list loads through api.list(); opening a note calls api.get(note.id).
- The note ID a/b reaches the API correctly because encoding happens inside the adapter.
- Open missing note displays a friendly error after the adapter rejects the actual 404 response. Open the valid note again to recover.
- Reload list retries the list request. An empty result is shown separately from loading and errors.
- Rapid changes of selection cannot allow an older response to replace the current selection. The effects abort old work and also check an active flag.

## Explanation and limits

Follow src/app.jsx → adapter.js → server.js, then the response back to the component. The component imports no endpoint strings, calls no fetch and parses no response envelopes. It recognizes the adapter's note_not_found error code to choose a message. App accepts an api prop so a controlled fake can test UI behavior independently. Keep the default adapter instance outside the component so effects do not restart on every render.

List and selected-note status are separate. Resetting data at the start of each request makes this small example's loading states explicit. The fixed one-note API is an adapter demonstration, not a CRUD application or persistent store. Vite's proxy is a development setup, not production hosting.

## Validation

On 2026-11-25, clean offline installation, the existing real-HTTP adapter test and the Vite production build passed on Node 24.5.0 in both locales. ESLint core/JSX/hooks checks and Prettier pass. Real Chrome checked rendered list/detail data and missing-note errors against the actual API. Controlled browser fetch outcomes checked loading, empty results, network failure/retry and an older response arriving after a newer selection. Those browser checks used a temporary authoring harness; npm test runs the committed adapter integration test.
