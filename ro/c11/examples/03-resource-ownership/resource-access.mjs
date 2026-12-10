// OBIECTIV: încărcați proprietarul de încredere înainte să permiteți modificarea pisicii.
export function loadCat(cats) {
  return (req, res, next) => {
    const cat = cats.get(req.params.id);
    if (!cat) return res.status(404).json({ error: "cat_not_found" });
    req.cat = cat;
    next();
  };
}
export function requireOwner(req, res, next) {
  if (req.cat.ownerId !== req.principal.id)
    return res.status(403).json({ error: "not_owner" });
  next();
}
