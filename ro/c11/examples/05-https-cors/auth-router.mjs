// OBIECTIV: separați autentificarea publică de API-ul protejat; revocarea verifică tokenul.
import { Router } from "express";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { digest } from "./auth.mjs";
import { verifyPassword } from "./passwords.mjs";
const fixture = JSON.parse(
  readFileSync(new URL("./fixture-password.json", import.meta.url)),
);
export function createAuthRouter({ users, tokens, now, ttlMs }, authenticate) {
  const router = Router();
  router.post("/tokens", async (req, res) => {
    const { username, password } = req.body ?? {};
    const valid =
      typeof password === "string" &&
      password.length <= 512 &&
      (await verifyPassword(password, fixture));
    const user = users.get(username);
    if (!valid || !user?.enabled)
      return res.status(401).json({ error: "invalid_credentials" });
    const raw = randomBytes(32).toString("base64url");
    const expiresAt = now() + ttlMs;
    tokens.set(digest(raw), { userId: user.id, expiresAt, revokedAt: null });
    res.status(201).json({ token: raw, expiresAt });
  });
  router.delete("/tokens/current", authenticate, (req, res) => {
    tokens.get(req.tokenHash).revokedAt = now();
    res.sendStatus(204);
  });
  return router;
}
