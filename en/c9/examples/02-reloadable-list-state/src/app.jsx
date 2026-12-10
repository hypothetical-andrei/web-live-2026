// Render list controls directly from URL values rather than duplicate useState.
// Links preserve the query so detail navigation can return to the same list.
import {
  Link,
  Route,
  Routes,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { changeChoices, notes, readChoices, selectPage } from "./list-state.js";
function List() {
  const [search, setSearch] = useSearchParams();
  const choices = readChoices(search);
  const { rows, page, pages } = selectPage(choices);
  function change(key, value) {
    setSearch(changeChoices(search, key, value));
  }
  return (
    <main>
      <h1>Reloadable notes list</h1>
      <label>
        Filter{" "}
        <select
          value={choices.filter}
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
          value={choices.sort}
          onChange={(e) => change("sort", e.target.value)}
        >
          <option value="title_asc">Title ascending</option>
          <option value="title_desc">Title descending</option>
        </select>
      </label>
      <ul>
        {rows.map((note) => (
          <li key={note.id}>
            <Link to={{ pathname: `/notes/${note.id}`, search: `?${search}` }}>
              {note.title}
            </Link>
          </li>
        ))}
      </ul>
      <p>
        Page {page} / {pages}
      </p>
      <button
        disabled={page === 1}
        onClick={() => change("page", String(page - 1))}
      >
        Previous
      </button>
      <button
        disabled={page === pages}
        onClick={() => change("page", String(page + 1))}
      >
        Next
      </button>
    </main>
  );
}
function Detail() {
  const { noteId } = useParams();
  const [search] = useSearchParams();
  const note = notes.find((note) => String(note.id) === noteId);
  return (
    <main>
      <h1>{note?.title ?? "Note not found"}</h1>
      <Link to={{ pathname: "/notes", search: `?${search}` }}>
        Back to list
      </Link>
    </main>
  );
}
export function App() {
  return (
    <Routes>
      <Route path="/notes" element={<List />} />
      <Route path="/notes/:noteId" element={<Detail />} />
      <Route path="*" element={<h1>Page not found</h1>} />
    </Routes>
  );
}
