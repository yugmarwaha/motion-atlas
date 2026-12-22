import type { Item } from "../catalog";
import * as patterns from "./patterns";
import * as runtime from "./runtime";
import type { EffectProps, Timing, Trigger, Frame } from "./runtime";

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
export function spec(i: Item) {
  const design = names[i.id] ?? i.id[0].toUpperCase() + i.id.slice(1);
  const interaction = "use" + (triggers[i.id] ?? i.trigger);
  const style = {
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
export function Effect({
  item,
  settings,
  ...props
}: EffectProps & { item: Item; settings: Timing }) {
  const { design, interaction, style } = spec(item);
  const render = patterns[
    design as keyof typeof patterns
  ] as React.ComponentType<Frame>;
  const trigger = runtime[interaction as keyof typeof runtime] as Trigger;
  return (
    <runtime.Surface
      key={item.id}
      render={render}
      settings={settings}
      interaction={trigger}
      {...style}
      label={item.name}
      {...props}
    />
  );
}
