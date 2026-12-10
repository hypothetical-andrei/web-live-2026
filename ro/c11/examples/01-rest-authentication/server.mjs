// OBIECTIV: urmăriți autentificarea, o cerere REST protejată și revocarea dintr-un SPA.
import express from "express";
import { fileURLToPath } from "node:url";
import { createAuth } from "./auth.mjs";

export function createApp(options = {}) {
  const app = express();
  const auth = createAuth(options);
  app.disable("x-powered-by");
  app.use(express.json({ limit: "4kb" }));
  app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  auth.mount(app);
  app.use(express.static(fileURLToPath(new URL("./public", import.meta.url))));
  app.use((err, req, res, _next) => {
    res.status(err.type === "entity.parse.failed" ? 400 : 500).json({
      error:
        err.type === "entity.parse.failed" ? "invalid_json" : "internal_error",
    });
  });
  return app;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const server = createApp().listen(
    Number(process.env.PORT ?? 3000),
    "127.0.0.1",
    () => console.log(`http://127.0.0.1:${server.address().port}`),
  );
}
