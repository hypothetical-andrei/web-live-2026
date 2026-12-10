// Middleware-ul afișează acțiunile Redux obișnuite; reducer-ele schimbă în continuare starea.
import { configureStore, createSlice } from "@reduxjs/toolkit";
import { createActionLogger } from "./logger-middleware.js";
const counter = createSlice({
  name: "counter",
  initialState: { value: 0 },
  reducers: {
    incremented: (state) => {
      state.value += 1;
    },
    reset: (state) => {
      state.value = 0;
    },
  },
});
export const counterActions = counter.actions;
export const createDemoStore = (log = console.log) =>
  configureStore({
    reducer: { counter: counter.reducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(createActionLogger(log)),
  });
