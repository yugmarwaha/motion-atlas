import { useEffect, useState } from "react";
import type { Item } from "./catalog";
import { cssTiming } from "./easing";
import { Copy, type Settings } from "./shared";

const files = import.meta.glob<string>("./native/*.html", {
  query: "?raw",
  import: "default",
});
const file = (id: string) => files[`./native/${id}.html`];
export const hasNative = (id: string) => !!file(id);

/** The document with its two timing lines set to the current values. */
export function tuned(source: string, o: Settings) {
  const timing = cssTiming(o),
    cut = timing.indexOf(" ");
  return source
    .replace(/--time: [^;]+/, "--time: " + timing.slice(0, cut))
    .replace(/--ease: [^;]+/, () => "--ease: " + timing.slice(cut + 1));
}
const kinds = {
  scroll: {
    title: "Native scroll-driven CSS",
    works: () => CSS.supports("animation-timeline: scroll()"),
    text: "Scroll inside the frame. The browser runs this without any script, and Intensity does not apply.",
    missing:
      "This browser has no scroll-driven animations, so the frame shows the still fallback.",
  },
  sticky: {
    title: "Native sticky CSS",
    works: () => true,
    text: "Scroll inside the frame. Sticky positioning does all the work, in every browser.",
    missing: "",
  },
  page: {
    title: "Native View Transitions",
    works: () => "startViewTransition" in document,
    text: "Press the button in the frame. It uses your duration and easing. Between full page loads, add @view-transition { navigation: auto; } to both pages.",
    missing:
      "This browser has no View Transitions, so the page changes at once.",
  },
};
const kindOf = (item: Item) =>
  kinds[
    item.id === "pin" ? "sticky" : item.trigger === "Scroll" ? "scroll" : "page"
  ];

/** The copied document is the one running in the frame. */
export function Native({ item, o }: { item: Item; o: Settings }) {
  const [open, show] = useState(false),
    [source, load] = useState("");
  const kind = kindOf(item);
  useEffect(() => {
    if (!open) return;
    let current = true;
    void file(item.id)().then((text) => current && load(text));
    return () => {
      current = false;
    };
  }, [open, item.id]);
  const code = tuned(source, o);
  return (
    <details className="native" onToggle={(e) => show(e.currentTarget.open)}>
      <summary>{kind.title}</summary>
      {open && source && (
        <>
          <iframe
            title={`${kind.title} version of ${item.name}`}
            sandbox="allow-scripts"
            srcDoc={code}
          />
          <p className="notice">{kind.works() ? kind.text : kind.missing}</p>
          <Copy label="Copy HTML" value={code} />
        </>
      )}
    </details>
  );
}
