// Scenariile de eroare intenționate fac rezultatele HTTP reale ușor de observat.
// Folosiți build-ul pe această origine pentru a observa conexiunea întreruptă ca eroare de transport.
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "dist");
export function createApp() {
  const app = express();
  app.get("/api/:resource", async (request, response) => {
    const { resource } = request.params;
    const scenario = request.query.scenario ?? "ok";
    if (!["notes", "profile", "notices"].includes(resource))
      return response.status(404).json({ error: { code: "not_found" } });
    if (scenario === "transport") return request.socket.destroy();
    if (scenario === "slow")
      await new Promise((resolve) => setTimeout(resolve, 650));
    if (scenario === "app-error")
      return response
        .status(422)
        .json({ error: { code: "filter_not_allowed" } });
    if (
      scenario === "server-error" ||
      (scenario === "one-fails" && resource === "notices") ||
      scenario === "both-fail"
    )
      return response.status(503).json({ error: { code: "service_busy" } });
    if (scenario === "invalid-json")
      return response.type("text").send("not JSON");
    const data = {
      notes: [{ id: 1, title: "Notiță confirmată de server" }],
      profile: { name: "Ana" },
      notices: ["Build reușit"],
    };
    response.json({ data: data[resource] });
  });
  app.use(express.static(root));
  app.use((_request, response) =>
    response.status(404).json({ error: { code: "not_found" } }),
  );
  return app;
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  createApp().listen(3008, () => console.log("Demo: http://localhost:3008"));
