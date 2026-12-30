import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";

import {
  Archive,
  LayoutGrid,
  FlaskConical,
  Columns2,
  Spline,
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
  MessageSquare,
  TextCursorInput,
  GalleryHorizontalEnd,
  Pointer,
  Sparkles,
  Loader,
  Hand,
  ChartColumn,
  Shapes,
  Search,
  Dices,
  ArrowDownWideNarrow,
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
  ChevronDown,
  Keyboard,
} from "lucide-react";
import { items, categories, type Item } from "./catalog";
import {
  Preview,
  Copy,
  StackContext,
  StackPicker,
  useStore,
  byId,
  initial,
} from "./shared";
import { Easings } from "./easings";
import { Lab, Compare, Transport, useClock } from "./studio";
import { ErrorBoundary } from "./boundary";
import { Details, Overlay } from "./details";
import { ContentContext, longest, type Content } from "./content";
import { Embed } from "./embed";
import { useRoute } from "./router";
import {
  effectPath,
  home,
  pagePath,
  readEmbed,
  triggers,
  type Route,
} from "./routes";
import { addTo, type Collections } from "./library";
import { promptFor } from "./prompts";
import { Saved } from "./saved";
import { search as find } from "./search";
import { stacks, type Stack } from "./stacks";

import "./style.css";
const sections = [
  "Gallery",
  "Laboratory",
  "Compare",
  "Easings",
  "Quiz",
  "Glossary",
  "Favorites",
  "Recently viewed",
  "Collections",
  "Saved items",
];
const icons = [
  LayoutGrid,
  FlaskConical,
  Columns2,
  Spline,
  GraduationCap,
  BookOpen,
  Bookmark,
  History,
  Folder,
  Archive,
  MousePointer2,
  Orbit,
  PanelsTopLeft,
  Mouse,
  Type,
  Box,
  ToggleLeft,
  Navigation,
  MessageSquare,
  TextCursorInput,
  GalleryHorizontalEnd,
  Pointer,
  Sparkles,
  Loader,
  Hand,
  ChartColumn,
  Shapes,
];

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
  "tooltip",
  "hold",
  "circle",
  "stream",
  "sortable",
  "ticker",
];
const ordered = [
  ...featured.map(byId),
  ...items.filter((i) => !featured.includes(i.id)),
];
const terms =
  "flip spring inertia momentum bounce gravity collision pendulum orbit parallax linked snap velocity pin progress variable cardflip perspective mouse object ripple toggle accordion tabs command drawer shader cloth particles mesh noise rgb glass neumo skeuo skeleton spinner liss moire tooltip context dialog".split(
    " ",
  );
