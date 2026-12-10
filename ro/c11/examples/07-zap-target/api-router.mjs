// OBIECTIV: furnizați o resursă REST publică pentru SPA-ul laboratorului de scanare.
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
