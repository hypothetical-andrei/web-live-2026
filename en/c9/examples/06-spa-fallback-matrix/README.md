# Lecture Example — SPA Fallback Matrix

## Concept demonstrated

An SPA fallback is a narrow server routing policy, not “return `index.html` for every miss.”

## Why this example is in the lecture

A real Express server shows which requests receive the app document and which retain a 404 response.

## What to observe

- HTML `GET` and `HEAD` deep links are eligible.
- API paths, extension-like asset paths, mutations, and non-HTML clients are not.
- Eligibility is evaluated only after a real static file has had a chance to match.

## Run / inspect

```bash
npm install
npm test
npm start
```

## Explanation

The Express middleware handles API paths and static files before considering an HTML navigation fallback. Missing-resource handling comes last. The included document is a small static demonstrator, not a built React application.

## Variations

- Remove the extension check and explain the resulting missing-script `200 text/html` response.
- Add an explicit `/downloads/report` policy if extensionless downloads exist.

## Validation

npm test sends real HTTP requests for an HTML deep link, missing script, unknown API route and JSON request. It checks document delivery for the first case and 404 for the others.
