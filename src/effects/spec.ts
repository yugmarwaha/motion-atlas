import type { Item } from "../catalog";
import { reduced } from "./reduced";

const names: Record<string, string> = {
  object: "ObjectRotation",
  copy: "CopyFeedback",
  preview: "PreviewImage",
  slider: "SliderImage",
  error: "ErrorShake",
  view: "ViewTransition",
  reveal: "RevealTiles",
};
const triggers: Record<string, string> = {
  inertia: "Coast",
  rubber: "Rubber",
  swipe: "Left",
  pull: "Down",
  sheet: "Up",
  slider: "Absolute",
  snap: "Snap",
  sortable: "Slots",
  hold: "Hold",
};
for (const id of ["confetti", "ripple", "send", "bell", "border", "loading"])
  triggers[id] = "Pulse";

const backgrounds: Record<string, string> = {
  magnet: "radial-gradient(ellipse at 53% 53%,#381f18,#1d1816 48%,#171616 90%)",
  books: "radial-gradient(ellipse at bottom,#33332f,#1f201f 70%)",
  layers: "radial-gradient(ellipse at center,#483674,#241d3f 63%,#1b1827)",
  dock: "radial-gradient(ellipse at 95% 10%,#5872c7,transparent 64%),radial-gradient(ellipse at 5% 90%,#373792,transparent 65%),#182447",
  type: "radial-gradient(#ffffff13 .8px,transparent .95px) center / 14px 14px,#1d1d1e",
  spring:
    "linear-gradient(#ffffff08 1px,transparent 1px) center / 20px 20px,linear-gradient(to right,#ffffff08 1px,transparent 1px) center / 20px 20px,#132523",
  glass: "radial-gradient(ellipse at bottom,#3b2c40,#1b181f)",
  like: "radial-gradient(#411d29,#20191d)",
  parallax: "#29374d",
};
/** Effects whose items start one after another. */
const staggered = [
  "follow",
  "gravity",
  "stagger",
  "reveal",
  "letters",
  "words",
  "heat",
  "code",
  "ticker",
  "stream",
];
export function spec(i: Item) {
  const design = names[i.id] ?? i.id[0].toUpperCase() + i.id.slice(1);
  const interaction = "use" + (triggers[i.id] ?? i.trigger);
  const style = {
    alternative: reduced[i.id].alternative,
    drag: i.trigger === "Drag",
    cursor:
      i.id === "custom"
        ? "none"
        : i.trigger === "Scroll"
          ? "ns-resize"
          : i.trigger === "Drag"
            ? "grab"
            : "pointer",
    background:
      backgrounds[i.id] ?? "radial-gradient(ellipse at top,#232326,#19191b)",
  };
  return { design, interaction, style };
}
/** Which timing settings an effect can use, given how it is triggered. */
export function timingControls(item: Item) {
  const { interaction } = spec(item);
  const triggered = ["useHover", "useClick", "useAuto"].includes(interaction);
  return {
    exit: triggered || interaction === "useHold",
    delay: triggered || interaction === "usePulse",
    stagger: staggered.includes(item.id),
  };
}
