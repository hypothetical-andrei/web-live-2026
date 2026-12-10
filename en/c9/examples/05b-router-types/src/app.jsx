// Both entry pages render this route tree; only the router wrapper changes.
// Compare the React location with the document pathname requested from Express.
import { Link, Route, Routes, useLocation, useParams } from "react-router-dom";
function Detail() {
  const { noteId } = useParams();
  return <h2 id="detail">Note {noteId}</h2>;
}
export function App() {
  const location = useLocation();
  return (
    <main>
      <h1>BrowserRouter and HashRouter</h1>
      <nav>
        <Link to="/">Home</Link>
        {" | "}
        <Link to="/notes/42">Open note 42</Link>
      </nav>
      <p>
        Router location: <code id="route">{location.pathname}</code>
      </p>
      <p>
        Document pathname:{" "}
        <code id="document-path">{window.location.pathname}</code>
      </p>
      <Routes>
        <Route path="/" element={<h2>Notes home</h2>} />
        <Route path="/notes/:noteId" element={<Detail />} />
        <Route path="*" element={<h2>Page not found</h2>} />
      </Routes>
      <p>
        <a href="/browser/">BrowserRouter entry</a>
        {" | "}
        <a href="/hash/">HashRouter entry</a>
      </p>
    </main>
  );
}
