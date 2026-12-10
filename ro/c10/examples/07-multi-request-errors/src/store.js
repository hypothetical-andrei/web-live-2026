// Ambele strategii trimit două cereri GET. Atomic înseamnă actualizare comună în client, nu tranzacție în bază.
import {
  configureStore,
  createAsyncThunk,
  createSlice,
} from "@reduxjs/toolkit";
import { createApi, failure } from "./api.js";
export const loadDashboard = createAsyncThunk(
  "dashboard/load",
  async ({ scenario, policy }, { extra, signal, rejectWithValue }) => {
    const requests = [
      extra.api.get("profile", scenario, { signal }),
      extra.api.get("notices", scenario, { signal }),
    ];
    if (policy === "atomic") {
      try {
        const [profile, notices] = await Promise.all(requests);
        return { profile, notices, errors: {}, status: "succeeded" };
      } catch (error) {
        if (error.name === "AbortError") throw error;
        return rejectWithValue(failure(error));
      }
    }
    const results = await Promise.allSettled(requests);
    const payload = {
      profile: null,
      notices: null,
      errors: {},
      status: "succeeded",
    };
    ["profile", "notices"].forEach((key, index) => {
      if (results[index].status === "fulfilled")
        payload[key] = results[index].value;
      else payload.errors[key] = failure(results[index].reason);
    });
    const failed = Object.keys(payload.errors).length;
    payload.status =
      failed === 2 ? "failed" : failed === 1 ? "partial" : "succeeded";
    return payload;
  },
);
const dashboard = createSlice({
  name: "dashboard",
  initialState: {
    profile: null,
    notices: null,
    errors: {},
    error: null,
    status: "idle",
    currentRequestId: null,
  },
  reducers: {},
  extraReducers: (builder) =>
    builder
      .addCase(loadDashboard.pending, (state, action) => {
        state.status = "loading";
        state.errors = {};
        state.error = null;
        state.currentRequestId = action.meta.requestId;
      })
      .addCase(loadDashboard.fulfilled, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return;
        Object.assign(state, action.payload);
      })
      .addCase(loadDashboard.rejected, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return;
        state.status = action.meta.aborted ? "idle" : "failed";
        state.error = action.meta.aborted
          ? null
          : (action.payload ?? { kind: "unexpected", code: "unexpected" });
      }),
});
export function createDemoStore(api = createApi()) {
  return configureStore({
    reducer: { dashboard: dashboard.reducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ thunk: { extraArgument: { api } } }),
  });
}
