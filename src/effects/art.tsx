import * as React from "react";
export const palette = [
  "#ff642e",
  "#ba9aff",
  "#ecf1e4",
  "#79c4ff",
  "#bfe58c",
  "#ffb745",
];
export const ink = "#16151a";
export const pale = "#f8f6ed";
export const tau = 2 * Math.PI;
export const noise = (n: number) =>
  Math.abs(Math.sin(n * 47.157 + 5) * 2331) % 1;
export const sequence = (n: number) => Array.from({ length: n }, (_, i) => i);
export const center: React.CSSProperties = {
  display: "grid",
  placeItems: "center",
  position: "absolute",
  boxSizing: "border-box",
};
export const soft: React.CSSProperties = {
  boxShadow:
    "inset 0 1px 1px #ffffff65, inset 0 -2px 3px #0003, 0 10px 18px -6px #0009",
};
export const horizontal: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
};
export const panel: React.CSSProperties = {
  ...center,
  ...soft,
  background: "linear-gradient(155deg,#37373c,#202024)",
  borderRadius: 16,
  border: "1px solid #ffffff15",
  width: 190,
  height: 114,
};
export const pill: React.CSSProperties = {
  ...horizontal,
  ...soft,
  background: pale,
  color: ink,
  borderRadius: 50,
  height: 44,
  minWidth: 126,
  fontWeight: 650,
  letterSpacing: "-.03em",
  fontSize: 15,
};
export const heading: React.CSSProperties = {
  fontSize: 42,
  fontWeight: 720,
  letterSpacing: "-.065em",
  lineHeight: 1.1,
  whiteSpace: "nowrap",
};
export const ball = (size: number, color: string): React.CSSProperties => ({
  ...center,
  width: size,
  height: size,
  borderRadius: "50%",
  background:
    "radial-gradient(circle at 34% 24%,#ffffffaf,transparent 27%),radial-gradient(circle at 40% 20%,transparent 33%,#0005 86%)," +
    color,
  boxShadow: "inset 0 0 0 1px #fff2,0 6px 10px #0004",
});
export const offset = (x = 0, y = 0) => "translate(" + x + "px," + y + "px)";
export function Cursor({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <svg
      width="28"
      height="31"
      viewBox="0 0 28 31"
      style={{
        position: "absolute",
        transform: offset(x, y),
        filter: "drop-shadow(1px 3px 3px #0007)",
      }}
    >
      <path
        d="M3 2L25 18L14 19L8 28Z"
        fill="#fff"
        stroke="#151515"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export const ridgePaths = sequence(6).map(
  (i) =>
    "M0 210 " +
    sequence(801)
      .map((n) => {
        const u = n + i * 88;
        const h =
          101 +
          i * 16 +
          Math.sin(u * 0.025) * 19 +
          Math.cos(u * 0.067) * 6 +
          Math.sin(u * 0.14) * 3 +
          Math.cos(u * 0.46) * 1.5 +
          noise(u) * 3;
        return "L" + n + " " + h.toFixed(1);
      })
      .join(" ") +
    "V210Z",
);
/** Your own words in place of the sample text. */
export const wording = (children: React.ReactNode, sample: string) =>
  typeof children === "string" && children ? children : sample;
/** The font size that keeps your own words inside the room, never larger. */
export const fit = (children: React.ReactNode, size: number, room: number) => {
  if (typeof children !== "string") return size;
  // Rough widths: capitals and wide letters, then scripts with square signs.
  const width = Array.from(children).reduce(
    (sum, c) =>
      sum + (c > "\u02ff" ? 1.05 : /[A-Z@%&mw]/.test(c) ? 0.78 : 0.56),
    0,
  );
  return Math.min(size, room / width);
};
/** Your own words on one line, or the sample when there are none. */
export function Wording({
  sample,
  size = 15,
  room,
  pad,
  children,
}: {
  sample: string;
  size?: number;
  room: number;
  /** Space at both ends, where the shape grows with the words. */
  pad?: number;
  children?: React.ReactNode;
}) {
  if (typeof children !== "string") return children ?? sample;
  const fontSize = fit(children, size, room);
  return (
    <span
      style={{
        fontSize,
        // Inherited spacing is a fixed length, made for the full size.
        letterSpacing: fontSize < size ? "-.02em" : undefined,
        whiteSpace: "nowrap",
        padding: pad && "0 " + pad + "px",
      }}
    >
      {children}
    </span>
  );
}
/** The address of your own picture. */
export const Picture = React.createContext("");
export function Landscape({ shift }: { shift?: number }) {
  const picture = React.useContext(Picture);
  if (picture)
    return (
      <img
        src={picture}
        alt=""
        draggable={false}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          // Larger than its frame while it moves, so no edge shows.
          transform:
            shift == null
              ? undefined
              : offset(-20 * Math.tanh(shift * 0.028)) + " scale(1.4)",
        }}
      />
    );
  return <Scenery shift={shift} />;
}
export function Scenery({ shift = 0 }: { shift?: number }) {
  return (
    <span
      style={{
        ...center,
        inset: 0,
        overflow: "hidden",
        background:
          "linear-gradient(#416094,#8fa7c9 34%,#ffdbbc 57%,#f0906f 78%,#594658)",
      }}
    >
      <span
        style={{
          ...center,
          width: 40,
          height: 40,
          background: "#fff2c4",
          borderRadius: 80,
          boxShadow: "0 0 35px 10px #ffdf9a70",
          transform: offset(90, -5 - shift * 0.17),
        }}
      />
      {sequence(6).map((i) => (
        <svg
          key={i}
          viewBox="0 0 800 200"
          preserveAspectRatio="none"
          width="250%"
          height="100%"
          style={{
            position: "absolute",
            transform: offset(-shift * (i + 1) * 0.56, 0),
          }}
        >
          <path
            fill={
              [
                "#c49b93",
                "#987c88",
                "#615872",
                "#37415c",
                "#172c40",
                "#081c29",
              ][i]
            }
            d={ridgePaths[i]}
          />
        </svg>
      ))}
    </span>
  );
}
export function Tile({
  index = 0,
  style,
}: {
  index?: number;
  style?: React.CSSProperties;
}) {
  return (
    <span
      style={{
        ...center,
        ...soft,
        background: palette[index % 6],
        color: ink,
        borderRadius: 10,
        width: 62,
        height: 78,
        overflow: "hidden",
        ...style,
      }}
    >
      <span style={{ font: "italic 28px Georgia,serif" }}>
        {["✳", "◈", "✺", "✤", "✶", "✹"][index % 6]}
      </span>
      <span
        style={{ position: "absolute", left: 7, top: 6, font: "8px monospace" }}
      >
        0{index + 1}
      </span>
    </span>
  );
}
export function Lines({ color = "#ffffff42" }: { color?: string }) {
  return (
    <span style={{ display: "grid", gap: 8, width: "76%" }}>
      {[100, 75, 88].map((w) => (
        <span
          key={w}
          style={{
            background: color,
            width: w + "%",
            height: 6,
            borderRadius: 4,
          }}
        />
      ))}
    </span>
  );
}
export const disc = (r: number, color: string): React.CSSProperties => ({
  ...center,
  width: r,
  height: r,
  borderRadius: "100%",
  background: color,
});
