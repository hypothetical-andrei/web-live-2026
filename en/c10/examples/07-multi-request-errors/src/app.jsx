// A single screen compares all-required publication with per-panel partial results.
import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loadDashboard } from "./store.js";
export function App() {
  const [policy, setPolicy] = useState("atomic");
  const state = useSelector((state) => state.dashboard);
  const dispatch = useDispatch();
  const task = useRef(null);
  return (
    <main>
      <h1>Two requests, two error policies</h1>
      <label>
        Policy{" "}
        <select
          id="policy"
          value={policy}
          onChange={(event) => setPolicy(event.target.value)}
        >
          <option value="atomic">Both required</option>
          <option value="partial">Partial results</option>
        </select>
      </label>
      <nav>
        {["ok", "one-fails", "both-fail", "slow"].map((scenario) => (
          <button
            key={scenario}
            data-scenario={scenario}
            onClick={() => {
              task.current = dispatch(loadDashboard({ policy, scenario }));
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
      {state.error && (
        <p role="alert">
          Dashboard failed: {state.error.code}. Previously confirmed data is
          retained.
        </p>
      )}
      <section>
        <h2>Profile</h2>
        {state.errors.profile ? (
          <p role="alert">Profile failed: {state.errors.profile.code}</p>
        ) : (
          <p id="profile">{state.profile?.name ?? "No profile loaded"}</p>
        )}
      </section>
      <section>
        <h2>Notices</h2>
        {state.errors.notices ? (
          <p role="alert">Notices failed: {state.errors.notices.code}</p>
        ) : (
          <ul>
            {state.notices?.map((notice) => (
              <li key={notice}>{notice}</li>
            ))}
          </ul>
        )}
      </section>
      <p>
        The policy selector applies to the next load. These are reads, not
        atomic writes.
      </p>
    </main>
  );
}
