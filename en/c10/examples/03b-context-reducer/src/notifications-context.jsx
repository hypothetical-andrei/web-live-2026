// The provider owns one reducer instance. Context distributes state and dispatch separately.
// Custom hooks enforce the provider boundary; they do not create new reducer state.
import { createContext, useContext, useReducer } from "react";
import { createInitialState, notificationsReducer } from "./notifications.js";
const NotificationsStateContext = createContext(null);
const NotificationsDispatchContext = createContext(null);

export function NotificationsProvider({ children }) {
  const [state, dispatch] = useReducer(
    notificationsReducer,
    undefined,
    createInitialState,
  );
  return (
    <NotificationsStateContext value={state}>
      <NotificationsDispatchContext value={dispatch}>
        {children}
      </NotificationsDispatchContext>
    </NotificationsStateContext>
  );
}
export function useNotifications() {
  const state = useContext(NotificationsStateContext);
  if (state === null) throw new Error("NotificationsProvider is required");
  return state;
}
export function useNotificationsDispatch() {
  const dispatch = useContext(NotificationsDispatchContext);
  if (dispatch === null) throw new Error("NotificationsProvider is required");
  return dispatch;
}
