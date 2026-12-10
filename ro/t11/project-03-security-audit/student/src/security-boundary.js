// STARE INIȚIALĂ A AUDITULUI: aceste adaptoare păstrează intenționat comportamentul
// nesigur generat. Înlocuiește această limită; nu monta niciodată modulul cu dovezi.
import {
  insecureConfig,
  insecureCors,
  insecureCsrf,
  insecureRender,
  insecureSearch
} from "../evidence/generated-insecure-boundary.js";

export function loadSecurityConfig(env) {
  return insecureConfig(env);
}

export function corsForTrustedOrigin() {
  return insecureCors;
}

export function requireCsrf(options) {
  return insecureCsrf(options);
}

export function buildProfileSearch(term) {
  return insecureSearch(term);
}

export function renderProfileCard(profile) {
  return insecureRender(profile);
}
