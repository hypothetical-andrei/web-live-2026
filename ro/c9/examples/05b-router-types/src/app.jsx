// Ambele pagini de intrare afișează același arbore de rute; se schimbă doar routerul.
// Comparați calea React cu cea a documentului cerut de la Express.
import { Link, Route, Routes, useLocation, useParams } from "react-router-dom";
function Detail() {
  const { noteId } = useParams();
  return <h2 id="detail">Notița {noteId}</h2>;
}
export function App() {
  const location = useLocation();
  return (
    <main>
      <h1>BrowserRouter and HashRouter</h1>
      <nav>
        <Link to="/">Acasă</Link>
        {" | "}
        <Link to="/notes/42">Deschideți notița 42</Link>
      </nav>
      <p>
        Calea routerului: <code id="route">{location.pathname}</code>
      </p>
      <p>
        Calea documentului:{" "}
        <code id="document-path">{window.location.pathname}</code>
      </p>
      <Routes>
        <Route path="/" element={<h2>Pagina de notițe</h2>} />
        <Route path="/notes/:noteId" element={<Detail />} />
        <Route path="*" element={<h2>Pagina nu a fost găsită</h2>} />
      </Routes>
      <p>
        <a href="/browser/">Intrare BrowserRouter</a>
        {" | "}
        <a href="/hash/">Intrare HashRouter</a>
      </p>
    </main>
  );
}
