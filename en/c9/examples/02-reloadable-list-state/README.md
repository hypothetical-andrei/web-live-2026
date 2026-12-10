# Reloadable list state

## Concept demonstrated

Restore page, sort and filter from the URL instead of component memory.

## Run / inspect

```bash
npm ci
npm test
npm run build
npm run dev
```

## What to observe

Open /notes?filter=active&sort=title_desc&page=2. Expect HTTP then Forms, page 2 of 2. Reload, copy to a new tab, change controls, use Back/Forward and visit a detail then return. The query and controls remain aligned. Invalid options use defaults; an excessive page displays the last valid page without rewriting the URL.

## Explanation and limits

Filter and sort changes reset page 1 while preserving other query parameters. Detail and return links explicitly carry the query. Data is fixed and processed locally; a real paginated API should receive these choices. URL state restores choices, not a snapshot. No localStorage is needed.

## Validation

Clean installs, automated checks and production builds passed on Node 24.5.0. Tests render fresh MemoryRouter instances to check route composition and URL reconstruction; list helper checks cover validation, ordering, page bounds and resets. A real browser refresh and Back/Forward remain the manual checks above.
