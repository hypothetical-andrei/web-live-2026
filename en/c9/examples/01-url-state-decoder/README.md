# Nested routed components

## Concept demonstrated

Compose shared parent layouts and routed children with nested Route, index routes and Outlet.

## Run / inspect

```bash
npm ci
npm test
npm run build
npm run dev
```

## What to observe

Visit /notes, /notes/42 and /notes/42/history. Both parent layouts surround history; overview and history are alternative children. Reload the nested URL directly.

## Explanation and limits

Every layout with routed children renders an Outlet. Normal components can sit alongside it; one matched child occupies each Outlet. Route reconstruction after reload does not preserve arbitrary useState.

## Validation

Clean installs, automated checks and production builds passed on Node 24.5.0. Tests render fresh MemoryRouter instances to check route composition and URL reconstruction; list helper checks cover validation, ordering, page bounds and resets. A real browser refresh and Back/Forward remain the manual checks above.
