export function useLiftedPreferences() {
  // TODO: Implementează preferințele reactive și callback-urile fiecărei componente.
  return {
    preferences: { compact: false, fontSize: 16 },
    toggleLayout() {},
    setFontSize() {},
    reset() {}
  };
}
