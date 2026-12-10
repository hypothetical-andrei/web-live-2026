// DOVADĂ DIDACTICĂ ÎN MOD DELIBERAT NESIGURĂ. Nu importa și nu monta niciodată acest modul în aplicație.
export function insecureConfig(env) { return { sessionSecret: env.APP_SESSION_SECRET || "development-secret", trustedOrigins: new Set([env.APP_TRUSTED_ORIGINS || "*"]) }; }
export function insecureCors(request, response, next) { const origin = request.get("origin"); if (origin) { response.set("Access-Control-Allow-Origin", origin); response.set("Access-Control-Allow-Credentials", "true"); } next(); }
export function insecureCsrf(_options = {}) { return (_request, _response, next) => next(); }
export function insecureSearch(term) { return { sql: `SELECT * FROM profiles WHERE name LIKE '%${term}%'`, parameters: [] }; }
export function insecureRender(profile) { return `<article><img src="${profile.avatarUrl}"><h2>${profile.name}</h2><p>${profile.biography}</p></article>`; }

export const findings = Object.freeze([
  "expunerea credențialelor către origini arbitrare",
  "mutație CSRF autentificată prin cookie",
  "injectare în șir SQL",
  "injectare HTML și URL",
  "secret de sesiune de rezervă"
]);
