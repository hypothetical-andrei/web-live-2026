// Stored JSON is external input: accept its shape or use the fallback.
// Access and writes can fail, so the list must still work in memory.
const browserStorage = () => window.localStorage;

export function readStoredValue(
  key,
  fallback,
  isValid,
  getStorage = browserStorage,
) {
  try {
    const raw = getStorage().getItem(key);
    if (raw === null) return fallback;
    const value = JSON.parse(raw);
    return isValid(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

export function writeStoredValue(key, value, getStorage = browserStorage) {
  try {
    getStorage().setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
