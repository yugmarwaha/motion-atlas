import { items, type Item } from "./catalog";

export const defaults = {
  duration: 1200,
  easing: "Ease in-out",
  intensity: 100,
  curve: [0.2, 0.8, 0.4, 1],
  stiffness: 150,
  damping: 12,
  mass: 1,
};
export type Settings = typeof defaults;
export const easings = [
  "Linear",
  "Ease out",
  "Ease in-out",
  "Spring",
  "Custom",
];

export function initial(item: Item): Settings {
  return {
    ...defaults,
    duration:
      item.trigger === "Auto" ? 2200 : item.trigger === "Hover" ? 360 : 700,
  };
}
export const isEffect = (id: unknown): id is string =>
  items.some((i) => i.id === id);

/** Settings from a link or an imported file. Rejects anything out of range. */
export function readSettings(raw: unknown): Settings | undefined {
  const o = raw as Partial<Settings> | null;
  if (
    o &&
    (["duration", "stiffness", "damping", "intensity", "mass"] as const).every(
      (k) => Number.isFinite(o[k]) && o[k]! > 0 && o[k]! <= 4000,
    ) &&
    Array.isArray(o.curve) &&
    o.curve.length === 4 &&
    o.curve.every(Number.isFinite) &&
    easings.includes(o.easing!)
  )
    return { ...defaults, ...o };
}
