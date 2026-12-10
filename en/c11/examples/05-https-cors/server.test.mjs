import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "./server.mjs";
import { open, login } from "./test-helpers.mjs";

test("exact origins and Bearer preflight do not replace authentication", async (t) => {
  const origin = "http://127.0.0.1:4000";
  const request = await open(createApp(), t);
  const preflight = await request("/api/me", {
    method: "OPTIONS",
    headers: {
      Origin: origin,
      "Access-Control-Request-Method": "GET",
      "Access-Control-Request-Headers": "authorization",
    },
  });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get("access-control-allow-origin"), origin);
  assert.match(preflight.headers.get("vary"), /Origin/);
  assert.equal(preflight.headers.get("access-control-allow-credentials"), null);
  assert.equal(
    (await request("/api/me", { headers: { Origin: origin } })).status,
    401,
  );
  assert.equal(
    (await request("/api/me", { headers: { Origin: origin + ".evil" } }))
      .status,
    403,
  );
  assert.equal(
    (
      await request("/api/me", {
        method: "OPTIONS",
        headers: { Origin: origin, "Access-Control-Request-Method": "PATCH" },
      })
    ).status,
    403,
  );
  const token = await login(request);
  assert.equal((await request("/api/me", { token })).status, 200);
  assert.equal(
    (await request("/api/me", { token, headers: { Origin: origin } })).status,
    200,
  );
});

// TLS is exercised with a generated local certificate and explicit trust, never disabled verification.
import https from "node:https";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
test("HTTPS encrypts a real request and requires certificate trust", async (t) => {
  const directory = mkdtempSync(join(tmpdir(), "lecture11-tls-"));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const key = join(directory, "key.pem");
  const cert = join(directory, "cert.pem");
  execFileSync(
    "openssl",
    [
      "req",
      "-x509",
      "-newkey",
      "rsa:2048",
      "-nodes",
      "-days",
      "1",
      "-subj",
      "/CN=127.0.0.1",
      "-addext",
      "subjectAltName=IP:127.0.0.1",
      "-keyout",
      key,
      "-out",
      cert,
    ],
    { stdio: "ignore" },
  );
  const ca = readFileSync(cert);
  const server = https
    .createServer({ key: readFileSync(key), cert: ca }, createApp())
    .listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const url = `https://127.0.0.1:${server.address().port}/api/me`;
  const get = (options) =>
    new Promise((resolve, reject) => {
      https
        .get(url, options, (response) => {
          response.resume();
          response.on("end", () => resolve(response.statusCode));
        })
        .on("error", reject);
    });
  assert.equal(await get({ ca }), 401);
  await assert.rejects(
    get({}),
    (error) => error.code === "DEPTH_ZERO_SELF_SIGNED_CERT",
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
