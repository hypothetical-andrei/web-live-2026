import assert from "node:assert/strict";
export async function open(app, t) {
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  return async (path, { token, body, ...options } = {}) => {
    const response = await fetch(base + path, {
      ...options,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const data = response.status === 204 ? null : await response.json();
    return { status: response.status, headers: response.headers, data };
  };
}
export async function login(request, username = "mira") {
  const result = await request("/auth/tokens", {
    method: "POST",
    body: { username, password: "violet meadow quiet river" },
  });
  assert.equal(result.status, 201);
  return result.data.token;
}
