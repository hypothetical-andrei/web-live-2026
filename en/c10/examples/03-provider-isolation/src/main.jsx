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
      <button onClick={value.increment}>Increment</button>
    </section>
  );
}
function App() {
  return (
    <main>
      <h1>Independent providers</h1>
      <CounterProvider name="Left tree">
        <Counter />
      </CounterProvider>
      <CounterProvider name="Right tree">
        <Counter />
      </CounterProvider>
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
