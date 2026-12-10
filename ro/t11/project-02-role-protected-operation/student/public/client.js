const words = {"received": "Token primit", "absent": "Fără token", "revoked": "Token revocat; încearcă din nou cererea protejată"};
import { api, log, action, run } from "./ui.js";
let token = "";
let generation = 0;
const state = document.querySelector("#state");
const headers = () => token ? { Authorization: `Bearer ${token}` } : {};
document.querySelector("#login").addEventListener("submit", (event) => {
  event.preventDefault();
  const current = ++generation;
  run(document.querySelector("#login-button"), async () => {
    const reply = await api("/api/tokens", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: document.querySelector("#email").value, password: document.querySelector("#password").value }) });
    if (current !== generation) return;
    token = reply.ok ? reply.body.data.token : "";
    state.textContent = token ? words.received : words.absent;
  });
});
action(document.querySelector("#me"), () => api("/api/me", { headers: headers() }));
action(document.querySelector("#revoke"), async () => {
  const current = generation;
  const reply = await api("/api/tokens/current", { method: "DELETE", headers: headers() });
  if (reply.ok && current === generation) state.textContent = words.revoked;
});
action(document.querySelector("#forget"), () => { generation++; token = ""; state.textContent = words.absent; });
action(document.querySelector("#reports"), () => api("/api/reports", { headers: headers() }));
action(document.querySelector("#resolve"), () => api("/api/reports/r1/resolve", { method: "POST", headers: headers() }));
action(document.querySelector("#admin"), () => api("/api/admin/users", { headers: headers() }));
