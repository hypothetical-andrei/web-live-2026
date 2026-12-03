import React from "react";

export function preferencesReducer(state, action) {
  // TODO: Implementează tranzițiile imutabile cerute.
  return state;
}

export function PreferencesProvider({ children }) {
  // TODO: Deține preferințele și oferă acces descendenților.
  return <>{children}</>;
}

export function usePreferences() {
  // TODO: Citește providerul și expune preferințele și callback-urile.
  return {
    preferences: { compact: false, fontSize: 16 },
    toggleLayout() {},
    setFontSize() {},
    reset() {}
  };
}
