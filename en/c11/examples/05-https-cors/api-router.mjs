// GOAL: define API routes behind authentication applied first inside the router.
import { Router } from "express";
export function createApiRouter(authenticate) {
  const router = Router();
  router.use(authenticate);
  router.get("/me", (req, res) => res.json(req.principal));
  return router;
}
