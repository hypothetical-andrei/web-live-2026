import React, { useEffect, useState } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { Link, MemoryRouter, Route, Routes, useParams } from "react-router-dom";
import {
  markNotificationRead,
  refreshNotifications,
  selectMarkStatus,
  selectNotificationById,
  selectNotifications,
  selectRefreshError,
  selectRefreshStatus,
  selectUnreadCount,
} from "./store/notifications-slice.js";

// Rutarea și prezentarea rămân aici, în timp ce ciclul de viață al
// notificărilor cross-route stă în slice-ul Redux.
function Header() {
  const unread = useSelector(selectUnreadCount);

  return (
    <header>
      <Link to="/notifications">Notificări</Link>{" "}
      <span aria-label="Notificări necitite">Necitite: {unread}</span>
    </header>
  );
}

function NotificationList() {
  const dispatch = useDispatch();
  const notifications = useSelector(selectNotifications);
  const status = useSelector(selectRefreshStatus);
  const error = useSelector(selectRefreshError);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    dispatch(refreshNotifications());
  }, [dispatch]);

  const visible =
    filter === "unread"
      ? notifications.filter((item) => !item.read)
      : notifications;

  return (
    <main>
      <h1>Centrul de notificări</h1>
      <label>
        Arată{" "}
        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="all">Toate</option>
          <option value="unread">Necitite</option>
        </select>
      </label>
      {status === "loading" && notifications.length === 0 && (
        <p role="status">Se încarcă notificările</p>
      )}
      {error && <p role="alert">{error}</p>}
      <button type="button" onClick={() => dispatch(refreshNotifications())}>
        Reîmprospătează notificările
      </button>
      {visible.length === 0 && status !== "loading" ? (
        <p>Nicio notificare</p>
      ) : (
        <ul>
          {visible.map((item) => (
            <li key={item.id}>
              <Link to={`/notifications/${item.id}`}>{item.title}</Link>
              {!item.read && " (necitită)"}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

function NotificationDetail() {
  const { notificationId } = useParams();
  const dispatch = useDispatch();
  const notification = useSelector((state) =>
    selectNotificationById(state, notificationId),
  );
  const mark = useSelector((state) => selectMarkStatus(state, notificationId));

  if (!notification) {
    return (
      <main>
        <p role="alert">Notificarea nu a fost găsită</p>
        <Link to="/notifications">Înapoi la notificări</Link>
      </main>
    );
  }

  return (
    <main>
      <h1>{notification.title}</h1>
      <p>{notification.read ? "Citită" : "Necitită"}</p>
      {mark.error && <p role="alert">{mark.error}</p>}
      {!notification.read && (
        <button
          type="button"
          disabled={mark.status === "loading"}
          onClick={() => dispatch(markNotificationRead(notification.id))}
        >
          {mark.status === "loading"
            ? "Se marchează drept citită"
            : "Marchează drept citită"}
        </button>
      )}
      <Link to="/notifications">Înapoi la notificări</Link>
    </main>
  );
}

export function NotificationRoutes() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/notifications" element={<NotificationList />} />
        <Route
          path="/notifications/:notificationId"
          element={<NotificationDetail />}
        />
        <Route
          path="*"
          element={
            <main>
              <p>Pagina nu a fost găsită</p>
            </main>
          }
        />
      </Routes>
    </>
  );
}

export default function App({ store, initialEntries = ["/notifications"] }) {
  return (
    <Provider store={store}>
      <MemoryRouter initialEntries={initialEntries}>
        <NotificationRoutes />
      </MemoryRouter>
    </Provider>
  );
}
