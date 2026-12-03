import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import PropDrilledApp from "../evidence/prop-drilled-app.jsx";
import { sessions, visibleSessions } from "../src/sessions.js";

it("fixture-urile furnizate și filtrarea derivată rămân imuabile", () => { expect(visibleSessions(sessions, "frontend", "cronolog").map(({ id }) => id)).toEqual(["s3"]); expect(Object.isFrozen(sessions)).toBe(true); });
it("dovada transmiterii prin proprietăți păstrează comportamentul caracterizat al salvării", async () => { render(<PropDrilledApp />); await userEvent.click(screen.getByRole("button", { name: "Salvează Proprietatea rutelor" })); expect(screen.getByText("Salvate: 1")).toBeInTheDocument(); expect(screen.getByRole("button", { name: "Elimină Proprietatea rutelor" })).toBeInTheDocument(); });
