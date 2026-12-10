// OBIECTIV: rulați o aplicație locală de test cu o vulnerabilitate ZAP reală și reproductibilă.
import express from "express";
import { fileURLToPath } from "node:url";
import { createApiRouter } from "./api-router.mjs";
import { createPreviewRouter } from "./preview-router.mjs";
export function createApp() {
  const app = express();
  app.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  app.use("/api", createApiRouter());
  app.use(createPreviewRouter());
  app.use(express.static(fileURLToPath(new URL("./public", import.meta.url))));
  return app;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const server = createApp().listen(
    Number(process.env.PORT ?? 4307),
    "127.0.0.1",
    () =>
      console.log(
        `LABORATOR LOCAL VULNERABIL: http://127.0.0.1:${server.address().port}`,
      ),
  );
}
