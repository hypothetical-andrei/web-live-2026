import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import {
  createInitialState,
  notificationsReducer,
  selectUnreadCount,
} from "./src/notifications.js";

test("actions update shared data immutably and count is derived", () => {
  const initial = createInitialState();
  const snapshot = structuredClone(initial);
  const next = notificationsReducer(initial, {
    type: "notification/read",
    payload: "n1",
  });
  assert.deepEqual(initial, snapshot);
  assert.equal(selectUnreadCount(initial), 2);
  assert.equal(selectUnreadCount(next), 1);
  assert.notEqual(next.items[0], initial.items[0]);
  assert.equal(next.items[1], initial.items[1]);
  assert.equal(
    notificationsReducer(next, { type: "notification/read", payload: "n1" }),
    next,
  );
  assert.equal(
    notificationsReducer(next, {
      type: "notification/read",
      payload: "missing",
    }),
    next,
  );
  assert.equal(notificationsReducer(next, { type: "other/event" }), next);
  const reset = notificationsReducer(next, { type: "notifications/reset" });
  assert.equal(selectUnreadCount(reset), 2);
  assert.equal(selectUnreadCount(next), 1);
});

test("each initialization produces separate mutable containers", () => {
  const first = createInitialState(),
    second = createInitialState();
  assert.deepEqual(first, second);
  assert.notEqual(first.items, second.items);
  assert.notEqual(first.items[0], second.items[0]);
});

test("context hooks expose provider state/dispatch and reject a missing provider", async () => {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
  });
  try {
    const {
      NotificationsProvider,
      useNotifications,
      useNotificationsDispatch,
    } = await vite.ssrLoadModule("/src/notifications-context.jsx");
    function Probe() {
      const state = useNotifications();
      assert.equal(typeof useNotificationsDispatch(), "function");
      return createElement("span", null, selectUnreadCount(state));
    }
    assert.match(
      renderToStaticMarkup(
        createElement(NotificationsProvider, null, createElement(Probe)),
      ),
      />2</,
    );
    function MissingState() {
      useNotifications();
      return null;
    }
    function MissingDispatch() {
      useNotificationsDispatch();
      return null;
    }
    assert.throws(
      () => renderToStaticMarkup(createElement(MissingState)),
      /NotificationsProvider/,
    );
    assert.throws(
      () => renderToStaticMarkup(createElement(MissingDispatch)),
      /NotificationsProvider/,
    );
  } finally {
    await vite.close();
  }
});
