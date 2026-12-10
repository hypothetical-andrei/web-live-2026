// Afișați fiecare acțiune obișnuită primită, apoi păstrați comportamentul normal al dispatch-ului.
export const createActionLogger =
  (log = console.log) =>
  (_store) =>
  (next) =>
  (action) => {
    log(action);
    return next(action);
  };
