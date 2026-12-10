import express from "express";
import { fileURLToPath } from "node:url";
import { createAuthentication } from "./authentication.js";
import { createLogin } from "./login.js";
import { requireRole, requirePermission } from "./authorization.js";
import { createReportRepository } from "./report-repository.js";

export function createApp({ repository, now = () => new Date(), authenticate } = {}) {
  const app = express();
  app.use(express.static(fileURLToPath(new URL("../public/", import.meta.url))));
  app.disable("x-powered-by");
  app.use(express.json({ limit: "8kb" }));
  const requireUser = authenticate ?? createAuthentication({ repository, now });
  app.get("/health", (_request, response) => response.json({ data: { status: "ok" } }));
  app.use("/api", (_request, response, next) => { response.set("Cache-Control", "no-store"); next(); });
  app.post("/api/tokens", createLogin({ repository, now }));
  app.get("/api/me", requireUser, (request, response) => response.json({ data: request.principal }));
  app.delete("/api/tokens/current", requireUser, async (request, response) => {
    await repository.revokeToken(request.authenticatedTokenId, now());
    response.status(204).end();
  });
  const reports = createReportRepository();
  // Authenticate before checking access; handlers own the report state transition.
  app.get("/api/reports", requireUser, requirePermission("report:read"), (_request, response) => {
    response.json({ data: reports.list() });
  });
  app.post("/api/reports/:reportId/resolve", requireUser, requirePermission("report:resolve"), (request, response) => {
    const report = reports.findById(request.params.reportId);
    if (!report) return response.status(404).json({ error: { code: "report_not_found", message: "Report not found" } });
    if (report.status !== "submitted") return response.status(409).json({ error: { code: "invalid_report_state", message: "Report is not submitted" } });
    response.json({ data: reports.resolve(report.id) });
  });
  app.get("/api/admin/users", requireUser, requireRole("admin"), async (_request, response) => {
    response.json({ data: await repository.listUsers() });
  });
  app.use((_request, response) => response.status(404).json({ error: { code: "not_found", message: "Route not found" } }));
  app.use((error, _request, response, _next) => {
    if (error instanceof SyntaxError && "body" in error) {
      return response.status(400).json({ error: { code: "invalid_json", message: "Malformed JSON" } });
    }
    response.status(500).json({ error: { code: "internal_error", message: "Internal server error" } });
  });
  return app;
}
