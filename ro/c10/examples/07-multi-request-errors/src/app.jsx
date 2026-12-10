// Același ecran compară actualizarea doar la succesul ambelor cereri cu rezultatele parțiale.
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
      <h1>Două cereri, două strategii de tratare a erorilor</h1>
      <label>
        Strategie{" "}
        <select
          id="policy"
          value={policy}
          onChange={(event) => setPolicy(event.target.value)}
        >
          <option value="atomic">Ambele cereri trebuie să reușească</option>
          <option value="partial">Rezultate parțiale</option>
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
          Anulați cererea curentă
        </button>
      </nav>
      <p role="status">{state.status}</p>
      {state.error && (
        <p role="alert">
          Încărcarea ecranului a eșuat: {state.error.code}. Datele confirmate
          anterior sunt păstrate.
        </p>
      )}
      <section>
        <h2>Profil</h2>
        {state.errors.profile ? (
          <p role="alert">
            Profilul nu a fost încărcat: {state.errors.profile.code}
          </p>
        ) : (
          <p id="profile">{state.profile?.name ?? "Niciun profil încărcat"}</p>
        )}
      </section>
      <section>
        <h2>Notificări</h2>
        {state.errors.notices ? (
          <p role="alert">
            Notificările nu au fost încărcate: {state.errors.notices.code}
          </p>
        ) : (
          <ul>
            {state.notices?.map((notice) => (
              <li key={notice}>{notice}</li>
            ))}
          </ul>
        )}
      </section>
      <p>
        Strategia selectată se aplică următoarei încărcări. Sunt citiri, nu
        scrieri atomice.
      </p>
    </main>
  );
}
