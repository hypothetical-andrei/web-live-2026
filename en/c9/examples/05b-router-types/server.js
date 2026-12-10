// Start with static hosting only. Enable the narrow browser-route fallback to repair refresh.
// The URL fragment never reaches this server; the hash example requests /hash/.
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
    response.status(404).type("text").send("Not found"),
  );
  return app;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  createApp({
    spaFallback: process.argv.includes("--fallback"),
    onRequest: (pathname) => console.log("Request path:", pathname),
  }).listen(3002, () =>
    console.log("Router comparison: http://localhost:3002/browser/ and /hash/"),
  );
}
