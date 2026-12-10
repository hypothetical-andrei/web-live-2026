# Deeper understanding — Lecture 10 — Client State and Frontend Architecture

Use these readings after the lecture to revisit its concepts in more depth.

- [Redux: Normalizing state shape](https://redux.js.org/usage/structuring-reducers/normalizing-state-shape) — separate entity identity from ordered or filtered views.
- [Redux: Deriving data with selectors](https://redux.js.org/usage/deriving-data-selectors) — create read boundaries and apply memoization only where useful.


- [Redux Toolkit: createAsyncThunk](https://redux.js.org/toolkit/api/createAsyncThunk) — follow pending/fulfilled/rejected, rejectWithValue, unwrap and cancellation.
- [Redux middleware](https://redux.js.org/understanding/history-and-design/middleware) — trace next(action), dispatch and return values.
- [Fetch error handling](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch) — separate received HTTP errors from rejected fetch operations.
- [Promise.allSettled](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled) — examine per-request outcomes before deciding partial-result policy.

- [Redux Toolkit matching utilities](https://redux.js.org/toolkit/api/matching-utilities) — match async lifecycle actions without coupling middleware to one thunk.
