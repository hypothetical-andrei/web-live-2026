import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import LiftedPreferences from "../src/candidates/LiftedPreferences.jsx";
import ContextPreferences from "../src/candidates/ContextPreferences.jsx";

for (const [name, Candidate] of [["lifted", LiftedPreferences], ["context", ContextPreferences]]) {
  it(`${name}: labelled local note survives preference reset`, async () => {
    const user = userEvent.setup();
    render(<Candidate />);
    const note = screen.getByRole("textbox", { name: "Reading note" });
    await user.type(note, "Keep this draft");
    await user.click(screen.getByRole("button", { name: "Reset preferences" }));
    expect(note).toHaveValue("Keep this draft");
    expect(screen.getByRole("combobox", { name: "Text size" })).toBeEnabled();
  });
}
