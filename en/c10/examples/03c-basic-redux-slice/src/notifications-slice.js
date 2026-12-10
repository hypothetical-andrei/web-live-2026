// GOAL: write the state transitions ourselves before introducing entity-adapter reducers.
// Follow payload → Immer draft update → immutable next state; createSlice generates action creators.
import { createSlice } from "@reduxjs/toolkit";
export function createInitialState() {
  return {
    items: [
      { id: "n1", message: "Build succeeded", read: false },
      { id: "n2", message: "Review ready", read: false },
    ],
  };
}
export const notificationsSlice = createSlice({
  name: "notifications",
  initialState: createInitialState(),
  reducers: {
    added(state, action) {
      state.items.push(action.payload);
    },
    read(state, action) {
      const item = state.items.find((item) => item.id === action.payload);
      if (item) item.read = true;
    },
    reset() {
      return createInitialState();
    },
  },
});
