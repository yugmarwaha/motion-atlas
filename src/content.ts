import { createContext, useContext } from "react";

/** The effects that can show your own words. */
export const worded = new Set(
  "magnet glow underline elastic accordion container parallax type scramble letters words mask kinetic variable split liquid marquee stream tracking ripple border fill loading dialog label hold cursorMask rgb glitch toast swipe".split(
    " ",
  ),
);
/** The effects that can show your own picture. */
export const pictured = new Set(
  "direction curtain shared view parallax drawer preview sheet slider push through".split(
    " ",
  ),
);
export const longest = 40;

/** Used in every preview on this device. The picture lasts until a reload. */
export type Content = { text: string; picture: string };
export const ContentContext = createContext<
  Content & { change: (next: Partial<Content>) => void }
>({ text: "", picture: "", change: () => {} });
export const useContent = () => useContext(ContentContext);
