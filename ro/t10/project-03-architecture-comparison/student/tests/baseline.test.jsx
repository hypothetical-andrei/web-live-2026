import React from "react";
import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import App from "../src/App.jsx";

it("supplied shell exposes both panels and default controls", () => {
  render(<App />);
  for (const name of ["Varianta cu stare ridicată", "Varianta Context cu reducer"]) {
    const panel = within(screen.getByRole("region", { name }));
    expect(panel.getByRole("status")).toHaveTextContent("Aspect: aerisit; text: 16px");
    expect(panel.getByRole("combobox", { name: "Dimensiunea textului" })).toHaveValue("16");
    expect(panel.getByRole("textbox", { name: "Notă de lectură" })).toHaveValue("");
  }
});
