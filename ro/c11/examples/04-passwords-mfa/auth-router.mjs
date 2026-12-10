// OBIECTIV: parola pornește verificarea suplimentară; doar MFA reușit emite tokenul API.
import { Router } from "express";
import { readFileSync } from "node:fs";
import QRCode from "qrcode";
import { verifyPassword } from "./passwords.mjs";
import { isLocked, recordFailure } from "./auth.mjs";
import { beginMfa, completeMfa } from "./mfa.mjs";
const fixture = JSON.parse(
  readFileSync(new URL("./fixture-password.json", import.meta.url)),
);
export function createAuthRouter(state, authenticate) {
  const router = Router();
  const user = state.users.get("mira");
  // Un cont demonstrativ: blocarea pe cont împiedică ocolirea limitei prin verificări noi.
  router.use(["/login", "/mfa"], (req, res, next) => {
    if (isLocked(user, state.now()))
      return res.status(429).json({ error: "retry_later" });
    next();
  });
  router.post("/login", async (req, res) => {
    const { username, password } = req.body ?? {};
    const valid =
      typeof password === "string" &&
      password.length <= 512 &&
      (await verifyPassword(password, fixture));
    if (!valid || username !== user.id || !user.enabled) {
      recordFailure(user, state.now());
      return res.status(401).json({ error: "invalid_credentials" });
    }
    if (isLocked(user, state.now()))
      return res.status(429).json({ error: "retry_later" });
    const challenge = beginMfa(state, user);
    if (challenge.enrollment) {
      challenge.enrollment.qrDataUrl = await QRCode.toDataURL(
        challenge.enrollment.uri,
      );
    }
    res.status(202).json(challenge);
  });
  router.post("/mfa", (req, res) => {
    const result = completeMfa(state, req.body?.challengeId, req.body?.code);
    res.status(result.error ? 401 : 201).json(result);
  });
  router.delete("/tokens/current", authenticate, (req, res) => {
    state.tokens.get(req.tokenHash).revokedAt = state.now();
    res.sendStatus(204);
  });
  return router;
}
