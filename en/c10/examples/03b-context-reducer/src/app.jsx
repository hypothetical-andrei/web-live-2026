// List and summary share the provider's reducer without passing state through props.
// The unread-only display choice stays local to the list; reset changes shared data only.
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
      <h1>Reducer state through Context</h1>
      <p id="summary" role="status">
        Unread: {selectUnreadCount(state)} / {state.items.length}
      </p>
      <button
        id="reset"
        onClick={() => dispatch({ type: "notifications/reset" })}
      >
        Reset notifications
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
      <h2>Notifications</h2>
      <label>
        <input
          id="unread-only"
          type="checkbox"
          checked={unreadOnly}
          onChange={(event) => setUnreadOnly(event.target.checked)}
        />{" "}
        Show unread only
      </label>
      <ul>
        {visible.map((item) => (
          <li key={item.id} data-id={item.id}>
            {item.message}: {item.read ? "read" : "unread"}{" "}
            <button
              disabled={item.read}
              onClick={() =>
                dispatch({ type: "notification/read", payload: item.id })
              }
            >
              Mark read
            </button>
          </li>
        ))}
      </ul>
      {visible.length === 0 && <p>No unread notifications.</p>}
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
