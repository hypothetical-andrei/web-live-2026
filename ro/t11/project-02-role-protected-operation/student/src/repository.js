import { createHash, randomBytes } from "node:crypto";

export const hashToken = (rawToken) => createHash("sha256").update(rawToken).digest("hex");
export const toPrincipal = (user) => Object.freeze({
  id: user.id, email: user.email, displayName: user.displayName, role: user.role
});

export function createRepository({ User, Token }) {
  return {
    findUserByEmail: (email) => User.findOne({ where: { email }, raw: true }),
    findUserById: (id) => User.findByPk(id, { raw: true }),
    findToken: (rawToken) => Token.findOne({ where: { tokenHash: hashToken(rawToken) }, raw: true }),
    async issueToken(userId, now) {
      const token = randomBytes(32).toString("base64url");
      const expiresAt = new Date(now.getTime() + 60 * 60 * 1000);
      await Token.create({ userId, tokenHash: hashToken(token), expiresAt });
      return { token, tokenType: "Bearer", expiresAt: expiresAt.toISOString() };
    },
    revokeToken: (id, now) => Token.update({ revokedAt: now }, { where: { id } }),
    async listUsers() {
      return (await User.findAll({ raw: true, order: [["id", "ASC"]] })).map(toPrincipal);
    }
  };
}
