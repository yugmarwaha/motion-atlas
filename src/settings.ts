import { items, type Item } from "./catalog";

export const defaults = {
  duration: 1200,
  easing: "Ease in-out",
  intensity: 100,
  curve: [0.2, 0.8, 0.4, 1],
  stiffness: 150,
  damping: 12,
  mass: 1,
  exit: 0,
  delay: 0,
  stagger: 100,
};
export type Settings = typeof defaults;
export const easings = [
  "Linear",
  "Ease out",
  "Ease in-out",
  "Spring",
  "Custom",
];

/** Effects whose timing is the point start from their own values. */
const own: Record<string, Partial<Settings>> = {
  tooltip: { duration: 150, delay: 400, exit: 90 },
  context: { duration: 170, exit: 110 },
  dialog: { duration: 240, exit: 160 },
  label: { duration: 180 },
  code: { duration: 1600, exit: 300 },
  hold: { duration: 1400, exit: 260, easing: "Linear" },
  push: { duration: 480, easing: "Custom", curve: [0.32, 0.72, 0, 1] },
  circle: { duration: 640 },
  through: { duration: 380 },
  insert: { duration: 320, exit: 220 },
  stream: { duration: 3600, exit: 500, easing: "Linear" },
};
export function initial(item: Item): Settings {
  return {
    ...defaults,
    duration:
      item.trigger === "Auto" ? 2200 : item.trigger === "Hover" ? 360 : 700,
    ...own[item.id],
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
    // CSS rejects a curve that goes back in time.
    [o.curve[0], o.curve[2]].every((x) => x >= 0 && x <= 1) &&
    easings.includes(o.easing!)
  ) {
    // Files and links from before these settings existed do not have them.
    const { exit = 0, delay = 0, stagger = 100 } = o;
    if (
      ![exit, delay, stagger].every(
        (n) => Number.isFinite(n) && n >= 0 && n <= 4000,
      )
    )
      return;
    // Copy known values only, so a file or link cannot add anything else.
    return {
      duration: o.duration!,
      easing: o.easing!,
      intensity: o.intensity!,
      curve: [...o.curve],
      stiffness: o.stiffness!,
      damping: o.damping!,
      mass: o.mass!,
      exit,
      delay,
      stagger,
    };
  }
}

const numbers = [
  "duration",
  "intensity",
  "stiffness",
  "damping",
  "mass",
  "exit",
  "delay",
  "stagger",
] as const;
const plain = (text: string) => text.toLowerCase().replaceAll(" ", "-");

/** Only the settings that matter and differ from the starting ones. */
export function toQuery(o: Settings, base: Settings) {
  const spring = ["stiffness", "damping", "mass"];
  const entries: Record<string, string> = {};
  if (o.easing !== base.easing) entries.easing = plain(o.easing);
  if (
    o.easing === "Custom" &&
    (base.easing !== "Custom" || o.curve.join() !== base.curve.join())
  )
    entries.curve = o.curve.join(",");
  for (const key of numbers)
    if (
      o[key] !== base[key] &&
      (o.easing === "Spring" || !spring.includes(key))
    )
      entries[key] = String(o[key]);
  return entries;
}
/** Settings from a link. A missing or invalid value keeps its default. */
export function fromQuery(params: URLSearchParams, base: Settings): Settings {
  let o = base;
  const attempt = (change: Partial<Settings>) => {
    o = readSettings({ ...o, ...change }) ?? o;
  };
  const easing = easings.find((name) => plain(name) === params.get("easing"));
  if (easing) attempt({ easing });
  const curve = params.get("curve");
  if (curve) attempt({ curve: curve.split(",").map(Number) });
  for (const key of numbers) {
    const value = params.get(key);
    if (value) attempt({ [key]: Number(value) });
  }
  return o;
}
