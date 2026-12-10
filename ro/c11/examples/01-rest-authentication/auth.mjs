// OBIECTIV: stabiliți identitatea curentă de pe server din tokenul Bearer, la fiecare cerere.
// Urmăriți emiterea, căutarea hash-ului, expirarea/revocarea și identitatea atașată.
import { createHash, randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { verifyPassword } from "./passwords.mjs";
const fixture = JSON.parse(
  readFileSync(new URL("./fixture-password.json", import.meta.url)),
);
const digest = (value) => createHash("sha256").update(value).digest("hex");

export function createAuth({ now = Date.now, ttlMs = 60_000 } = {}) {
  const users = new Map([
    ["ada", { id: "ada", roles: ["member"], enabled: true }],
    ["mira", { id: "mira", roles: ["cat-admin"], enabled: true }],
    ["alex", { id: "alex", roles: ["cat-admin", "auditor"], enabled: true }],
  ]);
  const tokens = new Map();
  function authenticate(req, res, next) {
    const match = /^Bearer ([A-Za-z0-9_-]{43})$/i.exec(
      req.get("Authorization") ?? "",
    );
    const token = match && tokens.get(digest(match[1]));
    const user = token && users.get(token.userId);
    if (
      !token ||
      token.revokedAt !== null ||
      token.expiresAt <= now() ||
      !user?.enabled
    ) {
      return res
        .status(401)
        .set("WWW-Authenticate", "Bearer")
        .json({ error: "authentication_required" });
    }
    req.principal = { id: user.id, roles: [...user.roles] };
    req.tokenHash = digest(match[1]);
    next();
  }
  function mount(app) {
    app.post("/api/tokens", async (req, res) => {
      const { username, password } = req.body ?? {};
      // Verificați un hash real și pentru un cont necunoscut; refuzul public rămâne același.
      const valid =
        typeof password === "string" &&
        password.length <= 512 &&
        (await verifyPassword(password, fixture));
      const user = users.get(username);
      if (!valid || !user?.enabled)
        return res.status(401).json({ error: "invalid_credentials" });
      const raw = randomBytes(32).toString("base64url");
      const expiresAt = now() + ttlMs;
      tokens.set(digest(raw), { userId: user.id, expiresAt, revokedAt: null });
      res.status(201).json({ token: raw, expiresAt });
    });
    app.get("/api/me", authenticate, (req, res) => res.json(req.principal));
    app.delete("/api/tokens/current", authenticate, (req, res) => {
      tokens.get(req.tokenHash).revokedAt = now();
      res.sendStatus(204);
    });
  }
  return { users, tokens, authenticate, mount };
}
