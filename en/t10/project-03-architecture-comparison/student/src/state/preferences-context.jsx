import React from "react";

export function preferencesReducer(state, action) {
  // TODO: Implement the specified immutable preference transitions.
  return state;
}

export function PreferencesProvider({ children }) {
  // TODO: Own preferences and provide access to descendants.
  return <>{children}</>;
}

export function usePreferences() {
  // TODO: Read the provider and expose preferences and callbacks.
  return {
    preferences: { compact: false, fontSize: 16 },
    toggleLayout() {},
    setFontSize() {},
    reset() {}
  };
}
