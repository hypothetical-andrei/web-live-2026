// Același hook salvează două valori independente sub chei diferite.
// Controalele schimbă imediat starea React; stocarea este sincronizată după aceea.
import { useLocalStorage } from "./useLocalStorage.js";
import {
  compactKey,
  defaults,
  isBoolean,
  isPreferences,
  preferencesKey,
} from "./preferences.js";
import { selectPage } from "./list-state.js";

export function App() {
  const [preferences, setPreferences, listSaved] = useLocalStorage(
    preferencesKey,
    defaults,
    isPreferences,
  );
  const [compact, setCompact, compactSaved] = useLocalStorage(
    compactKey,
    false,
    isBoolean,
  );
  const { rows, page, pages } = selectPage(preferences);

  function change(key, value) {
    setPreferences((previous) => ({ ...previous, [key]: value, page: 1 }));
  }

  return (
    <main>
      <h1>Preferințele listei păstrate în browser</h1>
      <label>
        Filtru{" "}
        <select
          id="filter"
          value={preferences.filter}
          onChange={(e) => change("filter", e.target.value)}
        >
          <option value="all">Toate</option>
          <option value="active">Active</option>
          <option value="archived">Arhivate</option>
        </select>
      </label>{" "}
      <label>
        Sortare{" "}
        <select
          id="sort"
          value={preferences.sort}
          onChange={(e) => change("sort", e.target.value)}
        >
          <option value="title_asc">Titlu crescător</option>
          <option value="title_desc">Titlu descrescător</option>
        </select>
      </label>
      <p>
        <label>
          <input
            id="compact"
            type="checkbox"
            checked={compact}
            onChange={() => setCompact((previous) => !previous)}
          />{" "}
          Listă compactă
        </label>
      </p>
      <ul>
        {rows.map((note) => (
          <li key={note.id} style={{ padding: compact ? "0" : "0.5rem" }}>
            {note.title}
          </li>
        ))}
      </ul>
      <p id="page">
        Pagina {page} / {pages}
      </p>
      <button
        id="previous"
        disabled={page === 1}
        onClick={() =>
          setPreferences((previous) => ({ ...previous, page: page - 1 }))
        }
      >
        Pagina anterioară
      </button>
      <button
        id="next"
        disabled={page === pages}
        onClick={() =>
          setPreferences((previous) => ({ ...previous, page: page + 1 }))
        }
      >
        Pagina următoare
      </button>
      <button id="reset" onClick={() => setPreferences(defaults)}>
        Reveniți la opțiunile implicite ale listei
      </button>
      <p role="status">
        {listSaved && compactSaved
          ? "Preferințele sunt salvate în acest browser"
          : "Stocarea nu este disponibilă; modificările se păstrează doar cât timp pagina este deschisă"}
      </p>
    </main>
  );
}
