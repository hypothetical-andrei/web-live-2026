export function createAuthentication({ repository, now = () => new Date() }) {
  // TODO: Authenticate each request according to the specification.
  return (_request, response, _next) => response.status(501).json({
    error: { code: "authentication_not_implemented", message: "Authentication not implemented" }
  });
}
