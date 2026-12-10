// Lista și rezumatul folosesc reducer-ul provider-ului fără transmiterea stării prin props.
// Filtrul de afișare rămâne local listei; resetarea schimbă doar datele comune.
import { useState } from "react";
import {
  NotificationsProvider,
  useNotifications,
  useNotificationsDispatch,
} from "./notifications-context.jsx";
import { selectUnreadCount } from "./notifications.js";
function Summary() {
  const state = useNotifications();
  const dispatch = useNotificationsDispatch();
  return (
    <header>
      <h1>Stare cu reducer transmisă prin Context</h1>
      <p id="summary" role="status">
        Necitite: {selectUnreadCount(state)} / {state.items.length}
      </p>
      <button
        id="reset"
        onClick={() => dispatch({ type: "notifications/reset" })}
      >
        Resetați notificările
      </button>
    </header>
  );
}
function NotificationList() {
  const state = useNotifications();
  const dispatch = useNotificationsDispatch();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const visible = state.items.filter((item) => !unreadOnly || !item.read);
  return (
    <section>
      <h2>Notificări</h2>
      <label>
        <input
          id="unread-only"
          type="checkbox"
          checked={unreadOnly}
          onChange={(event) => setUnreadOnly(event.target.checked)}
        />{" "}
        Afișați doar notificările necitite
      </label>
      <ul>
        {visible.map((item) => (
          <li key={item.id} data-id={item.id}>
            {item.message}: {item.read ? "citită" : "necitită"}{" "}
            <button
              disabled={item.read}
              onClick={() =>
                dispatch({ type: "notification/read", payload: item.id })
              }
            >
              Marcați drept citită
            </button>
          </li>
        ))}
      </ul>
      {visible.length === 0 && <p>Nu există notificări necitite.</p>}
    </section>
  );
}
export function App() {
  return (
    <NotificationsProvider>
      <main>
        <Summary />
        <NotificationList />
      </main>
    </NotificationsProvider>
  );
}
