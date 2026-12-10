// OBIECTIV: păstrați contul demonstrativ, verificările în curs și tokenurile pentru ambele etape MFA.
import { createHash } from "node:crypto";
export const digest = (value) =>
  createHash("sha256").update(value).digest("hex");
export function createAuth({
  now = Date.now,
  ttlMs = 60_000,
  challengeTtlMs = 120_000,
} = {}) {
  const user = {
    id: "mira",
    roles: ["cat-admin"],
    enabled: true,
    totpSecret: null,
    lastCounter: -1,
    failures: 0,
    lockedUntil: 0,
  };
  return {
    users: new Map([[user.id, user]]),
    tokens: new Map(),
    challenges: new Map(),
    now,
    ttlMs,
    challengeTtlMs,
  };
}
// Încercările eșuate se numără și după o verificare nouă; parola corectă nu resetează numărătoarea.
export function isLocked(user, now) {
  if (user.lockedUntil > now) return true;
  if (user.lockedUntil) {
    user.failures = 0;
    user.lockedUntil = 0;
  }
  return false;
}
export function recordFailure(user, now) {
  user.failures += 1;
  if (user.failures >= 5) user.lockedUntil = now + 30_000;
}
