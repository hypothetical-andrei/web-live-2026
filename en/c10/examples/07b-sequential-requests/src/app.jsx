// API error codes select the message; this component does not track the request sequence.
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loadRegistration } from "./store.js";
const messages = {
  load_failed: "Could not complete the load.",
  participant_load_failed: "Could not load the participant.",
  registration_load_failed: "Could not load the registration.",
  session_load_failed: "Could not load the session.",
};
export function App() {
  const [scenario, setScenario] = useState("ok");
  const state = useSelector((state) => state.registration);
  const dispatch = useDispatch();
  return (
    <main>
      <h1>Dependent requests and step-specific errors</h1>
      <p>
        Participant → registration → session. Each request uses data from the
        previous response.
      </p>
      <label>
        Scenario{" "}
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
        Load registration
      </button>
      <p role="status">{state.status}</p>
      {state.error && (
        <p role="alert">{messages[state.error] ?? messages.load_failed}</p>
      )}
      {state.result && (
        <section id="result">
          <p>Last confirmed result</p>
          <h2>{state.result.session.title}</h2>
          <p>
            {state.result.participant.name} — {state.result.registration.id}
          </p>
        </section>
      )}
      <p>
        A failed step stops later requests. Choose ok and load again to retry
        the read sequence.
      </p>
    </main>
  );
}
