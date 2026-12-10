import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "./server.mjs";
test("intentional reflected XSS is reproducible and the safe comparison encodes the same payload", async (t) => {
  const server = createApp().listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const payload = '<script>document.body.dataset.zapProof="executed"</script>';
  const vulnerable = await fetch(
    `${base}/preview?name=${encodeURIComponent(payload)}`,
  );
  assert.equal(vulnerable.status, 200);
  assert.ok((await vulnerable.text()).includes(payload));
  assert.equal(vulnerable.headers.get("content-security-policy"), null);
  assert.equal(vulnerable.headers.get("x-frame-options"), null);
  const safe = await fetch(
    `${base}/preview-safe?name=${encodeURIComponent(payload)}`,
  );
  const html = await safe.text();
  assert.ok(!html.includes(payload));
  assert.ok(html.includes("&lt;script&gt;"));
  assert.equal(safe.headers.get("x-frame-options"), "DENY");
  const index = await (await fetch(base)).text();
  assert.ok(
    index.includes('action="/preview"') && index.includes("/preview?name=Luna"),
  );
  assert.deepEqual(await (await fetch(`${base}/api/cats`)).json(), [
    { id: "c1", name: "Luna" },
    { id: "c2", name: "Mochi" },
  ]);
});
