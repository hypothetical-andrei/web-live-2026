import assert from "node:assert/strict";
import test from "node:test";
import * as OTPAuth from "otpauth";
import { createApp } from "./server.mjs";
import { createTotp } from "./mfa.mjs";
import { open } from "./test-helpers.mjs";
const credentials = { username: "mira", password: "violet meadow quiet river" };
const start = (request) =>
  request("/auth/login", { method: "POST", body: credentials });
const verify = (request, challengeId, code) =>
  request("/auth/mfa", { method: "POST", body: { challengeId, code } });

test("real TOTP enrollment gates API access; later logins require the enrolled authenticator", async (t) => {
  let time = 1_800_000_000_000;
  const request = await open(createApp({ now: () => time }), t);
  assert.equal((await request("/api/me")).status, 401);
  assert.equal(
    (
      await request("/auth/login", {
        method: "POST",
        body: { ...credentials, password: "wrong" },
      })
    ).status,
    401,
  );
  const login = await start(request);
  assert.equal(login.status, 202);
  assert.equal(login.data.token, undefined);
  assert.match(login.data.enrollment.qrDataUrl, /^data:image\/png;base64,/);
  const authenticator = OTPAuth.URI.parse(login.data.enrollment.uri);
  assert.equal(authenticator.secret.base32, login.data.enrollment.secret);
  assert.equal(
    (await request("/api/me", { token: login.data.challengeId })).status,
    401,
  );
  const code = authenticator.generate({ timestamp: time });
  const accepted = await verify(request, login.data.challengeId, code);
  assert.equal(accepted.status, 201);
  assert.equal(
    (await request("/api/cats", { token: accepted.data.token })).status,
    200,
  );
  assert.equal(
    (await verify(request, login.data.challengeId, code)).status,
    401,
  );
  await request("/auth/tokens/current", {
    method: "DELETE",
    token: accepted.data.token,
  });
  assert.equal(
    (await request("/api/me", { token: accepted.data.token })).status,
    401,
  );
  const next = await start(request);
  assert.equal(next.data.enrollment, undefined);
  assert.equal(
    (await verify(request, next.data.challengeId, code)).data.error,
    "code_reused",
  );
  time += 30_000;
  const signedIn = await verify(
    request,
    next.data.challengeId,
    authenticator.generate({ timestamp: time }),
  );
  assert.equal(signedIn.status, 201);
  time += 60_000;
  assert.equal(
    (await request("/api/me", { token: signedIn.data.token })).status,
    401,
  );
});

test("expired/replaced challenges and stale codes do not grant access", async (t) => {
  let time = 1_800_000_000_000;
  const request = await open(createApp({ now: () => time }), t);
  const first = await start(request);
  const second = await start(request);
  assert.equal(
    (await verify(request, first.data.challengeId, "000000")).data.error,
    "challenge_invalid",
  );
  const old = createTotp(second.data.enrollment.secret).generate({
    timestamp: time - 90_000,
  });
  assert.equal(
    (await verify(request, second.data.challengeId, old)).data.error,
    "invalid_code",
  );
  time += 120_000;
  assert.equal(
    (await verify(request, second.data.challengeId, "000000")).data.error,
    "challenge_expired",
  );
});

test("fresh password challenges do not bypass the account attempt limit", async (t) => {
  let time = 1_800_000_000_000;
  const request = await open(createApp({ now: () => time }), t);
  const enrollment = await start(request);
  const initialCode = createTotp(enrollment.data.enrollment.secret).generate({
    timestamp: time,
  });
  const issued = await verify(
    request,
    enrollment.data.challengeId,
    initialCode,
  );
  assert.equal(issued.status, 201);
  for (let i = 0; i < 5; i++) {
    const login = await start(request);
    assert.equal(login.status, 202);
    assert.equal(
      (await verify(request, login.data.challengeId, "bad-code")).status,
      401,
    );
  }
  assert.equal((await start(request)).status, 429);
  assert.equal(
    (
      await request("/auth/tokens/current", {
        method: "DELETE",
        token: issued.data.token,
      })
    ).status,
    204,
  );
  time += 30_000;
  assert.equal((await start(request)).status, 202);
});

test("authenticator settings match the RFC 6238 SHA1 vector truncated to six digits", () => {
  const totp = createTotp("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ");
  assert.equal(totp.generate({ timestamp: 59_000 }), "287082");
});
