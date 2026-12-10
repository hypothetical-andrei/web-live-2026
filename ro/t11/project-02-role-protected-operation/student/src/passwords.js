import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
const derive = promisify(scrypt);
const cost = { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };

export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = await derive(password, salt, 32, cost);
  return { passwordSalt: salt, passwordHash: hash.toString("hex") };
}
export async function verifyPassword(password, user) {
  const actual = await derive(password, user.passwordSalt, 32, cost);
  const expected = Buffer.from(user.passwordHash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
// Înregistrarea fictivă furnizată păstrează aceeași verificare pentru un utilizator absent.
export const dummyUser = {
  passwordSalt: "dummy-salt-01",
  passwordHash:
    "0000000000000000000000000000000000000000000000000000000000000000",
};
