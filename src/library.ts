import { useSyncExternalStore } from "react";
import { byId } from "./shared";
import { isEffect, readSettings, type Settings } from "./settings";
import { readStore, storedKeys, subscribe, writeStore } from "./store";

export type Collections = Record<string, string[]>;
export type Presets = Record<string, Settings>;
type Library = {
  favorites: string[];
  collections: Collections;
  presets: Record<string, Presets>;
};
const prefix = "presets-";
const empty: string[] = [];

/** Every saved preset, grouped by effect id. */
export function readPresets() {
  const all: Record<string, Presets> = {};
  for (const key of storedKeys(prefix)) {
    const id = key.slice(prefix.length),
      presets = readStore<Presets>(key, {});
    if (isEffect(id) && Object.keys(presets).length) all[id] = presets;
  }
  return all;
}
export const writePresets = (id: string, presets: Presets) =>
  writeStore(prefix + id, presets);

/** Renders again after any saved value changes, on this page or another tab. */
export function usePresets() {
  const snapshot = useSyncExternalStore(subscribe, () =>
    JSON.stringify(readPresets()),
  );
  return JSON.parse(snapshot) as Record<string, Presets>;
}

export const without = <T>(map: Record<string, T>, name: string) =>
  Object.fromEntries(Object.entries(map).filter(([key]) => key !== name));
/** Renames in place, so the list keeps its order. */
export const renamed = <T>(map: Record<string, T>, from: string, to: string) =>
  Object.fromEntries(
    Object.entries(map).map(([key, value]) => [key === from ? to : key, value]),
  );
export function addTo(collections: Collections, name: string, ids: string[]) {
  const old = Object.hasOwn(collections, name) ? collections[name] : [];
  return { ...collections, [name]: [...new Set([...old, ...ids])] };
}

export function exportLibrary() {
  return JSON.stringify(
    {
      app: "motion-atlas",
      version: 1,
      favorites: readStore("favorites", empty),
      collections: readStore<Collections>("collections", {}),
      presets: readPresets(),
    },
    null,
    2,
  );
}

export const count = (n: number, noun: string) =>
  `${n} ${noun}${n === 1 ? "" : "s"}`;
const isMap = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);

/** Checks an exported file. Unknown effects and invalid presets are skipped. */
export function parseLibrary(text: string) {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw Error("That file is not valid JSON.");
  }
  if (!isMap(raw) || raw.app !== "motion-atlas")
    throw Error("That file is not a Motion Atlas export.");
  if (raw.version !== 1)
    throw Error("That file comes from a newer version of Motion Atlas.");
  let skipped = 0;
  const ids = (value: unknown) => {
    const list = Array.isArray(value) ? value : [];
    const known = list.filter(isEffect);
    skipped += list.length - known.length;
    return [...new Set(known)];
  };
  const library: Library = {
    favorites: ids(raw.favorites),
    collections: {},
    presets: {},
  };
  for (const [name, value] of Object.entries(
    isMap(raw.collections) ? raw.collections : {},
  ))
    if (name.trim()) library.collections[name] = ids(value);
  for (const [id, value] of Object.entries(
    isMap(raw.presets) ? raw.presets : {},
  )) {
    const entries = Object.entries(isMap(value) ? value : {});
    const valid = entries.flatMap(([name, o]) => {
      const settings = readSettings(o);
      return settings && name.trim() ? [[name, settings] as const] : [];
    });
    const usable = isEffect(id) ? valid : [];
    skipped += entries.length - usable.length;
    if (usable.length) library.presets[id] = Object.fromEntries(usable);
  }
  return { library, skipped };
}

/** Adds to what is saved already. Nothing is overwritten or removed. */
export function importLibrary({ favorites, collections, presets }: Library) {
  writeStore("favorites", [
    ...new Set([...readStore("favorites", empty), ...favorites]),
  ]);
  let merged = readStore<Collections>("collections", {});
  for (const [name, list] of Object.entries(collections))
    merged = addTo(merged, name, list);
  writeStore("collections", merged);
  const saved = readPresets();
  for (const [id, added] of Object.entries(presets)) {
    const next = { ...saved[id] };
    for (const [name, settings] of Object.entries(added)) {
      const same = (key: string) =>
        JSON.stringify(readSettings(next[key])) === JSON.stringify(settings);
      let key = name;
      for (let n = 2; Object.hasOwn(next, key) && !same(key); n++)
        key = `${name} (${n})`;
      next[key] = settings;
    }
    writePresets(id, next);
  }
  return (
    `Imported ${count(favorites.length, "favorite")}, ` +
    `${count(Object.keys(collections).length, "collection")} and ` +
    `${count(Object.values(presets).flatMap(Object.keys).length, "preset")}.`
  );
}

export const describePreset = (id: string, name: string) =>
  `${name} for ${byId(id).name}`;
