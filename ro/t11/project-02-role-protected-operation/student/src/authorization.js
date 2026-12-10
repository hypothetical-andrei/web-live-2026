// TODO: Implementează cele două verificări distincte din specificație.
export function requireRole(...roles) {
  return (_request, response, _next) => response.status(501).json({
    error: { code: "authorization_not_implemented", message: "Autorizare neimplementată" }
  });
}

export function requirePermission(...permissions) {
  return (_request, response, _next) => response.status(501).json({
    error: { code: "authorization_not_implemented", message: "Autorizare neimplementată" }
  });
}
