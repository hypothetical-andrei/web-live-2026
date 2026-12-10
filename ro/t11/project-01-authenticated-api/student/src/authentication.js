export function createAuthentication({ repository, now = () => new Date() }) {
  // TODO: Autentifică fiecare cerere conform specificației.
  return (_request, response, _next) => response.status(501).json({
    error: { code: "authentication_not_implemented", message: "Autentificare neimplementată" }
  });
}
