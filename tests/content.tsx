import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { items } from "../src/catalog";
import { ContentContext } from "../src/content";
import { Preview } from "../src/shared";

export { items };
export { longest, pictured, worded } from "../src/content";

/** Test-only. Draws every preview at one moment, with this content. */
export function draw(text: string, picture: string, time: number) {
  const host = document.createElement("div");
  document.body.append(host);
  flushSync(() =>
    createRoot(host).render(
      <ContentContext value={{ text, picture, change() {} }}>
        {items.map((item) => (
          <div
            key={item.id}
            id={"own-" + item.id}
            style={{ position: "relative", width: 320, height: 190 }}
          >
            <Preview item={item} time={time} />
          </div>
        ))}
      </ContentContext>,
    ),
  );
  return host;
}
