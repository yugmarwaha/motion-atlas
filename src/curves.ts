import { gsapTiming, linearCss, motionTransition } from "./easing";
import { bezierOf, ease, playtime, type Timing } from "./effects/timing";
import { defaults } from "./settings";

export type Curve = {
  name: string;
  group: string;
  use: string;
  /** What to set to play any effect with this curve. */
  settings?: Partial<typeof defaults>;
  /** GSAP’s own name for the same idea. */
  gsap?: string;
  /** For curves that neither a Bézier nor a spring can describe. */
  at?: (p: number) => number;
  source?: string;
};
const bezier = (
  group: string,
  name: string,
  curve: number[],
  use: string,
  gsap?: string,
): Curve => ({
  group,
  name,
  use,
  gsap,
  settings: { easing: "Custom", curve },
});
const spring = (
  name: string,
  stiffness: number,
  damping: number,
  use: string,
): Curve => ({
  group: "Springs",
  name,
  use,
  settings: { easing: "Spring", stiffness, damping, mass: 1 },
});
const families: [string, string, number[][], string][] = [
  // prettier-ignore
  ["Sine", "sine", [[0.12, 0, 0.39, 0], [0.61, 1, 0.88, 1], [0.37, 0, 0.63, 1]], "barely noticeable"],
  // prettier-ignore
  ["Quad", "power1", [[0.11, 0, 0.5, 0], [0.5, 1, 0.89, 1], [0.45, 0, 0.55, 1]], "gentle"],
  // prettier-ignore
  ["Cubic", "power2", [[0.32, 0, 0.67, 0], [0.33, 1, 0.68, 1], [0.65, 0, 0.35, 1]], "balanced"],
  // prettier-ignore
  ["Quart", "power3", [[0.5, 0, 0.75, 0], [0.25, 1, 0.5, 1], [0.76, 0, 0.24, 1]], "crisp"],
  // prettier-ignore
  ["Quint", "power4", [[0.64, 0, 0.78, 0], [0.22, 1, 0.36, 1], [0.83, 0, 0.17, 1]], "sharp"],
  // prettier-ignore
  ["Expo", "expo", [[0.7, 0, 0.84, 0], [0.16, 1, 0.3, 1], [0.87, 0, 0.13, 1]], "very sharp"],
  // prettier-ignore
  ["Circ", "circ", [[0.55, 0, 1, 0.45], [0, 0.55, 0.45, 1], [0.85, 0, 0.15, 1]], "sudden"],
  // prettier-ignore
  ["Back", "back", [[0.36, 0, 0.66, -0.56], [0.34, 1.56, 0.64, 1], [0.68, -0.6, 0.32, 1.6]], "overshooting"],
];
const directions = [
  ["in", "In", "leaving the screen"],
  ["out", "Out", "entering the screen"],
  ["inOut", "In-out", "moving across the screen"],
];

function bounce(p: number) {
  const n = 7.5625,
    d = 2.75;
  if (p < 1 / d) return n * p * p;
  if (p < 2 / d) return n * (p - 1.5 / d) ** 2 + 0.75;
  if (p < 2.5 / d) return n * (p - 2.25 / d) ** 2 + 0.9375;
  return n * (p - 2.625 / d) ** 2 + 0.984375;
}
const bounceSource =
  "(p) => { const n = 7.5625, d = 2.75; " +
  "if (p < 1 / d) return n * p * p; " +
  "if (p < 2 / d) return n * (p - 1.5 / d) ** 2 + 0.75; " +
  "if (p < 2.5 / d) return n * (p - 2.25 / d) ** 2 + 0.9375; " +
  "return n * (p - 2.625 / d) ** 2 + 0.984375; }";

export const curves: Curve[] = [
  {
    group: "Everyday",
    name: "Linear",
    use: "Spinners, marquees and progress",
    gsap: "none",
    settings: { easing: "Linear" },
  },
  bezier("Everyday", "CSS ease", [0.25, 0.1, 0.25, 1], "The browser default"),
  bezier("Everyday", "CSS ease-in", [0.42, 0, 1, 1], "Small things leaving"),
  bezier("Everyday", "CSS ease-out", [0, 0, 0.58, 1], "Small things entering"),
  bezier(
    "Everyday",
    "CSS ease-in-out",
    [0.42, 0, 0.58, 1],
    "Moving or resizing in place",
  ),
  bezier(
    "Everyday",
    "Material standard",
    [0.2, 0, 0, 1],
    "Most changes in Material 3",
  ),
  bezier("Everyday", "Sheet", [0.32, 0.72, 0, 1], "Bottom sheets and drawers"),
  spring("Gentle", 120, 14, "Panels and cards"),
  spring("Snappy", 400, 32, "Buttons and switches"),
  spring("Bouncy", 300, 12, "Badges and playful accents"),
  spring("Wobbly", 180, 8, "Celebrations"),
  spring("Slow", 60, 16, "Large surfaces"),
  ...families.flatMap(([name, gsap, values, feel]) =>
    directions.map(([key, label, use], i) =>
      bezier(
        "Sine to Back",
        `${name} ${label.toLowerCase()}`,
        values[i],
        `For ${use}, ${feel}`,
        `${gsap}.${key}`,
      ),
    ),
  ),
  {
    group: "Physical",
    name: "Bounce out",
    use: "Something dropping onto a floor",
    gsap: "bounce.out",
    at: bounce,
    source: bounceSource,
  },
  {
    group: "Physical",
    name: "Elastic out",
    use: "A plucked string coming to rest",
    gsap: "elastic.out(1, 0.3)",
    at: (p) =>
      p <= 0 || p >= 1
        ? Math.round(p)
        : 2 ** (-10 * p) * Math.sin(((p - 0.075) * 2 * Math.PI) / 0.3) + 1,
    source:
      "(p) => p <= 0 || p >= 1 ? Math.round(p) : 2 ** (-10 * p) * Math.sin(((p - 0.075) * 2 * Math.PI) / 0.3) + 1",
  },
];

export const timingOf = (c: Curve, duration: number): Timing => ({
  ...defaults,
  duration,
  ...c.settings,
});
/** How long the curve plays. Springs run until they settle. */
export const lengthOf = (c: Curve, duration: number) =>
  playtime(timingOf(c, duration));
export const valueOf = (c: Curve, duration: number) => {
  const o = timingOf(c, duration);
  return c.at ?? ((p: number) => ease(p, o));
};
/** The same curve in every syntax that can express it. */
export function formats(c: Curve, duration: number) {
  const o = timingOf(c, duration),
    f = valueOf(c, duration),
    seconds = duration / 1000;
  const isSpring = o.easing === "Spring";
  return {
    ...(!c.at &&
      !isSpring && {
        "cubic-bezier": `cubic-bezier(${bezierOf(o).join(", ")})`,
      }),
    "linear()": linearCss(f, 0.003),
    Motion: c.source
      ? `{ duration: ${seconds}, ease: ${c.source} }`
      : motionTransition(o),
    GSAP: c.gsap ? `duration: ${seconds}, ease: "${c.gsap}"` : gsapTiming(o),
  };
}
/** The library name for these settings, if they match a curve exactly. */
export const nameOf = (o: Timing) =>
  curves.find(
    ({ settings: s }) =>
      s &&
      s.easing !== "Linear" &&
      s.easing === o.easing &&
      (s.curve
        ? s.curve.every((n, i) => n === o.curve[i])
        : s.stiffness === o.stiffness &&
          s.damping === o.damping &&
          s.mass === o.mass),
  )?.name;
