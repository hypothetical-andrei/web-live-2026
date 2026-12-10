import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "./server.js";
import { createApi } from "./src/api.js";
import { createDemoStore, loadDashboard } from "./src/store.js";
async function withApi(check) {
  const server = createApp().listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const api = createApi({
    baseUrl: `http://127.0.0.1:${server.address().port}`,
  });
  try {
    await check(api);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}
function deferred() {
  let resolve, reject;
  const promise = new Promise((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}
test("all-required publication preserves confirmed data if either request fails", async () => {
  await withApi(async (api) => {
    const store = createDemoStore(api);
    await store
      .dispatch(loadDashboard({ policy: "atomic", scenario: "ok" }))
      .unwrap();
    const previous = store.getState().dashboard;
    await assert.rejects(
      store
        .dispatch(loadDashboard({ policy: "atomic", scenario: "one-fails" }))
        .unwrap(),
      { kind: "http", status: 503 },
    );
    const state = store.getState().dashboard;
    assert.equal(state.status, "failed");
    assert.deepEqual(state.profile, previous.profile);
    assert.deepEqual(state.notices, previous.notices);
    assert.equal(state.error.code, "service_busy");
  });
});

test("partial publication retains success and records each failed request", async () => {
  await withApi(async (api) => {
    const store = createDemoStore(api);
    const action = await store.dispatch(
      loadDashboard({ policy: "partial", scenario: "one-fails" }),
    );
    assert.equal(loadDashboard.fulfilled.match(action), true);
    assert.equal(store.getState().dashboard.status, "partial");
    assert.equal(store.getState().dashboard.profile.name, "Ana");
    assert.equal(store.getState().dashboard.notices, null);
    assert.equal(store.getState().dashboard.errors.notices.status, 503);
    await store.dispatch(
      loadDashboard({ policy: "partial", scenario: "both-fail" }),
    );
    assert.equal(store.getState().dashboard.status, "failed");
    assert.deepEqual(Object.keys(store.getState().dashboard.errors).sort(), [
      "notices",
      "profile",
    ]);
    await store.dispatch(loadDashboard({ policy: "partial", scenario: "ok" }));
    assert.equal(store.getState().dashboard.status, "succeeded");
    assert.deepEqual(store.getState().dashboard.errors, {});
    const task = store.dispatch(
      loadDashboard({ policy: "partial", scenario: "slow" }),
    );
    task.abort();
    assert.equal((await task).meta.aborted, true);
    assert.equal(store.getState().dashboard.error, null);
  });
});

test("Promise.all does not cancel the other read and an old dashboard cannot overwrite a new one", async () => {
  const first = deferred(),
    second = deferred();
  let calls = 0;
  const store = createDemoStore({
    get: () => (++calls === 1 ? first.promise : second.promise),
  });
  const task = store.dispatch(
    loadDashboard({ policy: "atomic", scenario: "ok" }),
  );
  first.reject(
    Object.assign(new Error("failed"), { kind: "http", code: "service_busy" }),
  );
  await task;
  assert.equal(calls, 2);
  assert.equal(store.getState().dashboard.status, "failed");
  second.resolve(["later success"]);
  await second.promise;
  assert.equal(store.getState().dashboard.notices, null);
  const oldProfile = deferred(),
    oldNotices = deferred();
  let count = 0;
  const another = createDemoStore({
    get: () => {
      count++;
      if (count === 1) return oldProfile.promise;
      if (count === 2) return oldNotices.promise;
      return Promise.resolve(count === 3 ? { name: "Latest" } : ["new"]);
    },
  });
  const old = another.dispatch(
    loadDashboard({ policy: "partial", scenario: "slow" }),
  );
  await another.dispatch(loadDashboard({ policy: "partial", scenario: "ok" }));
  oldProfile.resolve({ name: "Old" });
  oldNotices.resolve(["old"]);
  await old;
  assert.equal(another.getState().dashboard.profile.name, "Latest");
});
