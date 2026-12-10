import assert from "node:assert/strict";
import test from "node:test";
import { createDemoStore, counterActions } from "./src/store.js";

test("logger observes actions without changing reducer updates or dispatch return values", () => {
  const logged = [];
  const store = createDemoStore((action) => logged.push(action));
  const increment = counterActions.incremented();
  assert.equal(store.dispatch(increment), increment);
  assert.equal(store.getState().counter.value, 1);
  store.dispatch(counterActions.incremented());
  store.dispatch(counterActions.reset());
  assert.equal(store.getState().counter.value, 0);
  assert.equal(logged[0], increment);
  assert.deepEqual(
    logged.map((action) => action.type),
    ["counter/incremented", "counter/incremented", "counter/reset"],
  );
  const other = { type: "other/action" };
  assert.equal(store.dispatch(other), other);
  assert.equal(logged.at(-1), other);
  assert.equal(store.getState().counter.value, 0);
});

test("default thunk middleware remains; logger sees dispatched action objects", () => {
  const logged = [];
  const store = createDemoStore((action) => logged.push(action));
  const result = store.dispatch((dispatch) => {
    dispatch(counterActions.incremented());
    return "completed";
  });
  assert.equal(result, "completed");
  assert.deepEqual(
    logged.map((action) => action.type),
    ["counter/incremented"],
  );
  assert.equal(store.getState().counter.value, 1);
});
