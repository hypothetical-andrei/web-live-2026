// OBIECTIV: oferiți un XSS reflectat ușor de găsit și o comparație sigură pentru o scanare ZAP locală.
// Acest cod didactic este intenționat vulnerabil; toate datele sunt fictive.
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
    // VULNERABILITATE: limita de lungime nu codifică HTML. ZAP poate testa parametrul name.
    const displayed = safe ? escapeHtml(name) : name;
    res
      .type("html")
      .send(
        `<!doctype html><html lang="ro"><head><meta charset="utf-8"><title>Previzualizare pisică</title></head><body><h1>Previzualizare pisică</h1><p id="name">${displayed}</p><a href="/">Înapoi la laboratorul local</a></body></html>`,
      );
  });
  return router;
}
