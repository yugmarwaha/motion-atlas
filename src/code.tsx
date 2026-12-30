import { useEffect, useState } from "react";
import type { Item } from "./catalog";
import { Copy, type Settings } from "./shared";
import { isTimed, snippetFor } from "./snippets";

/** A short component written by hand, with the current timing filled in. */
export function Code({ item, o }: { item: Item; o: Settings }) {
  const [open, show] = useState(false),
    [source, load] = useState("");
  useEffect(() => {
    if (!open) return;
    let current = true;
    void snippetFor(item.id, o).then((text) => current && load(text));
    return () => {
      current = false;
    };
  }, [open, item.id, o]);
  return (
    <details className="code" onToggle={(e) => show(e.currentTarget.open)}>
      <summary>React + Motion code</summary>
      {open && source && (
        <>
          <p className="notice">
            A complete component to start from, with plain inline styles.{" "}
            {isTimed(source)
              ? "It uses your duration and easing. The other settings do not apply."
              : "It follows the scroll position, so the settings do not apply."}
          </p>
          <pre tabIndex={0} aria-label={item.name + " code"}>
            <code>{source}</code>
          </pre>
          <Copy label="Copy code" value={source} />
        </>
      )}
    </details>
  );
}
