# Deliberately vulnerable ZAP target

## Concept demonstrated

A scanner can find a real reflected-XSS boundary and missing defense-in-depth headers in a disposable local application. A safe comparison shows the relevant repair.

## Why this example is in the lecture

Security tooling needs an observable finding. This target is separate from the audit trail: scanning discovers issues; logging records application processing.

## What to observe

The SPA fetches the public cat list from `/api/cats`. Its discoverable link/form opens `/preview?name=Luna`. That route deliberately inserts `name` directly into an HTML text context. `/preview-safe` encodes the same value and adds defensive headers. A length limit does not fix HTML injection.

## Run / inspect

```bash
npm ci
npm start
```

Open http://127.0.0.1:4307. This server binds only to loopback and uses synthetic data. It is intentionally vulnerable: keep it local and do not enter real information. `PORT` can select another local port; update ZAP scope accordingly. Run `npm test` in another terminal.

[ZAP walkthrough](zap-review.md) gives the proxy, scope, scan and comparison steps. No login is needed because this target deliberately exposes a public registry and preview; the protected API examples remain separate.

## Explanation

`preview-router.mjs` contains the explicit vulnerable/fixed pair. The unsafe branch interpolates raw query input into the HTML body; the safe branch encodes it. `api-router.mjs` supplies a public REST resource, and `public/client.js` renders its JSON through textContent. ZAP can discover the preview through ordinary links and a GET form without completing a complex authentication flow.

For a harmless local proof, set `name` to `<script>document.body.dataset.zapProof="executed"</script>`. On the vulnerable page, the browser sets that marker. On the safe page, the same string is displayed as text and does not execute. There is no exfiltration endpoint or real user data. The vulnerable response deliberately lacks CSP and an anti-framing header; those passive findings supplement, rather than replace, the active XSS finding.

Expected ZAP findings include [reflected XSS, 40012](https://www.zaproxy.org/docs/alerts/40012/) and [missing anti-clickjacking protection, 10020](https://www.zaproxy.org/docs/alerts/10020/). Rules/add-ons and versions affect the exact report. The safe route is a focused comparison, not a claim that the entire lab has been repaired. Preserve the intentional vulnerability while studying the scanner; the tutorial’s separate Security Audit remains the repair exercise.

## Variations

Compare vulnerable and safe responses for the identical input. Classify which alert demonstrates script execution and which reports a missing defense. Explain why a clean scan cannot prove resource-ownership policy.

## Validation

`npm test` proves the intended reflection, encoded comparison, header differences, discoverable routes and ordinary REST behavior. Chrome verifies actual harmless script execution on the vulnerable route and text-only rendering on the safe one. Scanner evidence is recorded in [validation](../../../validation.md).
