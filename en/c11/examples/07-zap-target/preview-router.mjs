// GOAL: provide discoverable reflected XSS and a safe comparison for a local ZAP scan.
// This is intentionally vulnerable teaching code; all data is synthetic.
import { Router } from "express";
const escapeHtml = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
export function createPreviewRouter() {
  const router = Router();
  router.get(["/preview", "/preview-safe"], (req, res) => {
    const name =
      typeof req.query.name === "string"
        ? req.query.name.slice(0, 200)
        : "Luna";
    const safe = req.path === "/preview-safe";
    if (safe)
      res
        .set(
          "Content-Security-Policy",
          "default-src 'none'; frame-ancestors 'none'",
        )
        .set("X-Frame-Options", "DENY");
    // VULNERABILITY: a length bound is not HTML encoding. ZAP can probe the name parameter.
    const displayed = safe ? escapeHtml(name) : name;
    res
      .type("html")
      .send(
        `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Cat preview</title></head><body><h1>Cat preview</h1><p id="name">${displayed}</p><a href="/">Back to the local lab</a></body></html>`,
      );
  });
  return router;
}
