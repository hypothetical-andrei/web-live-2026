import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "./server.mjs";
import { open, login } from "./test-helpers.mjs";
import { permissionsFor, requirePermission } from "./access-control.mjs";
test("role composition is an explicit union; unknown grants fail closed", () => {
  assert.deepEqual(
    new Set(permissionsFor({ roles: ["cat-admin", "auditor"] })),
    new Set(["cats:read", "cats:edit:own", "audit:read"]),
  );
  assert.deepEqual(permissionsFor({ roles: ["superuser"] }), []);
  assert.throws(() => requirePermission("typo"), TypeError);
});
test("hidden features still need API enforcement", async (t) => {
  const request = await open(createApp(), t);
  const ada = await login(request, "ada");
  const mira = await login(request, "mira");
  const alex = await login(request, "alex");
  assert.equal((await request("/api/admin-tools")).status, 401);
  assert.equal(
    (
      await request("/api/admin-tools", {
        token: ada,
        headers: { "X-Role": "cat-admin" },
      })
    ).status,
    403,
  );
  assert.equal(
    (await request("/api/admin-tools", { token: mira })).status,
    200,
  );
  assert.equal((await request("/api/audit", { token: mira })).status, 403);
  assert.equal((await request("/api/audit", { token: alex })).status, 200);
  assert.deepEqual(
    (await request("/api/capabilities", { token: ada })).data.permissions,
    ["cats:read"],
  );
});

test("API-wide authentication leaves login public and protects identity and logout", async (t) => {
  let time = 1000;
  const request = await open(createApp({ now: () => time, ttlMs: 100 }), t);
  for (const path of [
    "/api/me",
    "/api/capabilities",
    "/api/cats",
    "/api/admin-tools",
    "/api/audit",
    "/api/unknown",
  ]) {
    const result = await request(path);
    assert.equal(result.status, 401);
    assert.equal(result.headers.get("www-authenticate"), "Bearer");
  }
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
  assert.equal((await request("/api/cats", { token: another })).status, 401);
});
