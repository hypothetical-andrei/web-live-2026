# Implement and Compare State Mechanisms

Implement the same reading preferences twice: with `useState` in a shared parent, and with React `useReducer` plus Context. The supplied panels have the same controls and content. Read [the specification](../spec.md).

Change only `src/state/useLiftedPreferences.js` and `src/state/preferences-context.jsx`. The supplied components already call their exports. Trace those calls before you edit.

## How the mechanisms relate

| Mechanism | Where the state lives | How other components use it |
| --- | --- | --- |
| Local `useState` | The component that calls the Hook | The reading note stays inside `ReadingContent`. |
| Lifted `useState` | A shared parent, through its custom Hook | The parent passes preferences and callbacks through props. |
| React `useReducer` | The component that calls the Hook | Dispatch requests a transition; descendants can receive state and dispatch through props or Context. |
| Redux reducers (Project 2) | A Redux store created outside the components | Components select store values and dispatch actions through React Redux. |

A reducer calculates the next state from the current state and an action. It does not make state global. Context supplies values to descendants without forwarding props through every intermediate component; it can carry state managed by either `useState` or `useReducer`. A custom Hook organizes code; its state still belongs to the component calling it. Separate Hook calls do not automatically share state.

## Run and check

Use Node.js LTS. Install with `npm ci`, then run `npm run dev`. Keep the server in its terminal and run checks in another terminal:

```sh
npm run test:baseline
npm run test:objective
npm run test:regression
npm run build
```

In the starter, the baseline and regression checks pass. Nine objective checks fail because both preference mechanisms are incomplete. The panels render their defaults and notes remain editable. In the completed reference, all 12 checks pass.

## Inspect your result

Change the layout and text size, then reset. Check that each toolbar, article, and summary agree, that the other panel is unchanged, and that a typed note survives reset. Inspect the two-file diff.

Ask Codex for one mechanism at a time, inspect its changes, and run the checks yourself. Ask it to explain which mounted component owns each state value and how an update reaches each consumer.

## Compare the code

Trace a layout change in both panels. List the props forwarded by `LiftedPreferences` and `Reader`, then the Context reads in `Toolbar`, `Content`, and `Summary`. Explain which version you find simpler for this tree and what changes if a summary moves deeper into it. Finally compare React dispatch with the Redux dispatch and selectors in Project 2: what owns the state in each case? You do not need to finish Project 2 to implement this project.

Mount a second Context panel and verify its independence. Explain why resetting shared preferences leaves the local note intact. Do not infer rendering performance from code size or assume that greater prop distance automatically requires Redux.
