import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import { motion } from "motion/react";
import {
  LayoutGrid,
  FlaskConical,
  Columns2,
  GraduationCap,
  BookOpen,
  Bookmark,
  History,
  Folder,
  MousePointer2,
  Orbit,
  PanelsTopLeft,
  Mouse,
  Type,
  Box,
  ToggleLeft,
  Navigation,
  Pointer,
  Sparkles,
  Loader,
  Hand,
  ChartColumn,
  Shapes,
  Search,
  Dices,
  CodeXml,
  Check,
  ArrowDownWideNarrow,
  Download,
  Eye,
  FileCode2,
  Sun,
  Moon,
  PanelLeft,
  Command,
  Play,
  MousePointerClick,
  Move,
  ArrowUpRight,
  Grid2X2,
  List,
  X,
  Maximize2,
  RotateCcw,
  Plus,
  ChevronDown,
  Keyboard,
  SlidersHorizontal,
} from "lucide-react";
import { items, categories, hints, related, type Item } from "./catalog";
import {
  Preview,
  Controls,
  Copy,
  useStore,
  byId,
  initial,
  codeFor,
  promptFor,
  type Settings,
} from "./shared";
import { Lab, Compare, Transport, useClock } from "./studio";
import "./style.css";
const sections = [
  "Gallery",
  "Laboratory",
  "Compare",
  "Quiz",
  "Glossary",
  "Favorites",
  "Recently viewed",
  "Collections",
];
const icons = [
  LayoutGrid,
  FlaskConical,
  Columns2,
  GraduationCap,
  BookOpen,
  Bookmark,
  History,
  Folder,
  MousePointer2,
  Orbit,
  PanelsTopLeft,
  Mouse,
  Type,
  Box,
  ToggleLeft,
  Navigation,
  Pointer,
  Sparkles,
  Loader,
  Hand,
  ChartColumn,
  Shapes,
];
const filters = ["All", "Hover", "Click", "Scroll", "Drag", "Auto"];
const actions = [
  LayoutGrid,
  MousePointer2,
  MousePointerClick,
  Mouse,
  Move,
  Play,
];
const featured = [
  "magnet",
  "books",
  "parallax",
  "layers",
  "type",
  "dock",
  "spring",
  "glass",
  "toggle",
  "cards",
  "object",
  "blob",
  "trail",
  "scramble",
  "flip",
  "ripple",
  "cursorMask",
  "mesh",
];
const ordered = [
  ...featured.map(byId),
  ...items.filter((i) => !featured.includes(i.id)),
];
const terms =
  "flip spring inertia momentum bounce gravity collision pendulum orbit parallax linked snap velocity pin progress variable cardflip perspective mouse object ripple toggle accordion tabs command drawer shader cloth particles mesh noise rgb glass neumo skeuo skeleton spinner liss moire".split(
    " ",
  );
