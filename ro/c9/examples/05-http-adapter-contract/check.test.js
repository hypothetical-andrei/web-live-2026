import assert from "node:assert/strict";
import test from "node:test";
import { createNotesApi } from "./adapter.js";
import { createApp } from "./server.js";
test("adapter calls a real Express API and returns domain data", async () => {
  const server = createApp().listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  try {
    const api = createNotesApi({
      baseUrl: `http://127.0.0.1:${server.address().port}`,
    });
    assert.equal((await api.list()).length, 1);
    assert.deepEqual(await api.get("a/b"), {
      id: "a/b",
      title: "Encoded identity",
    });
    await assert.rejects(api.get("missing"), {
      status: 404,
      code: "note_not_found",
    });
  } finally {
    await new Promise((r) => server.close(r));
  }
});
