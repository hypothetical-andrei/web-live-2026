// GOAL: a login challenge cannot pass the same API guard as an MFA-issued token.
import { Router } from "express";
export function createApiRouter(authenticate) {
  const router = Router();
  router.use(authenticate);
  router.get("/me", (req, res) => res.json(req.principal));
  router.get("/cats", (req, res) => res.json([{ id: "c1", name: "Luna" }]));
  return router;
}
