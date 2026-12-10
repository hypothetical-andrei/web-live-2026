import { configureStore, createAsyncThunk } from "@reduxjs/toolkit";
import { createErrorReporter } from "./src/error-middleware.js";
import { errorReducer } from "./src/error-slice.js";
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
      assert.equal(
        store.getState().errors.featureError?.kind ?? null,
        scenario === "transport" ? null : kind,
      );
    }
    const task = store.dispatch(loadNotes("slow"));
    assert.equal(store.getState().notes.status, "loading");
    task.abort();
    assert.equal((await task).meta.aborted, true);
    assert.equal(store.getState().errors.featureError, null);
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
  assert.equal(store.getState().errors.featureError, null);
  assert.equal(store.getState().errors.connectionProblem, false);
});
test("middleware forwards actions and distinguishes shared transport reporting from feature errors", async () => {
  await withApi(async (api) => {
    const store = createDemoStore(api);
    const action = { type: "demo/probe" };
    assert.equal(store.dispatch(action), action);
    await store.dispatch(loadNotes("transport"));
    assert.equal(store.getState().errors.connectionProblem, true);
    assert.equal(store.getState().errors.featureError, null);
    await store.dispatch(loadNotes("app-error"));
    assert.equal(store.getState().errors.connectionProblem, false);
    assert.equal(
      store.getState().errors.featureError.code,
      "filter_not_allowed",
    );
    await store.dispatch(loadNotes("transport"));
    await store.dispatch(loadNotes("invalid-json"));
    assert.equal(store.getState().errors.connectionProblem, false);
    assert.equal(store.getState().errors.featureError.kind, "protocol");
    await store.dispatch(loadNotes("transport"));
    const task = store.dispatch(loadNotes("slow"));
    task.abort();
    await task;
    assert.equal(store.getState().errors.connectionProblem, true);
    assert.equal(store.getState().errors.featureError, null);
    const result = await store.dispatch(loadNotes("ok")).unwrap();
    assert.equal(result[0].id, 1);
    assert.equal(store.getState().errors.connectionProblem, false);
  });
});

test("generic reporting handles unrelated thunks without a notes slice and normalizes rejection payloads", async () => {
  const profile = createAsyncThunk(
    "profile/load",
    (_arg, { rejectWithValue }) =>
      rejectWithValue({ kind: "http", code: "profile_missing", status: 404 }),
  );
  const session = createAsyncThunk(
    "session/load",
    (_arg, { rejectWithValue }) =>
      rejectWithValue({ kind: "transport", code: "request_failed" }),
  );
  const stringError = createAsyncThunk(
    "other/save",
    (_arg, { rejectWithValue }) => rejectWithValue("save_failed"),
  );
  const thrownError = createAsyncThunk("other/task", () => {
    throw new Error("unexpected");
  });
  const store = configureStore({
    reducer: { errors: errorReducer },
    middleware: (defaults) => defaults().concat(createErrorReporter()),
  });
  await store.dispatch(profile());
  assert.equal(store.getState().errors.featureError.code, "profile_missing");
  assert.equal(store.getState().errors.featureError.status, 404);
  await store.dispatch(session());
  assert.equal(store.getState().errors.connectionProblem, true);
  await store.dispatch(stringError());
  assert.equal(store.getState().errors.featureError.code, "save_failed");
  assert.equal(store.getState().errors.featureError.kind, "application");
  await store.dispatch(thrownError());
  assert.equal(store.getState().errors.featureError.kind, "unexpected");
  const before = store.getState().errors;
  const plain = { type: "manual/rejected", payload: { kind: "transport" } };
  assert.equal(store.dispatch(plain), plain);
  assert.equal(store.getState().errors, before);
});

test("latest request tracking is independent per async operation", async () => {
  const first = deferred(),
    second = deferred();
  const profile = createAsyncThunk("profile/read", () => first.promise);
  const session = createAsyncThunk("session/read", () => second.promise);
  const store = configureStore({
    reducer: { errors: errorReducer },
    middleware: (defaults) => defaults().concat(createErrorReporter()),
  });
  const a = store.dispatch(profile());
  const b = store.dispatch(session());
  first.reject(
    Object.assign(new Error("profile failure"), { code: "profile_failed" }),
  );
  await a;
  assert.equal(store.getState().errors.featureError.code, "profile_failed");
  second.resolve([]);
  await b;
  assert.equal(store.getState().errors.featureError, null);
});
