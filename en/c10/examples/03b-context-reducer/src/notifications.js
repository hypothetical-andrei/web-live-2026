// State changes are pure and event-driven; unread count is derived, never stored.
export function createInitialState() {
  return {
    items: [
      { id: "n1", message: "Build passed", read: false },
      { id: "n2", message: "Review ready", read: false },
    ],
  };
}
export function notificationsReducer(state, action) {
  switch (action.type) {
    case "notification/read": {
      const note = state.items.find((item) => item.id === action.payload);
      if (!note || note.read) return state;
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload ? { ...item, read: true } : item,
        ),
      };
    }
    case "notifications/reset":
      return createInitialState();
    default:
      return state;
  }
}
export const selectUnreadCount = (state) =>
  state.items.filter((item) => !item.read).length;
