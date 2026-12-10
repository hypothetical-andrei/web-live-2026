export const permissionsByRole = Object.freeze({
  member: Object.freeze(["report:read"]),
  moderator: Object.freeze(["report:read", "report:resolve"]),
  admin: Object.freeze(["report:read", "report:resolve", "user:list"])
});
export const knownPermissions = Object.freeze([...new Set(Object.values(permissionsByRole).flat())]);
