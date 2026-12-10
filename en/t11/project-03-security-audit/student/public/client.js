const words = {};
import { api, log, action, run } from "./ui.js";
document.querySelector("#search").addEventListener("submit", (event) => {
  event.preventDefault();
  run(event.submitter, () => api(`/api/profiles?term=${encodeURIComponent(document.querySelector("#term").value)}`));
});
function setFixture() {
  document.cookie = document.querySelector("#auth").value === "cookie"
    ? "session=session-alice; Path=/; SameSite=Strict"
    : "session=; Path=/; Max-Age=0; SameSite=Strict";
}
document.querySelector("#auth").addEventListener("change", setFixture);
setFixture();
document.querySelector("#edit").addEventListener("submit", (event) => {
  event.preventDefault();
  const headers = { "Content-Type": "application/json" };
  if (document.querySelector("#auth").value === "bearer") headers.Authorization = "Bearer api-alice";
  if (document.querySelector("#include-csrf").checked) headers["X-CSRF-Token"] = document.querySelector("#csrf").value;
  run(event.submitter, () => api("/api/profile", { method: "PATCH", headers, body: JSON.stringify({ biography: document.querySelector("#biography").value }) }));
});
action(document.querySelector("#preview"), async () => {
  await api("/profiles/u1");
  document.querySelector("#profile").src = `/profiles/u1?preview=${Date.now()}`;
});
