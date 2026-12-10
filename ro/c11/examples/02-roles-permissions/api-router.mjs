// OBIECTIV: definiți funcțiile API în spatele autentificării comune și al permisiunilor.
import { Router } from "express";
import { permissionsFor, requirePermission } from "./access-control.mjs";
export function createApiRouter(authenticate) {
  const router = Router();
  router.use(authenticate);
  router.get("/me", (req, res) => res.json(req.principal));
  router.get("/capabilities", (req, res) =>
    res.json({ permissions: permissionsFor(req.principal) }),
  );
  router.get("/cats", requirePermission("cats:read"), (req, res) =>
    res.json([{ id: "c1", name: "Luna" }]),
  );
  router.get("/admin-tools", requirePermission("cats:edit:own"), (req, res) =>
    res.json({ feature: "cat-administration", scope: "owned-cats-only" }),
  );
  router.get("/audit", requirePermission("audit:read"), (req, res) =>
    res.json({ feature: "audit-review" }),
  );
  return router;
}
