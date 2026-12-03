# Shared Workshop State

## Your task

Share workshop selection through the supplied Context and reducer. Keep form drafts local, calculate derived values from existing state, and keep separate providers independent.

Change only `src/state/workshop-state.jsx`. Read [the specification](../spec.md) for the exact requirements.

## Run and inspect

If a command starts a development server, leave it running and use another terminal for tests. Stop the server with Ctrl+C when finished.

This project contrasts preserved prop drilling with a Context + reducer boundary that owns only track and saved-session IDs. Search and disclosure remain local.

```sh
npm install
npm test
npm run build
npm run dev
```

## Checks before and after your changes

The `student/` version is deliberately incomplete. Some checks fail until you implement the task; consult the specification for the expected starting state. In the completed version, the required checks should pass. Run tests in a separate terminal while a development server is running.

Start with `npm run test:baseline` to check the supplied infrastructure. `npm run test:objective` checks the work you implement; its initial failures are expected. After implementation, run `npm test` and the browser/build/integration checks required by the specification.
