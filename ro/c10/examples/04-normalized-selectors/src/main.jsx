import {
  configureStore,
  createEntityAdapter,
  createSlice,
} from "@reduxjs/toolkit";
import { Provider, useDispatch, useSelector } from "react-redux";
import { createRoot } from "react-dom/client";
const adapter = createEntityAdapter({
  sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt),
});
const slice = createSlice({
  name: "notifications",
  initialState: adapter.getInitialState(),
  reducers: {
    received: adapter.upsertOne,
    read: (state, { payload }) => {
      state.entities[payload].read = true;
    },
  },
});
const store = configureStore({ reducer: { notifications: slice.reducer } });
store.dispatch(
  slice.actions.received({
    id: "n1",
    message: "Build reușit",
    createdAt: "2026-09-01",
    read: false,
  }),
);
store.dispatch(
  slice.actions.received({
    id: "n2",
    message: "Revizuire pregătită",
    createdAt: "2026-09-02",
    read: false,
  }),
);
const selectors = adapter.getSelectors((s) => s.notifications);
function App() {
  const items = useSelector(selectors.selectAll);
  const unread = items.filter((x) => !x.read).length;
  const dispatch = useDispatch();
  return (
    <main>
      <h1>Notificări normalizate</h1>
      <p>{unread} necitite</p>
      <ul>
        {items.map((x) => (
          <li key={x.id}>
            <button onClick={() => dispatch(slice.actions.read(x.id))}>
              {x.message}: {x.read ? "citită" : "necitită"}
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <App />
  </Provider>,
);
