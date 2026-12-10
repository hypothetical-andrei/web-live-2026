// OBIECTIV: partajați conturile și tokenurile între autentificare și routere.
import { createHash } from "node:crypto";
export const digest = (value) =>
  createHash("sha256").update(value).digest("hex");
export function createAuth({ now = Date.now, ttlMs = 60_000 } = {}) {
  const users = new Map([
    ["ada", { id: "ada", roles: ["member"], enabled: true }],
    ["mira", { id: "mira", roles: ["cat-admin"], enabled: true }],
    ["alex", { id: "alex", roles: ["cat-admin", "auditor"], enabled: true }],
  ]);
  const tokens = new Map();
  return { users, tokens, now, ttlMs };
}
