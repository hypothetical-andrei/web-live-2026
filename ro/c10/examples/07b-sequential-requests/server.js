// Trei endpoint-uri de citire demonstrează cereri dependente și un eșec la fiecare pas.
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "dist");
export function createApp({ onRequest = () => {} } = {}) {
  const app = express();
  app.use("/api", (request, _response, next) => {
    onRequest(request.originalUrl.split("?")[0]);
    next();
  });
  function failed(request, response, step) {
    if (request.query.scenario !== `${step}-fails`) return false;
    response.status(503).json({ error: { code: "demo_failure" } });
    return true;
  }
  app.get("/api/participants/:id", (request, response) => {
    if (failed(request, response, "participant")) return;
    if (request.params.id !== "p1")
      return response
        .status(404)
        .json({ error: { code: "participant_missing" } });
    response.json({ data: { id: "p1", name: "Ana" } });
  });
  app.get("/api/participants/:id/registration", (request, response) => {
    if (failed(request, response, "registration")) return;
    if (request.params.id !== "p1")
      return response
        .status(404)
        .json({ error: { code: "registration_missing" } });
    response.json({ data: { id: "r1", participantId: "p1", sessionId: "s7" } });
  });
  app.get("/api/sessions/:id", (request, response) => {
    if (failed(request, response, "session")) return;
    if (request.params.id !== "s7")
      return response.status(404).json({ error: { code: "session_missing" } });
    response.json({ data: { id: "s7", title: "Starea clientului" } });
  });
  app.use(express.static(root));
  app.use((_request, response) =>
    response.status(404).json({ error: { code: "not_found" } }),
  );
  return app;
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  createApp().listen(3017, () =>
    console.log("Citiri secvențiale: http://localhost:3017"),
  );
