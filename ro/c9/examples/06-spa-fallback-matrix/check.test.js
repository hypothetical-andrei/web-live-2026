import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "./server.js";
test("Express livrează legături SPA directe fără a masca resursele API sau statice lipsă", async () => {
  const server = createApp().listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    assert.match(
      await (
        await fetch(`${base}/notes/42`, { headers: { accept: "text/html" } })
      ).text(),
      /Document SPA/,
    );
    assert.equal((await fetch(`${base}/assets/missing.js`)).status, 404);
    assert.equal((await fetch(`${base}/api/missing`)).status, 404);
    assert.equal(
      (
        await fetch(`${base}/notes/42`, {
          headers: { accept: "application/json" },
        })
      ).status,
      404,
    );
  } finally {
    await new Promise((r) => server.close(r));
  }
});
