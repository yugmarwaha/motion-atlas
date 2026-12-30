import { categories, items, type Item } from "./catalog";
import { fromQuery, initial, toQuery, type Settings } from "./settings";

export const site = "https://motion-atlas-rust.vercel.app";
export const slug = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Path of every section that has its own page. */
export const paths: Record<string, string> = {
  Gallery: "/",
  Laboratory: "/laboratory",
  Compare: "/compare",
  Easings: "/easings",
  Quiz: "/quiz",
  Glossary: "/glossary",
  Favorites: "/favorites",
  "Recently viewed": "/recent",
  Collections: "/collections",
  "Saved items": "/saved",
};
export type Detail = { id: string; o: Settings };
export type Route = {
  page: string;
  cat: string;
  q: string;
  trigger: string;
  group: string;
  detail?: Detail;
};
export const home: Route = {
  page: "Gallery",
  cat: "",
  q: "",
  trigger: "All",
  group: "",
};
export const triggers = ["All", "Hover", "Click", "Scroll", "Drag", "Auto"];

const query = (entries: Record<string, string>) => {
  const text = new URLSearchParams(
    Object.entries(entries).filter(([, value]) => value),
  )
    .toString()
    // Both are valid in a query, so keep links readable.
    .replaceAll("%2C", ",")
    .replaceAll("%3A", ":");
  return text && "?" + text;
};
export const effectPath = (i: Item, o: Settings = initial(i)) =>
  `/effects/${slug(i.name)}${query(toQuery(o, initial(i)))}`;
export const embedPath = (i: Item, o: Settings = initial(i)) =>
  effectPath(i, o).replace("/effects/", "/embed/");

/** Path of the page itself, without an open effect. */
export function pagePath(r: Route) {
  const extras = {
    q: r.q.trim(),
    trigger: r.trigger === "All" ? "" : r.trigger.toLowerCase(),
    name: r.group,
  };
  const path =
    r.page === "Gallery"
      ? r.cat
        ? "/categories/" + slug(r.cat)
        : extras.q
          ? "/search"
          : "/"
      : (paths[r.page] ?? "/");
  return path + query(extras);
}
export function routePath(r: Route) {
  const item = r.detail && items.find((i) => i.id === r.detail!.id);
  return item ? effectPath(item, r.detail!.o) : pagePath(r);
}

function readEffect(url: URL): Detail | undefined {
  const item = items.find((i) => slug(i.name) === url.pathname.split("/")[2]);
  return item && { id: item.id, o: fromQuery(url.searchParams, initial(item)) };
}
/** Reads a URL. The page behind an open effect comes from history state. */
export function readRoute(url: URL, behind?: string): Route {
  const path = url.pathname.replace(/\/+$/, "") || "/",
    [, section] = path.split("/");
  if (section === "effects") {
    const detail = readEffect(url);
    if (!detail) return { ...home, page: "Not found" };
    const under = behind ? readRoute(new URL(behind, url)) : home;
    return { ...under, detail };
  }
  const read = (name: string) => url.searchParams.get(name) ?? "";
  const shared = {
    ...home,
    q: read("q"),
    trigger: triggers.find((t) => t.toLowerCase() === read("trigger")) ?? "All",
    group: read("name"),
  };
  if (path === "/search") return shared;
  const cat = categories.find((c) => path === "/categories/" + slug(c));
  if (cat) return { ...shared, cat };
  const page = Object.keys(paths).find((name) => paths[name] === path);
  return page ? { ...shared, page } : { ...home, page: "Not found" };
}
export const readEmbed = (url: URL) =>
  url.pathname.startsWith("/embed/") ? (readEffect(url) ?? null) : undefined;

/** Compare tracks as effect,setting:value,setting:value. */
export const writeTracks = (tracks: Detail[]) =>
  "/compare" +
  tracks
    .map(({ id, o }) => {
      const item = items.find((i) => i.id === id)!;
      const settings = Object.entries(toQuery(o, initial(item))).map(
        ([key, value]) => `,${key}:${value.replaceAll(",", "/")}`,
      );
      return query({ track: slug(item.name) + settings.join("") }).slice(1);
    })
    .map((part, i) => (i ? "&" : "?") + part)
    .join("");
export function readTracks(url: URL): Detail[] | undefined {
  const tracks = url.searchParams.getAll("track").flatMap((text) => {
    const [name, ...settings] = text.split(",");
    const params = new URLSearchParams(
      settings.map((pair) => {
        const [key, value = ""] = pair.split(":");
        return [key, value.replaceAll("/", ",")];
      }),
    );
    const item = items.find((i) => slug(i.name) === name);
    return item ? [{ id: item.id, o: fromQuery(params, initial(item)) }] : [];
  });
  return tracks.length ? tracks.slice(0, 3) : undefined;
}
/** Title and description for the page itself and for link previews. */
export function describe(r: Route) {
  const item = r.detail && items.find((i) => i.id === r.detail!.id);
  if (item)
    return {
      title: `${item.name} · Motion Atlas`,
      description: `${item.info}. Use for ${item.use.toLowerCase()}. Try it live, tune it and copy an AI prompt.`,
    };
  const title =
    r.cat || (r.q ? `Search: ${r.q}` : r.page === "Gallery" ? "" : r.page);
  return {
    title: title
      ? `${title} · Motion Atlas`
      : "Motion Atlas — Interaction library",
    description: `Explore ${items.length} interactive motion patterns. Tune their timing, compare effects and copy AI prompts with your exact settings.`,
  };
}
