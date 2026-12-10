// Citiți la inițializare; salvați starea afișată printr-un efect.
// Păstrați cheia fixă pe durata montării. Fiecare apel are propria stare React.
import { useEffect, useState } from "react";
import { readStoredValue, writeStoredValue } from "./storage.js";

export function useLocalStorage(key, initialValue, isValid) {
  const [value, setValue] = useState(() =>
    readStoredValue(key, initialValue, isValid),
  );
  const [isPersistent, setIsPersistent] = useState(true);

  useEffect(() => {
    setIsPersistent(writeStoredValue(key, value));
  }, [key, value]);

  return [value, setValue, isPersistent];
}
