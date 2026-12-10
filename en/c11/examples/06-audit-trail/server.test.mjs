import assert from "node:assert/strict";
import test from "node:test";
import express from "express";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "./server.mjs";
import { createAuditLog } from "./audit-log.mjs";
import { beginAudit, auditAndRespond } from "./audit.mjs";
import { open, login } from "./test-helpers.mjs";
const captureAudit = () => {
  const entries = [];
  return {
    entries,
    logger: { log: (entry) => entries.push(entry) },
    readEntries: async () => [...entries],
  };
};
test("paired middleware records the authenticated user and processing result before headers", async (t) => {
  const entries = [];
  let response;
  const app = express();
  app.use(beginAudit);
  app.use((req, res, next) => {
    response = res;
    req.user = { id: "verified-user" };
    res.locals.result = {
      status: 200,
      code: "processed",
      body: { privateValue: "not-for-the-log" },
    };
    next();
  });
  app.use(
    auditAndRespond({
      log: (entry) => {
        assert.equal(response.headersSent, false);
        entries.push(entry);
      },
    }),
  );
  const request = await open(app, t);
  assert.equal((await request("/")).status, 200);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].actorId, "verified-user");
  assert.equal(entries[0].resultCode, "processed");
  assert.ok(entries[0].durationMs >= 0);
  assert.ok(!JSON.stringify(entries).includes("not-for-the-log"));
});
test("successful, forbidden, anonymous and invalid requests reach the result audit without secrets", async (t) => {
  const auditLog = captureAudit();
  const request = await open(createApp({ auditLog }), t);
  const mira = await login(request);
  const alex = await login(request, "alex");
  await request("/api/cats/c1", {
    token: mira,
    method: "PATCH",
    body: { name: "Nova", actorId: "alex" },
  });
  await request("/api/cats/c2", {
    token: mira,
    method: "PATCH",
    body: { name: "Rejected" },
  });
  await request("/api/cats/c1", {
    token: mira,
    method: "PATCH",
    body: { name: "" },
  });
  await request("/api/cats/missing", {
    token: mira,
    method: "PATCH",
    body: { name: "Nova" },
  });
  assert.equal((await request("/api/me")).status, 401);
  assert.equal((await request("/api/audit", { token: mira })).status, 403);
  const { data: entries } = await request("/api/audit", { token: alex });
  const renames = entries.filter((e) => e.action === "cat.rename");
  assert.deepEqual(
    renames.map((e) => [
      e.actorId,
      e.resourceId,
      e.outcome,
      e.status,
      e.resultCode,
    ]),
    [
      ["mira", "c1", "succeeded", 200, "cat_renamed"],
      ["mira", "c2", "rejected", 403, "not_owner"],
      ["mira", "c1", "rejected", 400, "invalid_name"],
      ["mira", "missing", "rejected", 404, "cat_not_found"],
    ],
  );
  assert.ok(entries.some((e) => e.actorId === null && e.status === 401));
  const serialized = JSON.stringify(entries);
  for (const secret of [mira, alex, "violet meadow quiet river", "Rejected"])
    assert.ok(!serialized.includes(secret));
  assert.equal(
    (await request("/api/cats", { token: mira })).data[1].name,
    "Mochi",
  );
});
test("unexpected processing errors are logged as failed with a sanitized result", async (t) => {
  const auditLog = captureAudit();
  const cats = {
    get() {
      throw new Error("SQL internal secret");
    },
    values() {
      return [];
    },
  };
  const request = await open(createApp({ auditLog, cats }), t);
  const token = await login(request);
  const result = await request("/api/cats/c1", {
    token,
    method: "PATCH",
    body: { name: "Nova" },
  });
  assert.equal(result.status, 500);
  assert.deepEqual(result.data, { error: "internal_error" });
  const entry = auditLog.entries.at(-1);
  assert.equal(entry.outcome, "failed");
  assert.equal(entry.level, "error");
  assert.equal(entry.resultCode, "internal_error");
  assert.ok(!JSON.stringify(auditLog.entries).includes("SQL internal secret"));
});
test("auth router issues tokens for the API guard and revocation/expiry are audited", async (t) => {
  let time = 1000;
  const auditLog = captureAudit();
  const request = await open(
    createApp({ auditLog, now: () => time, ttlMs: 100 }),
    t,
  );
  assert.equal((await request("/api/unlisted")).status, 401);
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
  assert.ok(
    auditLog.entries.some(
      (e) => e.resultCode === "token_revoked" && e.actorId === "mira",
    ),
  );
});
test("Winston persists JSON events and size rotation enforces retention", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "audit-trail-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const audit = createAuditLog({
    directory,
    maxSize: "1k",
    maxFiles: 3,
    zippedArchive: false,
  });
  for (let i = 0; i < 40; i++) {
    audit.logger.log({
      level: "info",
      message: "http_request",
      id: `e${i}`,
      status: 200,
      resultCode: "processed",
      padding: "x".repeat(400),
    });
    // Observe completed writes before testing retention, rather than only the async queue.
    let written = false;
    for (let attempt = 0; attempt < 100; attempt++) {
      if ((await audit.readEntries()).some((entry) => entry.id === `e${i}`)) {
        written = true;
        break;
      }
      await new Promise((resolve) => setImmediate(resolve));
    }
    assert.ok(written, `event e${i} reached the file`);
  }
  await audit.close();
  const files = (await readdir(directory)).filter((name) =>
    /^audit-.*\.log(?:\.\d+)?$/.test(name),
  );
  assert.ok(files.length > 1 && files.length <= 3, JSON.stringify(files));
  const reopened = createAuditLog({
    directory,
    maxSize: "1k",
    maxFiles: 3,
    zippedArchive: false,
  });
  const entries = await reopened.readEntries();
  assert.ok(entries.some((e) => e.id === "e39"));
  assert.ok(
    entries.every(
      (e) => e.message === "http_request" && e.resultCode === "processed",
    ),
  );
  await reopened.close();
});

test("compressed rotated archives remain available to the audit reader", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "audit-archive-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const audit = createAuditLog({ directory, maxSize: "1k", maxFiles: 7 });
  audit.logger.log({
    level: "info",
    message: "http_request",
    id: "archive-1",
    padding: "x".repeat(1500),
  });
  for (let i = 0; i < 100; i++) {
    if ((await audit.readEntries()).some((entry) => entry.id === "archive-1"))
      break;
    await new Promise((resolve) => setImmediate(resolve));
  }
  const archive = new Promise((resolve) =>
    audit.logger.transports[0].once("archive", resolve),
  );
  audit.logger.log({ level: "info", message: "http_request", id: "archive-2" });
  await archive;
  await audit.close();
  assert.ok((await readdir(directory)).some((name) => name.endsWith(".gz")));
  const reopened = createAuditLog({ directory, maxSize: "1k", maxFiles: 7 });
  const ids = (await reopened.readEntries()).map((entry) => entry.id);
  assert.ok(ids.includes("archive-1") && ids.includes("archive-2"));
  await reopened.close();
});
