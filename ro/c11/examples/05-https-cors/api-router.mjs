// OBIECTIV: definiți rutele API în spatele autentificării aplicate la începutul routerului.
import { Router } from "express";
export function createApiRouter(authenticate) {
  const router = Router();
  router.use(authenticate);
  router.get("/me", (req, res) => res.json(req.principal));
  return router;
}
