// Componenta folosește operații pe notițe; adaptorul gestionează URL-urile, JSON-ul și codurile HTTP.
// Anularea și un indicator active împiedică răspunsurile vechi să înlocuiască selecția curentă.
import { useEffect, useState } from "react";
import { createNotesApi } from "../adapter.js";

const notesApi = createNotesApi();

function errorMessage(error) {
  return error.code === "note_not_found"
    ? "Notița nu a fost găsită."
    : "Notițele nu au putut fi încărcate. Încercați din nou.";
}

export function App({ api = notesApi }) {
  const [list, setList] = useState({ status: "loading", notes: [], error: "" });
  const [reload, setReload] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState({
    status: "idle",
    note: null,
    error: "",
  });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setList({ status: "loading", notes: [], error: "" });
    api.list({ signal: controller.signal }).then(
      (notes) => {
        if (active) setList({ status: "ready", notes, error: "" });
      },
      (error) => {
        if (active)
          setList({ status: "error", notes: [], error: errorMessage(error) });
      },
    );
    return () => {
      active = false;
      controller.abort();
    };
  }, [api, reload]);

  useEffect(() => {
    if (selectedId === null) return;
    const controller = new AbortController();
    let active = true;
    setDetail({ status: "loading", note: null, error: "" });
    api.get(selectedId, { signal: controller.signal }).then(
      (note) => {
        if (active) setDetail({ status: "ready", note, error: "" });
      },
      (error) => {
        if (active)
          setDetail({
            status: "error",
            note: null,
            error: errorMessage(error),
          });
      },
    );
    return () => {
      active = false;
      controller.abort();
    };
  }, [api, selectedId]);

  return (
    <main>
      <h1>Notițe printr-un adaptor API</h1>
      <section aria-labelledby="list-heading">
        <h2 id="list-heading">Notițe</h2>
        <button onClick={() => setReload((previous) => previous + 1)}>
          Reîncărcați lista
        </button>
        {list.status === "loading" && <p role="status">Se încarcă notițele…</p>}
        {list.status === "error" && <p role="alert">{list.error}</p>}
        {list.status === "ready" && list.notes.length === 0 && (
          <p>Nu există încă notițe.</p>
        )}
        <ul>
          {list.notes.map((note) => (
            <li key={note.id}>
              <button onClick={() => setSelectedId(note.id)}>
                {note.title}
              </button>
            </li>
          ))}
        </ul>
        <button onClick={() => setSelectedId("missing")}>
          Deschideți o notiță inexistentă
        </button>
      </section>
      <section aria-labelledby="detail-heading">
        <h2 id="detail-heading">Notița selectată</h2>
        {detail.status === "idle" && <p>Alegeți o notiță.</p>}
        {detail.status === "loading" && <p role="status">Se încarcă notița…</p>}
        {detail.status === "error" && <p role="alert">{detail.error}</p>}
        {detail.status === "ready" && (
          <article>
            <h3>{detail.note.title}</h3>
            <p>ID: {detail.note.id}</p>
          </article>
        )}
      </section>
    </main>
  );
}
