import { useReducer } from "react";
import { createRoot } from "react-dom/client";
function reducer(state, event) {
  switch (event.type) {
    case "session/toggled":
      return { ...state, enabled: !state.enabled };
    case "seat/incremented":
      return { ...state, seats: state.seats + 1 };
    default:
      throw new Error(`eveniment necunoscut: ${event.type}`);
  }
}
function App() {
  const [state, dispatch] = useReducer(reducer, { enabled: false, seats: 1 });
  return (
    <main>
      <h1>Evenimente reducer</h1>
      <p>
        Activată: {String(state.enabled)}; locuri: {state.seats}
      </p>
      <button onClick={() => dispatch({ type: "session/toggled" })}>
        Comută sesiunea
      </button>
      <button onClick={() => dispatch({ type: "seat/incremented" })}>
        Adaugă loc
      </button>
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
