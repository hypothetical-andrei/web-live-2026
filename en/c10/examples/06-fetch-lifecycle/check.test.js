import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "./server.js";
import { createApi } from "./src/api.js";
import { createDemoStore, loadNotes } from "./src/store.js";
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
test("real fetch publishes server data; HTTP, JSON and transport failures stay distinct", async () => {
  await withApi(async (api) => {
    const store = createDemoStore(api);
    const data = await store.dispatch(loadNotes("ok")).unwrap();
    assert.equal(data[0].id, 1);
    for (const [scenario, kind, status] of [
      ["app-error", "http", 422],
      ["server-error", "http", 503],
      ["invalid-json", "protocol", 200],
      ["transport", "transport", null],
    ]) {
      await assert.rejects(
        store.dispatch(loadNotes(scenario)).unwrap(),
        (error) => error.kind === kind && error.status === status,
      );
      const state = store.getState().notes;
      assert.equal(state.status, "failed");
      assert.deepEqual(state.items, data);
      assert.equal(state.error.kind, kind);
    }
    const task = store.dispatch(loadNotes("slow"));
    assert.equal(store.getState().notes.status, "loading");
    task.abort();
    assert.equal((await task).meta.aborted, true);
    assert.equal(store.getState().notes.error, null);
    assert.equal(store.getState().notes.status, "idle");
  });
});

test("older failures cannot replace newer data or generate stale notifications", async () => {
  const old = deferred(),
    latest = deferred();
  let calls = 0;
  const store = createDemoStore({
    get: () => (++calls === 1 ? old.promise : latest.promise),
  });
  const a = store.dispatch(loadNotes("slow"));
  const b = store.dispatch(loadNotes("ok"));
  latest.resolve([{ id: 2, title: "Latest" }]);
  await b;
  old.reject(
    Object.assign(new Error("late network failure"), { kind: "transport" }),
  );
  await a;
  assert.equal(store.getState().notes.items[0].id, 2);
  assert.equal(store.getState().notes.status, "succeeded");
  assert.equal(store.getState().notes.error, null);
});
