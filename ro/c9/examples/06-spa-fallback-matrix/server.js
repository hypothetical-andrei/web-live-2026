import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "public");
export function createApp() {
  const app = express();
  app.get("/api/health", (_q, r) => r.json({ data: { status: "ok" } }));
  app.use(express.static(root));
  app.get("/{*path}", (q, r, next) => {
    if (
      q.path.startsWith("/api/") ||
      path.extname(q.path) ||
      !q.accepts("html")
    )
      return next();
    r.sendFile(path.join(root, "index.html"));
  });
  app.use((q, r) => r.status(404).json({ error: { code: "not_found" } }));
  return app;
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  createApp().listen(3000, () =>
    console.log("SPA server listening on http://localhost:3000"),
  );
