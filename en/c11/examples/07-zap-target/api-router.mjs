// GOAL: supply a small public REST resource for the scanner lab SPA.
import { Router } from "express";
export function createApiRouter() {
  const router = Router();
  router.get("/cats", (req, res) =>
    res.json([
      { id: "c1", name: "Luna" },
      { id: "c2", name: "Mochi" },
    ]),
  );
  return router;
}
