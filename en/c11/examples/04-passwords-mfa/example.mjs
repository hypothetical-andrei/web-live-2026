// GOAL: observe fresh salts and correct/wrong verification without printing a password hash.
import { hashPassword, verifyPassword, passwordProblem } from "./passwords.mjs";
const password = "violet meadow quiet river";
const first = await hashPassword(password);
const second = await hashPassword(password);
console.log({
  policy: passwordProblem(password),
  differentSalts: first.salt !== second.salt,
  differentHashes: first.hash !== second.hash,
  correctAccepted: await verifyPassword(password, first),
  wrongAccepted: await verifyPassword("wrong", first),
});
