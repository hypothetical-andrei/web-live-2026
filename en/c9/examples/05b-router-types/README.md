# Optional companion 05b — BrowserRouter and HashRouter

## Concept demonstrated

The same React route tree runs inside BrowserRouter or HashRouter. The URL format changes which path reaches the server when a detail page is opened directly or refreshed.

## Run / inspect

```bash
npm ci
npm test
npm start
```

npm test builds both entry pages and runs HTTP checks. npm start serves the built files on port 3002 with no SPA fallback. Open http://localhost:3002/browser/ and http://localhost:3002/hash/. Use this built Express server for the comparison; development-server fallback behavior can hide the difference.

## What to observe

1. In the BrowserRouter entry, open note 42. The URL becomes /browser/notes/42 and React displays the detail screen. Refresh: the static-only server returns 404 because that file does not exist.
2. In the HashRouter entry, open note 42. The URL becomes /hash/#/notes/42. Refresh: the detail screen remains, because the server serves /hash/ and React reads the fragment.
3. In DevTools → Network, inspect the document request, not just the address bar. The server log shows the requested path too. The hash fragment is never included in that request.
4. Stop the server, then enable the BrowserRouter fallback:

```bash
npm run start:fallback
```

Opening or refreshing /browser/notes/42 now loads the same React detail screen. Missing scripts, JSON requests and POST requests still receive 404. The HashRouter version continues to work unchanged.

## Explanation and limits

src/app.jsx contains the shared Links, Routes, parameters and displayed router/document paths. src/browser.jsx wraps it in BrowserRouter with basename /browser because that entry is hosted below /browser/. src/hash.jsx uses HashRouter. The /hash/ prefix identifies the HTML directory, while #/notes/42 identifies the client route.

BrowserRouter uses browser history and pathname-based URLs. HashRouter keeps the route after #, which the browser does not send in HTTP requests. Hash routing can suit static hosts where rewrite rules cannot be configured. It still needs a valid document entry and accessible JavaScript files; it does not repair missing assets or API failures. Browser routing supports path-based URLs when hosting can return the document for those navigation paths.

The server's optional fallback is deliberately restricted to browser navigation paths and HTML requests after static files have been checked. Example 06 develops the broader API/static/fallback response policy. Both router variants use a single Router wrapper; do not nest BrowserRouter inside HashRouter to switch modes. MemoryRouter is useful for tests without a browser URL and is not another hosting fix.

## Variations

Predict what Express receives for /hash/#/notes/42?sort=title_asc, and compare that with /browser/notes/42?sort=title_asc. In the hash version, the route query is inside the fragment too. Explain why refreshing a detail page tests more than following a Link within the already-loaded app.

## Validation

On 2026-11-25, clean offline npm ci, the production build and two Node HTTP tests passed on Node 24.5.0 in both locales. Tests cover both entries, detail requests with and without fallback, fragment-free request paths, missing assets, JSON requests and POST. Real Chrome checks additionally exercised Link navigation and detail-page refresh for both router types under both server modes, verified the same route content and recorded server request paths. Browser checks used a temporary authoring harness; npm test runs the committed build/HTTP checks.
