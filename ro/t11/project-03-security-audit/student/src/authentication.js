import { timingSafeEqual } from "node:crypto";

const sessions = new Map([["session-alice", Object.freeze({ principal: Object.freeze({ id: "u1", role: "member" }), csrfToken: "csrf-alice-constant-token" })]]);

export function compareTokens(expected, supplied) {
  const left = Buffer.from(expected);
  const right = Buffer.from(supplied);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function authenticate(request, _response, next) {
  const cookieSession = request.get("cookie")?.match(/(?:^|;\s*)session=([^;]+)/)?.[1];
  const session = sessions.get(cookieSession);
  if (session) {
    request.principal = session.principal;
    request.sessionCsrfToken = session.csrfToken;
    request.authMethod = "cookie";
  } else if (request.get("authorization") === "Bearer api-alice") {
    request.principal = Object.freeze({ id: "u1", role: "member" });
    request.authMethod = "bearer";
  }
  next();
}

export function requireAuthentication(request, response, next) {
  if (!request.principal) return response.status(401).json({ error: { code: "authentication_required", message: "Autentificarea este obligatorie" } });
  next();
}
