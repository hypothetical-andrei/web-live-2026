# Generated Web Security Audit

## Your task

Repair the supplied security checks for origins, CSRF, database queries, rendered profile data, and secrets. Check that the supplied attacks fail while legitimate requests still work.

Change only `src/security-boundary.js`. Read [the specification](../spec.md) for the exact requirements.

## Run and inspect

If a command starts a development server, leave it running and use another terminal for tests. Stop the server with Ctrl+C when finished.

This deliberately bounded profile application contrasts preserved insecure evidence with a repaired request/rendering boundary. It is a teaching example, not production security certification.

```sh
npm install
APP_SESSION_SECRET=development-only-secret-with-32-bytes APP_TRUSTED_ORIGINS=http://127.0.0.1:3000 npm start
npm test
```

The server defaults to port `3000`. Only `src/security-boundary.js` is the exercise responsibility; `evidence/` is never imported by the application.

## Checks before and after your changes

The `student/` version is deliberately incomplete. Some checks fail until you implement the task; consult the specification for the expected starting state. In the completed version, the required checks should pass. Run tests in a separate terminal while a development server is running.

Start with `npm run test:baseline` to check the supplied infrastructure. `npm run test:objective` checks the work you implement; its initial failures are expected. After implementation, run `npm test` and the browser/build/integration checks required by the specification.

## Use the supplied browser client

Use the documented development configuration with `APP_TRUSTED_ORIGINS=http://127.0.0.1:3000`, then open that exact URL. If you change `PORT`, update the configured origin and browser URL together. Serve the page from the backend rather than opening the HTML file directly. Run projects one at a time on the default port or choose different ports.

Search profiles, edit the biography, and compare the supplied Bearer and cookie fixtures. In cookie mode, omit the CSRF header and then include it. Preview the rendered profile and inspect its HTML response. The preview iframe is sandboxed so intentionally unsafe starter markup cannot execute scripts in the client. The fixed cookie and CSRF values are supplied audit fixtures, not a login implementation. Browser-controlled Origin headers cannot be forged from this page; keep using the separate exploit traces for the origin/CORS cases.

The complete client is in `public/` and is supplied unchanged in both versions. Keep it unchanged while doing the middleware/coordinator/lifecycle exercise. The response log shows real statuses and errors, including the starter’s intended failures. It does not substitute a working implementation for missing student code.
