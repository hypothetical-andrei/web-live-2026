# Optional companion 02b — localStorage and a custom hook

## Concept demonstrated

Use a small useLocalStorage hook to initialize React state from saved JSON and persist changes with an effect. List preferences and compact mode use the same hook with separate keys and independent state.

## Why this example is in the lecture

Example 02 restores shareable choices from a URL. This companion remembers preferences even when you reopen a bare address in the same browser. It also demonstrates extracting stateful behavior into a hook without moving the presentation into that hook. It is a seventh physical demonstrator, an explicitly requested optional comparison alongside six core examples.

## Run / inspect

```bash
npm ci
npm test
npm run build
npm run dev -- --port 5173 --strictPort
```

Keep the origin unchanged when reopening the page. Stop an existing server on port 5173 first; strictPort prevents Vite silently switching storage origins.

## What to observe

1. Select Active, Title descending, page 2 and Compact list. HTTP and Forms should appear.
2. Reload. Close the browser completely, reopen it and visit the same address with the same browser profile. When storage is retained, controls and results return.
3. Inspect DevTools → Application → Local Storage: lecture09:list:v1 stores a JSON object; lecture09:compact:v1 stores a JSON boolean.
4. Change filter or sort: page resets to 1. Restore list defaults: compact mode stays unchanged.
5. Replace the stored list value with malformed JSON or an object with an invalid filter, then reload. Defaults are used and the effect saves them.
6. If storage access or writing is blocked, a status message explains that changes last only in memory; the controls still work.

## Explanation and limits

Follow storage.js (guarded parsing, validation and writing), useLocalStorage.js (lazy initialization, React state and effect), then app.jsx (two independent hook calls and functional updates). Keep each key fixed during a mount. Only startup values are validated; component setters must keep values valid. The effect writes the initial/default value too. Reset stores defaults; it does not delete the key. Page bounds are handled by the reused list selector without rewriting an out-of-range stored page.

There is no URL preference handling in this companion. A shared URL does not carry localStorage data. If both mechanisms are combined later, give explicit URL choices priority, then remembered preferences, then defaults. This is a small browser-only hook, without server-rendering/hydration support or subscriptions across tabs or hook instances. Storage is synchronous, scoped to scheme/host/port, and can be cleared or unavailable. sessionStorage lasts for a page session; localStorage normally spans browser sessions. Do not store credentials or treat preferences as a backup of server records.

## Variations

Add a persisted rows-per-page preference and reset page when it changes. Keep the storage format validated. Explain why changing the stored structure may need a new key version. Explain why two hook calls do not create one shared state variable.

## Validation

On 2026-11-24, clean offline npm ci, three Node checks and the Vite production build passed on Node 24.5.0 in both locales. Node checks cover restored results, independent keys, missing/malformed/outdated data, blocked access and failed writes. Real headless Chrome checks exercised the rendered hook: control changes, reload, full browser exit/relaunch with the same temporary profile, independent values, reset, malformed data and blocked storage. The browser check used a temporary authoring harness; npm test runs the committed Node checks. The interactive reproduction steps above remain available without that harness.
