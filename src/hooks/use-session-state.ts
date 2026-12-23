import { useCallback, useEffect, useState } from "react";

// Lives for the browser tab's lifetime so work isn't lost when moving between tools.
const store = new Map<string, unknown>();

export function useSessionState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);

  useEffect(() => {
    if (store.has(key)) setValue(store.get(key) as T);
  }, [key]);

  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === "function" ? (next as (prev: T) => T)(prev) : next;
        store.set(key, resolved);
        return resolved;
      });
    },
    [key],
  );

  return [value, set] as const;
}
