// UI dispatches domain operations; the adapter owns fetch and error classification.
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
      <h1>Generic async error reporting</h1>
      {connectionProblem && (
        <aside id="connection" role="alert">
          Connection problem: no HTTP response. This does not prove the browser
          is offline.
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
          Cancel current request
        </button>
      </nav>
      <p role="status">{state.status}</p>
      {featureError && (
        <p role="alert">
          Request failed: {featureError.kind} / {featureError.code}
          {featureError.status && ` (HTTP ${featureError.status})`}
        </p>
      )}
      <ul>
        {state.items.map((note) => (
          <li key={note.id}>{note.title}</li>
        ))}
      </ul>
      <p>
        Previously confirmed data stays visible while reloading or after
        failure.
      </p>
    </main>
  );
}
