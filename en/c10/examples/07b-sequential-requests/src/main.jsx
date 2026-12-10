import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { createDemoStore } from "./store.js";
import { App } from "./app.jsx";
const store = createDemoStore();
createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <App />
  </Provider>,
);
