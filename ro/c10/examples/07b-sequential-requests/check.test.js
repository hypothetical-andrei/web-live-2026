import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "./server.js";
import { createApi } from "./src/api.js";
import { createDemoStore, loadRegistration } from "./src/store.js";
const steps = ["participant", "registration", "session"];
const paths = [
  "/api/participants/p1",
  "/api/participants/p1/registration",
  "/api/sessions/s7",
];
async function withApi(check) {
  const requests = [];
  const server = createApp({ onRequest: (path) => requests.push(path) }).listen(
    0,
    "127.0.0.1",
  );
  await new Promise((resolve) => server.once("listening", resolve));
  try {
    await check(
      createApi({ baseUrl: `http://127.0.0.1:${server.address().port}` }),
      requests,
    );
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("real dependent reads complete in order and publish the combined result", async () => {
  await withApi(async (api, requests) => {
    const store = createDemoStore(api);
    const result = await store.dispatch(loadRegistration("ok")).unwrap();
    assert.equal(result.participant.id, result.registration.participantId);
    assert.equal(result.session.id, result.registration.sessionId);
    assert.deepEqual(requests, paths);
    assert.equal(store.getState().registration.status, "succeeded");
  });
});

for (const [index, step] of steps.entries()) {
  test(`${step} failure identifies its step and prevents later requests`, async () => {
    await withApi(async (api, requests) => {
      const store = createDemoStore(api);
      await store.dispatch(loadRegistration("ok")).unwrap();
      const previous = store.getState().registration.result;
      requests.length = 0;
      const task = store.dispatch(loadRegistration(`${step}-fails`));
      assert.equal(store.getState().registration.status, "loading");
      assert.equal(store.getState().registration.result, previous);
      await assert.rejects(
        task.unwrap(),
        (error) => error === `${step}_load_failed`,
      );
      const state = store.getState().registration;
      assert.equal(state.status, "failed");
      assert.equal(state.result, previous);
      assert.deepEqual(requests, paths.slice(0, index + 1));
      await store.dispatch(loadRegistration("ok")).unwrap();
      assert.equal(store.getState().registration.error, null);
      assert.equal(store.getState().registration.status, "succeeded");
    });
  });
}

test("later methods use returned identifiers rather than hardcoded fixture IDs", async () => {
  const seen = [];
  const store = createDemoStore({
    participant: async () => ({ id: "p9" }),
    registration: async (id) => {
      seen.push(id);
      return { id: "r9", sessionId: "s99" };
    },
    session: async (id) => {
      seen.push(id);
      return { id };
    },
  });
  await store.dispatch(loadRegistration("ok")).unwrap();
  assert.deepEqual(seen, ["p9", "s99"]);
});

test("adapter operations label transport and response failures; unknown failures have a fallback", async () => {
  const api = createApi({
    fetchImpl: async () => {
      throw new TypeError("network failure");
    },
  });
  await assert.rejects(api.participant("ok"), {
    code: "participant_load_failed",
  });
  await assert.rejects(api.registration("p1", "ok"), {
    code: "registration_load_failed",
  });
  await assert.rejects(api.session("s7", "ok"), {
    code: "session_load_failed",
  });
  const malformed = createApi({
    fetchImpl: async () => new Response("not JSON", { status: 200 }),
  });
  await assert.rejects(malformed.session("s7", "ok"), {
    code: "session_load_failed",
  });
  const store = createDemoStore({
    participant: async () => {
      throw new Error("unexpected");
    },
  });
  await store.dispatch(loadRegistration("ok"));
  assert.equal(store.getState().registration.error, "load_failed");
});

test("earlier successful calls never publish partial data when the last call fails", async () => {
  let generation = 0;
  const store = createDemoStore({
    participant: async () => ({ id: `p${++generation}` }),
    registration: async (id) => ({ id: `r-${id}`, sessionId: `s-${id}` }),
    session: async (id) => {
      if (generation === 2)
        throw Object.assign(new Error("session failed"), {
          code: "session_load_failed",
        });
      return { id };
    },
  });
  await store.dispatch(loadRegistration("ok")).unwrap();
  const previous = store.getState().registration.result;
  const observed = [];
  const unsubscribe = store.subscribe(() =>
    observed.push(store.getState().registration.result),
  );
  await store.dispatch(loadRegistration("session-fails"));
  unsubscribe();
  assert.ok(observed.length > 0);
  assert.ok(observed.every((result) => result === previous));
  assert.equal(store.getState().registration.result.participant.id, "p1");
  assert.equal(store.getState().registration.error, "session_load_failed");
});
