// Log every plain action reaching this middleware, then preserve normal dispatch behavior.
export const createActionLogger =
  (log = console.log) =>
  (_store) =>
  (next) =>
  (action) => {
    log(action);
    return next(action);
  };
