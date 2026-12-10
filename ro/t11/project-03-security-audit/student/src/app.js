import express from "express";
import { fileURLToPath } from "node:url";
import { authenticate, compareTokens, requireAuthentication } from "./authentication.js";
import { buildProfileSearch, corsForTrustedOrigin, renderProfileCard, requireCsrf } from "./security-boundary.js";
import { createProfileRepository } from "./profile-repository.js";

export function createApp({ config, repository = createProfileRepository(), compare = compareTokens } = {}) {
  const app = express();
  app.use(express.static(fileURLToPath(new URL("../public/", import.meta.url))));
  app.disable("x-powered-by");
  app.use(express.json({ limit: "16kb" }));
  app.use(corsForTrustedOrigin({ trustedOrigins: config.trustedOrigins }));
  app.use(authenticate);
  app.get("/health", (_request, response) => response.json({ status: "ok" }));
  app.get("/api/profiles", async (request, response, next) => { try { response.json({ data: await repository.search(buildProfileSearch(request.query.term)) }); } catch (error) { next(error); } });
  app.patch("/api/profile", requireAuthentication, requireCsrf({ compareTokens: compare }), async (request, response, next) => { try { response.json({ data: await repository.update(request.principal.id, request.body) }); } catch (error) { next(error); } });
  app.get("/profiles/:id", async (request, response, next) => { try { const profile = await repository.findById(request.params.id); if (!profile) return response.status(404).send("Profilul nu a fost găsit"); response.type("html").send(renderProfileCard(profile)); } catch (error) { next(error); } });
  app.use((_request, response) => response.status(404).json({ error: { code: "not_found", message: "Ruta nu a fost găsită" } }));
  app.use((error, _request, response, _next) => { const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500 ? error.status : 500; const code = status === 500 ? "internal_error" : (error.code ?? "bad_request"); response.status(status).json({ error: { code, message: status === 500 ? "Eroare neașteptată a serverului" : error.message } }); });
  return { app, repository };
}
