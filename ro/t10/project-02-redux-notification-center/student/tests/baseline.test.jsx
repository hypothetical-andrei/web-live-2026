import { configureStore, createSlice } from "@reduxjs/toolkit";
import { expect, it } from "vitest";
import { createNotificationsApi } from "../src/notifications-api.js";

it("API-ul de notificări furnizat returnează date detașate și rezultatul autoritativ al marcării", async () => { const api = createNotificationsApi(); const first = await api.list(); first[0].title = "modificat"; expect((await api.list())[0].title).toBe("Compilare finalizată"); expect((await api.markRead("n1")).read).toBe(true); });
it("store-ul Redux Toolkit și infrastructura thunk injectată funcționează independent", async () => { const probe = createSlice({ name: "probe", initialState: 0, reducers: { increment: (state) => state + 1 } }); const store = configureStore({ reducer: { probe: probe.reducer }, middleware: (getDefault) => getDefault({ thunk: { extraArgument: { marker: 7 } } }) }); const value = await store.dispatch((_, __, extra) => extra.marker); store.dispatch(probe.actions.increment()); expect(value).toBe(7); expect(store.getState().probe).toBe(1); });
