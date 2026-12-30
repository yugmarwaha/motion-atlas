import { useCallback, useSyncExternalStore } from "react";

// One shared copy per key, so every open view shows the same saved data. It
// also keeps values for the rest of the visit when storage is blocked or full.
const cache = new Map<string, unknown>();
const listeners = new Set<() => void>();

function read(key: string) {
  if (!cache.has(key)) {
    let value: unknown;
    try {
      value = JSON.parse(localStorage.getItem(key) ?? "null") ?? undefined;
    } catch {
      // Blocked storage or damaged JSON. Use the default.
    }
    cache.set(key, value);
  }
  return cache.get(key);
}
const notify = () => listeners.forEach((run) => run());
export function readStore<T>(key: string, fallback: T) {
  return (read(key) as T | undefined) ?? fallback;
}
export function writeStore(key: string, value: unknown) {
  cache.set(key, value);
  try {
    if (value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be blocked or full. Keep the value for this visit only.
  }
  notify();
}
export function storedKeys(prefix: string) {
  const keys = new Set([...cache.keys()].filter((k) => cache.get(k) != null));
  try {
    for (const key of Object.keys(localStorage))
      if (read(key) != null) keys.add(key);
  } catch {
    // Storage is blocked, so only this visit's values exist.
  }
  return [...keys].filter((key) => key.startsWith(prefix)).sort();
}
export function subscribe(run: () => void) {
  const refresh = (e: StorageEvent) => {
    if (e.key) cache.delete(e.key);
    else cache.clear();
    run();
  };
  listeners.add(run);
  addEventListener("storage", refresh);
  return () => {
    listeners.delete(run);
    removeEventListener("storage", refresh);
  };
}
export function useStore<T>(key: string, fallback: T) {
  const state = useSyncExternalStore(subscribe, () => read(key)) as
    T | undefined;
  const set = useCallback(
    (next: T | ((old: T) => T)) =>
      writeStore(
        key,
        typeof next === "function"
          ? (next as (old: T) => T)(readStore(key, fallback))
          : next,
      ),
    // The fallback is a constant at every call site.
    [key],
  );
  return [state ?? fallback, set] as const;
}
