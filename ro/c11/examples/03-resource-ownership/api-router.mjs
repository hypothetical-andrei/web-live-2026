// OBIECTIV: definiți rutele API în spatele autentificării aplicate la începutul routerului.
import { Router } from "express";
import { requirePermission } from "./access-control.mjs";
import { loadCat, requireOwner } from "./resource-access.mjs";
export function createApiRouter(authenticate) {
  const router = Router();
  router.use(authenticate);
  router.get("/me", (req, res) => res.json(req.principal));
  const cats = new Map([
    ["c1", { id: "c1", name: "Luna", ownerId: "mira" }],
    ["c2", { id: "c2", name: "Mochi", ownerId: "alex" }],
  ]);
  router.get("/cats", requirePermission("cats:read"), (req, res) =>
    res.json([...cats.values()]),
  );
  router.patch(
    "/cats/:id",
    requirePermission("cats:edit:own"),
    loadCat(cats),
    requireOwner,
    (req, res) => {
      const cat = req.cat;
      if (
        typeof req.body?.name !== "string" ||
        !req.body.name.trim() ||
        req.body.name.length > 60
      ) {
        return res.status(400).json({ error: "invalid_name" });
      }
      cat.name = req.body.name.trim();
      res.json(cat);
    },
  );
  return router;
}
