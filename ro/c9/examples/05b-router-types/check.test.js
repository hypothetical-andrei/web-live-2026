import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "./server.js";
for (const spaFallback of [false, true]) {
  test(`document requests with fallback=${spaFallback}`, async () => {
    const paths = [];
    const server = createApp({
      spaFallback,
      onRequest: (pathname) => paths.push(pathname),
    }).listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));
    const base = `http://127.0.0.1:${server.address().port}`;
    try {
      for (const route of ["/browser/", "/hash/"])
        assert.equal((await fetch(base + route)).status, 200);
      const browser = await fetch(base + "/browser/notes/42", {
        headers: { accept: "text/html" },
      });
      assert.equal(browser.status, spaFallback ? 200 : 404);
      if (spaFallback) assert.match(await browser.text(), /id="root"/);
      const hash = await fetch(base + "/hash/#/notes/42");
      assert.equal(hash.status, 200);
      assert.equal(paths.at(-1), "/hash/");
      assert.equal((await fetch(base + "/browser/missing.js")).status, 404);
      assert.equal(
        (
          await fetch(base + "/browser/notes/42", {
            headers: { accept: "application/json" },
          })
        ).status,
        404,
      );
      assert.equal(
        (await fetch(base + "/browser/notes/42", { method: "POST" })).status,
        404,
      );
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
}
