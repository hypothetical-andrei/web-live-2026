import { toPrincipal } from "./repository.js";

export function createAuthentication({ repository, now = () => new Date() }) {
  return async function authenticate(request, response, next) {
    const deny = () => response.status(401).set("WWW-Authenticate", "Bearer")
      .json({ error: { code: "authentication_required", message: "Bearer authentication required" } });
    const match = /^Bearer ([A-Za-z0-9_-]{43})$/i.exec(request.get("Authorization") ?? "");
    if (!match) return deny();
    try {
      const token = await repository.findToken(match[1]);
      if (!token || token.revokedAt || new Date(token.expiresAt).getTime() <= now().getTime()) return deny();
      const user = await repository.findUserById(token.userId);
      if (!user || !user.enabled) return deny();
      request.principal = toPrincipal(user);
      request.authenticatedTokenId = token.id;
      next();
    } catch (error) {
      next(error);
    }
  };
}
