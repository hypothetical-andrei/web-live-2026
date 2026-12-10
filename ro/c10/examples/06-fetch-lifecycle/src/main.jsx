import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { App } from "./app.jsx";
import { createDemoStore } from "./store.js";
const store = createDemoStore();
createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <App />
  </Provider>,
);
