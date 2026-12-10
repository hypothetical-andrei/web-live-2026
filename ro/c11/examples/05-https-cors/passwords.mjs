// OBIECTIV: protejați parolele stocate cu un salt nou și o funcție de derivare costisitoare.
// Comparați două înregistrări pentru aceeași parolă, apoi urmăriți acceptarea și refuzul.
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
const derive = promisify(scrypt);
const parameters = { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };

export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = await derive(password.normalize("NFC"), salt, 64, parameters);
  return {
    algorithm: "scrypt",
    N: parameters.N,
    r: 8,
    p: 1,
    salt,
    hash: hash.toString("hex"),
  };
}

export async function verifyPassword(password, record) {
  const actual = await derive(password.normalize("NFC"), record.salt, 64, {
    ...parameters,
    N: record.N,
    r: record.r,
    p: record.p,
  });
  const expected = Buffer.from(record.hash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

// Lista foarte mică ilustrează refuzul unor parole; nu este o colecție de parole compromise.
// Aplicați regula la alegerea parolei; autentificarea verifică înregistrările existente.
export function passwordProblem(password) {
  if (typeof password !== "string") return "password_required";
  const normalized = password.normalize("NFC");
  const length = [...normalized].length;
  if (length < 15 || length > 128) return "password_length";
  if (
    new Set(["passwordpassword", "correct horse battery staple"]).has(
      normalized.toLowerCase(),
    )
  ) {
    return "password_blocklisted";
  }
  return null;
}
