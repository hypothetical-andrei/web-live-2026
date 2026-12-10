// Inițial se servesc doar fișiere statice. Fallback-ul pentru rutele browser repară reîncărcarea.
// Fragmentul URL nu ajunge la server; exemplul hash cere /hash/.
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "dist");
export function createApp({ spaFallback = false, onRequest = () => {} } = {}) {
  const app = express();
  app.use((request, _response, next) => {
    onRequest(request.path);
    next();
  });
  app.get("/", (_request, response) => response.redirect("/browser/"));
  app.use(express.static(root));
  if (spaFallback) {
    app.get("/browser/{*route}", (request, response, next) => {
      if (path.extname(request.path) || !request.accepts("html")) return next();
      response.sendFile(path.join(root, "browser/index.html"));
    });
  }
  app.use((_request, response) =>
    response.status(404).type("text").send("Resursa nu a fost găsită"),
  );
  return app;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  createApp({
    spaFallback: process.argv.includes("--fallback"),
    onRequest: (pathname) => console.log("Calea cererii:", pathname),
  }).listen(3002, () =>
    console.log(
      "Comparația routerelor: http://localhost:3002/browser/ and /hash/",
    ),
  );
}
