import { once } from "node:events";
import { createApp } from "../src/app.js";
import { createProfileRepository } from "../src/profile-repository.js";

export const secret = "0123456789abcdef0123456789abcdef";
export const config = Object.freeze({ sessionSecret: secret, trustedOrigins: new Set(["https://course.example"]) });
export const cookie = { cookie: "session=session-alice" };
export const trusted = { origin: "https://course.example" };

export async function withFixture(run, options = {}) {
  const repository = options.repository ?? createProfileRepository();
  const fixture = createApp({ config, repository, compare: options.compare });
  const server = fixture.app.listen(0, "127.0.0.1");
  await once(server, "listening");
  try { await run(`http://127.0.0.1:${server.address().port}`, fixture); } finally { server.close(); await once(server, "close"); }
}
