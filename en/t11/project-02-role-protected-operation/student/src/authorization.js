// TODO: Implement the two distinct access checks from the specification.
export function requireRole(...roles) {
  return (_request, response, _next) => response.status(501).json({
    error: { code: "authorization_not_implemented", message: "Authorization not implemented" }
  });
}

export function requirePermission(...permissions) {
  return (_request, response, _next) => response.status(501).json({
    error: { code: "authorization_not_implemented", message: "Authorization not implemented" }
  });
}
