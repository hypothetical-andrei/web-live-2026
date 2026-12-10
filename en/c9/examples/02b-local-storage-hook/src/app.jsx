// The same hook persists two independent values under different keys.
// Controls update React state immediately; storage is synchronized afterward.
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
      <h1>Remembered list preferences</h1>
      <label>
        Filter{" "}
        <select
          id="filter"
          value={preferences.filter}
          onChange={(e) => change("filter", e.target.value)}
        >
          <option value="all">All</option>
          <option value="active">Active</option>
          <option value="archived">Archived</option>
        </select>
      </label>{" "}
      <label>
        Sort{" "}
        <select
          id="sort"
          value={preferences.sort}
          onChange={(e) => change("sort", e.target.value)}
        >
          <option value="title_asc">Title ascending</option>
          <option value="title_desc">Title descending</option>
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
          Compact list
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
        Page {page} / {pages}
      </p>
      <button
        id="previous"
        disabled={page === 1}
        onClick={() =>
          setPreferences((previous) => ({ ...previous, page: page - 1 }))
        }
      >
        Previous
      </button>
      <button
        id="next"
        disabled={page === pages}
        onClick={() =>
          setPreferences((previous) => ({ ...previous, page: page + 1 }))
        }
      >
        Next
      </button>
      <button id="reset" onClick={() => setPreferences(defaults)}>
        Restore list defaults
      </button>
      <p role="status">
        {listSaved && compactSaved
          ? "Preferences stored in this browser"
          : "Storage unavailable; changes only last while this page is open"}
      </p>
    </main>
  );
}
