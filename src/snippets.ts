import { motionTransition } from "./easing";
import type { Timing } from "./effects/timing";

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

/** The snippet with its one timing line set to these settings. */
export async function snippetFor(id: string, o: Timing) {
  const source = await file(id)();
  return source.replace(
    /const transition = [^;]+;/,
    () => `const transition = ${motionTransition(o)} as const;`,
  );
}
/** Scroll position drives these, so no duration or easing applies. */
export const isTimed = (source: string) =>
  source.includes("const transition = ");
