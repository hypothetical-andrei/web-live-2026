export function useLiftedPreferences() {
  // TODO: Implement per-component reactive preferences and callbacks.
  return {
    preferences: { compact: false, fontSize: 16 },
    toggleLayout() {},
    setFontSize() {},
    reset() {}
  };
}
