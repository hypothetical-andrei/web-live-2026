// GOAL: connect a basic slice to React through a store, Provider and selector.
// Compare the shared list/count updates with Context in 03b and normalization in 04.
import { configureStore } from "@reduxjs/toolkit";
import { Provider, useDispatch, useSelector } from "react-redux";
import { createRoot } from "react-dom/client";
import { notificationsSlice } from "./notifications-slice.js";
const store = configureStore({
  reducer: { notifications: notificationsSlice.reducer },
});
function App() {
  const items = useSelector((state) => state.notifications.items);
  const dispatch = useDispatch();
  const unread = items.filter((item) => !item.read).length;
  return (
    <main>
      <h1>Hand-written slice reducers</h1>
      <p>
        <output id="unread">{unread}</output> unread
      </p>
      <button
        id="add"
        onClick={() =>
          dispatch(
            notificationsSlice.actions.added({
              id: crypto.randomUUID(),
              message: "New notification",
              read: false,
            }),
          )
        }
      >
        Add notification
      </button>
      <button
        id="reset"
        onClick={() => dispatch(notificationsSlice.actions.reset())}
      >
        Reset
      </button>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <button
              data-id={item.id}
              onClick={() => dispatch(notificationsSlice.actions.read(item.id))}
            >
              {item.message}: {item.read ? "read" : "unread"}
            </button>
          </li>
        ))}
      </ul>
      <p>
        The handlers dispatch actions; the slice reducers update state. The
        unread count is derived.
      </p>
      <h2>Slice state</h2>
      <pre id="state">{JSON.stringify({ items }, null, 2)}</pre>
    </main>
  );
}
createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <App />
  </Provider>,
);
