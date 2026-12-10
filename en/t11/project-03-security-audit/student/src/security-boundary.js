// AUDIT STARTING STATE: these adapters intentionally preserve the generated
// insecure behavior. Replace this boundary; never mount the evidence module.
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
