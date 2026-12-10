import test from "node:test";
import assert from "node:assert/strict";
import { fixture, withApp, json } from "./helpers.js";
import { createApp } from "../src/app.js";

test("supplied login returns uniform denial, validates input and sets no cookie", async (t) => {
  const { app, database } = await fixture(t);
  await withApp(app, async (url) => {
    assert.equal((await fetch(`${url}/api/tokens`, json({}))).status, 400);
    const replies = [];
    for (const email of ["ada@example.test", "absent@example.test"]) {
      const response = await fetch(`${url}/api/tokens`, json({ email, password: "wrong" }));
      assert.equal(response.status, 401); replies.push(await response.json());
    }
    assert.deepEqual(replies[0], replies[1]);
    assert.equal(await database.Token.count(), 0);
    const response = await fetch(`${url}/api/tokens`, json({ email: " ADA@EXAMPLE.TEST ", password: "correct horse" }));
    assert.equal(response.status, 201);
    assert.equal(response.headers.get("set-cookie"), null);
    assert.equal(response.headers.get("cache-control"), "no-store");
    const data = (await response.json()).data;
    assert.deepEqual(Object.keys(data).sort(), ["expiresAt", "token", "tokenType"]);
  });
});
test("malformed JSON and unknown routes do not break later requests", async (t) => {
  const { app } = await fixture(t);
  await withApp(app, async (url) => {
    const bad = await fetch(`${url}/api/tokens`, { method: "POST", headers: { "content-type": "application/json" }, body: "{" });
    assert.equal(bad.status, 400);
    assert.equal((await fetch(`${url}/missing`)).status, 404);
    assert.equal((await fetch(`${url}/health`)).status, 200);
  });
});
test("unexpected supplied login failures are sanitized", async (t) => {
  const { repository, now } = await fixture(t);
  const broken = { ...repository, findUserByEmail() { throw new Error("SQL passwordHash secret-internal-detail"); } };
  await withApp(createApp({ repository: broken, now }), async (url) => {
    const response = await fetch(`${url}/api/tokens`, json({ email: "ada@example.test", password: "wrong" }));
    assert.equal(response.status, 500);
    const body = await response.text();
    assert.equal(body.includes("secret-internal-detail"), false);
    assert.equal(JSON.parse(body).error.code, "internal_error");
  });
});
