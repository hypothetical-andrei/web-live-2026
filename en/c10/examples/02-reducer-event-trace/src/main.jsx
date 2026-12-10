import { useReducer } from "react";
import { createRoot } from "react-dom/client";
function reducer(state, event) {
  switch (event.type) {
    case "session/toggled":
      return { ...state, enabled: !state.enabled };
    case "seat/incremented":
      return { ...state, seats: state.seats + 1 };
    default:
      throw new Error(`unknown event: ${event.type}`);
  }
}
function App() {
  const [state, dispatch] = useReducer(reducer, { enabled: false, seats: 1 });
  return (
    <main>
      <h1>Reducer events</h1>
      <p>
        Enabled: {String(state.enabled)}; seats: {state.seats}
      </p>
      <button onClick={() => dispatch({ type: "session/toggled" })}>
        Toggle session
      </button>
      <button onClick={() => dispatch({ type: "seat/incremented" })}>
        Add seat
      </button>
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
