// Timing maths without React, shared by the effects, prompts and build tools.
export type Timing = {
  duration: number;
  intensity: number;
  easing: string;
  curve: number[];
  stiffness: number;
  damping: number;
  mass: number;
  /** Milliseconds for the way back. 0 or missing repeats the duration. */
  exit?: number;
  /** Milliseconds to wait before entering. */
  delay?: number;
  /** Gap between items, as a percentage of the designed gap. */
  stagger?: number;
};
export const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
/** Distance left after s seconds, per unit of starting distance and speed. */
export function springAt(
  s: number,
  o: Pick<Timing, "stiffness" | "damping" | "mass">,
) {
  const d = o.damping / (2 * o.mass),
    q = d * d - o.stiffness / o.mass,
    b = Math.sqrt(Math.abs(q));
  if (q > 0) {
    const slow = Math.exp((b - d) * s),
      fast = Math.exp((-b - d) * s),
      speed = (slow - fast) / (2 * b);
    return { distance: (slow + fast) / 2 + d * speed, speed };
  }
  const decay = Math.exp(-d * s),
    speed = decay * (b ? Math.sin(b * s) / b : s);
  return { distance: decay * Math.cos(b * s) + d * speed, speed };
}
/**
 * Milliseconds one transition plays for. A spring outlasts a short duration
 * until under 0.5% of its travel is left. That distance never exceeds
 * (1 + x) * exp(-x) with x = decay * seconds, which reaches 0.5% at x = 7.43.
 * Nearly undamped springs would ring for a minute, so stop at ten seconds.
 */
export function playtime(o: Timing) {
  if (o.easing !== "Spring") return o.duration;
  const d = o.damping / (2 * o.mass),
    q = d * d - o.stiffness / o.mass;
  const decay = q > 0 ? d - Math.sqrt(q) : d;
  return Math.max(o.duration, Math.min(10000, Math.ceil(7430 / decay)));
}
/** Milliseconds the way back plays for. Springs set their own pace. */
export const returntime = (o: Timing) =>
  (o.easing !== "Spring" && o.exit) || playtime(o);
/**
 * Progress of one item in a staggered group, before clamping. At a stagger of
 * 1 it is v * rate - i * gap. Any other value widens or closes the gaps and
 * stretches each item so the last one still ends at the same moment.
 */
export function cascade(
  v: number,
  i: number,
  last: number,
  rate: number,
  gap: number,
  stagger: number,
) {
  const wide = gap * stagger;
  return v * rate * ((1 + wide * last) / (1 + gap * last)) - i * wide;
}
/** Fades what is left of a spring over its last fifth so it lands exactly. */
export function landing(p: number) {
  const u = clamp((1 - p) * 5);
  return u * u * (3 - 2 * u);
}
/** Bézier control points for every easing except springs. */
export function bezierOf(o: Pick<Timing, "easing" | "curve">) {
  if (o.easing === "Linear") return [0, 0, 1, 1];
  if (o.easing === "Custom") return o.curve;
  return o.easing === "Ease out" ? [0.2, 0.8, 0.3, 1] : [0.42, 0, 0.58, 1];
}
export function ease(p: number, o: Timing) {
  if (o.easing === "Linear") return p;
  if (o.easing === "Spring")
    return 1 - springAt((p * playtime(o)) / 1000, o).distance * landing(p);
  const [x, y, u, v] = bezierOf(o);
  const f = (a: number, b: number, t: number) =>
    3 * t * (1 - t) * ((1 - t) * a + t * b) + t ** 3;
  let l = 0,
    h = 1;
  for (let i = 0; i < 15; i++) {
    let m = (l + h) / 2;
    if (f(x, u, m) < p) l = m;
    else h = m;
  }
  return p === 0 || p === 1 ? p : f(y, v, (l + h) / 2);
}
