// OBIECTIV: autentificați întregul API prin router.use inițial, înaintea handler-elor sale.
import { digest } from "./auth.mjs";
export function createAuthentication({ users, tokens, now }) {
  return function authenticate(req, res, next) {
    const match = /^Bearer ([A-Za-z0-9_-]{43})$/i.exec(
      req.get("Authorization") ?? "",
    );
    const token = match && tokens.get(digest(match[1]));
    const user = token && users.get(token.userId);
    if (
      !token ||
      token.revokedAt !== null ||
      token.expiresAt <= now() ||
      !user?.enabled
    ) {
      return res
        .status(401)
        .set("WWW-Authenticate", "Bearer")
        .json({ error: "authentication_required" });
    }
    req.principal = { id: user.id, roles: [...user.roles] };
    req.tokenHash = digest(match[1]);
    next();
  };
}
