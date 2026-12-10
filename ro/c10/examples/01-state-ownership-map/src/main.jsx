import { useState } from "react";
import { createRoot } from "react-dom/client";
function Filter({ value, onChange }) {
  return (
    <label>
      Filtru <input value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
function Count({ items }) {
  return <p>{items.length} sarcini vizibile</p>;
}
function App() {
  const [tasks] = useState([
    { id: 1, title: "Citește despre proprietatea stării" },
    { id: 2, title: "Păstrează ciornele local" },
  ]);
  const [filter, setFilter] = useState("");
  const visible = tasks.filter((x) =>
    x.title.toLowerCase().includes(filter.toLowerCase()),
  );
  return (
    <main>
      <h1>Cel mai apropiat proprietar comun</h1>
      <Filter value={filter} onChange={setFilter} />
      <Count items={visible} />
      <ul>
        {visible.map((x) => (
          <li key={x.id}>{x.title}</li>
        ))}
      </ul>
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
