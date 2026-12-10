// OBIECTIV: compuneți roluri în permisiuni fără o excepție implicită pentru administratori.
// Urmăriți permisiunile moștenite, reunirea rolurilor și verificarea pe server.
const roles = {
  member: { inherits: [], grants: ["cats:read"] },
  "cat-admin": { inherits: ["member"], grants: ["cats:edit:own"] },
  auditor: { inherits: [], grants: ["audit:read"] },
};
function expand(role, seen = new Set()) {
  if (seen.has(role)) throw new Error("Cyclic role composition");
  const definition = roles[role];
  if (!definition) return [];
  return [
    ...definition.grants,
    ...definition.inherits.flatMap((parent) =>
      expand(parent, new Set([...seen, role])),
    ),
  ];
}
export function permissionsFor(principal) {
  return [...new Set(principal.roles.flatMap((role) => expand(role)))];
}
export function requirePermission(permission) {
  if (!Object.values(roles).some((role) => role.grants.includes(permission)))
    throw new TypeError("Unknown permission");
  return (req, res, next) => {
    if (!req.principal)
      return res
        .status(401)
        .set("WWW-Authenticate", "Bearer")
        .json({ error: "authentication_required" });
    if (!permissionsFor(req.principal).includes(permission))
      return res.status(403).json({ error: "forbidden" });
    next();
  };
}
