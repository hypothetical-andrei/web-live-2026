import assert from "node:assert/strict";
import test from "node:test";
import { hashPassword, verifyPassword, passwordProblem } from "./passwords.mjs";
test("fresh salts and expensive verification; policy permits phrases and long passwords", async () => {
  const password = "violet meadow quiet river";
  const a = await hashPassword(password);
  const b = await hashPassword(password);
  assert.notEqual(a.salt, b.salt);
  assert.notEqual(a.hash, b.hash);
  assert.equal(await verifyPassword(password, a), true);
  assert.equal(await verifyPassword("wrong", a), false);
  assert.equal(a.N, 2 ** 17);
  assert.equal(passwordProblem(password), null);
  assert.equal(passwordProblem("a".repeat(64)), null);
  assert.equal(passwordProblem("short"), "password_length");
  assert.equal(passwordProblem("passwordpassword"), "password_blocklisted");
});
