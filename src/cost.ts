import type { Item } from "./catalog";

// What each effect changes from frame to frame. tests/motion.mjs measures the
// running effects and fails when a line here stops being true.
const rows = `
transform|ticker sortable books magnet direction curtain elastic perspective inertia momentum bounce overshoot anticipate follow squash gravity collision pendulum orbit flip stack reorder filter parallax linked snap horizontal velocity pin depth mask kinetic rotate split marquee layers cardflip book page shelf depthstack iso object fill icon loading send indicator radial crumb custom trail preview glass rgb glitch reflection dots toast error swipe pull sheet peel drag unlock mandala moire
SVG geometry|shape spring mouse distort attract repel distortion particles shader cloth scatter tree gauge donut network liss spiral
opacity, transform|insert tooltip context dialog label push through stagger reveal letters ripple confetti like command drawer
background|glow border mesh skeleton steps sweep pie
width|expand underline cards standard success nav
height, transform, width|float shared morph tabs scale
stroke-dashoffset|write check spinner ring line
clip-path|circle spot liquid cursorMask blob
transform, width|rubber masonry progress burger
transform, z-index|dock cover carousel
height|dropdown equalizer bars
height, transform|accordion sticky
opacity|view heat
text|scramble count
background-color, transform|toggle skeuo
SVG filter|noise grain
background, transform|tilt
border-radius, height, transform, width|container
text, transform|sequence
opacity, text|type
filter|words
font-weight|variable
filter, opacity|textmorph
letter-spacing, padding-left|tracking
box-shadow, transform|press
nothing|copy
SVG geometry, transform|bell
border-radius, transform, width|floating
box-shadow|neumo
clip-path, transform|slider hold
box-shadow, opacity, transform|code
background, filter, opacity|stream
height, width|resize
`;
const animated: Record<string, string[]> = {};
for (const row of rows.trim().split("\n")) {
  const [properties, ids] = row.split("|");
  for (const id of ids.split(" "))
    animated[id] = properties === "nothing" ? [] : properties.split(", ");
}

const layout = [
  "width",
  "height",
  "padding-left",
  "letter-spacing",
  "font-weight",
  "text",
  "elements",
];
const compositor = ["transform", "opacity", "filter"];
export type Level = "Compositor" | "Paint" | "Layout";

/** The first property with advice gives the tip, so the costliest is first. */
const advice: [string, string][] = [
  [
    "height",
    "Keep few elements below or inside it, or reveal a full-height box with clip-path",
  ],
  [
    "width",
    "Keep few elements beside or inside it, or scale a full-width box with transform",
  ],
  [
    "letter-spacing",
    "Keep it to a few words, or move each letter with transform",
  ],
  ["font-weight", "Keep it to a few words and give the line a fixed width"],
  ["text", "Give the text a fixed width, so nothing around it moves"],
  ["filter", "Keep the blurred area small, because large blurs cost GPU time"],
  ["box-shadow", "Or crossfade two layers with fixed shadows using opacity"],
  [
    "SVG filter",
    "Keep the filtered area small, since every pixel is computed again",
  ],
  ["SVG geometry", "Keep the drawing small and give it few points"],
  [
    "background",
    "Keep the painted area small, or move a larger layer with transform",
  ],
  ["background-color", "Or fade a second layer over it with opacity"],
  ["z-index", "Change the stacking only when the order really changes"],
  ["clip-path", "Keep the clipped area small"],
  ["stroke-dashoffset", "Keep the drawing small"],
];
export function costOf(item: Item) {
  const properties = animated[item.id];
  const level: Level = properties.some((p) => layout.includes(p))
    ? "Layout"
    : properties.some((p) => !compositor.includes(p))
      ? "Paint"
      : "Compositor";
  const tip = advice.find(([property]) => properties.includes(property))?.[1];
  return { level, properties, tip };
}
export const meaning: Record<Level, string> = {
  Compositor: "Can run off the main thread, so it stays smooth on a busy page",
  Paint: "The browser repaints the area on every frame",
  Layout: "The browser measures the page again on every frame",
};
/** The same facts as an instruction for an AI prompt. */
export function costBrief(item: Item) {
  const { level, properties, tip } = costOf(item);
  if (!properties.length)
    return "Swap the content once and animate nothing per frame.";
  const list = properties.join(", ");
  return level === "Compositor"
    ? `Animate only ${list}, so it can stay on the compositor.${tip ? ` ${tip}.` : ""}`
    : `It animates ${list}, which costs ${level.toLowerCase()} work on every frame. ${tip}.`;
}
