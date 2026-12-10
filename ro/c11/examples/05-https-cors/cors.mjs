// OBIECTIV: răspundeți verificării prealabile înainte de autentificare; permiteți doar originea exactă a SPA-ului.
export function createCors(allowedOrigin) {
  return (req, res, next) => {
    const origin = req.get("Origin");
    res.vary("Origin");
    if (origin && origin !== allowedOrigin)
      return res.status(403).json({ error: "origin_denied" });
    if (origin) res.set("Access-Control-Allow-Origin", origin);
    if (req.method === "OPTIONS") {
      const method = req.get("Access-Control-Request-Method");
      const headers = (req.get("Access-Control-Request-Headers") ?? "")
        .toLowerCase()
        .split(",")
        .map((h) => h.trim())
        .filter(Boolean);
      if (
        !["GET", "POST", "DELETE"].includes(method) ||
        headers.some((h) => !["authorization", "content-type"].includes(h))
      ) {
        return res.status(403).json({ error: "preflight_denied" });
      }
      return res
        .set("Access-Control-Allow-Methods", "GET, POST, DELETE")
        .set("Access-Control-Allow-Headers", "Authorization, Content-Type")
        .sendStatus(204);
    }
    next();
  };
}