function TriggerLabel({ item }: { item: Item }) {
  const Icon = icons[categories.indexOf(item.category) + sections.length];
  return (
    <span>
      <Icon />
      {item.category}
    </span>
  );
}
/** A real link that opens in place, but still allows a new tab. */
function Link({
  onFollow,
  ...props
}: React.ComponentProps<"a"> & { onFollow: () => void }) {
  return (
    <a
      {...props}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        onFollow();
      }}
    />
  );
}
function App() {
  const [compact, setCompact] = useState(innerWidth < 540);
  const { route, visit, go, adjust } = useRoute();
  const { page, cat, q, trigger: filter, group, detail } = route;
  const query = (q: string) => adjust({ q });
  const [sort, order] = useState("Featured"),
    [list, toggle] = useStore("list", false),
    [light, theme] = useStore("light", false),
    [closed, collapse] = useState(innerWidth <= 900),
    [cats, expand] = useState(true),
    [help, show] = useState(false);
  const [fav, save] = useStore<string[]>("favorites", []),
    [recent, record] = useStore<string[]>("history", []),
    [collections, collect] = useStore<Collections>("collections", {}),
    [saved, chooseStack] = useStore<Stack>("stack", stacks[0]),
    [ownText, writeText] = useStore("content-text", ""),
    [picture, hang] = useState("");
  const text = typeof ownText === "string" ? ownText.slice(0, longest) : "";
  const changeContent = (next: Partial<Content>) => {
    if (next.text != null) writeText(next.text);
    if (next.picture != null) {
      if (picture) URL.revokeObjectURL(picture);
      hang(next.picture);
    }
  };
  const stack = stacks.includes(saved) ? saved : stacks[0];
  const search = useRef<HTMLInputElement>(null);
  const open = (i: Item, o = initial(i)) => {
    go({ detail: { id: i.id, o } });
    record((r) => [i.id, ...r.filter((id) => id !== i.id)].slice(0, 40));
  };
  const closeDetail = () => go({});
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
  const navigate = (change: Partial<Route> = {}) => {
    go({ ...home, ...change });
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
        else if (detail) closeDetail();
        else query("");
        return;
      }
      if ((e.target as HTMLElement).matches("input,select,textarea") || detail)
        return;
      if (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key === "k")) {
        e.preventDefault();
        if (page !== "Gallery" || cat) navigate();
        setTimeout(() => search.current?.focus(), 40);
      } else if (e.key === "?") show(true);
      else if (
        e.key === "r" &&
        !(e.ctrlKey || e.metaKey || e.altKey || e.shiftKey)
      )
        random();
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
                (Object.hasOwn(collections, group) && collections[group]) ||
                  Object.values(collections).flat(),
              ),
            ].map(byId)
          : ordered;
  const visible = find(
    pool.filter(
      (i) =>
        (!cat || cat === i.category) &&
        (filter === "All" || filter === i.trigger),
    ),
    q,
  )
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
    const target = { ...home, ...(c ? { cat: n } : { page: n }) },
      active = c ? n === cat : page === n && !cat;
    return (
      <Link
        key={n}
        className={active ? "active" : ""}
        aria-current={active ? "page" : undefined}
        href={pagePath(target)}
        onFollow={() => navigate(target)}
      >
        <Icon />
        {n}
        {c ? (
          <small>{items.filter((i) => i.category === n).length}</small>
        ) : n === "Favorites" && fav.length ? (
          <small>{fav.length}</small>
        ) : null}
      </Link>
    );
  };
  return (
    <StackContext value={{ stack, choose: chooseStack }}>
      <ContentContext value={{ text, picture, change: changeContent }}>
        <div
          className={
            "app " + (light ? "light " : "") + (closed ? "closed" : "")
          }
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
              {sections.slice(0, 6).map((n, i) => nav(n, i))}
              <h4>Personal</h4>
              {sections.slice(6).map((n, i) => nav(n, i + 6))}
              <h4 onClick={() => expand(!cats)}>
                Categories
                <ChevronDown style={{ rotate: cats ? "0deg" : "-90deg" }} />
              </h4>
              {cats &&
                categories.map((n, i) => nav(n, i + sections.length, true))}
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
                    if (!gallery) navigate();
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
              <ErrorBoundary
                key={
                  page +
                  cat +
                  (page === "Compare" || page === "Laboratory" ? visit : "")
                }
                onReset={() => navigate()}
              >
                {page === "Laboratory" ? (
                  <Lab />
                ) : page === "Compare" ? (
                  <Compare />
                ) : page === "Easings" ? (
                  <Easings open={open} />
                ) : page === "Quiz" ? (
                  <Quiz />
                ) : page === "Saved items" ? (
                  <Saved
                    open={open}
                    show={(group) => navigate({ page: "Collections", group })}
                  />
                ) : page === "Not found" ? (
                  <div className="empty">
                    Nothing lives at this address. The effect may have been
                    renamed.
                    <button onClick={() => navigate()}>Browse gallery</button>
                  </div>
                ) : page === "Glossary" ? (
                  <div>
                    {visible.map((i) => (
                      <button
                        className="term"
                        key={i.id}
                        onClick={() => open(i)}
                      >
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
                        <button onClick={() => adjust({ group: "" })}>
                          All collections
                        </button>
                        {Object.keys(collections).map((n) => (
                          <button
                            key={n}
                            className={group === n ? "active" : ""}
                            onClick={() => adjust({ group: n })}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="filters">
                      <div className="row">
                        {triggers.map((n, j) => {
                          const Icon = actions[j];
                          return (
                            <button
                              key={n}
                              aria-pressed={filter === n}
                              aria-label={n}
                              className={filter === n ? "chosen" : ""}
                              onClick={() => adjust({ trigger: n })}
                            >
                              {j > 0 && <Icon />}
                              {j === 0 ? "All effects" : n}
                            </button>
                          );
                        })}
                      </div>
                      <div className="presentation">
                        <StackPicker />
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
                            <Link
                              className="title"
                              href={effectPath(i)}
                              onFollow={() => open(i)}
                            >
                              <strong>{i.name}</strong>
                              <TriggerLabel item={i} />
                              {(list || q) && <p>{i.info}.</p>}
                            </Link>
                            <Copy
                              label="Copy AI prompt"
                              quickFor={i.name}
                              value={promptFor(i, initial(i), stack, text)}
                            />
                            {bookmark(i.id)}
                          </div>
                        </article>
                      ))}
                    </div>
                    {!visible.length && (
                      <div className="empty">
                        {q
                          ? "No matches. Try fewer words, or a word such as button, list, text or chart."
                          : page === "Favorites"
                            ? "Bookmark an effect to see it here."
                            : page === "Collections"
                              ? "Open an effect and choose Add to collection."
                              : "No effects here yet."}
                        <button onClick={() => navigate()}>
                          Browse gallery
                        </button>
                      </div>
                    )}
                  </>
                )}
              </ErrorBoundary>
            </section>
          </main>
          {detail && (
            <Overlay key={visit} close={closeDetail}>
              <ErrorBoundary onReset={closeDetail}>
                <Details
                  item={byId(detail.id)}
                  o={detail.o}
                  open={open}
                  star={bookmark(detail.id)}
                  groups={Object.keys(collections)}
                  add={(n) => collect((old) => addTo(old, n, [detail.id]))}
                  lookup={(tag) => navigate({ q: tag })}
                />
              </ErrorBoundary>
            </Overlay>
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
      </ContentContext>
    </StackContext>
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
const embed = readEmbed(new URL(location.href));
createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    {embed === undefined ? <App /> : <Embed detail={embed} />}
  </ErrorBoundary>,
);
