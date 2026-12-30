import { useEffect, useState } from "react";
import {
  describe,
  home,
  pagePath,
  readRoute,
  routePath,
  type Route,
} from "./routes";
import { isEffect, readSettings } from "./settings";

const here = () => location.pathname + location.search;
let timer: ReturnType<typeof setTimeout> | undefined,
  pending: string | undefined;

/**
 * Updates the address without a new history entry. Browsers reject a burst of
 * history calls, so typing and slider drags wait for a pause.
 */
export function syncPath(path: string) {
  clearTimeout(timer);
  pending = path;
  timer = setTimeout(flush, 250);
}
function flush() {
  clearTimeout(timer);
  if (pending && pending !== here())
    history.replaceState(history.state, "", pending);
  pending = undefined;
}

/** Links from before effects had their own URLs kept the settings in the hash. */
function upgradeHash() {
  try {
    const state = JSON.parse(decodeURIComponent(location.hash.slice(1)));
    const o = readSettings(state.o);
    if (o && isEffect(state.id))
      history.replaceState(
        null,
        "",
        routePath({ ...home, detail: { id: state.id, o } }),
      );
  } catch {
    // Not one of ours.
  }
}
function read(): Route {
  if (location.hash) upgradeHash();
  return readRoute(new URL(location.href), history.state?.behind);
}

export function useRoute() {
  // The visit number changes on every navigation, so pages can start fresh.
  const [{ route, visit }, set] = useState(() => ({ route: read(), visit: 0 }));
  const show = (route: Route) =>
    set((old) => ({ route, visit: old.visit + 1 }));
  useEffect(() => {
    const pop = () => {
      clearTimeout(timer);
      pending = undefined;
      show(read());
    };
    addEventListener("popstate", pop);
    addEventListener("hashchange", pop);
    return () => {
      removeEventListener("popstate", pop);
      removeEventListener("hashchange", pop);
    };
  }, []);
  useEffect(() => {
    document.title = describe(route).title;
  }, [route]);
  return {
    route,
    visit,
    go(change: Partial<Route>) {
      flush();
      const next = { ...route, detail: undefined, ...change };
      if (routePath(next) !== here())
        history.pushState(
          next.detail && { behind: pagePath(next) },
          "",
          routePath(next),
        );
      show(next);
    },
    /** Changes the current page in place, for example while typing a search. */
    adjust(change: Partial<Route>) {
      const next = { ...route, ...change };
      set((old) => ({ ...old, route: next }));
      // The first letter of a search is a new page that Back can leave.
      if (next.q && !route.q) {
        flush();
        history.pushState(null, "", routePath(next));
      } else syncPath(routePath(next));
    },
  };
}
