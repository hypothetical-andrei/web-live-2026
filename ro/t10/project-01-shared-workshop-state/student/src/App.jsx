import React, { useState } from "react";
import { sessions, visibleSessions } from "./sessions.js";
import {
  WorkshopProvider,
  useWorkshopDispatch,
  useWorkshopState,
} from "./state/workshop-state.jsx";

// Căutarea rămâne locală aici, în timp ce pista și sesiunile salvate
// trăiesc în starea partajată predată de această unitate.
function Toolbar({ search, onSearchChange }) {
  const { track } = useWorkshopState();
  const dispatch = useWorkshopDispatch();

  return (
    <section aria-label="Controalele atelierului">
      <label>
        Pistă{" "}
        <select
          value={track}
          onChange={(event) =>
            dispatch({ type: "track/selected", track: event.target.value })}
        >
          <option value="all">Toate</option>
          <option value="frontend">Frontend</option>
          <option value="backend">Backend</option>
        </select>
      </label>
      <label>
        Caută{" "}
        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </label>
    </section>
  );
}

function SessionCard({ session }) {
  const { savedIds } = useWorkshopState();
  const dispatch = useWorkshopDispatch();
  const [open, setOpen] = useState(false);
  const saved = savedIds.includes(session.id);

  return (
    <article>
      <h2>{session.title}</h2>
      <p>{session.track}</p>
      <button
        type="button"
        onClick={() => dispatch({ type: "session/toggled", id: session.id })}
      >
        {saved ? "Elimină" : "Salvează"} {session.title}
      </button>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? "Ascunde" : "Arată"} detaliile pentru {session.title}
      </button>
      {open && <p>{session.description}</p>}
    </article>
  );
}

function SavedSummary() {
  const { savedIds } = useWorkshopState();
  const dispatch = useWorkshopDispatch();

  return (
    <aside aria-label="Sumarul salvărilor">
      <p>Salvate: {savedIds.length}</p>
      <button
        type="button"
        disabled={savedIds.length === 0}
        onClick={() => dispatch({ type: "saved/cleared" })}
      >
        Șterge salvările
      </button>
    </aside>
  );
}

function WorkshopWorkspace() {
  const [search, setSearch] = useState("");
  const { track } = useWorkshopState();
  const shown = visibleSessions(sessions, track, search);

  return (
    <main>
      <h1>Planificatorul atelierului</h1>
      <Toolbar search={search} onSearchChange={setSearch} />
      <SavedSummary />
      <section aria-label="Sesiuni">
        {shown.length === 0 ? (
          <p>Nicio sesiune nu corespunde</p>
        ) : (
          shown.map((session) => (
            <SessionCard key={session.id} session={session} />
          ))
        )}
      </section>
    </main>
  );
}

export default function App({ initialState }) {
  return (
    <WorkshopProvider initialState={initialState}>
      <WorkshopWorkspace />
    </WorkshopProvider>
  );
}
