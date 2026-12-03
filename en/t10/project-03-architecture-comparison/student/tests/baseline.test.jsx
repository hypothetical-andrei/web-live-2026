import React from "react";
import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import App from "../src/App.jsx";

it("supplied shell exposes both panels and default controls", () => {
  render(<App />);
  for (const name of ["Lifted state candidate", "Context reducer candidate"]) {
    const panel = within(screen.getByRole("region", { name }));
    expect(panel.getByRole("status")).toHaveTextContent("Layout: comfortable; text: 16px");
    expect(panel.getByRole("combobox", { name: "Text size" })).toHaveValue("16");
    expect(panel.getByRole("textbox", { name: "Reading note" })).toHaveValue("");
  }
});
