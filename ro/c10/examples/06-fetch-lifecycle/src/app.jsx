// Interfața trimite operații ale aplicației; adaptorul gestionează fetch și clasificarea erorilor.
import { useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loadNotes } from "./store.js";
export function App() {
  const state = useSelector((state) => state.notes);
  const dispatch = useDispatch();
  const task = useRef(null);
  return (
    <main>
      <h1>Ciclul de viață al unui fetch real</h1>
      <nav>
        {[
          "ok",
          "app-error",
          "server-error",
          "invalid-json",
          "transport",
          "slow",
        ].map((scenario) => (
          <button
            key={scenario}
            data-scenario={scenario}
            onClick={() => {
              task.current = dispatch(loadNotes(scenario));
            }}
          >
            {scenario}
          </button>
        ))}
        <button id="cancel" onClick={() => task.current?.abort()}>
          Anulați cererea curentă
        </button>
      </nav>
      <p role="status">{state.status}</p>
      {state.error && (
        <p role="alert">
          Cerere eșuată: {state.error.kind} / {state.error.code}
          {state.error.status && ` (HTTP ${state.error.status})`}
        </p>
      )}
      <ul>
        {state.items.map((note) => (
          <li key={note.id}>{note.title}</li>
        ))}
      </ul>
      <p>
        Datele confirmate anterior rămân vizibile la reîncărcare sau după eșec.
      </p>
    </main>
  );
}
