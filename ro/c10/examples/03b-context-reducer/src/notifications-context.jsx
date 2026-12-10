// Provider-ul păstrează o instanță de reducer. Context transmite separat starea și dispatch.
// Hook-urile verifică prezența provider-ului; nu creează o altă stare a reducer-ului.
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
  if (state === null) throw new Error("Este necesar NotificationsProvider");
  return state;
}
export function useNotificationsDispatch() {
  const dispatch = useContext(NotificationsDispatchContext);
  if (dispatch === null) throw new Error("Este necesar NotificationsProvider");
  return dispatch;
}
