const output = document.querySelector("#responses");
const entries = [];
export function log(label, value = "") {
  const formatted = typeof value === "string" ? value : JSON.stringify(value, (key, item) => key === "token" ? "••••" : item, 2);
  entries.push(`${label}\n${formatted}`);
  if (entries.length > 60) entries.shift();
  output.textContent = entries.join("\n\n");
}
export async function api(path, options = {}) {
  const response = await fetch(path, { ...options, cache: "no-store" });
  const text = await response.text();
  let body = text;
  try { body = text ? JSON.parse(text) : null; } catch { /* HTML este afișat ca text, fără injectare. */ }
  log(`${options.method ?? "GET"} ${path} → HTTP ${response.status}`, body);
  return { ok: response.ok, status: response.status, body };
}
export function action(button, work) {
  button.addEventListener("click", () => run(button, work));
}
export async function run(button, work) {
  if (button) button.disabled = true;
  try { await work(); } catch (error) { log("Eroare", error.message); }
  finally { if (button) button.disabled = false; }
}
document.querySelector("#clear").addEventListener("click", () => { entries.length = 0; output.textContent = ""; });
