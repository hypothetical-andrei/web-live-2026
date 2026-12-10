import { Sequelize, DataTypes } from "sequelize";
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { hashPassword } from "./passwords.js";

export async function createDatabase({ storage = ":memory:" } = {}) {
  if (storage !== ":memory:") await mkdir(dirname(storage), { recursive: true });
  const sequelize = new Sequelize({ dialect: "sqlite", storage, logging: false });
  const User = sequelize.define("User", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    email: { type: DataTypes.STRING, unique: true, allowNull: false },
    displayName: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.STRING, allowNull: false },
    enabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    passwordSalt: { type: DataTypes.STRING, allowNull: false },
    passwordHash: { type: DataTypes.STRING, allowNull: false }
  }, { timestamps: false });
  const Token = sequelize.define("Token", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    tokenHash: { type: DataTypes.STRING(64), unique: true, allowNull: false },
    expiresAt: { type: DataTypes.DATE, allowNull: false },
    revokedAt: { type: DataTypes.DATE, allowNull: true }
  }, { timestamps: false });
  Token.belongsTo(User, { foreignKey: { name: "userId", allowNull: false }, onDelete: "CASCADE" });
  try {
    await sequelize.sync();
    // Conturile didactice locale sunt introduse numai într-o bază de date goală.
    if (await User.count() === 0) {
      const users = [];
      for (const [email, displayName, role] of [
        ["ada@example.test", "Ada", "member"],
        ["mira@example.test", "Mira", "moderator"],
        ["alex@example.test", "Alex", "admin"]
      ]) users.push({ email, displayName, role, ...await hashPassword("correct horse") });
      await sequelize.transaction((transaction) => User.bulkCreate(users, { transaction }));
    }
  } catch (error) {
    await sequelize.close();
    throw error;
  }
  return { sequelize, User, Token, close: () => sequelize.close() };
}
