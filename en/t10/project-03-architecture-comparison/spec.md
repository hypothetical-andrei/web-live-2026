# Exercise Specification — Implement and Compare State Mechanisms

## Learning objective

Implement the same reading preferences with lifted React state and with Context plus a reducer. Compare the code needed to share those values between a toolbar and a reading summary.

## Starting context

You receive two panels with identical supplied controls and content. Both start with comfortable layout and 16px text. Each panel has its own state. A private reading-note draft belongs to the reading content and is already implemented. No earlier tutorial project must be completed first.

## Your task

Work in `student/`. Implement only:

- `src/state/useLiftedPreferences.js`: a Hook that owns preferences and returns them with the callbacks consumed by the supplied lifted-state components;
- `src/state/preferences-context.jsx`: the reducer, provider, and consumer Hook used by the supplied Context components.

Read the component imports and calls to understand each exported interface. Do not change the supplied presentation or tests.

## Required behavior

- Each mounted panel starts with `{ compact: false, fontSize: 16 }`.
- `toggleLayout()` switches layout; `setFontSize(value)` accepts the numeric values 16, 20, and 24. Other values leave state unchanged. `reset()` restores both defaults.
- The toolbar and reading summary immediately agree. The article receives the selected font size and layout through its supplied props.
- Implement lifted state using React state and callback props. Implement the other panel using `useReducer` and Context, with fresh state owned by each provider.
- Export `preferencesReducer(state, action)` with actions `layout/toggled`, `font/selected` (numeric `payload`), and `preferences/reset`. Unknown actions leave state unchanged. Transitions never mutate their input.
- Export `PreferencesProvider` and `usePreferences`. The Hook returns `{ preferences, toggleLayout, setFontSize, reset }` and throws a focused error when called outside its provider.
- Separate mounts and the two panels remain independent. No module-level mutable store, persistence, server, or additional dependency.
- Resetting preferences preserves the private reading-note draft. Keep that draft local; do not duplicate derived labels in shared state.

## Completion and checks

Run `npm ci`, `npm run test:baseline`, `npm run test:objective`, `npm run test:regression`, and `npm run build`. Run `npm run dev` and try both panels. Baseline and regression checks pass in the starter; objective checks initially fail. Completion means all checks pass and only the two state files differ from the starter.

Baseline checks cover the supplied shell and initial display. Objective checks cover both implementations' transitions, invalid input, reset, synchronized rendering, instance isolation, reducer immutability, and the missing-provider error. Regression checks protect the local draft and labelled controls.

## Compare your implementations

Write a short explanation: which component owns each value, which props carry it in the lifted version, and which components read Context in the other version? Which implementation is easier to follow at this size? If you move a summary farther down the tree, which files need to change? Base your answer on the code, not a numerical score or a claim that Context is always better.

## Codex task

> Read this specification and the supplied consumers. Implement only the two state modules. Preserve the tests and local note state. Run each check, explain any failures, and explain how the same update reaches the toolbar and summary in each version. I will inspect the diff and compare the implementations.

## Debugging / extension

Mount a second Context panel and change only its preferences. Explain why the first panel remains unchanged. Then trace why resetting preferences does not erase a reading note.

## Author-only derivation

Validate the reference first. Copy it to the starter and replace only the two state modules with inert exports preserving the initial display and import interfaces. Remove the reducer transitions, reactive updates, Context connection, and missing-provider guard. Preserve all consumers and tests.

## Out of scope

Redux, asynchronous data, persistence, architecture scoring, and performance benchmarks. This elaborates the approved Architecture Comparison exercise by making students build the two mechanisms they compare.

## Relationship between mechanisms

Local and lifted state differ in ownership. React reducers change how component-owned state is updated; Context changes how descendants access it. Redux reducers update a separate store. The project guide compares all four with the Redux example in Project 2.
