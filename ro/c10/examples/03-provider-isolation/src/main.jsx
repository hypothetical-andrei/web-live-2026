import { createContext, useContext, useState } from "react";
import { createRoot } from "react-dom/client";
const CounterContext = createContext(null);
function CounterProvider({ name, children }) {
  const [count, setCount] = useState(0);
  return (
    <CounterContext
      value={{ name, count, increment: () => setCount((x) => x + 1) }}
    >
      {children}
    </CounterContext>
  );
}
function Counter() {
  const value = useContext(CounterContext);
  return (
    <section>
      <h2>{value.name}</h2>
      <p>{value.count}</p>
      <button onClick={value.increment}>Incrementează</button>
    </section>
  );
}
function App() {
  return (
    <main>
      <h1>Provideri independenți</h1>
      <CounterProvider name="Arborele stâng">
        <Counter />
      </CounterProvider>
      <CounterProvider name="Arborele drept">
        <Counter />
      </CounterProvider>
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
