// OBIECTIV: asociați capturarea inițială a cererii cu înregistrarea rezultatului înainte de răspuns.
// Citiți autorul autentificat din req.user; nu copiați corpurile cererilor sau răspunsurilor în jurnal.
import { randomUUID } from "node:crypto";
export function beginAudit(req, res, next) {
  req.audit = {
    id: randomUUID(),
    at: new Date().toISOString(),
    started: performance.now(),
    method: req.method,
    action: "request",
    resourceId: null,
  };
  res.set("X-Request-Id", req.audit.id);
  next();
}
export function auditOperation(action) {
  return (req, res, next) => {
    req.audit.action = action;
    req.audit.resourceId = req.params.id ?? null;
    next();
  };
}
export function auditAndRespond(logger) {
  return (req, res, next) => {
    const result = res.locals.result;
    if (!result) return next();
    const status = result.status;
    if (req.audit) {
      logger.log({
        level: status >= 500 ? "error" : status >= 400 ? "warn" : "info",
        message: "http_request",
        id: req.audit.id,
        at: req.audit.at,
        actorId: req.user?.id ?? null,
        method: req.audit.method,
        action: req.audit.action,
        resourceId: req.audit.resourceId,
        status,
        outcome:
          status >= 500 ? "failed" : status >= 400 ? "rejected" : "succeeded",
        resultCode: result.code,
        durationMs: Math.max(0, performance.now() - req.audit.started),
      });
    }
    // Trimiteți datele permise spre jurnal înainte de antete și corp. Aceasta nu garantează fsync pe disc.
    if (status === 401) res.set("WWW-Authenticate", "Bearer");
    if (status === 204) return res.status(status).end();
    res.status(status).json(result.body);
  };
}
