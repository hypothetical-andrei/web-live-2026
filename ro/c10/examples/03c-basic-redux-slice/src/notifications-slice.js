// OBIECTIV: definiți explicit schimbările de stare înainte de a folosi reducerii adaptorului de entități.
// Urmăriți payload → modificarea draft-ului Immer → stare nouă imuabilă; createSlice generează creatorii de acțiuni.
import { createSlice } from "@reduxjs/toolkit";
export function createInitialState() {
  return {
    items: [
      { id: "n1", message: "Build reușit", read: false },
      { id: "n2", message: "Revizuire pregătită", read: false },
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
