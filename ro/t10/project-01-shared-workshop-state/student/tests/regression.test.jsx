import React from "react";
import { readFile } from "node:fs/promises";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import App from "../src/App.jsx";

it("ciorna căutării și afișarea rămân locale în timpul acțiunilor comune", async () => { const user = userEvent.setup(); render(<App />); await user.type(screen.getByRole("textbox", { name: "Caută" }), "proprietatea"); await user.click(screen.getByRole("button", { name: "Arată detaliile pentru Proprietatea rutelor" })); await user.click(screen.getByRole("button", { name: "Salvează Proprietatea rutelor" })); expect(screen.getByRole("textbox", { name: "Caută" })).toHaveValue("proprietatea"); expect(screen.getByText("URL-uri și identitatea interfeței")).toBeInTheDocument(); });
it("fișierele fără legătură păstrează dovada transmiterii prin proprietăți și evită mecanismele globale", async () => { const app = await readFile("src/App.jsx", "utf8"); const evidence = await readFile("evidence/prop-drilled-app.jsx", "utf8"); expect(evidence).toMatch(/PropDrilledApp/); expect(app).not.toMatch(/createStore|configureStore|localStorage|window\.|globalThis/); });
