// OBIECTIV: afișați înrolarea și verificarea fără a genera coduri de autentificare în SPA.
// Tokenurile și verificările rămân în memorie; datele de înrolare sunt șterse după MFA reușit.
const $ = (selector) => document.querySelector(selector);
let token;
let challengeId;
function clearEnrollment() {
  $("#enrollment").hidden = true;
  $("#qr").removeAttribute("src");
  $("#secret").textContent = "";
}
async function request(path, { method = "GET", body } = {}) {
  try {
    const response = await fetch(path, {
      method,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const data = response.status === 204 ? null : await response.json();
    const visible = data && { ...data };
    if (visible?.enrollment)
      visible.enrollment = "Afișat doar în panoul de înrolare";
    if (visible?.token) visible.token = "Păstrat în memoria paginii";
    if (visible?.challengeId)
      visible.challengeId = "Se așteaptă al doilea factor";
    $("#result").textContent = JSON.stringify(
      { status: response.status, data: visible },
      null,
      2,
    );
    if (response.status === 401) token = undefined;
    return { status: response.status, data };
  } catch {
    $("#result").textContent = "Cererea a eșuat. Verificați serverul local.";
    return { status: 0 };
  }
}
$("#login").addEventListener("submit", async (event) => {
  event.preventDefault();
  token = undefined;
  challengeId = undefined;
  clearEnrollment();
  $("#verify").hidden = true;
  const result = await request("/auth/login", {
    method: "POST",
    body: {
      username: $("#username").value,
      password: $("#password").value,
    },
  });
  if (result.status !== 202) return;
  challengeId = result.data.challengeId;
  $("#code").value = "";
  $("#verify").hidden = false;
  if (result.data.enrollment) {
    $("#secret").textContent = result.data.enrollment.secret;
    $("#qr").src = result.data.enrollment.qrDataUrl;
    $("#enrollment").hidden = false;
  }
});
$("#verify").addEventListener("submit", async (event) => {
  event.preventDefault();
  const result = await request("/auth/mfa", {
    method: "POST",
    body: { challengeId, code: $("#code").value },
  });
  if (result.status !== 201) return;
  token = result.data.token;
  challengeId = undefined;
  $("#code").value = "";
  $("#verify").hidden = true;
  clearEnrollment();
});
$("#me").onclick = () => request("/api/me");
$("#cats").onclick = () => request("/api/cats");
$("#logout").onclick = async () => {
  await request("/auth/tokens/current", { method: "DELETE" });
  token = undefined;
};
