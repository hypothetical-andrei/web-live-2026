import assert from "node:assert/strict";
import test from "node:test";
import { configureStore } from "@reduxjs/toolkit";
import {
  notificationsSlice,
  createInitialState,
} from "./src/notifications-slice.js";
const { reducer, actions } = notificationsSlice;
test("marking one notification read preserves the previous state and unrelated items", () => {
  const previous = createInitialState();
  const next = reducer(previous, actions.read("n1"));
  assert.equal(previous.items[0].read, false);
  assert.equal(next.items[0].read, true);
  assert.equal(next.items[1], previous.items[1]);
  assert.equal(next.items.filter((item) => !item.read).length, 1);
  assert.equal(reducer(next, actions.read("missing")), next);
});
test("add and reset update the collection without retaining modified reset data", () => {
  const initial = reducer(undefined, { type: "init" });
  const added = reducer(
    initial,
    actions.added({ id: "n3", message: "Test", read: false }),
  );
  assert.equal(initial.items.length, 2);
  assert.equal(added.items.length, 3);
  const reset = reducer(reducer(added, actions.read("n1")), actions.reset());
  assert.deepEqual(reset, initial);
  assert.notEqual(reset.items, initial.items);
});
test("store dispatch publishes slice changes to subscribers", () => {
  const store = configureStore({ reducer: { notifications: reducer } });
  const counts = [];
  const unsubscribe = store.subscribe(() =>
    counts.push(
      store.getState().notifications.items.filter((item) => !item.read).length,
    ),
  );
  store.dispatch(actions.read("n2"));
  store.dispatch(actions.added({ id: "n3", message: "Test", read: false }));
  store.dispatch(actions.reset());
  unsubscribe();
  assert.deepEqual(counts, [1, 2, 2]);
});
