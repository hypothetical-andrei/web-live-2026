import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "./server.mjs";
import { open, login } from "./test-helpers.mjs";

test("permission never substitutes for ownership; forged owner fields cannot grant access", async (t) => {
  const request = await open(createApp(), t);
  const mira = await login(request);
  const ada = await login(request, "ada");
  assert.equal(
    (await request("/api/cats/c1", { method: "PATCH", body: { name: "Nova" } }))
      .status,
    401,
  );
  assert.equal(
    (
      await request("/api/cats/c1", {
        token: ada,
        method: "PATCH",
        body: { name: "Nova" },
      })
    ).status,
    403,
  );
  const denied = await request("/api/cats/c2", {
    token: mira,
    method: "PATCH",
    body: { name: "Stolen", ownerId: "mira", role: "superuser" },
  });
  assert.equal(denied.status, 403);
  assert.equal(
    (await request("/api/cats", { token: mira })).data[1].name,
    "Mochi",
  );
  const allowed = await request("/api/cats/c1", {
    token: mira,
    method: "PATCH",
    body: { name: "Nova", ownerId: "alex" },
  });
  assert.equal(allowed.data.name, "Nova");
  assert.equal(allowed.data.ownerId, "mira");
  assert.equal(
    (
      await request("/api/cats/missing", {
        token: mira,
        method: "PATCH",
        body: { name: "Nova" },
      })
    ).status,
    404,
  );
});

test("separate auth router issues credentials for the globally protected API", async (t) => {
  let time = 1000;
  const request = await open(createApp({ now: () => time, ttlMs: 100 }), t);
  assert.equal((await request("/api/me")).status, 401);
  assert.equal((await request("/api/unlisted")).status, 401);
  assert.equal(
    (await request("/auth/tokens/current", { method: "DELETE" })).status,
    401,
  );
  const token = await login(request);
  assert.equal((await request("/api/me", { token })).status, 200);
  assert.equal(
    (await request("/auth/tokens/current", { token, method: "DELETE" })).status,
    204,
  );
  assert.equal((await request("/api/me", { token })).status, 401);
  const another = await login(request);
  time = 1100;
  assert.equal((await request("/api/me", { token: another })).status, 401);
});
