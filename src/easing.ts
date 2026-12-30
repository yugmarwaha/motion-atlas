import { bezierOf, ease, playtime, type Timing } from "./effects/timing";

const round = (n: number, digits = 3) => +n.toFixed(digits);

/** The fewest points that keep a sampled curve within the tolerance. */
export function samples(f: (p: number) => number, tolerance = 0.004) {
  const points = Array.from({ length: 241 }, (_, i) => [i / 240, f(i / 240)]);
  const keep = new Set([0, 240]);
  const split = (a: number, b: number) => {
    let worst = 0,
      at = 0;
    for (let i = a + 1; i < b; i++) {
      const [x0, y0] = points[a],
        [x1, y1] = points[b],
        [x, y] = points[i];
      const gap = Math.abs(y - (y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)));
      if (gap > worst) [worst, at] = [gap, i];
    }
    if (worst <= tolerance) return;
    keep.add(at);
    split(a, at);
    split(at, b);
  };
  split(0, 240);
  return [...keep].sort((a, b) => a - b).map((i) => points[i]);
}
export function linearCss(f: (p: number) => number, tolerance?: number) {
  const points = samples(f, tolerance);
  return `linear(${points
    .map(([x, y], i) =>
      i && i < points.length - 1
        ? `${round(y)} ${round(x * 100, 1)}%`
        : round(y),
    )
    .join(", ")})`;
}
export function customEasePath(f: (p: number) => number, tolerance?: number) {
  return samples(f, tolerance)
    .map(([x, y], i) => `${i ? "L" : "M"}${round(x)},${round(y)}`)
    .join(" ");
}

const seconds = (ms: number) => round(ms / 1000);
/** The ease of a Motion transition, as source code. Springs have none. */
export const motionEase = (o: Timing) =>
  o.easing === "Linear" ? '"linear"' : `[${bezierOf(o).join(", ")}]`;
/** A Motion transition object, as source code. */
export function motionTransition(o: Timing) {
  if (o.easing === "Spring")
    return `{ type: "spring", stiffness: ${o.stiffness}, damping: ${o.damping}, mass: ${o.mass} }`;
  return `{ duration: ${seconds(o.duration)}, ease: ${motionEase(o)} }`;
}
/** A CSS duration and timing function. */
export function cssTiming(o: Timing) {
  if (o.easing === "Spring")
    return `${playtime(o)}ms ${linearCss((p) => ease(p, o), 0.01)}`;
  return `${o.duration}ms ${o.easing === "Linear" ? "linear" : `cubic-bezier(${bezierOf(o).join(", ")})`}`;
}
/** GSAP tween options, as source code. */
export function gsapTiming(o: Timing) {
  if (o.easing === "Linear")
    return `duration: ${seconds(o.duration)}, ease: "none"`;
  if (o.easing === "Spring")
    return `duration: ${seconds(playtime(o))}, ease: CustomEase.create("spring", "${customEasePath((p) => ease(p, o), 0.01)}")`;
  const [x, y, u, v] = bezierOf(o);
  return `duration: ${seconds(o.duration)}, ease: CustomEase.create("curve", "M0,0 C${x},${y} ${u},${v} 1,1")`;
}
export function tailwindTiming(o: Timing) {
  if (o.easing === "Linear") return `duration-[${o.duration}ms] ease-linear`;
  if (o.easing === "Spring")
    return `duration-[${playtime(o)}ms] ease-spring, with --ease-spring: ${linearCss((p) => ease(p, o), 0.01)} in @theme`;
  return `duration-[${o.duration}ms] ease-[cubic-bezier(${bezierOf(o).join(",")})]`;
}
