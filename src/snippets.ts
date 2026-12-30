import { items, type Item } from "./catalog";
import { motionEase, motionTransition } from "./easing";
import { initial, type Settings } from "./settings";

const files = import.meta.glob<string>("./snippets/*.tsx", {
  query: "?raw",
  import: "default",
});
const file = (id: string) => files[`./snippets/${id}.tsx`];
/** The effects that have a handwritten React + Motion component. */
export const written = Object.keys(files).map((path) =>
  path.replace(/^.*\/|\.tsx$/g, ""),
);
export const hasSnippet = (id: string) => !!file(id);

const line =
  /const transition = \{ duration: ([\d.]+), ease: (.+) \} as const;/;
/**
 * In an automatic effect the duration covers everything it does, such as a
 * toast that enters, stays and leaves. In the others it is one movement, which
 * is also what the duration in a snippet means.
 */
export const isCycle = (i: Item) => i.trigger === "Auto";

/** The settings that no longer have their starting value. */
export function changesFrom(item: Item, o: Settings): Partial<Settings> {
  const base = initial(item);
  const eased =
    o.easing !== base.easing ||
    (o.easing === "Custom" && o.curve.join() !== base.curve.join());
  const { easing, curve, stiffness, damping, mass } = o;
  return {
    ...(o.duration !== base.duration && { duration: o.duration }),
    ...(eased && { easing, curve, stiffness, damping, mass }),
  };
}

/** The snippet with its own timing, except for the settings given here. */
export async function snippetFor(id: string, set: Partial<Settings> = {}) {
  const source = await file(id)();
  const item = items.find((i) => i.id === id)!,
    base = initial(item);
  return source.replace(line, (own, seconds, ease) => {
    if (set.duration == null && !set.easing) return own;
    const o = { ...base, ...set };
    if (set.easing === "Spring")
      return `const transition = ${motionTransition(o)} as const;`;
    const duration =
      set.duration == null
        ? +seconds
        : isCycle(item)
          ? (seconds * set.duration) / base.duration
          : set.duration / 1000;
    return `const transition = { duration: ${+duration.toFixed(3)}, ease: ${set.easing ? motionEase(o) : ease} } as const;`;
  });
}
/** Scroll position drives the others, so no duration or easing applies. */
export const isTimed = (source: string) => /const transition = /.test(source);
