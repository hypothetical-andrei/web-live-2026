import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fixture, withApp } from "./helpers.js";
import { verifyPassword } from "../src/passwords.js";
import { createDatabase } from "../src/database.js";
import { createRepository, hashToken } from "../src/repository.js";

test("database, supplied password verification and hashed token issuance", async (t) => {
  const { database, repository, now } = await fixture(t);
  const user = await repository.findUserByEmail("ada@example.test");
  assert.equal(await verifyPassword("correct horse", user), true);
  assert.equal(await verifyPassword("wrong", user), false);
  const issued = await repository.issueToken(user.id, now());
  assert.match(issued.token, /^[A-Za-z0-9_-]{43}$/);
  const stored = await database.Token.findOne({ raw: true });
  assert.equal(stored.tokenHash, hashToken(issued.token));
  assert.equal(JSON.stringify(stored).includes(issued.token), false);
  assert.equal((await repository.findToken(issued.token)).userId, user.id);
});
test("health stays available before objective middleware is implemented", async (t) => {
  const { app } = await fixture(t);
  await withApp(app, async (url) => {
    const response = await fetch(`${url}/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { data: { status: "ok" } });
  });
});
test("file-backed credentials survive database reopen", async () => {
  const directory = await mkdtemp(join(tmpdir(), "auth-teaching-"));
  const storage = join(directory, "auth.sqlite");
  let database;
  try {
    database = await createDatabase({ storage });
    let repository = createRepository(database);
    const user = await repository.findUserByEmail("ada@example.test");
    const { token } = await repository.issueToken(user.id, new Date());
    await database.close(); database = null;
    database = await createDatabase({ storage });
    repository = createRepository(database);
    assert.equal((await repository.findToken(token)).userId, user.id);
    assert.equal(await database.User.count(), 3);
  } finally {
    if (database) await database.close();
    await rm(directory, { recursive: true, force: true });
  }
});
