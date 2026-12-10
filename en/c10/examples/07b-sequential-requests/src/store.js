// Three dependent awaits and one catch. The API operation supplies the specific error code.
import {
  configureStore,
  createAsyncThunk,
  createSlice,
} from "@reduxjs/toolkit";
import { createApi } from "./api.js";
export const loadRegistration = createAsyncThunk(
  "registration/load",
  async (scenario, { extra, rejectWithValue }) => {
    try {
      const participant = await extra.api.participant(scenario);
      const registration = await extra.api.registration(
        participant.id,
        scenario,
      );
      const session = await extra.api.session(registration.sessionId, scenario);
      return { participant, registration, session };
    } catch (error) {
      return rejectWithValue(error.code ?? "load_failed");
    }
  },
);
const registration = createSlice({
  name: "registration",
  initialState: { status: "idle", result: null, error: null },
  reducers: {},
  extraReducers: (builder) =>
    builder
      .addCase(loadRegistration.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      // Publish domain data once, only when every awaited operation succeeded.
      .addCase(loadRegistration.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.result = action.payload;
      })
      .addCase(loadRegistration.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "load_failed";
      }),
});
export const createDemoStore = (api = createApi()) =>
  configureStore({
    reducer: { registration: registration.reducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ thunk: { extraArgument: { api } } }),
  });
