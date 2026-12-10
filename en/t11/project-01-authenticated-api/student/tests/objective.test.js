import test from "node:test";
import assert from "node:assert/strict";
import { fixture, withApp, login, bearer, invoke } from "./helpers.js";
import { createAuthentication } from "../src/authentication.js";
import { createApp } from "../src/app.js";

// Verify the middleware through HTTP and directly at its next/error boundary.
test("valid token exposes only current public identity and no cookie", async (t) => {
  const f = await fixture(t);
  await withApp(f.app, async (url) => {
    const token = await login(url);
    const response = await fetch(`${url}/api/me`, { headers: bearer(token) });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("set-cookie"), null);
    const principal = (await response.json()).data;
    assert.deepEqual(Object.keys(principal).sort(), ["displayName", "email", "id", "role"]);
    assert.equal(principal.email, "ada@example.test");
    assert.equal(principal.role, "member");
  });
});
test("malformed headers and credentials outside Authorization are denied", async (t) => {
  const f = await fixture(t);
  const user = await f.repository.findUserByEmail("ada@example.test");
  const { token } = await f.repository.issueToken(user.id, f.now());
  const middleware = createAuthentication({ repository: f.repository, now: f.now });
  for (const header of [undefined, "", `Basic ${token}`, "Bearer short", `Bearer ${token} extra`, `Bearer  ${token}`, `Bearer ${"!".repeat(43)}`]) {
    const result = await invoke(middleware, { header, body: { token, role: "admin" }, query: { token } });
    assert.equal(result.status, 401); assert.equal(result.calls, 0);
    assert.equal(result.headers["WWW-Authenticate"], "Bearer");
  }
});
test("successful middleware freezes trusted projection and calls next once", async (t) => {
  const f = await fixture(t);
  const user = await f.repository.findUserByEmail("ada@example.test");
  const issued = await f.repository.issueToken(user.id, f.now());
  const result = await invoke(createAuthentication({ repository: f.repository, now: f.now }), {
    header: `bearer ${issued.token}`, body: { role: "admin", id: 99 }, query: { role: "admin" }
  });
  assert.equal(result.calls, 1); assert.equal(result.error, undefined);
  assert.equal(result.request.principal.id, user.id);
  assert.equal(result.request.principal.role, "member");
  assert.equal(Object.isFrozen(result.request.principal), true);
  assert.equal(result.request.authenticatedTokenId, (await f.repository.findToken(issued.token)).id);
});
test("unknown, revoked and exactly expired tokens all fail", async (t) => {
  const f = await fixture(t);
  await withApp(f.app, async (url) => {
    const token = await login(url);
    const expired = await login(url);
    const row = await f.repository.findToken(token);
    await f.repository.revokeToken(row.id, f.now());
    f.clock.value = new Date(f.now().getTime() + 60 * 60 * 1000);
    for (const value of ["a".repeat(43), token, expired]) {
      const response = await fetch(`${url}/api/me`, { headers: bearer(value) });
      assert.equal(response.status, 401);
      assert.equal((await response.json()).error.code, "authentication_required");
    }
  });
});
test("each request reloads role and enabled user state", async (t) => {
  const f = await fixture(t);
  await withApp(f.app, async (url) => {
    const token = await login(url);
    const user = await f.repository.findUserByEmail("ada@example.test");
    await f.database.User.update({ role: "moderator" }, { where: { id: user.id } });
    const me = await fetch(`${url}/api/me`, { headers: bearer(token) });
    assert.equal(me.status, 200); assert.equal((await me.json()).data.role, "moderator");
    await f.database.User.update({ enabled: false }, { where: { id: user.id } });
    assert.equal((await fetch(`${url}/api/me`, { headers: bearer(token) })).status, 401);
  });
});
test("an absent user cannot become an authenticated principal", async () => {
  const middleware = createAuthentication({ repository: {
    findToken: async () => ({ id: 1, userId: 1, expiresAt: new Date("2100-01-01"), revokedAt: null }),
    findUserById: async () => null
  }, now: () => new Date("2026-01-01") });
  const result = await invoke(middleware, { header: `Bearer ${"a".repeat(43)}` });
  assert.equal(result.status, 401); assert.equal(result.calls, 0);
});
test("independent tokens, revocation and no inherited authentication", async (t) => {
  const f = await fixture(t);
  await withApp(f.app, async (url) => {
    const first = await login(url); const second = await login(url);
    assert.notEqual(first, second);
    assert.equal((await fetch(`${url}/api/me`, { headers: bearer(first) })).status, 200);
    assert.equal((await fetch(`${url}/api/me`)).status, 401);
    assert.equal((await fetch(`${url}/api/me`, { headers: { Cookie: `token=${first}` } })).status, 401);
    assert.equal((await fetch(`${url}/api/tokens/current`, { method: "DELETE", headers: bearer(first) })).status, 204);
    assert.equal((await fetch(`${url}/api/me`, { headers: bearer(first) })).status, 401);
    assert.equal((await fetch(`${url}/api/me`, { headers: bearer(second) })).status, 200);
  });
});
test("lookup failures call next with the error once and do not grant access", async () => {
  const failure = new Error("database unavailable");
  for (const failAt of ["token", "user"]) {
    const middleware = createAuthentication({ repository: {
      findToken: async () => { if (failAt === "token") throw failure; return { userId: 1, expiresAt: new Date("2100-01-01") }; },
      findUserById: async () => { throw failure; }
    }, now: () => new Date() });
    const result = await invoke(middleware, { header: `Bearer ${"a".repeat(43)}` });
    assert.equal(result.calls, 1); assert.equal(result.error, failure);
    assert.equal(result.request.principal, undefined);
  }
});
test("HTTP lookup errors are sanitized and later requests recover", async (t) => {
  const f = await fixture(t);
  let fail = true;
  const repository = { ...f.repository, findToken: async (token) => {
    if (fail) throw new Error("secret database internals");
    return f.repository.findToken(token);
  } };
  await withApp(createApp({ repository, now: f.now }), async (url) => {
    const token = await login(url);
    const response = await fetch(`${url}/api/me`, { headers: bearer(token) });
    assert.equal(response.status, 500); assert.equal((await response.text()).includes("secret"), false);
    fail = false;
    assert.equal((await fetch(`${url}/api/me`, { headers: bearer(token) })).status, 200);
  });
});
