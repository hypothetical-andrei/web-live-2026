// GOAL: send real fetch requests and inspect API decisions in one page.
// Keep the token in memory; render untrusted responses through textContent.
const $ = (selector) => document.querySelector(selector);
let token;
const base = "";
async function request(path, { method = "GET", body } = {}) {
  try {
    const response = await fetch(base + path, {
      method,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const data = response.status === 204 ? null : await response.json();
    const visible = data?.token
      ? { ...data, token: "Token held in page memory" }
      : data;
    $("#result").textContent = JSON.stringify(
      { status: response.status, data: visible },
      null,
      2,
    );
    if (response.status === 401) token = undefined;
    return { ok: response.ok, data };
  } catch {
    $("#result").textContent =
      "Request could not be sent. Check the server and browser console.";
    return { ok: false };
  }
}
$("#login").addEventListener("submit", async (event) => {
  event.preventDefault();
  token = undefined;
  const result = await request("/auth/tokens", {
    method: "POST",
    body: {
      username: $("#username").value,
      password: $("#password").value,
    },
  });
  if (result.ok) token = result.data.token;
});
$("#me").onclick = () => request("/api/me");
$("#logout").onclick = async () => {
  await request("/auth/tokens/current", { method: "DELETE" });
  token = undefined;
};
$("#cats").onclick = () => request("/api/cats");
for (const [button, id] of [
  ["#rename1", "c1"],
  ["#rename2", "c2"],
]) {
  $(button).onclick = () =>
    request(`/api/cats/${id}`, {
      method: "PATCH",
      body: { name: $("#name").value },
    });
}
$("#audit").onclick = () => request("/api/audit");
