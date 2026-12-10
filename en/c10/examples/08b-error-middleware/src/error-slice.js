// Rendering state is separate from the middleware that decides how to report errors.
import { createSlice } from "@reduxjs/toolkit";
const errors = createSlice({
  name: "errors",
  initialState: { connectionProblem: false, featureError: null },
  reducers: {
    loadStarted: (state) => {
      state.featureError = null;
    },
    loadSucceeded: (state) => {
      state.connectionProblem = false;
      state.featureError = null;
    },
    connectionFailed: (state) => {
      state.connectionProblem = true;
      state.featureError = null;
    },
    requestFailed: (state, action) => {
      state.featureError = action.payload;
      if (["http", "protocol"].includes(action.payload.kind))
        state.connectionProblem = false;
    },
  },
});
export const errorActions = errors.actions;
export const errorReducer = errors.reducer;
