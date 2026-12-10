// OBIECTIV: trimiteți refuzurile deliberate și erorile neașteptate prin același flux de răspuns.
export class HttpError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}
export function errorResult(error, req, res, next) {
  const status =
    error instanceof HttpError
      ? error.status
      : error.type === "entity.parse.failed"
        ? 400
        : 500;
  const code =
    error instanceof HttpError
      ? error.code
      : status === 400
        ? "invalid_json"
        : "internal_error";
  res.locals.result = { status, code, body: { error: code } };
  next();
}