function score(i: Item, input: string) {
  const text = [i.name, i.aliases, i.info, i.use, i.category, hints[i.id]]
    .join(" ")
    .toLowerCase();
  const words = text.split(/[^a-z0-9]+/);
  const near = (a: string, b: string) => {
    if (Math.abs(a.length - b.length) > 1 || a.length < 4) return false;
    let k = 0;
    while (k < a.length && a[k] === b[k]) k++;
    return (
      a.slice(k + 1) === b.slice(k + 1) ||
      a.slice(k) === b.slice(k + 1) ||
      a.slice(k + 1) === b.slice(k) ||
      (a[k] === b[k + 1] &&
        a[k + 1] === b[k] &&
        a.slice(k + 2) === b.slice(k + 2))
    );
  };
  return (
    (i.name.toLowerCase().includes(input) ? 40 : 0) +
    (text.includes(input) ? 16 : 0) +
    input
      .split(/[^a-z0-9]+/)
      .filter(
        (w) =>
          w.length > 1 &&
          ![
            "the",
            "to",
            "as",
            "if",
            "it",
            "should",
            "one",
            "my",
            "is",
            "when",
            "want",
            "something",
            "like",
            "being",
            "over",
            "before",
            "feel",
            "and",
            "with",
            "that",
            "an",
          ].includes(w),
      )
      .reduce(
        (r, w) =>
          r +
          (words.includes(w)
            ? 5
            : text.includes(w)
              ? 3
              : words.some((b) => near(w, b))
                ? 2
                : 0),
        0,
      )
  );
}
function readLink() {
  try {
    const state = JSON.parse(decodeURIComponent(location.hash.slice(1)));
    if (
      items.some((i) => i.id === state.id) &&
      ["duration", "stiffness", "damping", "intensity", "mass"].every(
        (k) =>
          Number.isFinite(state.o[k]) && state.o[k] > 0 && state.o[k] <= 4000,
      ) &&
      Array.isArray(state.o.curve) &&
      state.o.curve.length === 4 &&
      state.o.curve.every(Number.isFinite) &&
      ["Linear", "Ease out", "Custom", "Spring", "Ease in-out"].includes(
        state.o.easing,
      )
    )
      return state as { id: string; o: Settings };
  } catch {
    return;
  }
}
function QuickCopy({ item }: { item: Item }) {
  const [copied, mark] = useState(false);
  const [failed, error] = useState(false);
  return (
    <button
      className="icon quick"
      aria-label={"Copy " + item.name + " code"}
      title={copied ? "Copied" : "Copy React + TypeScript"}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(codeFor(item, initial(item)));
          mark(true);
        } catch {
          error(true);
        }
        setTimeout(() => {
          mark(false);
          error(false);
        }, 1800);
      }}
    >
      {failed ? (
        <span role="status">Failed</span>
      ) : copied ? (
        <Check />
      ) : (
        <CodeXml />
      )}
    </button>
  );
}
function TriggerLabel({ item }: { item: Item }) {
  const Icon = icons[categories.indexOf(item.category) + 8];
  return (
    <span>
      <Icon />
      {item.category}
    </span>
  );
}
function App() {
  const [compact, setCompact] = useState(innerWidth < 540);
  const [page, go] = useState("Gallery"),
    [cat, category] = useState(""),
    [filter, choose] = useState("All"),
    [sort, order] = useState("Featured"),
    [q, query] = useState(""),
    [list, toggle] = useStore("list", false),
    [light, theme] = useStore("light", false),
    [closed, collapse] = useState(innerWidth <= 900),
    [cats, expand] = useState(true),
    [help, show] = useState(false);
  const [fav, save] = useStore<string[]>("favorites", []),
    [recent, record] = useStore<string[]>("history", []),
    [collections, collect] = useStore<Record<string, string[]>>(
      "collections",
      {},
    ),
    [group, groupSet] = useState("");
  const [detail, select] = useState(readLink),
    search = useRef<HTMLInputElement>(null);
  const open = (i: Item, o = initial(i)) => {
    select({ id: i.id, o });
    record((r) => [i.id, ...r.filter((id) => id !== i.id)].slice(0, 40));
  };
  const random = () => open(items[Math.floor(Math.random() * items.length)]);
  const bookmark = (id: string) => (
    <button
      className={"icon mark " + (fav.includes(id) ? "saved" : "")}
      aria-label={fav.includes(id) ? "Remove favorite" : "Save favorite"}
      onClick={() =>
        save(fav.includes(id) ? fav.filter((n) => n !== id) : [id, ...fav])
      }
    >
      <Bookmark fill={fav.includes(id) ? "currentColor" : "none"} />
    </button>
  );
  const navigate = (n: string, c = "") => {
    go(n);
    category(c);
    choose("All");
    query("");
    groupSet("");
    if (innerWidth <= 900) collapse(true);
    window.scrollTo(0, 0);
  };
  const gallery = [
    "Gallery",
    "Recently viewed",
    "Favorites",
    "Collections",
    "Glossary",
  ].includes(page);
  useEffect(() => {
    const narrow = matchMedia("(max-width:539px)");
    const refresh = () => setCompact(narrow.matches);
    narrow.addEventListener("change", refresh);
    const small = matchMedia("(max-width:900px)");
    const resize = () => collapse(small.matches);
    small.addEventListener("change", resize);
    return () => {
      small.removeEventListener("change", resize);
      narrow.removeEventListener("change", refresh);
    };
  }, []);
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        if (document.fullscreenElement) return;
        if (help) show(false);
        else if (detail) {
          select(undefined);
          history.replaceState(null, "", location.pathname);
        } else query("");
        return;
      }
      if ((e.target as HTMLElement).matches("input,select,textarea") || detail)
        return;
      if (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key === "k")) {
        e.preventDefault();
        navigate("Gallery");
        setTimeout(() => search.current?.focus(), 40);
      } else if (e.key === "?") show(true);
      else if (e.key === "r") random();
      else if (e.key === "[") collapse(!closed);
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  });
  const pool =
    page === "Favorites"
      ? fav.map(byId)
      : page === "Recently viewed"
        ? recent.map(byId)
        : page === "Collections"
          ? [
              ...new Set(
                group ? collections[group] : Object.values(collections).flat(),
              ),
            ].map(byId)
          : ordered;
  const visible = pool
    .filter(
      (i) =>
        (!cat || cat === i.category) &&
        (filter === "All" || filter === i.trigger),
    )
    .map((i) => ({ i, n: score(i, q.trim().toLowerCase()) }))
    .filter((r) => !q.trim() || r.n)
    .sort(
      (a, b) =>
        b.n - a.n ||
        (sort === "A–Z"
          ? a.i.name.localeCompare(b.i.name)
          : sort === "Category"
            ? a.i.category.localeCompare(b.i.category)
            : 0),
    )
    .map((r) => r.i);
  const nav = (n: string, index: number, c = false) => {
    let Icon = icons[index];
    return (
      <button
        key={n}
        className={(c ? n === cat : page === n && !cat) ? "active" : ""}
        onClick={() => navigate(c ? "Gallery" : n, c ? n : "")}
      >
        <Icon />
        {n}
        {c ? (
          <small>{items.filter((i) => i.category === n).length}</small>
        ) : n === "Favorites" && fav.length ? (
          <small>{fav.length}</small>
        ) : null}
      </button>
    );
  };
  return (
    <div
      className={"app " + (light ? "light " : "") + (closed ? "closed" : "")}
    >
      {!closed && <div className="veil" onClick={() => collapse(true)} />}
      <aside inert={closed}>
        <div className="logo">
          <svg viewBox="0 0 40 40" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <path
                key={i}
                transform={"rotate(" + 30 * i + " 20 20)"}
                fill="currentColor"
                d="M18.2 1.5h5.3L21 15h-3.1z"
              />
            ))}
          </svg>
          Motion Atlas
        </div>
        <nav>
          {sections.slice(0, 5).map((n, i) => nav(n, i))}
          <h4>Personal</h4>
          {sections.slice(5).map((n, i) => nav(n, i + 5))}
          <h4 onClick={() => expand(!cats)}>
            Categories
            <ChevronDown style={{ rotate: cats ? "0deg" : "-90deg" }} />
          </h4>
          {cats && categories.map((n, i) => nav(n, i + 8, true))}
        </nav>
        <button className="foot" onClick={() => show(true)}>
          <Keyboard />
          Keyboard shortcuts<kbd>?</kbd>
        </button>
      </aside>
      <main>
        <header>
          <button
            className="icon"
            aria-label="Toggle sidebar"
            onClick={() => collapse(!closed)}
          >
            <PanelLeft />
          </button>
          <span className="divider" />
          <div className="search">
            <Search />
            <input
              ref={search}
              value={q}
              onFocus={() => {
                if (!gallery) navigate("Gallery");
              }}
              onChange={(e) => query(e.target.value)}
              aria-label="Search motions"
              placeholder={
                compact
                  ? "Search motions…"
                  : "Search motions or describe an effect…"
              }
            />
            {q ? (
              <button
                className="icon"
                aria-label="Clear"
                onClick={() => query("")}
              >
                <X />
              </button>
            ) : (
              <kbd>
                <Command /> K
              </kbd>
            )}
          </div>
          <button aria-label="Random" className="random" onClick={random}>
            <Dices />
            <span>Surprise me</span>
          </button>
          <button
            className="icon"
            aria-label="Change theme"
            onClick={() => theme(!light)}
          >
            {light ? <Moon /> : <Sun />}
          </button>
        </header>
        <section className="workspace">
          <div className="headline">
            <h1>{cat || (page === "Gallery" ? "Motion library" : page)}</h1>
            {gallery && <span className="badge">{visible.length}</span>}
          </div>
          {page === "Laboratory" ? (
            <Lab />
          ) : page === "Compare" ? (
            <Compare />
          ) : page === "Quiz" ? (
            <Quiz />
          ) : page === "Glossary" ? (
            <div>
              {visible.map((i) => (
                <button className="term" key={i.id} onClick={() => open(i)}>
                  <strong>{i.name}</strong>
                  <small>
                    {terms.includes(i.id)
                      ? "Technical term"
                      : "Descriptive name"}
                  </small>
                  <span>
                    {i.info}. Also called {i.aliases}.
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <>
              {page === "Collections" && (
                <div className="row">
                  <button onClick={() => groupSet("")}>All collections</button>
                  {Object.keys(collections).map((n) => (
                    <button
                      key={n}
                      className={group === n ? "active" : ""}
                      onClick={() => groupSet(n)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              )}
              <div className="filters">
                <div className="row">
                  {filters.map((n, j) => {
                    const Icon = actions[j];
                    return (
                      <button
                        key={n}
                        aria-pressed={filter === n}
                        aria-label={n}
                        className={filter === n ? "chosen" : ""}
                        onClick={() => choose(n)}
                      >
                        {j > 0 && <Icon />}
                        {j === 0 ? "All effects" : n}
                      </button>
                    );
                  })}
                </div>
                <div className="presentation">
                  <label className="sort">
                    <ArrowDownWideNarrow />
                    {sort}
                    <ChevronDown />
                    <select
                      aria-label="Sort effects"
                      value={sort}
                      onChange={(e) => order(e.target.value)}
                    >
                      {["Featured", "A–Z", "Category"].map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                  <div className="views">
                    <button
                      aria-label="Grid view"
                      className={!list ? "chosen" : ""}
                      onClick={() => toggle(false)}
                    >
                      <Grid2X2 />
                    </button>
                    <button
                      aria-label="List view"
                      className={list ? "chosen" : ""}
                      onClick={() => toggle(true)}
                    >
                      <List />
                    </button>
                  </div>
                </div>
              </div>
              <div className={list ? "listing" : "grid"}>
                {visible.map((i) => (
                  <article key={i.id}>
                    <div className="canvas">
                      <Preview item={i} />
                      <button
                        className="launch icon"
                        aria-label={"Open " + i.name}
                        onClick={() => open(i)}
                      >
                        <ArrowUpRight />
                      </button>
                    </div>
                    <div className="caption">
                      <button className="title" onClick={() => open(i)}>
                        <strong>{i.name}</strong>
                        <TriggerLabel item={i} />
                        {(list || q) && <p>{i.info}.</p>}
                      </button>
                      <QuickCopy item={i} />
                      {bookmark(i.id)}
                    </div>
                  </article>
                ))}
              </div>
              {!visible.length && (
                <div className="empty">
                  {q
                    ? "No matches. Try fewer words."
                    : page === "Favorites"
                      ? "Bookmark an effect to see it here."
                      : page === "Collections"
                        ? "Open an effect and choose Add to collection."
                        : "No effects here yet."}
                  <button onClick={() => navigate("Gallery")}>
                    Browse gallery
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </main>
      {detail && (
        <Details
          key={detail.id}
          item={byId(detail.id)}
          o={detail.o}
          open={open}
          close={() => {
            select(undefined);
            history.replaceState(null, "", location.pathname);
          }}
          star={bookmark(detail.id)}
          groups={Object.keys(collections)}
          add={(n) =>
            collect({
              ...collections,
              [n]: [...new Set([...(collections[n] ?? []), detail.id])],
            })
          }
        />
      )}
      {help && (
        <Overlay close={() => show(false)}>
          <div className="pad">
            <h2>Keyboard shortcuts</h2>
            {[
              "/   Search gallery",
              "R   Random effect",
              "[   Toggle sidebar",
              "Enter or space   Activate focused preview",
              "Esc   Close dialog",
              "?   Show shortcuts",
            ].map((n) => (
              <p key={n}>{n}</p>
            ))}
          </div>
        </Overlay>
      )}
    </div>
  );
}
function Overlay({
  close,
  children,
}: {
  close: () => void;
  children: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? 0
            : 0.18,
        }}
      >
        <button className="icon close" aria-label="Close" onClick={close}>
          <X />
        </button>
        {children}
      </motion.div>
    </dialog>
  );
}
function Details({
  item,
  o: base,
  close,
  open,
  star,
  groups,
  add,
}: {
  item: Item;
  o: Settings;
  close: () => void;
  open: (i: Item) => void;
  star: React.ReactNode;
  groups: string[];
  add: (s: string) => void;
}) {
  const [o, set] = useState(base),
    [presets, store] = useStore<Record<string, Settings>>(
      "presets-" + item.id,
      {},
    ),
    [added, mark] = useState(""),
    [tab, switchTab] = useState("Preview"),
    frame = useRef<HTMLDivElement>(null),
    clock = useClock(o.duration);
  const snippet = React.useMemo(() => codeFor(item, o), [item, o]);
  const filename = snippet.match(/default function (\w+)/)?.[1] + ".tsx";
  const download = () => {
    const url = URL.createObjectURL(
      new Blob([snippet], { type: "text/plain;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
  };
  const url =
    location.href.split("#")[0] +
    "#" +
    encodeURIComponent(JSON.stringify({ id: item.id, o }));
  return (
    <Overlay close={close}>
      <div className="detail">
        <div className="pad">
          <div className="row">
            <h2>{item.name}</h2>
            {star}
          </div>
          <p>Also called {item.aliases}</p>
          <div className="code-tabs">
            {["Preview", "Code"].map((n, i) => (
              <button
                key={n}
                aria-pressed={tab === n}
                onClick={() => {
                  clock.stop();
                  switchTab(n);
                }}
              >
                {i ? <CodeXml /> : <Eye />}
                {n}
              </button>
            ))}
            <span>React · TypeScript · Motion</span>
          </div>
          {tab === "Preview" ? (
            <>
              <div className="canvas big" ref={frame}>
                <Preview item={item} options={o} time={clock.time} large />
                <button
                  className="icon full"
                  aria-label="Fullscreen"
                  onClick={() =>
                    document.fullscreenElement
                      ? document.exitFullscreen()
                      : frame.current?.requestFullscreen()
                  }
                >
                  <Maximize2 />
                </button>
              </div>
              <Transport clock={clock} />
            </>
          ) : (
            <div className="inspector">
              <div className="file">
                <FileCode2 />
                {filename}
                <button
                  className="icon"
                  aria-label="Download TSX"
                  onClick={download}
                >
                  <Download />
                </button>
              </div>
              <pre tabIndex={0}>
                <code>
                  {snippet
                    .split(
                      /("[^\n"]*"|\b(?:const|return|export|default|function|type|import|from|if|else|true|false)\b|\b\d+(?:\.\d+)?\b)/g,
                    )
                    .map((s, i) =>
                      i % 2 ? (
                        <span
                          key={i}
                          className={
                            s[0] === '"'
                              ? "literal"
                              : /^\d/.test(s)
                                ? "num"
                                : "keyword"
                          }
                        >
                          {s}
                        </span>
                      ) : (
                        s
                      ),
                    )}
                </code>
              </pre>
              <div className="install">
                <code>npm install motion</code>
                <Copy label="Copy command" value="npm install motion" />
              </div>
            </div>
          )}
          <p>
            {item.trigger} · {item.info}. Use for {item.use.toLowerCase()}.
          </p>
          <div className="row export-actions">
            <Copy label="Copy AI prompt" value={promptFor(item, o)} />
            <Copy label="Copy code" value={snippet} />
            <Copy label="Share link" value={url} />
          </div>
          <h3>Related effects</h3>
          <div className="row">
            {related(item).map((i) => (
              <button key={i.id} onClick={() => open(i)}>
                {i.name}
              </button>
            ))}
          </div>
        </div>
        <div className="properties">
          <h3>
            <SlidersHorizontal />
            Properties
          </h3>
          <Controls o={o} set={set} />
          <button
            onClick={() => {
              set(initial(item));
              clock.reset();
            }}
          >
            <RotateCcw />
            Reset
          </button>
          <button
            onClick={() => {
              let n = window.prompt("Preset name")?.trim();
              if (n) store({ ...presets, [n]: o });
            }}
          >
            <Plus />
            Save preset
          </button>
          {Object.entries(presets).map(([n, v]) => (
            <button key={n} onClick={() => set(v)}>
              {n}
            </button>
          ))}
          <button
            onClick={() => {
              let n = window.prompt("Collection name", groups[0] ?? "")?.trim();
              if (n) {
                add(n);
                mark(n);
              }
            }}
          >
            <Folder />
            {added ? "Added to " + added : "Add to collection"}
          </button>
        </div>
      </div>
    </Overlay>
  );
}
function Quiz() {
  const [choices, set] = useState(() =>
      ordered
        .slice()
        .sort(() => Math.random() - 0.5)
        .slice(0, 4),
    ),
    [idx, index] = useState(() => Math.floor(Math.random() * 4)),
    [guess, pick] = useState("");
  const i = choices[idx],
    clock = useClock(initial(i).duration);
  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) clock.play();
  }, [i]);
  return (
    <div className="quiz">
      <div className="canvas big">
        <Preview item={i} large blind time={clock.time} />
      </div>
      <Transport clock={clock} />
      <h2>Which effect is this?</h2>
      <div className="row">
        {choices.map((c) => (
          <button
            key={c.id}
            className={guess && i === c ? "active" : ""}
            onClick={() => pick(c.id)}
          >
            {c.name}
          </button>
        ))}
      </div>
      {guess && (
        <>
          <p>
            {guess === i.id ? "Correct!" : "It’s " + i.name + "."} {i.info}.
          </p>
          <button
            onClick={() => {
              pick("");
              index(Math.floor(Math.random() * 4));
              set(
                ordered
                  .slice()
                  .sort(() => Math.random() - 0.5)
                  .slice(0, 4),
              );
            }}
          >
            Next question
          </button>
        </>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
