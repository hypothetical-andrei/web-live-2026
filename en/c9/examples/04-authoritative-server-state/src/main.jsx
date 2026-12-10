import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
function App() {
  const [note, setNote] = useState(null);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState("loading");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/notes/1", { signal: controller.signal })
      .then((r) => r.json())
      .then(({ data }) => {
        setNote(data);
        setDraft(data.title);
        setStatus("ready");
      });
    return () => controller.abort();
  }, []);
  async function save(e) {
    e.preventDefault();
    setStatus("saving");
    await new Promise((resolve) => setTimeout(resolve, 3000));

    const response = await fetch("/api/notes/1", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: draft }),
    });
    if (!response.ok) return setStatus("error");
    const { data } = await response.json();
    setNote(data);
    setDraft(data.title);
    setStatus("ready");
  }
  return (
    <main>
      <h1>Server-confirmed note</h1>
      <p>Confirmed: {note?.title ?? "—"}</p>
      <form onSubmit={save}>
        <label>
          Draft{" "}
          <input value={draft} onChange={(e) => setDraft(e.target.value)} />
        </label>
        <button disabled={status === "saving"}>Save</button>
      </form>
      <p role="status">{status}</p>
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
