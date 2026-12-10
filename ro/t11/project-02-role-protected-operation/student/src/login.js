import { verifyPassword, dummyUser } from "./passwords.js";

// Emiterea este furnizată pentru a concentra exercițiul asupra middleware-ului.
export function createLogin({ repository, now }) {
  return async function login(request, response) {
    const { email, password } = request.body ?? {};
    if (typeof email !== "string" || !email.trim() || email.length > 254 ||
        typeof password !== "string" || !password || password.length > 1024) {
      return response.status(400).json({ error: { code: "invalid_login", message: "Adresa de email și parola sunt obligatorii" } });
    }
    const user = await repository.findUserByEmail(email.trim().toLowerCase());
    const valid = await verifyPassword(password, user ?? dummyUser);
    if (!user || !valid || !user.enabled) {
      return response.status(401).json({ error: { code: "invalid_credentials", message: "Email sau parolă incorectă" } });
    }
    response.status(201).json({ data: await repository.issueToken(user.id, now()) });
  };
}
