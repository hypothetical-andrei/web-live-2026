// Read once during initialization; persist committed state in an Effect.
// Keep the key fixed for this mounted hook. Each call owns separate React state.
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
