// Valorile controalelor sunt citite din URL, fără copii separate în useState.
// Linkurile păstrează parametrii query pentru revenirea la aceeași listă.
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
      <h1>Lista de notițe păstrată prin URL</h1>
      <label>
        Filtru{" "}
        <select
          value={choices.filter}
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
          value={choices.sort}
          onChange={(e) => change("sort", e.target.value)}
        >
          <option value="title_asc">Titlu crescător</option>
          <option value="title_desc">Titlu descrescător</option>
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
        Pagina {page} / {pages}
      </p>
      <button
        disabled={page === 1}
        onClick={() => change("page", String(page - 1))}
      >
        Pagina anterioară
      </button>
      <button
        disabled={page === pages}
        onClick={() => change("page", String(page + 1))}
      >
        Pagina următoare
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
      <h1>{note?.title ?? "Notița nu a fost găsită"}</h1>
      <Link to={{ pathname: "/notes", search: `?${search}` }}>
        Înapoi la listă
      </Link>
    </main>
  );
}
export function App() {
  return (
    <Routes>
      <Route path="/notes" element={<List />} />
      <Route path="/notes/:noteId" element={<Detail />} />
      <Route path="*" element={<h1>Pagina nu a fost găsită</h1>} />
    </Routes>
  );
}
