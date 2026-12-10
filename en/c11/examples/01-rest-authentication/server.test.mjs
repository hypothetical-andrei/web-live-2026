import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "./server.mjs";
import { open, login } from "./test-helpers.mjs";

test("real password verification, trusted identity, expiry and revocation", async (t) => {
  let time = 1000;
  const request = await open(createApp({ now: () => time, ttlMs: 100 }), t);
  assert.equal((await request("/api/me")).status, 401);
  assert.equal(
    (
      await request("/api/tokens", {
        method: "POST",
        body: { username: "mira", password: "wrong" },
      })
    ).status,
    401,
  );
  const token = await login(request);
  assert.deepEqual(
    (await request("/api/me", { token, headers: { "X-Role": "admin" } })).data,
    { id: "mira", roles: ["cat-admin"] },
  );
  assert.equal((await request("/api/me", { token: "forged" })).status, 401);
  time = 1100;
  assert.equal((await request("/api/me", { token })).status, 401);
  const current = await login(request);
  assert.equal(
    (await request("/api/tokens/current", { token: current, method: "DELETE" }))
      .status,
    204,
  );
  assert.equal((await request("/api/me", { token: current })).status, 401);
});

import express from "express";
import { createAuth } from "./auth.mjs";
test("hashed token storage and current account changes affect the next request", async (t) => {
  const auth = createAuth();
  const app = express();
  app.use(express.json());
  auth.mount(app);
  const request = await open(app, t);
  const token = await login(request);
  assert.equal(auth.tokens.has(token), false);
  assert.match([...auth.tokens.keys()][0], /^[a-f0-9]{64}$/);
  auth.users.get("mira").roles = ["member"];
  assert.deepEqual((await request("/api/me", { token })).data.roles, [
    "member",
  ]);
  auth.users.get("mira").enabled = false;
  assert.equal((await request("/api/me", { token })).status, 401);
});
