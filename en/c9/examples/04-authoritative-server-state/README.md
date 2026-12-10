# Lecture Example — Authoritative Server State

## Concept demonstrated

Form input is local intent; fetched or confirmed resource data is authoritative server state. A request in flight is a third, separate concern.

## Why this example is in the lecture

A React form and a real Express API show the difference between editing a local draft and receiving a saved note over HTTP.

## What to observe

- Draft changes never mutate the current note.
- Starting a save changes status to saving.
- The confirmed response—not the submitted input—replaces the note.
- Failure preserves both prior server data and a retryable draft.

## Run / inspect

```bash
npm install
npm run server
npm run dev
npm run build
```

## Explanation

The component uses separate useState values for note, draft and status. Saving sends PATCH; only a successful response replaces the displayed saved note. Run the API and Vite in separate terminals. This small example does not fully handle network failures or stale responses.

## Variations

- Change the server-confirmed title to model normalization.
- Add a refresh result and decide whether it should overwrite the draft.

## Validation

Examples 01–03 are browser demonstrations; use npm run build to check the production build and inspect the listed behavior in the browser. There is no automated test script in this project.
