import test from "node:test";
import assert from "node:assert/strict";
import { fixture, withApp, login, bearer, invoke, json } from "./helpers.js";
import { requireRole, requirePermission } from "../src/authorization.js";
import { createApp } from "../src/app.js";

// Rolul și permisiunile acordate sunt verificări distincte, fără ierarhie implicită.
test("role gate permits any named role without modifying the principal", async () => {
  const middleware = requireRole("member", "moderator");
  for (const role of ["member", "moderator"]) {
    const principal = Object.freeze({ id: 1, role });
    const result = await invoke(middleware, { principal });
    assert.equal(result.calls, 1); assert.equal(result.request.principal, principal);
  }
  const denied = await invoke(middleware, { principal: { role: "admin" } });
  assert.equal(denied.status, 403); assert.equal(denied.calls, 0);
});
test("permission gate requires every configured permission", async () => {
  const middleware = requirePermission("report:read", "report:resolve");
  for (const role of ["moderator", "admin"]) assert.equal((await invoke(middleware, { principal: { role } })).calls, 1);
  for (const role of ["member", "unknown", "toString", "__proto__"]) {
    const result = await invoke(middleware, { principal: { role } });
    assert.equal(result.status, 403); assert.equal(result.calls, 0);
  }
});
test("role configuration rejects empty and unknown names", () => {
  for (const args of [[], ["administrator"], ["member", "unknown"], [null], ["toString"]]) {
    assert.throws(() => requireRole(...args), TypeError);
  }
});
test("permission configuration rejects empty and unknown names", () => {
  for (const args of [[], ["report:erase"], ["report:read", "unknown"], [null]]) {
    assert.throws(() => requirePermission(...args), TypeError);
  }
});
test("both gates distinguish missing identity from insufficient access", async () => {
  for (const middleware of [requireRole("admin"), requirePermission("user:list")]) {
    const missing = await invoke(middleware);
    assert.equal(missing.status, 401); assert.equal(missing.headers["WWW-Authenticate"], "Bearer");
    assert.equal(missing.calls, 0);
    const forbidden = await invoke(middleware, { principal: { role: "member" }, body: { role: "admin", permissions: ["user:list"] } });
    assert.equal(forbidden.status, 403); assert.equal(forbidden.body.error.code, "forbidden");
    assert.equal(forbidden.calls, 0);
    assert.equal((await invoke(middleware, { principal: { role: "admin" } })).calls, 1);
  }
});
test("HTTP route matrix uses supplied database identities", async (t) => {
  const f = await fixture(t);
  for (const [email, adminStatus] of [["ada@example.test", 403], ["mira@example.test", 403], ["alex@example.test", 200]]) {
    await withApp(createApp({ repository: f.repository, now: f.now }), async (url) => {
      const token = await login(url, email);
      assert.equal((await fetch(`${url}/api/reports`, { headers: bearer(token) })).status, 200);
      assert.equal((await fetch(`${url}/api/admin/users`, { headers: bearer(token) })).status, adminStatus);
      assert.equal((await fetch(`${url}/api/reports`)).status, 401);
    });
  }
});
test("permission denial cannot mutate reports; handlers own missing and invalid state", async (t) => {
  const f = await fixture(t);
  await withApp(f.app, async (url) => {
    const member = await login(url); const moderator = await login(url, "mira@example.test");
    const hostile = json({ role: "admin", permissions: ["report:resolve"], ownerId: 1 }, { ...bearer(member), "x-role": "admin" });
    assert.equal((await fetch(`${url}/api/reports/r1/resolve?role=admin`, hostile)).status, 403);
    const before = await fetch(`${url}/api/reports`, { headers: bearer(moderator) });
    assert.equal((await before.json()).data[0].status, "submitted");
    const options = { method: "POST", headers: bearer(moderator) };
    assert.equal((await fetch(`${url}/api/reports/absent/resolve`, options)).status, 404);
    assert.equal((await fetch(`${url}/api/reports/r1/resolve`, options)).status, 200);
    assert.equal((await fetch(`${url}/api/reports/r1/resolve`, options)).status, 409);
  });
});
test("database role changes apply on the next request with the same token", async (t) => {
  const f = await fixture(t);
  await withApp(f.app, async (url) => {
    const token = await login(url); const user = await f.repository.findUserByEmail("ada@example.test");
    const options = { headers: bearer(token) };
    assert.equal((await fetch(`${url}/api/admin/users`, options)).status, 403);
    await f.database.User.update({ role: "admin" }, { where: { id: user.id } });
    assert.equal((await fetch(`${url}/api/admin/users`, options)).status, 200);
    await f.database.User.update({ role: "unknown" }, { where: { id: user.id } });
    assert.equal((await fetch(`${url}/api/admin/users`, options)).status, 403);
    assert.equal((await fetch(`${url}/api/reports`, options)).status, 403);
  });
});
test("interleaved users do not inherit another request's privileges", async (t) => {
  const f = await fixture(t);
  await withApp(f.app, async (url) => {
    const admin = await login(url, "alex@example.test"); const member = await login(url);
    for (const [token, expected] of [[admin, 200], [member, 403], [admin, 200], [member, 403]]) {
      assert.equal((await fetch(`${url}/api/admin/users`, { headers: bearer(token) })).status, expected);
    }
  });
});
