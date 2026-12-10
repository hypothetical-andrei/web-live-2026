import { createServer } from "node:http";
import { createDatabase } from "../src/database.js";
import { createRepository } from "../src/repository.js";
import { createApp } from "../src/app.js";
import { listen } from "../src/server.js";

export async function fixture(t, options = {}) {
  const database = await createDatabase(options);
  t.after(() => database.close());
  const repository = createRepository(database);
  const clock = { value: new Date("2026-01-01T00:00:00Z") };
  const now = () => clock.value;
  return { database, repository, clock, now, app: createApp({ repository, now }) };
}
export async function withApp(app, run) {
  const server = createServer(app);
  const url = await listen(server);
  try { await run(url); }
  finally { server.closeAllConnections(); await new Promise((resolve) => server.close(resolve)); }
}
export const json = (body, headers = {}) => ({ method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });
export async function login(url, email = "ada@example.test") {
  const response = await fetch(`${url}/api/tokens`, json({ email, password: "correct horse" }));
  if (response.status !== 201) throw new Error(`Login failed: ${response.status}`);
  return (await response.json()).data.token;
}
export const bearer = (token) => ({ Authorization: `Bearer ${token}` });
export async function invoke(middleware, { principal, header, body = {}, query = {} } = {}) {
  const request = { principal, body, query, get: (name) => name === "Authorization" ? header : undefined };
  const result = { request, status: null, calls: 0, error: undefined, headers: {} };
  const response = {
    status(code) { result.status = code; return this; },
    set(name, value) { result.headers[name] = value; return this; },
    json(value) { result.body = value; return this; }
  };
  await middleware(request, response, (error) => { result.calls++; result.error = error; });
  return result;
}
