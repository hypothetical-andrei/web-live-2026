// Un contor mic arată efectul middleware-ului în consolă, alături de actualizarea normală a interfeței.
import { useDispatch, useSelector } from "react-redux";
import { counterActions } from "./store.js";
export function App() {
  const value = useSelector((state) => state.counter.value);
  const dispatch = useDispatch();
  return (
    <main>
      <h1>Afișarea acțiunilor Redux</h1>
      <p>
        Deschideți consola browserului pentru a vedea fiecare obiect de acțiune.
      </p>
      <p id="counter" role="status">
        {value}
      </p>
      <button
        id="increment"
        onClick={() => dispatch(counterActions.incremented())}
      >
        Incrementați
      </button>
      <button id="reset" onClick={() => dispatch(counterActions.reset())}>
        Resetați
      </button>
      <p>
        Logger-ul afișează acțiunea și o transmite mai departe; reducer-ul
        schimbă contorul.
      </p>
    </main>
  );
}
