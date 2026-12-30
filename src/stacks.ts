import type { Timing } from "./effects/timing";
import {
  cssTiming,
  gsapTiming,
  motionTransition,
  tailwindTiming,
} from "./easing";

export const stacks = [
  "React + Motion",
  "CSS",
  "GSAP",
  "Tailwind",
  "Vue",
] as const;
export type Stack = (typeof stacks)[number];

type Kind = "hover" | "click" | "hold" | "pulse" | "scroll" | "auto" | "drag";
const kinds: Record<string, Kind> = {
  useHover: "hover",
  useClick: "click",
  usePulse: "pulse",
  useScroll: "scroll",
  useSnap: "scroll",
  useAuto: "auto",
  useHold: "hold",
};

const briefs: Record<
  Stack,
  { setup: string; motion: string } & Record<Kind, string>
> = {
  "React + Motion": {
    setup:
      'Build it as one typed React component with Motion (npm install motion, import from "motion/react").',
    hover:
      "Switch variants on hover and focus. Keep any pointer tracking in useMotionValue and useTransform so moves do not re-render.",
    click: "Hold the state in useState and animate between two variants.",
    pulse: "Run it with useAnimate on every activation so it can replay.",
    scroll:
      "Read progress with useScroll on the local scroller and derive every style with useTransform.",
    auto: 'Loop it with repeat: Infinity, repeatType: "reverse" and repeatDelay: 0.65, and pause it offscreen with useInView.',
    drag: "Write the pan offset to a motion value, derive the styles with useTransform and animate that value on release.",
    hold: "Animate one motion value up while the pointer or key is down and back on early release. Offer a plain confirm button to people who cannot hold.",
    motion: "Read useReducedMotion for the reduced version.",
  },
  CSS: {
    setup:
      "Build it with semantic HTML and plain CSS, and add JavaScript only where CSS cannot do the job.",
    hover:
      "Use transitions on :hover and :focus-visible. If the effect follows the pointer, write its position to two custom properties from one pointermove listener.",
    click:
      "Toggle one ARIA or data attribute from a small click handler and put the transitions in CSS.",
    pulse:
      "Replay it with element.animate() on every activation instead of toggling a class.",
    scroll:
      "Drive @keyframes with animation-timeline: scroll() inside @supports, and leave the content readable without it.",
    auto: "Use @keyframes with animation-direction: alternate and put the 650ms hold in the first and last keyframe percentages.",
    drag: "Write drag progress to one registered custom property from a small pointer handler and derive every style with calc().",
    hold: "Set a data-holding attribute while the pointer, Space or Enter is down. Give that state a long transition and the resting state a short one. On transitionend, confirm only if data-holding is still set, because the way back after an early release ends with the same event. Offer a plain confirm button to people who cannot hold.",
    motion:
      "Put the reduced version in @media (prefers-reduced-motion: reduce).",
  },
  GSAP: {
    setup:
      "Build it with GSAP 3.13 or later. Register only the plugins you use.",
    hover:
      "Build one paused timeline and call play() and reverse(). Use gsap.quickTo() for anything that follows the pointer.",
    click: "Build one paused timeline and call play() and reverse() on it.",
    pulse: "Build one paused timeline and call restart() on every activation.",
    scroll: "Drive one timeline with ScrollTrigger and scrub: true.",
    auto: "Set repeat: -1, yoyo: true and repeatDelay: 0.65, and pause the timeline offscreen.",
    drag: "Use Draggable to set the progress of one paused timeline, then tween that progress on release.",
    hold: "Play one paused timeline while the pointer or key is down and call reverse() with a higher timeScale on early release. Offer a plain confirm button to people who cannot hold.",
    motion: "Wrap both versions in gsap.matchMedia() and revert it on cleanup.",
  },
  Tailwind: {
    setup:
      "Build it with Tailwind CSS v4 utilities, using arbitrary values for the exact sizes, and define keyframes in @theme.",
    hover:
      "Use group-hover: and group-focus-visible: variants. If the effect follows the pointer, set two CSS variables from one pointermove listener.",
    click:
      "Toggle one ARIA or data attribute and style both states with aria-* or data-* variants.",
    pulse:
      "Remove and add the animate-* class on every activation, reading offsetWidth between them so it restarts.",
    scroll:
      "Use an arbitrary [animation-timeline:scroll()] utility behind a supports-[animation-timeline:scroll()] variant.",
    auto: "Use an animate-* utility with an alternate direction and put the 650ms hold in the first and last keyframe percentages.",
    drag: "Set one CSS variable from a small pointer handler and read it in arbitrary calc() values.",
    hold: "Set a data-holding attribute while the pointer, Space or Enter is down. Give the data-holding: variant a long duration and the resting state a short one. On transitionend, confirm only if data-holding is still set, because the way back after an early release ends with the same event. Offer a plain confirm button to people who cannot hold.",
    motion: "Use the motion-reduce: variant for the reduced version.",
  },
  Vue: {
    setup:
      'Build it as one Vue 3 single-file component with <script setup lang="ts"> and Motion for Vue (npm install motion-v).',
    hover:
      "Switch variants on hover and focus. Keep any pointer tracking in useMotionValue and useTransform.",
    click: "Hold the state in a ref and animate between two variants.",
    pulse: "Run it with useAnimate on every activation so it can replay.",
    scroll:
      "Read progress with useScroll on the local scroller and derive every style with useTransform.",
    auto: 'Loop it with repeat: Infinity, repeatType: "reverse" and repeatDelay: 0.65, and pause it offscreen with useInView.',
    drag: "Write the pan offset to a motion value, derive the styles with useTransform and animate that value on release.",
    hold: "Animate one motion value up while the pointer or key is down and back on early release. Offer a plain confirm button to people who cannot hold.",
    motion: "Read useReducedMotion for the reduced version.",
  },
};

/** How to build an effect with this trigger in the chosen stack. */
export function stackBrief(stack: Stack, interaction: string) {
  const b = briefs[stack];
  return `${b.setup} ${b[kinds[interaction] ?? "drag"]} ${b.motion}`;
}
/** The exact timing in the syntax of the chosen stack. */
export function stackTiming(stack: Stack, o: Timing) {
  if (stack === "CSS") return `In CSS the timing is ${cssTiming(o)}.`;
  if (stack === "GSAP") return `In GSAP the timing is ${gsapTiming(o)}.`;
  if (stack === "Tailwind")
    return `In Tailwind the timing is ${tailwindTiming(o)}.`;
  return `In Motion the transition is ${motionTransition(o)}.`;
}
