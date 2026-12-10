import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./app.jsx";
createRoot(document.getElementById("root")).render(
  <BrowserRouter basename="/browser">
    <App />
  </BrowserRouter>,
);
