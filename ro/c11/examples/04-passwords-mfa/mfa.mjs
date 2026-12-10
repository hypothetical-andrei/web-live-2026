// OBIECTIV: verificați coduri reale din aplicația de autentificare înainte de emiterea tokenului.
// OTPAuth verifică TOTP; aplicația gestionează durata, reutilizarea și starea contului.
import * as OTPAuth from "otpauth";
import { randomBytes } from "node:crypto";
import { digest, recordFailure } from "./auth.mjs";
export function createTotp(secret) {
  return new OTPAuth.TOTP({
    issuer: "WebTech Lab 11",
    label: "mira",
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    secret: OTPAuth.Secret.fromBase32(secret),
  });
}
export function beginMfa(state, user) {
  const timestamp = state.now();
  // O singură autentificare în curs pentru fiecare cont păstrează demonstrația simplă și limitată.
  for (const [key, challenge] of state.challenges) {
    if (challenge.userId === user.id || challenge.expiresAt <= timestamp)
      state.challenges.delete(key);
  }
  const secret = user.totpSecret ?? new OTPAuth.Secret({ size: 20 }).base32;
  const challengeId = randomBytes(32).toString("base64url");
  const expiresAt = timestamp + state.challengeTtlMs;
  state.challenges.set(digest(challengeId), {
    userId: user.id,
    secret,
    expiresAt,
  });
  return {
    challengeId,
    expiresAt,
    ...(user.totpSecret
      ? {}
      : {
          enrollment: { secret, uri: createTotp(secret).toString() },
        }),
  };
}
export function completeMfa(state, challengeId, code) {
  const timestamp = state.now();
  const key = typeof challengeId === "string" ? digest(challengeId) : "";
  const challenge = state.challenges.get(key);
  if (!challenge) return { error: "challenge_invalid" };
  if (challenge.expiresAt <= timestamp) {
    state.challenges.delete(key);
    return { error: "challenge_expired" };
  }
  const user = state.users.get(challenge.userId);
  if (!user?.enabled) {
    state.challenges.delete(key);
    return { error: "challenge_invalid" };
  }
  const totp = createTotp(challenge.secret);
  const delta =
    typeof code === "string" && /^\d{6}$/.test(code)
      ? totp.validate({ token: code, timestamp, window: 1 })
      : null;
  // Zero este un rezultat valid. Un cod este acceptat o singură dată pe cont și interval de timp.
  const counter = delta === null ? -1 : totp.counter({ timestamp }) + delta;
  if (delta === null || counter <= user.lastCounter) {
    recordFailure(user, timestamp);
    return { error: delta === null ? "invalid_code" : "code_reused" };
  }
  // Această secțiune sincronă consumă verificarea înainte ca altă cerere să o poată folosi.
  user.totpSecret = challenge.secret;
  user.lastCounter = counter;
  user.failures = 0;
  state.challenges.delete(key);
  const token = randomBytes(32).toString("base64url");
  const expiresAt = timestamp + state.ttlMs;
  state.tokens.set(digest(token), {
    userId: user.id,
    expiresAt,
    revokedAt: null,
  });
  return { token, expiresAt };
}
