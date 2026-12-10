import { HttpError } from "./http-error.mjs";
// GOAL: load trusted ownership before deciding whether the caller may mutate this cat.
export function loadCat(cats) {
  return (req, res, next) => {
    const cat = cats.get(req.params.id);
    if (!cat) return next(new HttpError(404, "cat_not_found"));
    req.cat = cat;
    next();
  };
}
export function requireOwner(req, res, next) {
  if (req.cat.ownerId !== req.user.id)
    return next(new HttpError(403, "not_owner"));
  next();
}
