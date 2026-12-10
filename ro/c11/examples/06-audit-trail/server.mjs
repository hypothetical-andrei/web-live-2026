// OBIECTIV: capturați contextul, procesați și autentificați, apoi înregistrați rezultatul înainte de răspuns.
import { beginAudit, auditAndRespond } from "./audit.mjs";
import { createAuditLog } from "./audit-log.mjs";
import { HttpError, errorResult } from "./http-error.mjs";
import express from "express";
import { fileURLToPath } from "node:url";
import { createAuth } from "./auth.mjs";
import { createAuthentication } from "./authentication.mjs";
import { createAuthRouter } from "./auth-router.mjs";
import { createApiRouter } from "./api-router.mjs";

export function createApp(options = {}) {
  const app = express();
  const auditLog =
    options.auditLog ?? createAuditLog({ directory: options.logDirectory });
  app.locals.auditLog = auditLog;
  app.use(["/api", "/auth"], beginAudit);
  const auth = createAuth(options);
  const authenticate = createAuthentication(auth);
  app.disable("x-powered-by");
  app.use(express.json({ limit: "4kb" }));
  app.use(["/api", "/auth"], (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  app.use("/auth", createAuthRouter(auth, authenticate));
  app.use("/api", createApiRouter(authenticate, { ...options, auditLog }));
  app.use(["/api", "/auth"], (req, res, next) => {
    if (!res.locals.result) return next(new HttpError(404, "not_found"));
    next();
  });
  app.use(errorResult);
  app.use(auditAndRespond(auditLog.logger));
  app.use(express.static(fileURLToPath(new URL("./public", import.meta.url))));
  return app;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const app = createApp({ logDirectory: process.env.AUDIT_LOG_DIR });
  const server = app.listen(Number(process.env.PORT ?? 3000), "127.0.0.1", () =>
    console.log(`http://127.0.0.1:${server.address().port}`),
  );
  const shutdown = () =>
    server.close(async () => {
      await app.locals.auditLog.close();
    });
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}
