// A parent route renders shared content and an Outlet for its matched child.
// Follow list/detail navigation, then the second Outlet for overview/history.
import { Link, Outlet, Route, Routes, useParams } from "react-router-dom";

function NotesLayout() {
  return (
    <main>
      <h1>Notes workspace</h1>
      <nav>
        <Link to="/notes">All notes</Link>
      </nav>
      <Outlet />
    </main>
  );
}
function List() {
  return (
    <section>
      <h2>Notes</h2>
      <Link to="42">Open note 42</Link>
    </section>
  );
}
function NoteLayout() {
  const { noteId } = useParams();
  return (
    <section>
      <h2>Note {noteId}</h2>
      <nav>
        <Link to=".">Overview</Link>
        {" | "}
        <Link to="history">History</Link>
      </nav>
      <Outlet />
    </section>
  );
}
export function App() {
  return (
    <Routes>
      <Route path="/notes" element={<NotesLayout />}>
        <Route index element={<List />} />
        <Route path=":noteId" element={<NoteLayout />}>
          <Route index element={<p>Note overview</p>} />
          <Route path="history" element={<p>Note history</p>} />
          <Route path="*" element={<p>Note page not found</p>} />
        </Route>
      </Route>
      <Route path="*" element={<h1>Page not found</h1>} />
    </Routes>
  );
}
