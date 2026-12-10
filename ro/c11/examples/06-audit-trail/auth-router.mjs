// OBIECTIV: separați autentificarea publică de API-ul protejat; revocarea verifică tokenul.
import { HttpError } from "./http-error.mjs";
import { auditOperation } from "./audit.mjs";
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
  router.post(
    "/tokens",
    auditOperation("token.issue"),
    async (req, res, next) => {
      const { username, password } = req.body ?? {};
      const valid =
        typeof password === "string" &&
        password.length <= 512 &&
        (await verifyPassword(password, fixture));
      const user = users.get(username);
      if (!valid || !user?.enabled)
        return next(new HttpError(401, "invalid_credentials"));
      const raw = randomBytes(32).toString("base64url");
      const expiresAt = now() + ttlMs;
      tokens.set(digest(raw), { userId: user.id, expiresAt, revokedAt: null });
      req.user = { id: user.id, roles: [...user.roles] };
      res.locals.result = {
        status: 201,
        code: "token_issued",
        body: { token: raw, expiresAt },
      };
      next();
    },
  );
  router.delete(
    "/tokens/current",
    auditOperation("token.revoke"),
    authenticate,
    (req, res, next) => {
      tokens.get(req.tokenHash).revokedAt = now();
      res.locals.result = { status: 204, code: "token_revoked" };
      next();
    },
  );
  return router;
}
