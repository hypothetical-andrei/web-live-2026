// Interfața trimite operații ale aplicației; adaptorul gestionează fetch și clasificarea erorilor.
import { useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loadNotes } from "./store.js";
export function App() {
  const state = useSelector((state) => state.notes);
  const connectionProblem = useSelector(
    (state) => state.errors.connectionProblem,
  );
  const featureError = useSelector((state) => state.errors.featureError);
  const dispatch = useDispatch();
  const task = useRef(null);
  return (
    <main>
      <h1>Raportarea generică a erorilor asincrone</h1>
      {connectionProblem && (
        <aside id="connection" role="alert">
          Problemă de conexiune: nu s-a primit un răspuns HTTP. Aceasta nu
          dovedește că browserul este offline.
        </aside>
      )}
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
      {featureError && (
        <p role="alert">
          Cerere eșuată: {featureError.kind} / {featureError.code}
          {featureError.status && ` (HTTP ${featureError.status})`}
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
