// Ruta părinte afișează conținutul comun și un Outlet pentru ruta copil.
// Urmăriți lista și detaliile, apoi al doilea Outlet pentru prezentare și istoric.
import { Link, Outlet, Route, Routes, useParams } from "react-router-dom";

function NotesLayout() {
  return (
    <main>
      <h1>Spațiul de lucru pentru notițe</h1>
      <nav>
        <Link to="/notes">Toate notițele</Link>
      </nav>
      <Outlet />
    </main>
  );
}
function List() {
  return (
    <section>
      <h2>Notițe</h2>
      <Link to="42">Deschideți notița 42</Link>
    </section>
  );
}
function NoteLayout() {
  const { noteId } = useParams();
  return (
    <section>
      <h2>Notița {noteId}</h2>
      <nav>
        <Link to=".">Prezentare</Link>
        {" | "}
        <Link to="history">Istoric</Link>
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
          <Route index element={<p>Prezentarea notiței</p>} />
          <Route path="history" element={<p>Istoricul notiței</p>} />
          <Route path="*" element={<p>Pagina notiței nu a fost găsită</p>} />
        </Route>
      </Route>
      <Route path="*" element={<h1>Pagina nu a fost găsită</h1>} />
    </Routes>
  );
}
