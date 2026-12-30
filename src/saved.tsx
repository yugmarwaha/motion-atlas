import { useRef, useState } from "react";
import { Download, Pencil, Trash2, Upload, X } from "lucide-react";
import type { Item } from "./catalog";
import { byId, initial, useStore, type Settings } from "./shared";
import {
  count,
  describePreset,
  exportLibrary,
  importLibrary,
  parseLibrary,
  renamed,
  usePresets,
  without,
  writePresets,
  type Collections,
} from "./library";

function Actions({
  label,
  rename,
  remove,
}: {
  label: string;
  rename: () => void;
  remove: () => void;
}) {
  return (
    <>
      <button className="icon" aria-label={"Rename " + label} onClick={rename}>
        <Pencil />
      </button>
      <button className="icon" aria-label={"Delete " + label} onClick={remove}>
        <Trash2 />
      </button>
    </>
  );
}
/** Asks for a new name that nothing else in the group uses. */
function askName(old: string, taken: string[]) {
  const name = window.prompt("New name", old)?.trim();
  if (!name || name === old) return;
  if (!taken.includes(name)) return name;
  window.alert(`“${name}” already exists. Choose another name.`);
}

export function Saved({
  open,
  show,
}: {
  open: (i: Item, o?: Settings) => void;
  show: (collection: string) => void;
}) {
  const [favorites, setFavorites] = useStore<string[]>("favorites", []),
    [recent, setRecent] = useStore<string[]>("history", []),
    [collections, setCollections] = useStore<Collections>("collections", {}),
    presets = usePresets(),
    [status, report] = useState(""),
    picker = useRef<HTMLInputElement>(null);
  const names = Object.keys(collections);
  function download() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([exportLibrary()], { type: "application/json" }),
    );
    link.download = "motion-atlas-library.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    report("Exported your saved items.");
  }
  async function load(file?: File) {
    if (!file) return;
    try {
      const { library, skipped } = parseLibrary(await file.text());
      report(
        importLibrary(library) +
          (skipped ? ` Skipped ${skipped} that could not be read.` : ""),
      );
    } catch (error) {
      report((error as Error).message);
    }
  }
  return (
    <div className="saved-items">
      <section>
        <h3>Backup</h3>
        <p>
          Favorites, collections and presets are stored only in this browser.
          Export them to keep a copy or move them to another device. Importing
          adds to what you have and never overwrites it.
        </p>
        <div className="row">
          <button onClick={download}>
            <Download />
            Export
          </button>
          <button onClick={() => picker.current?.click()}>
            <Upload />
            Import
          </button>
          <input
            ref={picker}
            hidden
            type="file"
            accept="application/json,.json"
            aria-label="Import file"
            onChange={(e) => {
              load(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>
        <p role="status">{status}</p>
      </section>
      <section>
        <h3>Collections</h3>
        {!names.length && (
          <p>Open an effect and choose Add to collection to start one.</p>
        )}
        {names.map((name) => (
          <div className="saved-row" key={name}>
            <button className="saved-name" onClick={() => show(name)}>
              <strong>{name}</strong>
              <small>{count(collections[name].length, "effect")}</small>
            </button>
            <Actions
              label={name}
              rename={() => {
                const next = askName(name, names);
                if (next) setCollections(renamed(collections, name, next));
              }}
              remove={() => {
                if (window.confirm(`Delete the collection “${name}”?`))
                  setCollections(without(collections, name));
              }}
            />
            <div className="chips">
              {collections[name].map((id) => (
                <button
                  key={id}
                  aria-label={`Remove ${byId(id).name} from ${name}`}
                  onClick={() =>
                    setCollections({
                      ...collections,
                      [name]: collections[name].filter((n) => n !== id),
                    })
                  }
                >
                  {byId(id).name}
                  <X />
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>
      <section>
        <h3>Presets</h3>
        {!Object.keys(presets).length && (
          <p>Open an effect, change its settings and choose Save preset.</p>
        )}
        {Object.entries(presets).flatMap(([id, group]) =>
          Object.entries(group).map(([name, o]) => (
            <div className="saved-row" key={id + "/" + name}>
              <button
                className="saved-name"
                onClick={() => open(byId(id), { ...initial(byId(id)), ...o })}
              >
                <strong>{name}</strong>
                <small>
                  {byId(id).name} · {o.duration}ms · {o.easing}
                </small>
              </button>
              <Actions
                label={describePreset(id, name)}
                rename={() => {
                  const next = askName(name, Object.keys(group));
                  if (next) writePresets(id, renamed(group, name, next));
                }}
                remove={() => {
                  if (window.confirm(`Delete the preset “${name}”?`))
                    writePresets(id, without(group, name));
                }}
              />
            </div>
          )),
        )}
      </section>
      <section>
        <h3>Favorites and history</h3>
        <div className="row">
          <button
            disabled={!favorites.length}
            onClick={() => {
              if (
                window.confirm(`Remove ${count(favorites.length, "favorite")}?`)
              )
                setFavorites([]);
            }}
          >
            Clear {count(favorites.length, "favorite")}
          </button>
          <button
            disabled={!recent.length}
            onClick={() => {
              if (window.confirm(`Remove ${recent.length} recently viewed?`))
                setRecent([]);
            }}
          >
            Clear {recent.length} recently viewed
          </button>
        </div>
      </section>
    </div>
  );
}
