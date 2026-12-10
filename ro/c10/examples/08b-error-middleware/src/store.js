// Injectați API-ul prin middleware-ul thunk; reducer-ele procesează doar acțiunile ciclului de viață.
// Orice rezultat, inclusiv o eroare, trebuie să aparțină cererii curente.
import {
  configureStore,
  createAsyncThunk,
  createSlice,
} from "@reduxjs/toolkit";
import { createApi, failure } from "./api.js";
import { createErrorReporter } from "./error-middleware.js";
import { errorReducer } from "./error-slice.js";
export const loadNotes = createAsyncThunk(
  "notes/load",
  async (scenario, { extra, signal, rejectWithValue }) => {
    try {
      return await extra.api.get("notes", scenario, { signal });
    } catch (error) {
      if (error.name === "AbortError") throw error;
      return rejectWithValue(failure(error));
    }
  },
);
const notes = createSlice({
  name: "notes",
  initialState: {
    items: [],
    status: "idle",
    currentRequestId: null,
  },
  reducers: {},
  extraReducers: (builder) =>
    builder
      .addCase(loadNotes.pending, (state, action) => {
        state.status = "loading";
        state.currentRequestId = action.meta.requestId;
      })
      .addCase(loadNotes.fulfilled, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return;
        state.items = action.payload;
        state.status = "succeeded";
      })
      .addCase(loadNotes.rejected, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return;
        state.status = action.meta.aborted ? "idle" : "failed";
      }),
});
export function createDemoStore(api = createApi()) {
  return configureStore({
    reducer: { notes: notes.reducer, errors: errorReducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ thunk: { extraArgument: { api } } }).concat(
        createErrorReporter(),
      ),
  });
}
