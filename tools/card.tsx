import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import { items } from "../src/catalog";
import { byId, Preview } from "../src/shared";
import "../src/style.css";

// Rendered at 1200x630 by tools/cards.mjs. Never part of the site build.
const id = new URLSearchParams(location.search).get("id");
const overview = ["magnet", "books", "layers", "dock", "toggle", "parallax"];
// Most effects read best near the end. These look better part way through.
const moments: Record<string, number> = {
  magnet: 0,
  books: 0,
  rotate: 0,
  textmorph: 0.12,
  split: 0.25,
  view: 1,
  write: 1,
  pull: 0.85,
  tooltip: 1,
  context: 1,
  dialog: 1,
  label: 1,
  insert: 1,
  ticker: 0.72,
  stream: 0.8,
  shape: 0.3,
};

function Card() {
  const item = id ? byId(id) : undefined;
  return (
    <div className="app share-card">
      <style>{`
        body { margin: 0; }
        .share-card { width: 1200px; height: 630px; display: grid; grid-template-rows: 1fr 150px; }
        .share-card .stage-art { position: relative; overflow: hidden; }
        .share-card .mosaic { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; padding: 14px; }
        .share-card .mosaic > div { position: relative; overflow: hidden; border-radius: 14px; }
        .share-card footer { display: flex; align-items: center; gap: 30px; padding: 0 48px; border-top: 1px solid var(--border); }
        .share-card h1 { font-size: 52px; line-height: 1.1; white-space: nowrap; }
        .share-card p { margin: 8px 0 0; font-size: 22px; }
        .share-card .brand { margin-left: auto; font-size: 25px; font-weight: 650; letter-spacing: -1px; white-space: nowrap; }
        .share-card b { color: var(--accent); }
      `}</style>
      {item ? (
        <div className="stage-art">
          <Preview item={item} time={moments[item.id] ?? 0.6} />
        </div>
      ) : (
        <div className="mosaic">
          {overview.map((name) => (
            <div key={name}>
              <Preview item={byId(name)} time={moments[name] ?? 0.6} />
            </div>
          ))}
        </div>
      )}
      <footer>
        <div>
          <h1>{item?.name ?? "Motion Atlas"}</h1>
          <p>
            {item
              ? `${item.category} · ${item.trigger}`
              : `${items.length} interactive motion patterns`}
          </p>
        </div>
        <span className="brand">
          <b>✳</b> {item ? "Motion Atlas" : "Try, tune, copy"}
        </span>
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Card />);
