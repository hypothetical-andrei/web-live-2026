// OBIECTIV: conectați un slice simplu la React prin store, Provider și selector.
// Comparați actualizarea listei și a numărului cu Context din 03b și normalizarea din 04.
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
      <h1>Reduceri definiți explicit într-un slice</h1>
      <p>
        <output id="unread">{unread}</output> necitite
      </p>
      <button
        id="add"
        onClick={() =>
          dispatch(
            notificationsSlice.actions.added({
              id: crypto.randomUUID(),
              message: "Notificare nouă",
              read: false,
            }),
          )
        }
      >
        Adăugați o notificare
      </button>
      <button
        id="reset"
        onClick={() => dispatch(notificationsSlice.actions.reset())}
      >
        Resetați
      </button>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <button
              data-id={item.id}
              onClick={() => dispatch(notificationsSlice.actions.read(item.id))}
            >
              {item.message}: {item.read ? "citită" : "necitită"}
            </button>
          </li>
        ))}
      </ul>
      <p>
        Handler-ele trimit acțiuni; reducerii slice-ului modifică starea.
        Numărul notificărilor necitite este derivat.
      </p>
      <h2>Starea slice-ului</h2>
      <pre id="state">{JSON.stringify({ items }, null, 2)}</pre>
    </main>
  );
}
createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <App />
  </Provider>,
);
