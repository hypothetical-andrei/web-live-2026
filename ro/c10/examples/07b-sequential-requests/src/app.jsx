// Codul erorii API alege mesajul; componenta nu urmărește ordinea cererilor.
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loadRegistration } from "./store.js";
const messages = {
  load_failed: "Încărcarea nu a putut fi finalizată.",
  participant_load_failed: "Participantul nu a putut fi încărcat.",
  registration_load_failed: "Înscrierea nu a putut fi încărcată.",
  session_load_failed: "Sesiunea nu a putut fi încărcată.",
};
export function App() {
  const [scenario, setScenario] = useState("ok");
  const state = useSelector((state) => state.registration);
  const dispatch = useDispatch();
  return (
    <main>
      <h1>Cereri dependente și erori specifice fiecărui pas</h1>
      <p>
        Participant → înscriere → sesiune. Fiecare cerere folosește date din
        răspunsul anterior.
      </p>
      <label>
        Scenariu{" "}
        <select
          id="scenario"
          value={scenario}
          disabled={state.status === "loading"}
          onChange={(event) => setScenario(event.target.value)}
        >
          {[
            "ok",
            "participant-fails",
            "registration-fails",
            "session-fails",
          ].map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      </label>
      <button
        id="load"
        disabled={state.status === "loading"}
        onClick={() => dispatch(loadRegistration(scenario))}
      >
        Încărcați înscrierea
      </button>
      <p role="status">{state.status}</p>
      {state.error && (
        <p role="alert">{messages[state.error] ?? messages.load_failed}</p>
      )}
      {state.result && (
        <section id="result">
          <p>Ultimul rezultat confirmat</p>
          <h2>{state.result.session.title}</h2>
          <p>
            {state.result.participant.name} — {state.result.registration.id}
          </p>
        </section>
      )}
      <p>
        Eșecul unui pas oprește cererile următoare. Alegeți ok și încărcați din
        nou pentru a relua citirile.
      </p>
    </main>
  );
}
