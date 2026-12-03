// Verifică ambele implementări prin același comportament observabil.
import React from "react";
import { render, screen, within, renderHook, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import App from "../src/App.jsx";
import LiftedPreferences from "../src/candidates/LiftedPreferences.jsx";
import ContextPreferences from "../src/candidates/ContextPreferences.jsx";
import { useLiftedPreferences } from "../src/state/useLiftedPreferences.js";
import { PreferencesProvider, usePreferences, preferencesReducer } from "../src/state/preferences-context.jsx";

for (const [name, Candidate] of [["lifted", LiftedPreferences], ["context", ContextPreferences]]) {
  it(`${name}: updates, reset and repeated actions keep controls, article and summary consistent`, async () => {
    const user = userEvent.setup();
    const { container } = render(<Candidate />);
    await user.click(screen.getByRole("button", { name: "Folosește aspect compact" }));
    await user.selectOptions(screen.getByRole("combobox"), "24");
    expect(screen.getByRole("status")).toHaveTextContent("Aspect: compact; text: 24px");
    expect(container.querySelector("article")).toHaveStyle({ fontSize: "24px" });
    expect(container.querySelector("article")).toHaveAttribute("data-layout", "compact");
    await user.click(screen.getByRole("button", { name: "Resetează preferințele" }));
    expect(screen.getByRole("status")).toHaveTextContent("Aspect: aerisit; text: 16px");
    expect(screen.getByRole("combobox")).toHaveValue("16");
    await user.click(screen.getByRole("button", { name: "Folosește aspect compact" }));
    await user.click(screen.getByRole("button", { name: "Folosește aspect aerisit" }));
    expect(screen.getByRole("status")).toHaveTextContent("Aspect: aerisit; text: 16px");
  });
  it(`${name}: separate mounts do not share preferences`, async () => {
    const user = userEvent.setup();
    const { container } = render(<><Candidate /><Candidate /></>);
    const panels = [...container.querySelectorAll("section")].map((panel) => within(panel));
    await user.click(panels[0].getByRole("button", { name: "Folosește aspect compact" }));
    expect(panels[0].getByRole("status")).toHaveTextContent("Aspect: compact");
    expect(panels[1].getByRole("status")).toHaveTextContent("Aspect: aerisit");
  });
}

for (const [name, hook, wrapper] of [["lifted", useLiftedPreferences, undefined], ["context", usePreferences, PreferencesProvider]]) {
  it(`${name}: ignores unsupported font sizes while retaining other preferences`, () => {
    const { result } = renderHook(hook, { wrapper });
    act(() => result.current.toggleLayout());
    act(() => result.current.setFontSize(20));
    for (const value of [0, 18, "24", null, NaN]) act(() => result.current.setFontSize(value));
    expect(result.current.preferences).toEqual({ compact: true, fontSize: 20 });
  });
}

it("reducer preserves frozen inputs and ignores unknown actions", () => {
  const start = Object.freeze({ compact: false, fontSize: 20 });
  const compact = preferencesReducer(start, { type: "layout/toggled" });
  expect(compact).toEqual({ compact: true, fontSize: 20 });
  expect(preferencesReducer(start, { type: "font/selected", payload: 24 })).toEqual({ compact: false, fontSize: 24 });
  expect(preferencesReducer(compact, { type: "preferences/reset" })).toEqual({ compact: false, fontSize: 16 });
  expect(preferencesReducer(start, { type: "font/selected", payload: 18 })).toBe(start);
  expect(preferencesReducer(start, { type: "unrelated" })).toBe(start);
  expect(start).toEqual({ compact: false, fontSize: 20 });
});
it("consumer reports a missing provider", () => {
  const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
  try { expect(() => renderHook(usePreferences)).toThrow(/PreferencesProvider/); }
  finally { quiet.mockRestore(); }
});
it("the lifted and Context panels update independently", async () => {
  const user = userEvent.setup();
  render(<App />);
  const lifted = within(screen.getByRole("region", { name: "Varianta cu stare ridicată" }));
  const context = within(screen.getByRole("region", { name: "Varianta Context cu reducer" }));
  await user.selectOptions(lifted.getByRole("combobox"), "20");
  await user.click(context.getByRole("button", { name: "Folosește aspect compact" }));
  expect(lifted.getByRole("status")).toHaveTextContent("Aspect: aerisit; text: 20px");
  expect(context.getByRole("status")).toHaveTextContent("Aspect: compact; text: 16px");
});
