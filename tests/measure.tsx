// Test-only. Lists what each effect really changes, frame after frame.
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { items, type Item } from "../src/catalog";
import { initial, Preview, type Settings } from "../src/shared";

const names: [RegExp, string][] = [
  [/^border-.*-(radius|color)$/, "border-$1"],
  [/^background-(image|position.*)$/, "background"],
  [/^svg stroke-dash.*/, "stroke-dashoffset"],
  [/^svg (seed|baseFrequency)$/, "SVG filter"],
  [/^svg .*/, "SVG geometry"],
];
const simplify = (key: string) =>
  names.reduce((text, [from, to]) => text.replace(from, to), key);
type Snapshot = Record<string, string>;
function read(root: Element) {
  const found: Snapshot = {};
  root.querySelectorAll<HTMLElement>("*").forEach((el, i) => {
    if (el.matches("style")) return;
    // A whole <svg> is a box like any other. What is inside it is painted.
    const drawing =
      el.namespaceURI !== "http://www.w3.org/1999/xhtml" &&
      el.localName !== "svg";
    for (const name of el.style)
      found[`${i} ${drawing ? "svg " : ""}${name}`] =
        el.style.getPropertyValue(name);
    if (drawing)
      for (const { name, value } of el.attributes)
        if (name !== "style") found[`${i} svg ${name}`] = value;
    for (const node of el.childNodes)
      if (node.nodeType === 3) found[`${i} text`] = node.nodeValue!;
  });
  return found;
}
export function measure(): Record<string, string[]> {
  const host = document.createElement("div");
  host.style.cssText = "position:fixed;width:320px;height:190px";
  document.body.append(host);
  const result: Record<string, string[]> = {};
  for (const item of items) {
    const root = createRoot(host);
    const changes = new Map<string, number>();
    let last: Snapshot | undefined, size: number | undefined;
    for (let step = 0; step <= 40; step++) {
      flushSync(() =>
        root.render(
          <Preview
            item={item}
            time={step / 40}
            options={{ ...initial(item), easing: "Linear" }}
          />,
        ),
      );
      const now = read(host),
        count = host.querySelectorAll("*").length;
      // The very first frame can carry a hint, such as a drawn cursor.
      if (step > 1) {
        const changed = new Set<string>();
        if (count !== size) changed.add("elements");
        else
          for (const key of new Set([
            ...Object.keys(now),
            ...Object.keys(last!),
          ]))
            if (now[key] !== last![key])
              changed.add(simplify(key.replace(/^\d+ /, "")));
        for (const name of changed)
          changes.set(name, (changes.get(name) ?? 0) + 1);
      }
      [last, size] = [now, count];
    }
    root.unmount();
    // A label or color that swaps once or twice is not an animation.
    result[item.id] = [...changes]
      .filter(([, times]) => times > 4)
      .map(([name]) => name)
      .sort();
  }
  host.remove();
  return result;
}

/** The markup of a few frames, to see whether a setting changes anything. */
export function frames(item: Item, options: Settings) {
  const host = document.createElement("div"),
    root = createRoot(host);
  const result = [0.2, 0.45, 0.7].map((time) => {
    flushSync(() =>
      root.render(<Preview item={item} time={time} options={options} />),
    );
    // Filter ids differ between any two renders.
    return host.innerHTML.replace(/id="[^"]*"|url\([^)]*\)/g, "");
  });
  root.unmount();
  return result;
}
/** Runs copied easing code and returns the curve it really produces. */
export async function easeOf(name: string, text: string) {
  if (name === "GSAP") {
    gsap.registerPlugin(CustomEase);
    const { ease } = Function("CustomEase", `return {${text}}`)(CustomEase);
    return gsap.parseEase(ease) as (p: number) => number;
  }
  if (name === "Motion") {
    const { ease, type } = Function(`return ${text}`)();
    if (type === "spring") return;
    if (Array.isArray(ease)) text = `cubic-bezier(${ease})`;
    else if (typeof ease === "function") return ease as (p: number) => number;
    else text = ease;
  }
  const el = document.createElement("div");
  document.body.append(el);
  const animation = el.animate({ translate: ["0px", "1000px"] }, 1000);
  animation.effect!.updateTiming({ easing: text });
  animation.pause();
  const values = Array.from({ length: 51 }, (_, i) => {
    animation.currentTime = i === 50 ? 999.99 : i * 20;
    return parseFloat(getComputedStyle(el).translate) / 1000 || 0;
  });
  el.remove();
  return (p: number) => values[Math.round(p * 50)];
}

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Fires the trigger of one preview the way a person would. */
export function fire(el: HTMLElement, { id, trigger }: Item) {
  const rect = el.getBoundingClientRect(),
    point = { clientX: rect.x + 220, clientY: rect.y + 112, bubbles: true };
  if (trigger === "Click") el.click();
  if (trigger === "Hover")
    el.dispatchEvent(new PointerEvent("pointerover", point));
  if (trigger === "Scroll")
    el.dispatchEvent(
      new WheelEvent("wheel", { deltaY: 400, bubbles: true, cancelable: true }),
    );
  if (trigger === "Drag") {
    el.setPointerCapture = () => {};
    el.hasPointerCapture = () => true;
    el.dispatchEvent(new PointerEvent("pointerdown", point));
    const end = {
      ...point,
      clientX: point.clientX + (id === "swipe" ? -130 : 130),
      clientY: point.clientY + (id === "sheet" ? -126 : 126),
    };
    el.dispatchEvent(new PointerEvent("pointermove", end));
    setTimeout(() => el.dispatchEvent(new PointerEvent("pointerup", end)), 60);
  }
}
/**
 * Plays the reduced version of every effect. Reports how many different
 * drawings each one showed, and whether anything visible responded.
 */
export async function rehearse() {
  const host = document.createElement("div");
  host.style.cssText =
    "position:fixed;inset:0;display:grid;grid-template-columns:repeat(5,200px)";
  document.body.append(host);
  const root = createRoot(host);
  const result: Record<string, { drawings: number; responds: boolean }> = {};
  for (let start = 0; start < items.length; start += 20) {
    const group = items.slice(start, start + 20);
    flushSync(() =>
      root.render(
        group.map((item) => (
          <div
            key={item.id}
            style={{ position: "relative", width: 200, height: 119 }}
          >
            <Preview
              item={item}
              reduced
              options={{ ...initial(item), duration: 100, delay: 0 }}
            />
          </div>
        )),
      ),
    );
    await pause(200);
    const seen = [...host.children].map((box, i) => {
      const el = box.querySelector("button")!,
        art = el.querySelector("[data-motion-art]")!;
      const watch = {
        item: group[i],
        art,
        before: art.innerHTML,
        drawings: new Set([art.lastElementChild!.innerHTML]),
        responds: false,
      };
      fire(el, group[i]);
      return watch;
    });
    for (let frame = 0; frame < 24; frame++) {
      await pause(20);
      for (const s of seen) {
        s.drawings.add(s.art.lastElementChild!.innerHTML);
        if (s.art.innerHTML !== s.before) s.responds = true;
      }
    }
    for (const s of seen)
      result[s.item.id] = {
        drawings: s.drawings.size,
        responds: s.responds,
      };
  }
  root.unmount();
  host.remove();
  return result;
}
