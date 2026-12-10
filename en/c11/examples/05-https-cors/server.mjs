// GOAL: observe exact-origin CORS around a Bearer REST API; optionally serve both origins with TLS.
import express from "express";
import https from "node:https";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createCors } from "./cors.mjs";
import { createAuth } from "./auth.mjs";
import { createAuthentication } from "./authentication.mjs";
import { createAuthRouter } from "./auth-router.mjs";
import { createApiRouter } from "./api-router.mjs";

export function createApp(options = {}) {
  const app = express();
  const auth = createAuth(options);
  const authenticate = createAuthentication(auth);
  app.use(createCors(options.allowedOrigin ?? "http://127.0.0.1:4000"));
  app.use(express.json({ limit: "4kb" }));
  app.use(["/api", "/auth"], (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  app.use("/auth", createAuthRouter(auth, authenticate));
  app.use("/api", createApiRouter(authenticate));
  app.use((err, req, res, _next) =>
    res
      .status(err.type === "entity.parse.failed" ? 400 : 500)
      .json({ error: "request_failed" }),
  );
  return app;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (Boolean(process.env.TLS_KEY) !== Boolean(process.env.TLS_CERT)) {
    throw new Error("TLS_KEY and TLS_CERT must be configured together");
  }
  const secure = Boolean(process.env.TLS_KEY && process.env.TLS_CERT);
  const scheme = secure ? "https" : "http";
  const app = createApp({ allowedOrigin: `${scheme}://127.0.0.1:4000` });
  const ui = express().use(
    express.static(fileURLToPath(new URL("./public", import.meta.url))),
  );
  const tls = secure && {
    key: readFileSync(process.env.TLS_KEY),
    cert: readFileSync(process.env.TLS_CERT),
  };
  for (const [service, port] of [
    [app, 3000],
    [ui, 4000],
  ]) {
    const server = secure ? https.createServer(tls, service) : service;
    server.listen(port, "127.0.0.1", () =>
      console.log(`${scheme}://127.0.0.1:${port}`),
    );
  }
}
