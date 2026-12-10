# Lecture Example — Form navigation policy

## Concept demonstrated

Keep the draft and saving status local, and navigate after a successful save. This example simulates saving with a delay and fixed ID 42; it does not call an API.

## Why this example is in the lecture

A React Router form demonstrates validation, retaining an invalid draft, disabling submission during the delay, and replacing the form history entry after the simulated save.

## What to observe

- Submit changes only the in-flight status.
- Failure preserves the draft and does not navigate.
- Confirmation uses the returned identity/title and replaces the form history entry.

## Run / inspect

```bash
npm install
npm run dev
npm run build
```

## Validation

Examples 01–03 are browser demonstrations; use npm run build to check the production build and inspect the listed behavior in the browser. There is no automated test script in this project.
