import { HttpError } from "./http-error.mjs";
// GOAL: compose roles into capabilities without inventing an implicit admin bypass.
// Follow inherited grants, the union of assigned roles, then server enforcement.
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
    if (!req.user) return next(new HttpError(401, "authentication_required"));
    if (!permissionsFor(req.user).includes(permission))
      return next(new HttpError(403, "forbidden"));
    next();
  };
}
