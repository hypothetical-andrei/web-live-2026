import {
  configureStore,
  createAsyncThunk,
  createSlice,
} from "@reduxjs/toolkit";
import { Provider, useDispatch, useSelector } from "react-redux";
import { createRoot } from "react-dom/client";
const load = createAsyncThunk("search/load", async ({ query, delay }) => {
  await new Promise((r) => setTimeout(r, delay));
  return [`Rezultat pentru ${query}`];
});
const slice = createSlice({
  name: "search",
  initialState: { items: [], status: "idle", currentRequestId: null },
  reducers: {},
  extraReducers: (builder) =>
    builder
      .addCase(load.pending, (state, action) => {
        state.status = "loading";
        state.currentRequestId = action.meta.requestId;
      })
      .addCase(load.fulfilled, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return;
        state.items = action.payload;
        state.status = "succeeded";
      }),
});
const store = configureStore({ reducer: { search: slice.reducer } });
function App() {
  const state = useSelector((s) => s.search);
  const dispatch = useDispatch();
  return (
    <main>
      <h1>Cea mai recentă cerere deține publicarea</h1>
      <button onClick={() => dispatch(load({ query: "slow", delay: 900 }))}>
        Pornește cererea lentă
      </button>
      <button onClick={() => dispatch(load({ query: "fast", delay: 200 }))}>
        Pornește cererea rapidă
      </button>
      <p>{state.status}</p>
      <ul>
        {state.items.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </main>
  );
}
createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <App />
  </Provider>,
);
