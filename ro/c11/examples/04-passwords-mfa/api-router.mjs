// OBIECTIV: verificarea intermediară nu poate trece de aceeași protecție API ca un token emis după MFA.
import { Router } from "express";
export function createApiRouter(authenticate) {
  const router = Router();
  router.use(authenticate);
  router.get("/me", (req, res) => res.json(req.principal));
  router.get("/cats", (req, res) => res.json([{ id: "c1", name: "Luna" }]));
  return router;
}
