// OBIECTIV: verificările și handler-ele produc rezultate; aplicația le înregistrează și le trimite ulterior.
import { Router } from "express";
import { requirePermission } from "./access-control.mjs";
import { loadCat, requireOwner } from "./resource-access.mjs";
import { auditOperation } from "./audit.mjs";
import { HttpError } from "./http-error.mjs";
export function createApiRouter(
  authenticate,
  {
    auditLog,
    cats = new Map([
      ["c1", { id: "c1", name: "Luna", ownerId: "mira" }],
      ["c2", { id: "c2", name: "Mochi", ownerId: "alex" }],
    ]),
  },
) {
  const router = Router();
  router.use(authenticate);
  router.get("/me", auditOperation("identity.read"), (req, res, next) => {
    res.locals.result = { status: 200, code: "identity_read", body: req.user };
    next();
  });
  router.get(
    "/audit",
    auditOperation("audit.read"),
    requirePermission("audit:read"),
    async (req, res, next) => {
      res.locals.result = {
        status: 200,
        code: "audit_read",
        body: await auditLog.readEntries(),
      };
      next();
    },
  );
  router.get(
    "/cats",
    auditOperation("cats.list"),
    requirePermission("cats:read"),
    (req, res, next) => {
      res.locals.result = {
        status: 200,
        code: "cats_listed",
        body: [...cats.values()],
      };
      next();
    },
  );
  router.patch(
    "/cats/:id",
    auditOperation("cat.rename"),
    requirePermission("cats:edit:own"),
    loadCat(cats),
    requireOwner,
    (req, res, next) => {
      if (
        typeof req.body?.name !== "string" ||
        !req.body.name.trim() ||
        req.body.name.length > 60
      ) {
        return next(new HttpError(400, "invalid_name"));
      }
      req.cat.name = req.body.name.trim();
      res.locals.result = { status: 200, code: "cat_renamed", body: req.cat };
      next();
    },
  );
  return router;
}
