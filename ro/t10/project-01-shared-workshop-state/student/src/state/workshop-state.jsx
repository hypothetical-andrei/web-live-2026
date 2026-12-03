import React from "react";

const unavailableState = Object.freeze({ track: "all", savedIds: Object.freeze([]) });
const unavailableDispatch = () => {};

export function workshopReducer() {
  throw new Error("Reducer-ul stării comune a atelierului nu este implementat");
}

export function WorkshopProvider({ children }) {
  // Păstrați interfața furnizată executabilă în timpul construirii contractului provider-ului comun.
  return <>{children}</>;
}

export function useWorkshopState() {
  return unavailableState;
}

export function useWorkshopDispatch() {
  return unavailableDispatch;
}
