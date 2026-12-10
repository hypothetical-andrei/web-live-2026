import { useState } from "react";
import { createRoot } from "react-dom/client";
function Filter({ value, onChange }) {
  return (
    <label>
      Filter <input value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
function Count({ items }) {
  return <p>{items.length} visible tasks</p>;
}
function App() {
  const [tasks] = useState([
    { id: 1, title: "Read state ownership" },
    { id: 2, title: "Keep drafts local" },
  ]);
  const [filter, setFilter] = useState("");
  const visible = tasks.filter((x) =>
    x.title.toLowerCase().includes(filter.toLowerCase()),
  );
  return (
    <main>
      <h1>Nearest common owner</h1>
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
