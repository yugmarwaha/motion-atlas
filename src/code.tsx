import { useEffect, useState } from "react";
import type { Item } from "./catalog";
import { Copy, type Settings } from "./shared";
import { changesFrom, isCycle, isTimed, snippetFor } from "./snippets";

/** A short component written by hand, with the timing you changed filled in. */
export function Code({ item, o }: { item: Item; o: Settings }) {
  const [open, show] = useState(false),
    [source, load] = useState("");
  useEffect(() => {
    if (!open) return;
    let current = true;
    void snippetFor(item.id, changesFrom(item, o)).then(
      (text) => current && load(text),
    );
    return () => {
      current = false;
    };
  }, [open, item, o]);
  return (
    <details className="code" onToggle={(e) => show(e.currentTarget.open)}>
      <summary>React + Motion code</summary>
      {open && source && (
        <>
          <p className="notice">
            A complete component to start from, with plain inline styles.{" "}
            {!isTimed(source)
              ? "It follows the scroll position, so the settings do not apply."
              : `It has its own timing until you change the duration or easing. ${
                  isCycle(item)
                    ? "Your duration covers the whole effect, so each movement here gets faster or slower by the same factor. "
                    : ""
                }The other settings do not apply.`}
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
