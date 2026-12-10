// A tiny counter makes the middleware's effect visible in the console beside normal UI updates.
import { useDispatch, useSelector } from "react-redux";
import { counterActions } from "./store.js";
export function App() {
  const value = useSelector((state) => state.counter.value);
  const dispatch = useDispatch();
  return (
    <main>
      <h1>Redux action logger</h1>
      <p>Open the browser console to see each action object.</p>
      <p id="counter" role="status">
        {value}
      </p>
      <button
        id="increment"
        onClick={() => dispatch(counterActions.incremented())}
      >
        Increment
      </button>
      <button id="reset" onClick={() => dispatch(counterActions.reset())}>
        Reset
      </button>
      <p>
        The logger records the action and forwards it; the reducer changes the
        counter.
      </p>
    </main>
  );
}
