import * as React from "react";
import type { Frame } from "./runtime";
import { cascade, clamp } from "./timing";
import {
  sequence,
  palette,
  ink,
  pale,
  tau,
  noise,
  center,
  soft,
  horizontal,
  panel,
  pill,
  Wording,
  fit,
  heading,
  wording,
  ball,
  offset,
  Cursor,
  Landscape,
  Tile,
  Lines,
  disc,
} from "./art";

export function Books({ x, p, v }: Frame) {
  const selected = p ? Math.round(clamp(x / 25 + 3, 0, 6)) : 3;
  return (
    <span
      style={{
        ...horizontal,
        gap: 1,
        alignItems: "flex-end",
        transform: "translateY(12px)",
        filter: "drop-shadow(0 12px 9px #0008)",
      }}
    >
      {["Form", "Bauhaus", "Object", "Motion", "Design", "Type", "Grid"].map(
        (word, i) => {
          const d = i - selected;
          return (
            <span
              key={word}
              style={{
                ...horizontal,
                position: "relative",
                boxSizing: "border-box",
                flexDirection: "column",
                justifyContent: "space-between",
                width: 23,
                height: [96, 104, 98, 112, 101, 107, 93][i],
                borderRadius: "3px 4px 2px 3px",
                padding: "9px 0 7px",
                backgroundColor: [
                  "#537dbe",
                  "#ff5a28",
                  "#e9dec1",
                  "#def286",
                  "#9265cf",
                  "#ffc65b",
                  "#ee7650",
                ][i],
                backgroundImage:
                  "linear-gradient(90deg,#0005,#fff4 12%,transparent 25%,#0001 72%,#0005),repeating-linear-gradient(#0000 0 1px,#0001 1px 2px)",
                boxShadow:
                  "inset 0 1px #fff5,inset 0 -2px #0003,1px 0 3px #0006",
                color: i === 4 || !i ? pale : ink,
                transform:
                  offset(Math.sign(d) * v * 14, d ? 0 : -13 - 16 * v) +
                  " rotate(" +
                  (d ? 0 : 6 + 6 * v) +
                  "deg)",
              }}
            >
              <span
                style={{
                  writingMode: "vertical-rl",
                  fontSize: i === 3 ? 12 : 10,
                  fontFamily: i === 2 || i === 5 ? "Georgia,serif" : "inherit",
                  fontWeight: 750,
                  letterSpacing: i === 2 ? 1 : -0.3,
                }}
              >
                {i % 2 ? word.toUpperCase() : word}
              </span>
              <span
                style={{
                  fontSize: 10,
                  lineHeight: 1,
                  borderBlock: i % 2 ? "2px solid" : "none",
                  paddingBlock: 2,
                }}
              >
                {["◉", "III", "✽", "▥", "✳", "01", "●"][i]}
              </span>
            </span>
          );
        },
      )}
    </span>
  );
}
export function Magnet({ x, y, v, p, children }: Frame) {
  return (
    <>
      {[98, 133, 170, 208].map((w, i) => (
        <span
          key={w}
          style={{
            ...center,
            width: w + 58,
            height: w - 19,
            borderRadius: "100%",
            border: "1px " + (i % 2 ? "dashed" : "solid") + " #ffab7540",
            opacity: 0.76 - i * 0.13,
            transform: offset(x * v * 0.12, y * v * 0.12) + " rotate(-18deg)",
          }}
        />
      ))}
      <span
        style={{
          ...pill,
          width: 146,
          height: 50,
          gap: 14,
          letterSpacing: "-.035em",
          borderRadius: 40,
          fontWeight: 620,
          fontSize: 16,
          color: "white",
          background:
            "linear-gradient(#ff9153 0%,#ff652b 27%,#ff5016 85%,#ea3e0a)",
          boxShadow:
            "inset 0 1.5px 1px #ffdfb9,inset 0 -2px 2px #ce3608,0 0 0 1px #ec4d1e,0 0 40px -7px #fb53199c,0 10px 15px #0703017a",
          transform: offset(x * v * 0.45, y * v * 0.5),
        }}
      >
        <Wording sample="Hover me" room={95}>
          {children}
        </Wording>
        <svg width="17" height="17" viewBox="0 0 20 20" fill="none">
          <path
            d="M4 16L16 4M4 4H16V16"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {p === 0 && <Cursor x={56} y={27} />}
    </>
  );
}
export function Expand({ v, children }: Frame) {
  return (
    <span
      style={{
        ...pill,
        minWidth: 0,
        width: 46 + 104 * v,
        overflow: "hidden",
        gap: 0,
      }}
    >
      <span style={{ fontSize: 23 }}>+</span>
      <span
        style={{ width: 104 * v, whiteSpace: "nowrap", overflow: "hidden" }}
      >
        {children ?? "New project"}
      </span>
    </span>
  );
}
export function Tilt({ v, x, y, children }: Frame) {
  return (
    <span
      style={{
        ...panel,
        width: 184,
        background: "linear-gradient(135deg,#dfecff,#7f73ec 52%,#473a80)",
        transform:
          "perspective(420px) rotateX(" +
          -y * v * 0.35 +
          "deg) rotateY(" +
          x * v * 0.24 +
          "deg)",
      }}
    >
      <span
        style={{
          ...center,
          inset: 0,
          borderRadius: 16,
          background:
            "radial-gradient(circle at " +
            (50 + x * v * 0.3) +
            "% " +
            (50 + y * v * 0.5) +
            "%,#fff8,transparent 56%)",
        }}
      />
      <span style={{ fontSize: 42 }}>{children ?? "✺"}</span>
      <span
        style={{
          position: "absolute",
          bottom: 12,
          right: 14,
          font: "10px monospace",
        }}
      >
        N° 001
      </span>
    </span>
  );
}
export function Spot({ v, x, y }: Frame) {
  return (
    <span style={panel}>
      <span
        style={{
          ...center,
          inset: 0,
          background:
            "repeating-radial-gradient(circle at center,#fc764c 0 2px,transparent 3px 6px)",
          clipPath:
            "circle(38px at " +
            (50 + x * v * 0.45) +
            "% " +
            (50 + y * v * 0.78) +
            "%)",
        }}
      />
    </span>
  );
}
export function Glow({ v, x, y, children }: Frame) {
  return (
    <span
      style={{
        ...panel,
        background:
          "radial-gradient(95px at " +
          (50 + x * v * 0.45) +
          "% " +
          (50 + y * v * 0.75) +
          "%,#9479ff,#292630 96%)",
      }}
    >
      <Wording sample="Explore ↗" room={165} size={14}>
        {children}
      </Wording>
    </span>
  );
}
export function Direction({ v, side }: Frame) {
  return (
    <span style={{ ...panel, overflow: "hidden" }}>
      <Landscape />
      <span
        style={{
          ...center,
          inset: 0,
          color: ink,
          background: "#dcf493",
          transform: offset(
            [0, 190, 0, -190][side] * (1 - v),
            [-114, 0, 114, 0][side] * (1 - v),
          ),
        }}
      >
        View story ↗
      </span>
    </span>
  );
}
export function Curtain({ v }: Frame) {
  return (
    <span style={{ ...panel, width: 182, overflow: "hidden" }}>
      <Landscape />
      <span
        style={{
          ...center,
          inset: 0,
          background: "#37353f",
          transform: offset(0, -114 * v),
          borderBottom: "2px solid #fcd3a1",
        }}
      >
        Reveal ↑
      </span>
    </span>
  );
}
export function Underline({ v, children }: Frame) {
  return (
    <span style={{ position: "relative", font: "italic 28px Georgia,serif" }}>
      <Wording sample="Explore more" room={290} size={28}>
        {children}
      </Wording>
      <span
        style={{
          position: "absolute",
          height: 2,
          background: "#ff733b",
          bottom: -5,
          left: 0,
          width: 100 * v + "%",
        }}
      />
    </span>
  );
}
export function Elastic({ v, k, children }: Frame) {
  const u = (1 - Math.exp(-5 * v) * Math.cos(14 * v)) * k;
  return (
    <span
      style={{
        ...pill,
        background: "#c4ff8b",
        transform: "scale(" + (1 + 0.31 * u) + "," + (1 - 0.19 * u) + ")",
      }}
    >
      <Wording sample="Stretch" room={210} pad={16}>
        {children}
      </Wording>
    </span>
  );
}
export function Dock({ v, x, k }: Frame) {
  return (
    <span
      style={{
        ...horizontal,
        padding: 7,
        gap: 6,
        border: "1px solid #ffffff55",
        borderRadius: 19,
        background: "#ffffff1a",
        boxShadow: "inset 0 1px #fff4,0 12px 25px #0005",
        backdropFilter: "blur(16px)",
        transform: offset(0, 12),
      }}
    >
      {["#347aff", "#ff3355", "#6b52f9", "#ff813e", "#24bf85"].map(
        (color, i) => {
          const d = i * 44 - 88 - x * v,
            u = Math.exp(-((d * d) / 1600)) * 0.55 * k;
          return (
            <span
              key={color}
              style={{
                ...center,
                ...soft,
                position: "relative",
                width: 38,
                height: 38,
                transformOrigin: "center bottom",
                transform:
                  offset((i - 2) * 5 * v, 0) + " scale(" + (1 + u) + ")",
                zIndex: 10 - Math.round(Math.abs(d) / 20),
                background:
                  "linear-gradient(155deg,#ffffff54,transparent 55%)," + color,
                borderRadius: 11,
              }}
            >
              <svg viewBox="0 0 32 32" width="28" height="28" fill="white">
                {
                  [
                    <path d="M3 15L29 4L18 30L14 19L25 8L12 17Z" />,
                    <path d="M16 27C-9 12 9 0 16 10C23 0 41 12 16 27" />,
                    <path d="M16 2Q16 16 30 16Q16 16 16 30Q16 16 2 16Q16 16 16 2" />,
                    <path d="M12 8L26 4V21A4 4 0 1 1 23 17V10L15 12V24A4 4 0 1 1 12 20Z" />,
                    <path d="M4 7Q4 4 8 4H24Q28 4 28 8V21Q28 25 24 25H13L6 30V24Q4 24 4 21Z" />,
                  ][i]
                }
              </svg>
            </span>
          );
        },
      )}
    </span>
  );
}
export function Perspective({ v }: Frame) {
  return (
    <Tile
      index={4}
      style={{
        width: 148,
        height: 96,
        transformOrigin: "left",
        transform: "perspective(390px) rotateY(" + -64 * v + "deg)",
      }}
    />
  );
}
export function Spring({ p, k }: Frame) {
  const f = (u: number) => 1 - Math.exp(-4.7 * u) * Math.cos(16 * u) * k;
  return (
    <svg width="250" height="146" viewBox="0 0 250 146" fill="none">
      <path
        d="M10 124H240M10 54H240"
        stroke="#76ebe470"
        strokeDasharray="4 6"
      />
      <polyline
        points={sequence(181)
          .map((i) => 10 + (i * 230) / 180 + "," + (124 - 70 * f(i / 180)))
          .join(" ")}
        stroke="#71f2d1"
        strokeWidth="2.5"
      />
      <circle
        cx={10 + p * 230}
        cy={124 - 70 * f(p)}
        r="7"
        fill="#b4fff1"
        style={{ filter: "drop-shadow(0 0 7px #4fffcc)" }}
      />
    </svg>
  );
}
export function Inertia({ v }: Frame) {
  return (
    <>
      <span style={{ width: 227, height: 3, background: "#ffffff35" }} />
      <span
        style={{ ...ball(38, palette[1]), transform: offset(200 * v - 100) }}
      />
    </>
  );
}
export function Momentum({ v, k }: Frame) {
  return (
    <>
      {sequence(5).map((i) => (
        <span
          key={i}
          style={{
            ...center,
            width: 1,
            height: 91,
            background: "#ffffff6b",
            transformOrigin: "top",
            transform:
              offset((i - 2) * 26, -12) +
              " rotate(" +
              (i === 0
                ? Math.max(0, Math.cos(v * tau))
                : i === 4
                  ? Math.min(0, Math.cos(v * tau))
                  : 0) *
                56 *
                k +
              "deg)",
          }}
        >
          <span style={{ ...ball(26, "#e6bc80"), bottom: -12 }} />
        </span>
      ))}
    </>
  );
}
export function Bounce({ t, k }: Frame) {
  return (
    <>
      <span
        style={{
          ...center,
          width: 210,
          height: 2,
          background: "#fff3",
          bottom: 30,
        }}
      />
      <span
        style={{
          ...ball(34, palette[0]),
          transform: offset(
            175 * t - 88,
            47 - 108 * k * Math.abs(Math.cos(11 * t)) * (1 - t),
          ),
        }}
      />
    </>
  );
}
export function Overshoot({ t, k }: Frame) {
  return (
    <>
      <span style={{ ...disc(49, "#fff2"), transform: offset(70) }} />
      <span
        style={{
          ...ball(37, palette[4]),
          transform: offset(
            -70 + 140 * (1 + (t - 1) ** 3 * (1 + 2 * k) + 2 * k * (t - 1) ** 2),
          ),
        }}
      />
    </>
  );
}
export function Anticipate({ t, k }: Frame) {
  return (
    <span
      style={{
        ...ball(49, palette[3]),
        transform: offset(
          -55 + 143 * t - 46 * k * Math.sin(t * Math.PI),
          -41 * Math.sin(t * Math.PI),
        ),
      }}
    />
  );
}
export function Follow({ v, stagger }: Frame) {
  return (
    <>
      {sequence(7).map((i) => (
        <span
          key={i}
          style={{
            ...ball(11 + i * 4, palette[i % 6]),
            transform: offset(
              -94 + 188 * clamp(cascade(v, 6 - i, 6, 2, 0.12, stagger)),
            ),
          }}
        />
      ))}
    </>
  );
}
export function Squash({ t, k }: Frame) {
  const d = Math.abs(Math.cos(t * Math.PI)),
    b = 1 + 0.6 * Math.exp(-d * 14) - 0.17 * Math.sin(t * tau) ** 2;
  return (
    <span
      style={{
        ...ball(52, palette[1]),
        transform:
          offset(0, 63 - 86 * d * k - 26 / b) +
          " scale(" +
          b +
          "," +
          1 / b +
          ")",
      }}
    />
  );
}
export function Gravity({ t, k, stagger }: Frame) {
  return (
    <>
      {sequence(5).map((i) => (
        <span
          key={i}
          style={{
            ...ball(26, palette[i]),
            transform: offset(
              i * 42 - 84,
              -55 + 112 * clamp(cascade(t, i, 4, 1.8, 0.16, stagger) * k) ** 2,
            ),
          }}
        />
      ))}
    </>
  );
}
export function Collision({ v }: Frame) {
  return (
    <span style={panel}>
      <span
        style={{
          ...ball(29, palette[5]),
          transform: offset(
            79 * (1 - 4 * Math.abs(((v * 2) % 1) - 0.5)),
            41 * (1 - 4 * Math.abs(((v * 3) % 1) - 0.5)),
          ),
        }}
      />
    </span>
  );
}
export function Rubber({ v }: Frame) {
  const w = 100 * (1 - Math.exp(-v));
  return (
    <>
      <span style={{ height: 110, width: 2, background: "#fff4" }} />
      <span
        style={{
          ...center,
          width: w,
          height: 7,
          background: "#6cd1ff",
          left: "50%",
        }}
      />
      <span style={{ ...ball(46, palette[3]), transform: offset(w) }} />
    </>
  );
}
export function Float({ t, k }: Frame) {
  const y = k * Math.sin(t * tau);
  return (
    <>
      <span
        style={{
          ...disc(74 - 20 * y, "#0007"),
          transform: offset(0, 54) + " scaleY(.15)",
          filter: "blur(5px)",
        }}
      />
      <Tile
        index={1}
        style={{ transform: offset(0, -12 - 18 * y) + " rotate(12deg)" }}
      />
    </>
  );
}
export function Pendulum({ v }: Frame) {
  return (
    <span
      style={{
        ...center,
        transformOrigin: "top",
        width: 2,
        height: 107,
        background: "#fff7",
        transform: offset(0, -6) + " rotate(" + 61 * Math.cos(v * tau) + "deg)",
      }}
    >
      <span style={{ ...ball(39, palette[0]), bottom: -14 }} />
    </span>
  );
}
export function Orbit({ v }: Frame) {
  return (
    <>
      <span
        style={{ ...ball(54, palette[5]), boxShadow: "0 0 50px #ff862868" }}
      />
      <span
        style={{
          ...center,
          width: 190,
          height: 101,
          border: "1px solid #fff4",
          borderRadius: "50%",
        }}
      />
      <span
        style={{
          ...ball(22, palette[3]),
          transform: offset(95 * Math.cos(v * tau), 50 * Math.sin(v * tau)),
        }}
      />
    </>
  );
}
export function Flip({ v }: Frame) {
  const rect = (i: number) => [((i % 3) - 1) * 65, Math.floor(i / 3) * 57 - 28];
  return (
    <>
      {sequence(6).map((i) => {
        const [x, y] = rect(i),
          [l, h] = rect([1, 2, 5, 0, 3, 4][i]);
        return (
          <Tile
            key={i}
            index={i}
            style={{
              left: l + 131,
              top: h + 70,
              width: 58,
              height: 50,
              transform: offset((x - l) * (1 - v), (y - h) * (1 - v)),
            }}
          />
        );
      })}
    </>
  );
}
export function Shared({ v }: Frame) {
  return (
    <span style={panel}>
      <Lines />
      <span
        style={{
          ...center,
          width: 42 + 148 * v,
          height: 33 + 81 * v,
          transform: offset(-61 * (1 - v), -31 * (1 - v)),
          overflow: "hidden",
          borderRadius: 11,
        }}
      >
        <Landscape />
      </span>
    </span>
  );
}
export function Morph({ v }: Frame) {
  return (
    <>
      {sequence(3).map((i) => (
        <Tile
          key={i}
          index={i}
          style={{
            transform: offset((i - 1) * 67 * (1 - v), (i - 1) * 44 * v),
            width: 61 + 135 * v,
            height: 112 - 74 * v,
          }}
        />
      ))}
    </>
  );
}
export function Accordion({ v, children }: Frame) {
  return (
    <span style={{ display: "grid", gap: 6, width: 206, textAlign: "left" }}>
      <span
        style={{
          display: "block",
          background: "#303035",
          padding: 13,
          borderRadius: 9,
        }}
      >
        <span
          style={{ float: "right", transform: "rotate(" + v * 45 + "deg)" }}
        >
          +
        </span>
        <Wording sample="Delivery" room={150} size={14}>
          {children}
        </Wording>
        <span
          style={{
            display: "block",
            height: Math.max(0, 31 * v),
            overflow: "hidden",
            color: "#bbbcc4",
            fontSize: 12,
          }}
        >
          <span style={{ display: "block", paddingTop: 12 }}>
            Ships in two business days.
          </span>
        </span>
      </span>
      <span style={{ padding: 13, borderRadius: 9, background: "#303035" }}>
        Returns
      </span>
    </span>
  );
}
export function Stagger({ v, stagger }: Frame) {
  return (
    <>
      {sequence(5).map((i) => {
        const t = clamp(cascade(v, i, 4, 2, 0.24, stagger));
        return (
          <Tile
            key={i}
            index={i}
            style={{
              width: 38,
              height: 52,
              opacity: 0.36 + 0.64 * t,
              transform: offset(i * 43 - 86, 30 - 57 * t),
            }}
          />
        );
      })}
    </>
  );
}
export function Stack({ v }: Frame) {
  return (
    <>
      {sequence(4).map((i) => (
        <Tile
          key={i}
          index={i}
          style={{
            width: 82,
            height: 108,
            transform:
              offset((i - 1.5) * (46 - 40 * v), i * 4 - 6) +
              " rotate(" +
              (i - 1.5) * (1 - v) * 17 +
              "deg)",
          }}
        />
      ))}
    </>
  );
}
export function Cards({ v }: Frame) {
  return (
    <span style={horizontal}>
      {sequence(3).map((i) => (
        <Tile
          key={i}
          index={i + 2}
          style={{
            position: "relative",
            width: 64 + (i === 1 ? 78 : -39) * v,
            height: 113,
          }}
        />
      ))}
    </span>
  );
}
export function Masonry({ v }: Frame) {
  const pack = (n: number) => {
    const heights = sequence(n).map(() => -65);
    return sequence(8).map((i) => {
      const j = heights.indexOf(Math.min(...heights)),
        h = 31 + (i % 3) * 10,
        top = heights[j];
      heights[j] += h + 5;
      return [((j + 0.5) * 207) / n - 103, top + h / 2, 207 / n - 5, h];
    });
  };
  const target = pack(4);
  return (
    <>
      {pack(3).map((r, i) => {
        const [x, y, width, height] = r.map(
          (n, j) => n + (target[i][j] - n) * v,
        );
        return (
          <span
            key={i}
            style={{
              ...center,
              ...soft,
              borderRadius: 7,
              width,
              height,
              transform: offset(x, y),
              background: palette[i % 6],
            }}
          />
        );
      })}
    </>
  );
}
export function Reorder({ v }: Frame) {
  return (
    <>
      {["Strategy", "Research", "Design"].map((word, i) => (
        <span
          key={word}
          style={{
            ...pill,
            position: "absolute",
            background: palette[i],
            width: 172,
            height: 34,
            borderRadius: 8,
            fontSize: 13,
            transform: offset(
              i ? 0 : 27 * Math.sin(Math.PI * v),
              39 * (i - 1 + (i ? -1 : 2) * v),
            ),
            zIndex: i ? 0 : 1,
          }}
        >
          ⠿　{word}
        </span>
      ))}
    </>
  );
}
export function ViewTransition({ v }: Frame) {
  return (
    <>
      <span style={{ ...panel, opacity: 1 - v }}>
        <Lines />
      </span>
      <span style={{ ...panel, opacity: v, overflow: "hidden" }}>
        <Landscape />
      </span>
    </>
  );
}
export function Container({ v, children }: Frame) {
  return (
    <span
      style={{
        ...pill,
        width: 46 + 151 * v,
        minWidth: 0,
        height: 46 + 70 * v,
        borderRadius: 23 - 9 * v,
        background: "#d3f490",
        transform: offset(75 * (1 - v), 41 * (1 - v)),
      }}
    >
      {v > 0.6 ? (
        <Wording sample="New message" room={170}>
          {children}
        </Wording>
      ) : (
        "＋"
      )}
    </span>
  );
}
export function Filter({ v }: Frame) {
  return (
    <>
      {sequence(6).map((i) => (
        <Tile
          key={i}
          index={i}
          style={{
            width: 56,
            height: 53,
            transform:
              offset(
                ((i % 3) - 1) * 63 + (Math.floor(i / 2) - (i % 3)) * 63 * v,
                (Math.floor(i / 3) - 0.5) * 60 * (1 - v),
              ) +
              " scale(" +
              (i % 2 ? 1 - v : 1) +
              ")",
          }}
        />
      ))}
    </>
  );
}
export function Standard({ v }: Frame) {
  return (
    <span style={{ ...horizontal, width: 204 }}>
      <Tile
        index={3}
        style={{ position: "relative", width: 95 + 65 * v, height: 113 }}
      />
      <Tile index={1} style={{ position: "relative", flex: 1, height: 113 }} />
    </span>
  );
}
export function Parallax({ v, children }: Frame) {
  return (
    <>
      <span style={{ ...center, inset: "-6% -4%" }}>
        <Landscape shift={45 * v} />
      </span>
      <span
        style={{
          ...center,
          transform: offset(-9, -39 - 17 * v),
          font: "italic 44px/1 Georgia,serif",
          letterSpacing: "-.065em",
          color: "#fff9ed",
          textShadow: "0 2px 12px #482c412e",
        }}
      >
        <Wording sample="Altitude" room={290} size={44}>
          {children}
        </Wording>
      </span>
      <span
        style={{
          position: "absolute",
          bottom: 14,
          font: "9px monospace",
          letterSpacing: 2,
          color: "#fffc",
        }}
      >
        ↓ SCROLL
      </span>
    </>
  );
}
export function RevealTiles({ v, stagger }: Frame) {
  return (
    <>
      {[1, 2, 3].map((i) => {
        const a = clamp(cascade(v, i - 1, 2, 3, 1, stagger));
        return (
          <Tile
            key={i}
            index={i}
            style={{
              opacity: 0.22 + 0.78 * a,
              transform: offset((i - 2) * 71, 40 - 57 * a),
            }}
          />
        );
      })}
    </>
  );
}
export function Linked({ v }: Frame) {
  return (
    <Tile
      style={{ width: 98, height: 98, transform: "rotate(" + v * 360 + "deg)" }}
    />
  );
}
export function Sticky({ v }: Frame) {
  return (
    <span style={{ ...panel, width: 215, height: 132, overflow: "hidden" }}>
      {sequence(4).map((i) => (
        <React.Fragment key={i}>
          <span
            style={{
              ...center,
              width: 13,
              height: 46 + 27 * Math.sin(i + v * 6),
              bottom: 28,
              left: 16 + i * 19,
              background: palette[i],
              borderRadius: 5,
            }}
          />
          <span
            style={{
              ...center,
              width: 90,
              height: 60,
              background: "#ffffff13",
              transform: offset(50, (i - 3 * v) * 86),
              borderRadius: 8,
            }}
          >
            Part {i + 1}
          </span>
        </React.Fragment>
      ))}
    </span>
  );
}
export function Snap({ v }: Frame) {
  return (
    <span style={{ ...panel, overflow: "hidden" }}>
      {sequence(4).map((i) => (
        <Tile
          key={i}
          index={i}
          style={{
            width: 190,
            height: 114,
            transform: offset(0, (i - v * 3) * 118),
          }}
        />
      ))}
    </span>
  );
}
export function Horizontal({ v }: Frame) {
  return (
    <>
      {sequence(6).map((i) => (
        <Tile
          key={i}
          index={i}
          style={{
            width: 102,
            height: 124,
            transform: offset(i * 111 - 55 - 444 * v),
          }}
        />
      ))}
    </>
  );
}
export function Sequence({ v }: Frame) {
  const frame = Math.round(16 * v);
  return (
    <>
      <span
        style={{
          ...disc(109, "linear-gradient(155deg,#faf1e8,#9ea9c6)"),
          overflow: "hidden",
          boxShadow: "0 0 48px #c8d3ff42",
        }}
      >
        <span
          style={{
            ...disc(113, "#171a2b"),
            transform: offset(frame * 14 - 112),
          }}
        />
      </span>
      <span
        style={{ position: "absolute", bottom: 15, font: "10px monospace" }}
      >
        FRAME {frame.toString().padStart(2, "0")}
      </span>
    </>
  );
}
export function Velocity({ speed, v }: Frame) {
  return (
    <>
      {sequence(9).map((i) => (
        <span
          key={i}
          style={{
            ...center,
            ...heading,
            fontStyle: "italic",
            color: i % 2 ? pale : palette[1],
            transform:
              offset(0, i * 51 - 51 - v * 302) +
              " skewX(" +
              clamp(speed * 0.22, -38, 38) +
              "deg)",
          }}
        >
          Velocity
        </span>
      ))}
    </>
  );
}
export function Pin({ v }: Frame) {
  return (
    <>
      {sequence(7).map((i) => (
        <span
          key={i}
          style={{
            ...panel,
            width: 204,
            height: 62,
            transform: offset(0, i * 73 - 339 * v),
          }}
        />
      ))}
      <span
        style={{
          ...heading,
          fontSize: 27,
          transform: offset(
            0,
            Math.max(0, 55 - 185 * v) + Math.min(0, 130 - 185 * v),
          ),
        }}
      >
        Chapter 01
      </span>
    </>
  );
}
export function Depth({ v }: Frame) {
  return (
    <>
      {sequence(9).map((i) => (
        <span
          key={i}
          style={{
            ...center,
            width: 51,
            height: 34,
            border: "1px solid " + palette[i % 6],
            borderRadius: 5,
            transform: "scale(" + 1.56 ** (i - 4 + v * 3) + ")",
          }}
        />
      ))}
    </>
  );
}
export function Progress({ v }: Frame) {
  return (
    <span style={{ ...panel, overflow: "hidden", height: 140 }}>
      <span
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 100 * v + "%",
          background: palette[0],
          height: 5,
        }}
      />
      <span style={{ ...center, width: 190, height: 114, overflow: "hidden" }}>
        {sequence(7).map((i) => (
          <span
            key={i}
            style={{
              ...center,
              width: 190,
              transform: offset(0, i * 64 - 28 - 292 * v),
            }}
          >
            <Lines />
          </span>
        ))}
      </span>
    </span>
  );
}
export function Type({ v, p, children }: Frame) {
  const word = wording(children, "Motion");
  return (
    <span
      style={{
        ...heading,
        fontWeight: 580,
        fontSize: fit(children, 48, 270),
        letterSpacing: "-.065em",
      }}
    >
      {word.slice(0, Math.max(1, Math.floor(v * (word.length + 3) + 1)))}
      <span
        style={{
          display: "inline-block",
          verticalAlign: "-.1em",
          width: 3,
          marginLeft: 6,
          height: "1em",
          background: "#fe6a32",
          opacity: p > 0.65 && Math.floor(p * 13) % 2 ? 0.14 : 1,
        }}
      />
    </span>
  );
}
export function Scramble({ v, children }: Frame) {
  const word = wording(children, "Decode");
  return (
    <span
      style={{
        font: "bold 32px monospace",
        fontSize: fit(children, 32, 270),
        color: "#ccf68b",
      }}
    >
      {Array.from(word, (c, i) =>
        i < v * word.length
          ? c
          : "%$#A+?X8"[Math.abs(Math.floor(v * 31 + i)) % 8],
      ).join("")}
    </span>
  );
}
export function Letters({ v, stagger, children }: Frame) {
  const letters = Array.from(wording(children, "Stagger")),
    last = Math.max(1, letters.length - 1);
  return (
    <span style={{ ...heading, fontSize: fit(children, 42, 290) }}>
      {letters.map((c, i) => {
        const n = clamp(cascade(v, i, last, 2, 0.96 / last, stagger));
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              whiteSpace: "pre",
              opacity: 0.2 + 0.8 * n,
              transform: offset(0, 32 - 36 * n),
            }}
          >
            {c}
          </span>
        );
      })}
    </span>
  );
}
export function Words({ v, stagger, children }: Frame) {
  const words = wording(children, "Make it move.").split(" "),
    last = Math.max(1, words.length - 1);
  return (
    <span
      style={{ ...horizontal, ...heading, fontSize: fit(children, 28, 290) }}
    >
      {words.map((word, i) => (
        <span
          key={i}
          style={{
            filter:
              "blur(" +
              (1 - clamp(cascade(v, i, last, 3, 2 / last, stagger))) * 5 +
              "px)",
          }}
        >
          {word}
        </span>
      ))}
    </span>
  );
}
export function Mask({ v, children }: Frame) {
  return (
    <span
      style={{
        ...heading,
        fontSize: fit(children, 42, 290),
        height: 51,
        overflow: "hidden",
        borderBottom: "2px solid #ac8ffc",
      }}
    >
      <span style={{ display: "block", transform: offset(0, 45 * (1 - v)) }}>
        {wording(children, "Uncover")}
      </span>
    </span>
  );
}
export function Kinetic({ v, children }: Frame) {
  return (
    <span style={{ ...heading, fontSize: fit(children, 42, 290) }}>
      {Array.from(wording(children, "WAVES!"), (c, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            whiteSpace: "pre",
            transform: offset(0, 23 * Math.sin(tau * v + i)),
            color: palette[i % 6],
          }}
        >
          {c}
        </span>
      ))}
    </span>
  );
}
export function Variable({ v, children }: Frame) {
  return (
    <span
      style={{
        ...heading,
        fontFamily: "system-ui,sans-serif",
        fontWeight: clamp(100 + 800 * v, 100, 900),
        fontSize: fit(children, 45, 250),
        color: "#bda2ff",
      }}
    >
      {wording(children, "Weight")}
    </span>
  );
}
export function Textmorph({ t, k }: Frame) {
  return (
    <>
      {["Form", "Flow"].map((word, i) => (
        <span
          key={i}
          style={{
            ...heading,
            ...center,
            fontSize: 53,
            opacity: i ? t : 1 - t,
            filter: "blur(" + Math.abs(11 * k * Math.sin(t * Math.PI)) + "px)",
          }}
        >
          {word}
        </span>
      ))}
    </>
  );
}
export function Rotate({ v }: Frame) {
  return (
    <span style={{ ...center, width: 235, height: 48, overflow: "hidden" }}>
      {["Create", "Refine", "Repeat"].map((word, i) => (
        <span
          key={i}
          style={{
            ...center,
            ...heading,
            color: palette[i],
            transform: offset(0, (i - 2 * v) * 51),
          }}
        >
          {word}
        </span>
      ))}
    </span>
  );
}
export function Split({ v, children }: Frame) {
  return (
    <>
      {[0, 1].map((i) => (
        <span
          key={i}
          style={{
            ...center,
            ...heading,
            fontSize: fit(children, 56, 240),
            transform: offset((i ? 1 : -1) * 31 * v),
            clipPath: i ? "inset(50% 0 0 0)" : "inset(0 0 50% 0)",
          }}
        >
          {wording(children, "Slice")}
        </span>
      ))}
    </>
  );
}
export function Liquid({ v, children }: Frame) {
  return (
    <>
      {[0, 1].map((i) => (
        <span
          key={i}
          style={{
            ...heading,
            ...center,
            fontSize: fit(children, 72, 290),
            WebkitTextStroke: "1px #72dafe",
            color: i ? "#72dafe" : "transparent",
            clipPath: i
              ? "polygon(0% 100%, " +
                sequence(31)
                  .map(
                    (n) =>
                      (n * 100) / 30 +
                      "% " +
                      (87 - 78 * v + 6 * Math.sin(n * 0.45 + v * tau)) +
                      "%",
                  )
                  .join(",") +
                ",100% 100%)"
              : "none",
          }}
        >
          {wording(children, "Tide")}
        </span>
      ))}
    </>
  );
}
export function Write({ v }: Frame) {
  return (
    <svg width="202" height="99" viewBox="0 0 202 99" fill="none">
      <path
        stroke="#f8b462"
        strokeLinecap="round"
        strokeWidth="3"
        d="M4 72Q63 -6 43 49T52 53Q73 8 63 64Q76 37 79 54T102 42Q88 69 108 60T144 12Q129 26 122 57Q128 73 159 27Q125 103 198 46"
        pathLength="1"
        strokeDasharray="1"
        strokeDashoffset={1 - clamp(v)}
      />
      <path d="M19 87L181 70" stroke="#fff5" />
    </svg>
  );
}
export function Marquee({ v, children }: Frame) {
  // One cell, and the distance of one pass.
  const cell = typeof children === "string" ? 300 : 164;
  return (
    <span
      style={{
        ...heading,
        fontSize: fit(children, 30, 240),
        fontWeight: 850,
        color: "#caff84",
        transform: offset(-v * cell),
      }}
    >
      {sequence(6).map((i) => (
        <span key={i} style={{ width: cell, display: "inline-block" }}>
          {wording(children, "STUDIO")} ✳
        </span>
      ))}
    </span>
  );
}
export function Count({ v }: Frame) {
  return (
    <span style={{ ...heading, fontVariantNumeric: "tabular-nums" }}>
      {Math.round(v * 12345).toLocaleString("en-US")}
    </span>
  );
}
export function Tracking({ v, children }: Frame) {
  const gap = 105 / wording(children, "SPACE").length;
  return (
    <span
      style={{
        ...heading,
        fontSize: fit(children, 30, 150),
        letterSpacing: v * gap,
        paddingLeft: v * gap,
      }}
    >
      {wording(children, "SPACE")}
    </span>
  );
}
export function Layers({ v }: Frame) {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            ...center,
            width: 99,
            height: 99,
            borderRadius: 19,
            background: [
              "linear-gradient(145deg,#5437b6,#261664)",
              "linear-gradient(140deg,#b598ffdc,#5530c3bc)",
              "linear-gradient(140deg,#eddaffef,#ad90fbbe 56%,#835ae9dd)",
            ][i],
            border: "1.3px solid #e9e0ffb0",
            boxShadow:
              "inset 2px 2px 4px #fff6, inset -1px -1px 5px #fff5, 2px 3px 0 #9773ff,4px 5px 0 #6946d8,11px 16px 23px #1f0d6177",
            transform:
              offset(0, (1 - i) * (26 + 15 * v)) + " scaleY(.55) rotate(45deg)",
          }}
        >
          {i === 2 && (
            <span
              style={{
                fontSize: 48,
                lineHeight: 1,
                color: "#f7f0ff",
                filter: "drop-shadow(2px 4px 2px #4a00b155)",
              }}
            >
              ✳
            </span>
          )}
        </span>
      ))}
    </>
  );
}
export function Cardflip({ v }: Frame) {
  return (
    <span style={{ ...center, perspective: 510, width: 160, height: 110 }}>
      <span
        style={{
          ...center,
          inset: 0,
          transformStyle: "preserve-3d",
          transform: "rotateY(" + 180 * v + "deg)",
        }}
      >
        {["Front", "Back"].map((n, i) => (
          <span
            key={n}
            style={{
              ...panel,
              width: 161,
              height: 104,
              backfaceVisibility: "hidden",
              transform: "rotateY(" + 180 * i + "deg)",
              color: ink,
              background: palette[i + 1],
              font: "italic 25px Georgia",
            }}
          >
            {n}
          </span>
        ))}
      </span>
    </span>
  );
}
export function Book({ v }: Frame) {
  return (
    <span
      style={{
        ...center,
        width: 99,
        height: 131,
        background: pale,
        borderRadius: "2px 6px 6px 2px",
        transform: offset(49),
        perspective: 510,
      }}
    >
      <Lines color="#36343855" />
      <span
        style={{
          ...center,
          ...soft,
          inset: 0,
          transformOrigin: "left",
          transform: "rotateY(" + -168 * v + "deg)",
          background:
            "linear-gradient(90deg,#ad3420,#ee5a24 7%,#c94820 10%,#ff6736 12%)",
          borderRadius: "2px 6px 6px 2px",
          font: "italic 27px Georgia",
        }}
      >
        Atlas
      </span>
    </span>
  );
}
export function Page({ v }: Frame) {
  return (
    <span
      style={{ ...panel, background: pale, perspective: 510, borderRadius: 5 }}
    >
      <Lines color="#34353955" />
      <span
        style={{
          ...center,
          inset: "0 0 0 50%",
          background: "linear-gradient(90deg,#cfc3b7,#fff9e8 70%,#dfd4c7)",
          borderRadius: "0 3px 3px 0",
          transformOrigin: "left",
          transform:
            "rotateY(" +
            -180 * v +
            "deg) skewY(" +
            Math.sin(v * Math.PI) * 14 +
            "deg)",
          boxShadow: "0 4px 9px #0003",
        }}
      >
        ✷
      </span>
    </span>
  );
}
export function Shelf({ v }: Frame) {
  return (
    <span style={{ ...horizontal, perspective: 440, gap: 2 }}>
      {sequence(7).map((i) => (
        <span
          key={i}
          style={{
            ...soft,
            background: palette[i % 6],
            width: 22,
            height: 106,
            borderRadius: 2,
            color: ink,
            font: "10px monospace",
            writingMode: "vertical-rl",
          }}
        >
          VOL. 0{i + 1}
        </span>
      ))}
      <Tile
        index={3}
        style={{
          transformOrigin: "left",
          width: 87,
          height: 106,
          left: 73,
          transform: "rotateY(" + (-89 + 89 * v) + "deg)",
        }}
      />
    </span>
  );
}
export function Cover({ v }: Frame) {
  return (
    <>
      {sequence(5).map((i) => {
        const d = i - 1 - v * 2;
        return (
          <Tile
            key={i}
            index={i}
            style={{
              width: 82,
              height: 99,
              zIndex: 10 - Math.round(Math.abs(d) * 3),
              transform:
                "perspective(390px) " +
                offset(d * 62) +
                " translateZ(" +
                -Math.abs(d) * 56 +
                "px) rotateY(" +
                -clamp(d, -1, 1) * 51 +
                "deg)",
            }}
          />
        );
      })}
    </>
  );
}
export function Depthstack({ v }: Frame) {
  return (
    <>
      {sequence(4).map((i) => {
        const n = (i + v * 3) % 4;
        return (
          <Tile
            key={i}
            index={i}
            style={{
              width: 155,
              height: 86,
              transform:
                "perspective(420px) translate3d(0," +
                (n * 22 - 49) +
                "px," +
                (n - 3) * 71 +
                "px)",
              zIndex: Math.floor(n),
            }}
          />
        );
      })}
    </>
  );
}
export function Carousel({ v }: Frame) {
  return (
    <>
      {sequence(8).map((i) => {
        const a = (i / 8 + v) * tau;
        return (
          <Tile
            key={i}
            index={i}
            style={{
              height: 68,
              width: 53,
              zIndex: Math.round(10 + 9 * Math.cos(a)),
              transform:
                "perspective(390px) translate3d(" +
                101 * Math.sin(a) +
                "px," +
                30 * Math.cos(a) +
                "px," +
                85 * Math.cos(a) +
                "px)",
            }}
          />
        );
      })}
    </>
  );
}
export function Iso({ v }: Frame) {
  return (
    <span
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(3,39px)",
        gap: 3,
        transform: "rotateX(" + 60 * v + "deg) rotateZ(" + 45 * v + "deg)",
      }}
    >
      {sequence(9).map((i) => (
        <span
          key={i}
          style={{
            background: palette[i % 6],
            height: 39,
            borderRadius: 5,
            boxShadow: "3px 3px 0 #0009",
          }}
        />
      ))}
    </span>
  );
}
export function Mouse({ v, x, y }: Frame) {
  return (
    <svg
      width="250"
      height="150"
      viewBox="-125 -75 250 150"
      fill="none"
      stroke="#c8aeff"
    >
      {sequence(6).map((i) => (
        <rect
          key={i}
          x={(x * v * i) / 6 - 124 * (1 - i / 6)}
          y={(y * v * i) / 6 - 74 * (1 - i / 6)}
          width={248 * (1 - i / 6)}
          height={148 * (1 - i / 6)}
        />
      ))}
      {sequence(4).map((i) => (
        <path
          key={i}
          d={
            "M" +
            (i % 2 ? 124 : -124) +
            " " +
            (i > 1 ? 74 : -74) +
            " L" +
            x * v +
            " " +
            y * v
          }
        />
      ))}
    </svg>
  );
}
export function ObjectRotation({ v }: Frame) {
  return (
    <span
      style={{
        ...center,
        transformStyle: "preserve-3d",
        transform:
          "perspective(540px) rotateX(" +
          (v * 180 - 24) +
          "deg) rotateY(" +
          (v * 360 + 35) +
          "deg)",
      }}
    >
      {sequence(6).map((i) => (
        <span
          key={i}
          style={{
            ...center,
            width: 85,
            height: 85,
            border: "1px solid #fff6",
            background: "linear-gradient(145deg,#ffffff74,#0002)," + palette[i],
            transform:
              (i < 4
                ? "rotateY(" + i * 90 + "deg)"
                : "rotateX(" + (i === 4 ? 90 : -90) + "deg)") +
              " translateZ(42.5px)",
            color: ink,
            fontSize: 34,
          }}
        >
          ✳
        </span>
      ))}
    </span>
  );
}
export function Ripple({ x, y, v, t, children }: Frame) {
  return (
    <span
      style={{
        ...pill,
        position: "relative",
        overflow: "hidden",
        background: "#ab91ff",
      }}
    >
      <Wording sample="Tap me" room={210} pad={16}>
        {children}
      </Wording>
      <span
        style={{
          ...disc(260, "#fffb"),
          opacity: 1 - t,
          transform:
            offset(clamp(x, -59, 59), clamp(y, -19, 19)) + " scale(" + v + ")",
        }}
      />
    </span>
  );
}
export function Press({ v, children }: Frame) {
  return (
    <span
      style={{
        ...pill,
        minWidth: 76,
        height: 69,
        fontSize: 25,
        background: "linear-gradient(#fff,#e5e5df)",
        boxShadow:
          "inset 0 -2px 5px #0002,0 " +
          (12 - 10 * v) +
          "px #94928c,0 20px 20px #0007",
        borderRadius: 16,
        transform: offset(0, 10 * v - 6),
      }}
    >
      {children ?? "K"}
    </span>
  );
}
export function Border({ v, children }: Frame) {
  return (
    <span
      style={{ ...pill, position: "relative", color: pale, background: ink }}
    >
      <Wording sample="Focus" room={210} pad={16}>
        {children}
      </Wording>
      <span
        style={{
          ...center,
          inset: -2,
          background:
            "conic-gradient(from " +
            v * 360 +
            "deg, #9466ff, transparent 4%, transparent 60%, #ad76ff, #fef9ff)",
          borderRadius: 60,
          zIndex: -1,
        }}
      />
    </span>
  );
}
export function Fill({ v, children }: Frame) {
  return (
    <span style={{ ...pill, position: "relative", overflow: "hidden" }}>
      <span
        style={{
          ...disc(240, "#7ed7ff"),
          borderRadius: "43%",
          transform: offset(0, 145 - v * 54) + " rotate(" + 360 * v + "deg)",
        }}
      />
      <span style={{ position: "relative" }}>
        <Wording sample="Fill" room={210} pad={16}>
          {children}
        </Wording>
      </span>
    </span>
  );
}
export function Icon({ v }: Frame) {
  return (
    <span
      style={{
        ...disc(61, palette[1]),
        transform: "rotate(" + v * 45 + "deg)",
        color: ink,
        fontSize: 36,
      }}
    >
      ＋
    </span>
  );
}
export function Success({ v, children }: Frame) {
  return (
    <span
      style={{
        ...pill,
        minWidth: 0,
        width: 136 - 88 * v,
        height: 48,
        background: v > 0.5 ? "#c0ed8c" : pale,
      }}
    >
      {v > 0.5 ? "✓" : (children ?? "Submit")}
    </span>
  );
}
export function Loading({ v, children }: Frame) {
  return (
    <span style={pill}>
      {v < 0.08 ? (
        <Wording sample="Upload" room={210} pad={16}>
          {children}
        </Wording>
      ) : (
        <span
          style={{
            ...disc(23, "transparent"),
            border: "3px solid #1113",
            borderTopColor: ink,
            transform: "rotate(" + 1080 * v + "deg)",
          }}
        />
      )}
    </span>
  );
}
export function Toggle({ v }: Frame) {
  return (
    <span
      style={{
        ...center,
        ...soft,
        borderRadius: 55,
        width: 95,
        height: 52,
        background:
          "hsl(" + 145 * v + " " + (6 + 60 * v) + "% " + (26 + 20 * v) + "%)",
      }}
    >
      <span
        style={{
          ...disc(42, "linear-gradient(#fff,#e8e8e8)"),
          boxShadow: "0 2px 7px #0005",
          transform: offset(-21.5 + 43 * v),
        }}
      />
    </span>
  );
}
export function Check({ v }: Frame) {
  return (
    <svg width="63" height="63" viewBox="0 0 64 64">
      <circle cx="32" cy="32" r="31" fill="#a8f2a8" />
      <path
        d="M17 33L28 44L48 21"
        stroke={ink}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        pathLength="1"
        strokeDasharray="1"
        strokeDashoffset={1 - clamp(v)}
      />
    </svg>
  );
}
export function CopyFeedback({ v }: Frame) {
  return (
    <span style={pill}>
      {v > 0.5 ? (
        "✓ Copied"
      ) : (
        <>
          <span
            style={{
              border: "2px solid",
              borderRadius: 4,
              width: 13,
              height: 15,
              boxShadow: "-4px -4px 0 -1px #aaa",
            }}
          >
            {" "}
          </span>
          Copy
        </>
      )}
    </span>
  );
}
export function Confetti({ t, k }: Frame) {
  return (
    <>
      <span style={pill}>Celebrate</span>
      {sequence(47).map((i) => (
        <span
          key={i}
          style={{
            ...center,
            width: 6,
            height: 11,
            borderRadius: 2,
            background: palette[i % 6],
            opacity: 1 - t ** 5,
            transform:
              offset(
                (noise(i) - 0.5) * 255 * t * k,
                39 - 423 * t * (1 - t) * noise(i + 2) + 37 * t,
              ) +
              " rotate(" +
              t * i * 64 +
              "deg)",
          }}
        />
      ))}
    </>
  );
}
export function Like({ t, k }: Frame) {
  return (
    <>
      <span
        style={{
          font: "65px Georgia",
          color: t > 0.15 ? "#ff4e64" : pale,
          transform: "scale(" + (1 + 0.45 * k * Math.sin(t * Math.PI)) + ")",
        }}
      >
        ♥
      </span>
      {sequence(9).map((i) => (
        <span
          key={i}
          style={{
            ...center,
            width: 3,
            height: 17,
            background: "#ff6273",
            opacity: Math.sin(t * Math.PI),
            transform:
              "rotate(" + i * 40 + "deg) translateY(" + (36 + t * 31) + "px)",
          }}
        />
      ))}
    </>
  );
}
export function Bell({ v, t }: Frame) {
  return (
    <svg
      width="58"
      height="58"
      viewBox="0 0 48 48"
      style={{
        transformOrigin: "top",
        transform: "rotate(" + Math.sin(v * tau * 3) * 35 * (1 - t) + "deg)",
      }}
    >
      <path
        d="M7 35Q12 31 12 19A12 12 0 0 1 36 19Q36 31 41 35ZM19 38Q24 48 29 38"
        fill="#fbc456"
      />
      <circle cx="36" cy="9" r={6 * clamp(t)} fill="#ff4533" />
    </svg>
  );
}
export function Send({ v }: Frame) {
  return (
    <span
      style={{
        fontSize: 44,
        color: "#7fc7ff",
        transform:
          offset(-73 + 158 * v, 38 - 97 * v * v) +
          " rotate(" +
          (-8 - 49 * v) +
          "deg)",
      }}
    >
      ➤
    </span>
  );
}
export function Indicator({ v }: Frame) {
  return (
    <span style={{ ...horizontal, gap: 0, position: "relative" }}>
      {["Home", "Work", "About"].map((n) => (
        <span key={n} style={{ width: 72 }}>
          {n}
        </span>
      ))}
      <span
        style={{
          ...center,
          bottom: -11,
          background: palette[0],
          height: 3,
          width: 45,
          transform: offset(-72 + 144 * v),
        }}
      />
    </span>
  );
}
export function Tabs({ v }: Frame) {
  return (
    <span style={panel}>
      <span
        style={{
          ...center,
          width: 82,
          height: 29,
          background: "#7562da",
          borderRadius: 9,
          transform: offset(-44 + 88 * v, -32),
        }}
      />
      {["Grid", "List"].map((word, i) => (
        <span
          key={i}
          style={{ ...center, transform: offset(i * 88 - 44, -32) }}
        >
          {word}
        </span>
      ))}
      {sequence(3).map((i) => (
        <span
          key={i}
          style={{
            ...center,
            width: 48 + 110 * v,
            height: 49 - 37 * v,
            borderRadius: 6,
            background: "#eee",
            transform: offset((i - 1) * 55 * (1 - v), 19 + (i - 1) * 17 * v),
          }}
        />
      ))}
    </span>
  );
}
export function Burger({ v }: Frame) {
  return (
    <>
      {sequence(3).map((i) => (
        <span
          key={i}
          style={{
            ...center,
            width: i === 1 ? 43 * (1 - v) : 43,
            height: 3,
            background: pale,
            borderRadius: 4,
            transform:
              offset(0, (i - 1) * 13 * (1 - v)) +
              " rotate(" +
              (i - 1) * 45 * v +
              "deg)",
          }}
        />
      ))}
    </>
  );
}
export function Radial({ v }: Frame) {
  return (
    <>
      {sequence(6).map((i) => (
        <span
          key={i}
          style={{
            ...disc(34, palette[i]),
            color: ink,
            transform: offset(
              64 * v * Math.cos((i * tau) / 6),
              64 * v * Math.sin((i * tau) / 6),
            ),
          }}
        >
          {["✳", "↑", "□", "✦", "◎", "♥"][i]}
        </span>
      ))}
      <span
        style={{
          ...disc(48, "#34343b"),
          ...soft,
          fontSize: 22,
          transform: "rotate(" + 45 * v + "deg)",
        }}
      >
        ＋
      </span>
    </>
  );
}
export function Nav({ v }: Frame) {
  return (
    <span
      style={{ ...panel, width: 51 + 103 * v, height: 137, overflow: "hidden" }}
    >
      {["Home", "Inbox", "Profile"].map((word, i) => (
        <span
          key={word}
          style={{
            ...horizontal,
            position: "absolute",
            top: 19 + i * 40,
            left: 16,
            gap: 16,
          }}
        >
          <span style={{ ...disc(18, palette[i]), position: "relative" }} />
          {word}
        </span>
      ))}
    </span>
  );
}
export function Command({ v }: Frame) {
  return (
    <>
      <span style={{ ...panel, opacity: 1 - v * 0.7 }}>
        <Lines />
      </span>
      <span
        style={{
          ...panel,
          width: 212,
          height: 133,
          transform: "scale(" + v + ")",
          padding: 12,
          justifyItems: "start",
          fontSize: 13,
        }}
      >
        <span style={{ color: "#bbb" }}>⌕　Find a command</span>
        <span>New file　　　　⌘ N</span>
        <span>Settings　　　　⌘ ,</span>
      </span>
    </>
  );
}
export function Floating({ v }: Frame) {
  return (
    <span
      style={{
        ...horizontal,
        ...soft,
        height: 45,
        width: 240 - 72 * v,
        borderRadius: 5 + 18 * v,
        background: "#33343b",
        justifyContent: "space-evenly",
        transform: offset(0, 54 - 40 * v),
      }}
    >
      {["⌂", "✳", "✉", "◎"].map((s, i) => (
        <span key={i} style={{ fontSize: 20, color: palette[i] }}>
          {s}
        </span>
      ))}
    </span>
  );
}
export function Crumb({ v }: Frame) {
  return (
    <span style={{ ...center, width: 216, height: 50, overflow: "hidden" }}>
      {["Root  /", "Team  /", "Files  /", "Art"].map((s, i) => (
        <span
          key={i}
          style={{
            ...center,
            transform: offset((i - 1 - v) * 72),
            whiteSpace: "pre",
          }}
        >
          {s}
        </span>
      ))}
    </span>
  );
}
export function Dropdown({ v }: Frame) {
  return (
    <span
      style={{
        display: "grid",
        alignContent: "start",
        height: 139,
        gap: 5,
        width: 150,
      }}
    >
      <span style={{ ...pill, height: 36, borderRadius: 9 }}>Options　⌄</span>
      <span
        style={{
          display: "grid",
          background: "#34343a",
          height: 98 * v,
          borderRadius: 9,
          overflow: "hidden",
        }}
      >
        {["Share", "Edit", "Move"].map((s) => (
          <span key={s} style={{ lineHeight: "32px" }}>
            {s}
          </span>
        ))}
      </span>
    </span>
  );
}
export function Drawer({ v }: Frame) {
  return (
    <span style={{ ...panel, overflow: "hidden" }}>
      <Landscape />
      <span
        style={{ ...center, inset: 0, background: "#111", opacity: 0.6 * v }}
      />
      <span
        style={{
          ...center,
          height: "100%",
          width: 97,
          left: 0,
          background: "#24232a",
          transform: offset(-97 * (1 - v)),
        }}
      >
        <span>Home</span>
        <span>Docs</span>
        <span>Help</span>
      </span>
    </span>
  );
}
export function Custom({ v, x, y }: Frame) {
  return (
    <span
      style={{
        ...disc(39, "transparent"),
        transform: offset(x * v, y * v),
        border: "1.5px solid #f2fb9b",
      }}
    >
      <span style={{ width: 61, height: 1, background: pale }} />
      <span style={{ ...center, width: 1, height: 61, background: pale }} />
    </span>
  );
}
export function Trail({ t, k, x, y, trail }: Frame) {
  return (
    <>
      {sequence(18).map((i) => {
        const [a, b] = trail[i] ?? [x - i * 6, y + Math.sin(i / 3) * 24];
        return (
          <span
            key={i}
            style={{
              ...disc((19 - i) * k, palette[Math.floor(i / 3)]),
              opacity: 0.9 - i * 0.035,
              transform: offset(a * t, b * t),
            }}
          />
        );
      })}
      <Cursor x={x * t} y={y * t} />
    </>
  );
}
export function Distort({ v, x, y }: Frame) {
  return (
    <svg
      width="260"
      height="158"
      viewBox="-130 -79 260 158"
      fill="none"
      stroke="#83c6ff"
    >
      {sequence(15).map((i) => (
        <polyline
          key={i}
          points={sequence(57)
            .map((j) => {
              const l = j * 4.5 - 126,
                h = i * 10 - 70;
              return (
                l +
                "," +
                (h +
                  (h - y) *
                    v *
                    Math.exp(-((l - x) ** 2 + (h - y) ** 2) / 1700) *
                    2)
              );
            })
            .join(" ")}
        />
      ))}
    </svg>
  );
}
export function Field({ v, x, y }: Pick<Frame, "v" | "x" | "y">) {
  return (
    <svg width="272" height="170" viewBox="-136 -85 272 170">
      {sequence(153).map((i) => {
        const a = ((i % 17) - 8) * 14,
          b = (Math.floor(i / 17) - 4) * 15,
          r = Math.hypot(a - x, b - y),
          d = v * Math.exp(-r / 48) * 1.9;
        return (
          <circle
            key={i}
            r={2.4}
            cx={a + (x - a) * d}
            cy={b + (y - b) * d}
            fill={v < 0 ? "#ff8358" : "#b79aff"}
          />
        );
      })}
    </svg>
  );
}
export function Attract({ v, x, y }: Frame) {
  return <Field v={v} x={x} y={y} />;
}
export function Repel({ v, x, y }: Frame) {
  return <Field v={-v} x={x} y={y} />;
}
export function Scale({ x, y, v }: Frame) {
  return (
    <>
      <span style={pill}>View</span>
      <span
        style={{
          ...disc(
            19 + (Math.hypot(x, y) < 62 ? 56 : 8) * Math.abs(v),
            "transparent",
          ),
          border: "2px solid white",
          mixBlendMode: "difference",
          transform: offset(x * v, y * v),
        }}
      />
    </>
  );
}
export function CursorMask({ x, y, v, children }: Frame) {
  return (
    <>
      {[0, 1].map((i) => (
        <span
          key={i}
          style={{
            ...center,
            ...heading,
            fontSize: 55,
            color: i ? "#b7ff8c" : "#545457",
            clipPath: i
              ? "circle(41px at " +
                (50 + x * v * 0.43) +
                "% " +
                (50 + y * v) +
                "%)"
              : "none",
          }}
        >
          <Wording sample="Secret" room={290} size={55}>
            {children}
          </Wording>
        </span>
      ))}
    </>
  );
}
export function PreviewImage({ x, y, v }: Frame) {
  return (
    <>
      <span
        style={{
          display: "grid",
          gap: 8,
          font: "italic 28px Georgia",
          transform: offset(-52),
        }}
      >
        <span>Oslo</span>
        <span>Berlin</span>
        <span>Tokyo</span>
      </span>
      <span
        style={{
          ...panel,
          width: 107,
          height: 72,
          borderRadius: 8,
          overflow: "hidden",
          transform:
            offset(clamp(x * v + 42, -90, 90), clamp(y * v, -54, 54)) +
            " rotate(8deg)",
        }}
      >
        <Landscape shift={y * v} />
      </span>
    </>
  );
}
export function Glass({ v }: Frame) {
  return (
    <>
      <span
        style={{ ...ball(87, "#7764ff"), transform: offset(-57 + 95 * v, -31) }}
      />
      <span
        style={{ ...ball(80, "#ff5727"), transform: offset(50 - 83 * v, 31) }}
      />
      <span
        style={{
          ...panel,
          width: 173,
          height: 98,
          background: "linear-gradient(140deg,#ffffff45,#ffffff0c)",
          backdropFilter: "blur(14px)",
          border: "1px solid #ffffff7a",
          font: "italic 25px Georgia",
        }}
      >
        Frost
      </span>
    </>
  );
}
export function Skeuo({ v }: Frame) {
  return (
    <>
      {sequence(25).map((i) => (
        <span
          key={i}
          style={{
            ...center,
            width: 2,
            height: 8,
            background: i <= v * 24 ? "#fca75f" : "#555",
            transform: "rotate(" + (-144 + i * 12) + "deg) translateY(-64px)",
          }}
        />
      ))}
      <span
        style={{
          ...disc(102, "linear-gradient(135deg,#dadada,#3e3e41 50%,black)"),
          boxShadow: "0 8px 13px #0009",
        }}
      >
        <span
          style={{
            ...disc(93, "repeating-radial-gradient(#28292e,#393a3e 2px)"),
            transform: "rotate(" + (-144 + 288 * v) + "deg)",
          }}
        >
          <span
            style={{
              ...center,
              top: 6,
              width: 4,
              height: 18,
              borderRadius: 5,
              background: "#ff995e",
            }}
          />
        </span>
      </span>
    </>
  );
}
export function Neumo({ v }: Frame) {
  const n = 8 - 16 * v;
  return (
    <span
      style={{
        ...center,
        width: 192,
        height: 136,
        background: "#dcdfe6",
        borderRadius: 22,
      }}
    >
      <span
        style={{
          ...disc(74, "#dcdfe6"),
          fontSize: 23,
          color: "#4e5364",
          boxShadow:
            n +
            "px " +
            n +
            "px 14px #9fa3b7, " +
            -n +
            "px " +
            -n +
            "px 14px #fff",
        }}
      >
        ⏻
      </span>
    </span>
  );
}
export function Distortion({ v, k }: Frame) {
  return (
    <svg width="232" height="136" viewBox="0 0 232 136">
      {sequence(19).map((i) => (
        <polyline
          key={i}
          points={sequence(46)
            .map(
              (j) =>
                26 +
                i * 10 +
                16 * k * Math.sin((j / 45) * tau + v * tau + i * 0.27) +
                "," +
                j * 3,
            )
            .join(" ")}
          fill="none"
          stroke={palette[Math.floor(i / 4)]}
          strokeWidth="6"
        />
      ))}
    </svg>
  );
}
export function Noise({ v, k }: Frame) {
  const uid = React.useId().replace(/:/g, "");
  return (
    <svg width="206" height="141">
      <filter id={uid}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency={0.015 + 0.08 * Math.abs(v)}
          numOctaves="2"
        />
        <feDisplacementMap
          in="SourceGraphic"
          scale={46 * k}
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
      <g filter={"url(#" + uid + ")"}>
        <circle cx="104" cy="70" r="55" fill="#f76e36" />
        <circle cx="85" cy="72" r="36" fill="#f6c672" />
      </g>
    </svg>
  );
}
export function Mesh({ v }: Frame) {
  return (
    <span
      style={{
        ...center,
        inset: -130,
        background:
          sequence(4)
            .map(
              (i) =>
                "radial-gradient(ellipse at " +
                (50 + 20 * Math.cos(i * 2 + tau * v)) +
                "% " +
                (50 + 18 * Math.sin(i * 4 + tau * v)) +
                "%, " +
                palette[i] +
                " 0%, transparent 38%)",
            )
            .join(",") + ",#6847d8",
      }}
    />
  );
}
export function Grain({ v }: Frame) {
  const id = React.useId().replace(/:/g, "");
  return (
    <svg
      width="205"
      height="136"
      style={{
        borderRadius: 16,
        background: "linear-gradient(30deg,#6638d3,#f08b79)",
      }}
    >
      <filter id={id}>
        <feTurbulence
          baseFrequency=".8"
          seed={Math.floor(v * 65)}
          numOctaves="3"
          stitchTiles="stitch"
        />
      </filter>
      <rect width="100%" height="100%" filter={"url(#" + id + ")"} />
    </svg>
  );
}
export function Particles({ v, k }: Frame) {
  return (
    <svg width="250" height="155">
      {sequence(72).map((i) => {
        const u = (v + noise(i)) % 1;
        return (
          <circle
            key={i}
            cx={125 + (noise(i + 1) - 0.5) * 227 * k * u}
            cy={147 - 140 * u}
            r={3.2 * (1 - u)}
            fill={palette[i % 6]}
          />
        );
      })}
    </svg>
  );
}
export function Blob({ t, k }: Frame) {
  return (
    <span
      style={{
        ...center,
        width: 146,
        height: 146,
        background: "linear-gradient(135deg,#adffe6,#9a80ff 65%,#f793af)",
        clipPath:
          "polygon(" +
          sequence(123)
            .map((i) => {
              const a = (tau * i) / 123,
                r =
                  35 +
                  8 * k * Math.sin(3 * a + t * tau) +
                  5 * Math.cos(5 * a - t * tau);
              return 50 + r * Math.cos(a) + "% " + (50 + r * Math.sin(a)) + "%";
            })
            .join(",") +
          ")",
      }}
    />
  );
}
export function Rgb({ v, k, children }: Frame) {
  return (
    <>
      {["#f00", "#0f0", "#00f"].map((color, i) => (
        <span
          key={color}
          style={{
            ...center,
            ...heading,
            fontSize: fit(children, 61, 270),
            color,
            mixBlendMode: "screen",
            transform: offset((i - 1) * k * (7 + 6 * Math.sin(tau * v))),
          }}
        >
          {wording(children, "RGB")}
        </span>
      ))}
    </>
  );
}
export function Glitch({ v, k, children }: Frame) {
  return (
    <>
      {sequence(13).map((i) => (
        <span
          key={i}
          style={{
            ...center,
            ...heading,
            color: i % 3 ? pale : palette[0],
            fontSize: fit(children, 51, 250),
            clipPath: "inset(" + i * 7.69 + "% 0 " + (12 - i) * 7.69 + "% 0)",
            transform: offset(
              noise(i + v) > 0.7 ? 28 * Math.sin(i + v * tau) * k : 0,
            ),
          }}
        >
          {wording(children, "GLITCH")}
        </span>
      ))}
    </>
  );
}
export function Shader({ v }: Frame) {
  const id = React.useId().replace(/:/g, "");
  return (
    <svg
      width="207"
      height="132"
      style={{ background: "#8965fc", borderRadius: 12 }}
    >
      <filter id={id} x="-30%" width="160%">
        <feTurbulence baseFrequency=".18" type="fractalNoise" numOctaves="2" />
        <feDisplacementMap in="SourceGraphic" xChannelSelector="R" scale="91" />
      </filter>
      <rect
        x="-58"
        y="-55"
        width={Math.max(1, 37 + 279 * v)}
        height="240"
        fill="#cefe71"
        filter={"url(#" + id + ")"}
      />
    </svg>
  );
}
export function Reflection({ v }: Frame) {
  return (
    <span
      style={{
        ...panel,
        background: "linear-gradient(125deg,#777981,#d5d7e2,#7e8289)",
        overflow: "hidden",
        color: ink,
        font: "italic 26px Georgia",
      }}
    >
      Metal
      <span
        style={{
          ...center,
          width: 65,
          height: 224,
          background: "linear-gradient(90deg,transparent,#fff9,transparent)",
          transform: offset(274 * v - 137) + " rotate(22deg)",
        }}
      />
    </span>
  );
}
export function Cloth({ v, k }: Frame) {
  const points = sequence(144).map((i) => [
    (i % 16) * 10 + 17,
    Math.floor(i / 16) * 10 + 22,
    0,
    0,
  ]);
  for (let step = 0; step < 24; step++) {
    points.forEach((b, i) => {
      if (i < 16) return;
      b[2] =
        b[2] * 0.93 +
        0.42 * k * Math.sin(v * tau + b[0] * 0.044 + step * 0.084);
      b[3] = b[3] * 0.91 + 0.24;
      b[0] += b[2];
      b[1] += b[3];
    });
    for (let pass = 0; pass < 3; pass++)
      points.forEach((b, i) => {
        if (i < 16) return;
        for (const n of i % 16 ? [i - 16, i - 1] : [i - 16]) {
          const d = points[n],
            x = d[0] - b[0],
            y = d[1] - b[1],
            r = (1 - 10 / (Math.hypot(x, y) || 1)) * (n < 16 ? 1 : 0.5);
          b[0] += x * r;
          b[1] += y * r;
          if (n >= 16) {
            d[0] -= x * r;
            d[1] -= y * r;
          }
        }
      });
  }
  return (
    <svg width="190" height="164" fill="none" stroke="#a098fb">
      {sequence(25).map((i) => (
        <polyline
          key={i}
          stroke={i < 9 ? "#b4a3ff" : "#7be5fb"}
          strokeWidth={i < 9 ? 3 : 1}
          points={points
            .filter((_, n) =>
              i < 9 ? Math.floor(n / 16) === i : n % 16 === i - 9,
            )
            .map((b) => b.slice(0, 2).join(","))
            .join(" ")}
        />
      ))}
    </svg>
  );
}
export function Skeleton({ v }: Frame) {
  return (
    <span style={{ display: "grid", gap: 13 }}>
      {[178, 147, 164].map((width) => (
        <span
          key={width}
          style={{
            height: 17,
            width,
            borderRadius: 6,
            background:
              "linear-gradient(105deg,#37383f 30%,#77787f 50%,#37383f 70%) " +
              (100 - 100 * v) +
              "% / 300% 100%",
          }}
        />
      ))}
    </span>
  );
}
export function Spinner({ v }: Frame) {
  return (
    <svg width="84" height="84">
      <circle
        cx="42"
        cy="42"
        r="35"
        stroke="#b697ff"
        fill="none"
        strokeLinecap="round"
        strokeWidth="7"
        pathLength="1"
        strokeDasharray={0.46 + 0.39 * Math.sin(tau * v) + " 1"}
        strokeDashoffset={-2 * v}
      />
    </svg>
  );
}
export function Dots({ v }: Frame) {
  return (
    <span
      style={{
        ...horizontal,
        ...soft,
        background: "#37373c",
        padding: "17px 24px",
        borderRadius: "22px 22px 22px 4px",
      }}
    >
      {sequence(3).map((i) => (
        <span
          key={i}
          style={{
            ...disc(13, pale),
            position: "relative",
            transform: offset(0, 7 * Math.sin(tau * v - i)),
          }}
        />
      ))}
    </span>
  );
}
export function Ring({ v }: Frame) {
  return (
    <>
      <svg width="110" height="110">
        {[0, 1].map((i) => (
          <circle
            key={i}
            cx="55"
            cy="55"
            r="49"
            fill="none"
            stroke={i ? "#adffc2" : "#393940"}
            strokeWidth="8"
            strokeLinecap="round"
            transform="rotate(-90 55 55)"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={i ? 1 - clamp(v) : 0}
          />
        ))}
      </svg>
      <span style={{ ...center, fontSize: 19 }}>
        {Math.round(clamp(v) * 100)}%
      </span>
    </>
  );
}
export function Steps({ v }: Frame) {
  return (
    <span
      style={{
        width: 186,
        height: 4,
        background: "linear-gradient(to right,#a4f9bd " + 100 * v + "%,#444 0)",
        ...center,
      }}
    >
      {sequence(4).map((i) => (
        <span
          key={i}
          style={{
            ...disc(29, i <= v * 3 ? "#a4f9bd" : "#494950"),
            color: i <= v * 3 ? ink : pale,
            transform: offset(i * 62 - 93),
          }}
        >
          {i + 1}
        </span>
      ))}
    </span>
  );
}
export function Toast({ t, k, children }: Frame) {
  return (
    <>
      <span style={{ ...panel, opacity: 0.45 }}>
        <Lines />
      </span>
      <span
        style={{
          ...pill,
          width: 177,
          position: "absolute",
          borderRadius: 12,
          transform: offset(
            0,
            119 - 111 * k * clamp(3 * Math.sin(t * Math.PI)),
          ),
        }}
      >
        <Wording sample="✓  Changes saved" room={155}>
          {children}
        </Wording>
      </span>
    </>
  );
}
export function ErrorShake({ v, t }: Frame) {
  return (
    <span
      style={{
        ...panel,
        width: 194,
        height: 46,
        borderRadius: 9,
        borderColor: "#ff6868",
        color: "#ff8686",
        transform: offset(22 * Math.sin(v * tau * 5) * (1 - t)),
      }}
    >
      Invalid email
    </span>
  );
}
export function Sweep({ v }: Frame) {
  return (
    <span
      style={{
        ...disc(
          132,
          "repeating-radial-gradient(transparent 0 20px,#8df2ad66 21px 22px),conic-gradient(from " +
            360 * v +
            "deg,transparent 68%,#8df2ad99)",
        ),
      }}
    >
      {sequence(4).map((i) => (
        <span
          key={i}
          style={{
            ...disc(6, "#acffd0"),
            transform: offset(44 * Math.cos(i * 2), 43 * Math.sin(i * 3.5)),
          }}
        />
      ))}
    </span>
  );
}
export function Equalizer({ v }: Frame) {
  return (
    <span style={{ ...horizontal, gap: 4 }}>
      {sequence(24).map((i) => (
        <span
          key={i}
          style={{
            width: 5,
            height:
              12 + 89 * Math.abs(Math.sin(tau * v + i * 0.42) * Math.cos(i)),
            background: "linear-gradient(#fad2f5,#9a75ff)",
            borderRadius: 6,
          }}
        />
      ))}
    </span>
  );
}
export function Swipe({ v, children }: Frame) {
  return (
    <span
      style={{
        ...pill,
        minWidth: 207,
        borderRadius: 11,
        background: "#f15548",
        color: pale,
        justifyContent: "end",
        paddingRight: 16,
        boxSizing: "border-box",
      }}
    >
      Delete
      <span
        style={{
          ...pill,
          width: 207,
          borderRadius: 11,
          position: "absolute",
          left: 0,
          transform: offset(-87 * v),
        }}
      >
        <Wording sample="Message" room={185}>
          {children}
        </Wording>
      </span>
    </span>
  );
}
export function Pull({ v }: Frame) {
  return (
    <>
      <span
        style={{
          ...disc(26, "transparent"),
          border: "3px solid #a084ff",
          borderTopColor: "transparent",
          top: 27,
          transform: "rotate(" + 360 * v + "deg)",
        }}
      />
      <span style={{ ...panel, transform: offset(0, 64 * v) }}>
        <Lines />
      </span>
    </>
  );
}
export function Sheet({ v }: Frame) {
  return (
    <span style={{ ...panel, overflow: "hidden" }}>
      <Landscape />
      <span style={{ ...panel, transform: offset(0, 83 - 82 * v) }}>
        <span
          style={{
            position: "absolute",
            top: 11,
            width: 35,
            height: 4,
            background: "#fff7",
            borderRadius: 3,
          }}
        />
        Places
      </span>
    </span>
  );
}
export function SliderImage({ v }: Frame) {
  return (
    <span style={{ ...panel, overflow: "hidden", width: 202, height: 124 }}>
      <Landscape />
      <span
        style={{
          ...center,
          inset: 0,
          clipPath: "inset(0 " + (100 - 100 * v) + "% 0 0)",
          filter: "grayscale(1)",
        }}
      >
        <Landscape />
      </span>
      <span
        style={{
          ...center,
          width: 2,
          height: 124,
          background: pale,
          transform: offset(202 * v - 101),
        }}
      >
        <span style={{ ...disc(25, pale), color: ink }}>↔</span>
      </span>
    </span>
  );
}
export function Peel({ v }: Frame) {
  return (
    <span
      style={{
        ...disc(118, "#fac34c"),
        overflow: "hidden",
        color: ink,
        fontSize: 55,
      }}
    >
      ✦
      <span
        style={{
          ...center,
          width: 173,
          height: 136,
          background: "linear-gradient(#fff,#dfc69e 23%,#171718 24%)",
          boxShadow: "0 -4px 9px #0003",
          transform: offset(99 - 51 * v, 99 - 51 * v) + " rotate(-45deg)",
        }}
      />
    </span>
  );
}
export function Drag({ v }: Frame) {
  return (
    <>
      <span
        style={{
          ...center,
          border: "2px dashed " + (v > 0.8 ? "#aefa95" : "#888"),
          width: 78,
          height: 78,
          borderRadius: 12,
          transform: offset(60),
        }}
      />
      <Tile
        index={1}
        style={{
          height: 64,
          transform:
            offset(120 * v - 60, -25 * Math.sin(v * Math.PI)) +
            " rotate(" +
            Math.sin(v * Math.PI) * 12 +
            "deg)",
        }}
      />
    </>
  );
}
export function Unlock({ v }: Frame) {
  return (
    <span style={{ ...pill, width: 186, background: "#39393c", color: pale }}>
      {v > 0.88 ? "Open" : "Slide →"}
      <span
        style={{
          ...disc(39, "#d9fd88"),
          transform: offset(139 * v - 69),
          color: ink,
        }}
      >
        →
      </span>
    </span>
  );
}
export function Resize({ v }: Frame) {
  return (
    <span
      style={{
        ...center,
        left: 73,
        top: 39,
        width: 86 + 92 * v,
        height: 57 + 52 * v,
        background: "#a967fe40",
        border: "1px solid #af83ff",
      }}
    >
      <span
        style={{
          position: "absolute",
          height: 11,
          width: 11,
          right: -6,
          bottom: -6,
          background: pale,
        }}
      />
    </span>
  );
}
export function Bars({ v }: Frame) {
  return (
    <span
      style={{
        ...horizontal,
        height: 125,
        alignItems: "end",
        borderBottom: "1px solid #fff5",
      }}
    >
      {sequence(7).map((i) => (
        <span
          key={i}
          style={{
            width: 21,
            height: 3 + (43 + 73 * noise(i)) * v,
            background: palette[i % 6],
            borderRadius: "4px 4px 0 0",
          }}
        />
      ))}
    </span>
  );
}
export function Line({ v }: Frame) {
  return (
    <svg width="217" height="131" fill="none">
      <path d="M5 6V122H211" stroke="#fff4" />
      <path
        d="M6 117Q39 39 70 68T137 45T210 9"
        stroke="#bcf49a"
        strokeWidth="4"
        pathLength="1"
        strokeDasharray="1"
        strokeDashoffset={1 - v}
      />
    </svg>
  );
}
export function Pie({ v }: Frame) {
  return (
    <span
      style={{
        ...disc(
          123,
          "conic-gradient(" +
            palette
              .slice(0, 4)
              .map(
                (c, i) =>
                  c +
                  " " +
                  i * 25 +
                  "% " +
                  (i * 25 + 25 * clamp(v)) +
                  "%, #363639 0 " +
                  (i + 1) * 25 +
                  "%",
              )
              .join(",") +
            ")",
        ),
      }}
    />
  );
}
export function Scatter({ v }: Frame) {
  return (
    <svg width="237" height="144">
      {sequence(63).map((i) => (
        <circle
          key={i}
          cx={
            118 +
            188 * (noise(i) - 0.5) * (1 - 0.8 * v) +
            v * 72 * ((i % 3) - 1)
          }
          cy={
            72 +
            122 * (noise(i + 4) - 0.5) * (1 - 0.65 * v) +
            29 * v * Math.cos((i % 3) * 3)
          }
          r="4"
          fill={palette[i % 3]}
        />
      ))}
    </svg>
  );
}
export function Tree({ v }: Frame) {
  return (
    <svg width="220" height="147" viewBox="-110 -74 220 148">
      {sequence(3).map((i) => {
        const x = (i - 1) * 73 * v;
        return (
          <g key={i} fill={palette[i]} stroke={palette[i]} strokeWidth="2">
            <path
              d={
                "M0 -54L" +
                x +
                " 0l" +
                v * 19 +
                " " +
                v * 52 +
                "m" +
                -38 * v +
                " 0L" +
                x +
                " 0"
              }
              fill="none"
            />
            <circle cx={x} r="9" />
            {[-1, 1].map((j) => (
              <circle key={j} cx={x + j * 19 * v} cy={v * 52} r="6" />
            ))}
          </g>
        );
      })}
      <circle cy="-54" r="11" fill={pale} />
    </svg>
  );
}
export function Gauge({ v }: Frame) {
  return (
    <svg width="175" height="100">
      <path
        d="M12 88A75 75 0 0 1 162 88"
        stroke="#afa0ff"
        strokeWidth="12"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M87 88H22"
        stroke={pale}
        strokeWidth="4"
        transform={"rotate(" + 180 * v + " 87 88)"}
      />
      <circle cx="87" cy="88" r="8" fill={pale} />
    </svg>
  );
}
export function Heat({ v, stagger }: Frame) {
  return (
    <span
      style={{ display: "grid", gridTemplateColumns: "repeat(8,14px)", gap: 4 }}
    >
      {sequence(64).map((i) => (
        <span
          key={i}
          style={{
            height: 14,
            background: "#acfe96",
            opacity:
              0.14 +
              0.85 *
                clamp(
                  cascade(v, (i % 8) + Math.floor(i / 8), 14, 17, 1, stagger),
                ) *
                noise(i),
            borderRadius: 3,
          }}
        />
      ))}
    </span>
  );
}
export function Donut({ v }: Frame) {
  return (
    <svg width="176" height="169" viewBox="-88 -84 176 169">
      {sequence(4).map((i) => (
        <circle
          key={i}
          r="45"
          fill="none"
          stroke={palette[i]}
          strokeWidth="22"
          pathLength="4"
          strokeDasharray=".97 4"
          transform={
            i
              ? "rotate(" + 90 * i + ")"
              : "translate(" + 19 * v + " " + 19 * v + ")"
          }
        />
      ))}
    </svg>
  );
}
export function Network({ v }: Frame) {
  return (
    <svg width="220" height="144" viewBox="-110 -72 220 144">
      {[-1, 0, 1].map((i) => (
        <g key={i}>
          <path d={"M-98 0L0 " + 55 * i + "L98 0"} stroke="#ddd5" fill="none" />
          <circle cy={55 * i} r="5" fill={pale} />
          <circle
            cx={-98 + 196 * v}
            cy={55 * i * (1 - Math.abs(2 * v - 1))}
            r="6"
            fill={palette[i + 1]}
          />
        </g>
      ))}
    </svg>
  );
}
export function Liss({ v }: Frame) {
  return (
    <svg width="200" height="150" viewBox="-100 -75 200 150">
      <circle r="4" fill="#83dfff" />
      <polyline
        points={sequence(271)
          .map(
            (i) =>
              88 * Math.sin((i / 270) * tau * v * 3) +
              "," +
              66 * Math.sin((i / 270) * tau * v * 2),
          )
          .join(" ")}
        stroke="#83dfff"
        strokeWidth="3"
        fill="none"
      />
    </svg>
  );
}
export function Mandala({ v }: Frame) {
  return (
    <>
      {sequence(12).map((i) => (
        <span
          key={i}
          style={{
            ...center,
            width: 26,
            height: 66,
            border: "1.5px solid #f7bb63",
            borderRadius: "50%",
            transform:
              "rotate(" +
              30 * i +
              "deg) translateY(32px) rotate(" +
              360 * v +
              "deg)",
          }}
        />
      ))}
    </>
  );
}
export function Spiral({ v }: Frame) {
  return (
    <svg width="160" height="160" viewBox="-80 -80 160 160">
      <circle r="4" fill="#ff865b" />
      <polyline
        points={sequence(301)
          .map(
            (i) =>
              i * v * 0.224 * Math.cos((i * v * tau) / 60) +
              "," +
              i * v * 0.224 * Math.sin((i * v * tau) / 60),
          )
          .join(" ")}
        fill="none"
        stroke="#ff865b"
        strokeWidth="4"
      />
    </svg>
  );
}
export function Moire({ v }: Frame) {
  return (
    <>
      {[0, 1].map((i) => (
        <span
          key={i}
          style={{
            ...center,
            width: 169,
            height: 110,
            background:
              "repeating-linear-gradient(90deg,#ac97ff 0 1px,transparent 1px 4px)",
            transform: "rotate(" + i * v * 27 + "deg)",
          }}
        />
      ))}
    </>
  );
}
export function Tooltip({ x, p, v }: Frame) {
  const active = p ? Math.round(clamp(x / 48 + 1.5, 0, 3)) : 1;
  const left = (active - 1.5) * 48;
  return (
    <>
      {["B", "I", "↗", "✎"].map((icon, i) => (
        <span
          key={icon}
          style={{
            ...center,
            ...soft,
            width: 40,
            height: 40,
            borderRadius: 11,
            background: p && i === active ? "#5a5a66" : "#35353c",
            font: (i === 1 ? "italic " : "") + "700 17px Georgia,serif",
            transform: offset((i - 1.5) * 48, 26),
          }}
        >
          {icon}
        </span>
      ))}
      <span
        style={{
          ...center,
          height: 30,
          padding: "0 11px",
          borderRadius: 8,
          background: pale,
          color: ink,
          fontSize: 13,
          fontWeight: 600,
          whiteSpace: "nowrap",
          transformOrigin: "center bottom",
          opacity: v,
          transform:
            offset(left, -18 + 7 * (1 - v)) + " scale(" + (0.9 + 0.1 * v) + ")",
        }}
      >
        {["Bold", "Italic", "Add link", "Comment"][active]}
        <span
          style={{
            position: "absolute",
            bottom: -4,
            width: 9,
            height: 9,
            borderRadius: 2,
            background: pale,
            transform: "rotate(45deg)",
          }}
        />
      </span>
      {p === 0 && <Cursor x={-10} y={42} />}
    </>
  );
}
export function Context({ x, y, v }: Frame) {
  const up = y > 0;
  const back = x > 26;
  return (
    <>
      <span style={{ ...panel, width: 292, height: 164 }}>
        <Lines />
      </span>
      <span
        style={{
          ...center,
          ...soft,
          alignContent: "center",
          justifyItems: "start",
          left: 160 + x - (back ? 118 : 0),
          top: 95 + y - (up ? 110 : 0),
          width: 118,
          height: 110,
          padding: "0 13px",
          gap: 8,
          borderRadius: 11,
          background: "#f4f1e8",
          color: ink,
          fontSize: 13,
          transformOrigin:
            (back ? "right " : "left ") + (up ? "bottom" : "top"),
          opacity: v,
          transform: "scale(" + (0.86 + 0.14 * v) + ")",
        }}
      >
        <span>Open</span>
        <span>Duplicate</span>
        <span>Rename</span>
        <span style={{ color: "#d0342c" }}>Delete</span>
      </span>
    </>
  );
}
export function Dialog({ v, children }: Frame) {
  return (
    <>
      <span style={{ ...panel, width: 292, height: 164 }}>
        <Lines />
      </span>
      <span
        style={{
          ...center,
          inset: 0,
          background: "#08080a",
          opacity: 0.62 * v,
        }}
      />
      <span
        style={{
          ...center,
          ...soft,
          alignContent: "center",
          width: 212,
          height: 116,
          gap: 7,
          borderRadius: 16,
          background: "#f4f1e8",
          color: ink,
          opacity: v,
          transform:
            offset(0, 10 * (1 - v)) + " scale(" + (0.94 + 0.06 * v) + ")",
        }}
      >
        <span style={{ fontWeight: 700 }}>
          <Wording sample="Delete project?" room={185} size={14}>
            {children}
          </Wording>
        </span>
        <span style={{ fontSize: 12, color: "#5d5b63" }}>
          This cannot be undone.
        </span>
        <span style={{ ...horizontal, marginTop: 5, fontSize: 12 }}>
          {["Cancel", "Delete"].map((label, i) => (
            <span
              key={label}
              style={{
                padding: "7px 14px",
                borderRadius: 8,
                background: i ? "#d0342c" : "#dedacd",
                color: i ? "white" : ink,
              }}
            >
              {label}
            </span>
          ))}
        </span>
      </span>
    </>
  );
}
export function Label({ v, children }: Frame) {
  return (
    <span
      style={{
        ...center,
        justifyItems: "start",
        width: 218,
        height: 52,
        borderRadius: 11,
        background: "#1c1c20",
      }}
    >
      {[0, 1].map((i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 11,
            border: i ? "2px solid #ba9aff" : "1px solid #ffffff4d",
            opacity: i ? v : 1,
          }}
        />
      ))}
      <span
        style={{
          position: "absolute",
          left: 16,
          fontSize: 15,
          color: "#a9a9b2",
          opacity: clamp(2 * v - 1),
        }}
      >
        <span style={{ color: "#ba9aff", marginRight: 1 }}>|</span>
        you@example.com
      </span>
      <span
        style={{
          position: "absolute",
          left: 11,
          padding: "0 5px",
          fontSize: 16,
          background: "#1c1c20",
          transformOrigin: "left center",
          transform: offset(0, -26 * v) + " scale(" + (1 - 0.25 * v) + ")",
        }}
      >
        <Wording sample="Email" room={190} size={16}>
          {children}
        </Wording>
      </span>
    </span>
  );
}
export function Code({ v, stagger }: Frame) {
  const items = Array.from("482915", (digit, i) => ({
    digit,
    n: clamp(cascade(v, i, 5, 4, 0.55, stagger)),
  }));
  const next = items.findIndex(({ n }) => n < 1);
  return (
    <span style={horizontal}>
      {items.map(({ digit, n }, i) => (
        <span
          key={i}
          style={{
            ...center,
            position: "relative",
            width: 34,
            height: 46,
            borderRadius: 9,
            background: "#26262b",
            boxShadow:
              "inset 0 0 0 " +
              (next < 0
                ? "2px #a4f9bd"
                : i === next && v > 0
                  ? "2px #ba9aff"
                  : "1px #ffffff40"),
            fontSize: 22,
            fontWeight: 650,
          }}
        >
          <span
            style={{
              opacity: n,
              transform:
                offset(0, 12 * (1 - n)) + " scale(" + (0.6 + 0.4 * n) + ")",
            }}
          >
            {digit}
          </span>
        </span>
      ))}
    </span>
  );
}
export function Hold({ v, p, children }: Frame) {
  const done = p === 1;
  return (
    <span
      style={{
        ...pill,
        position: "relative",
        width: 176,
        height: 52,
        overflow: "hidden",
        background: "#3a2224",
        color: "#ffb3ab",
        transform: "scale(" + (done ? 1 : 1 - 0.04 * clamp(8 * v)) + ")",
      }}
    >
      <Wording sample="Hold to delete" room={150}>
        {children}
      </Wording>
      <span
        style={{
          ...center,
          inset: 0,
          background: "#e5483d",
          color: "white",
          clipPath: "inset(0 " + 100 * (1 - clamp(v)) + "% 0 0)",
        }}
      >
        {done ? (
          "✓  Deleted"
        ) : (
          <Wording sample="Hold to delete" room={150}>
            {children}
          </Wording>
        )}
      </span>
    </span>
  );
}
export function Push({ v }: Frame) {
  return (
    <span style={{ ...panel, width: 214, height: 134, overflow: "hidden" }}>
      <span
        style={{
          ...center,
          inset: 0,
          gap: 8,
          alignContent: "center",
          background: "#2a2a30",
          transform: offset(-60 * v),
        }}
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            style={{
              ...horizontal,
              justifyContent: "space-between",
              width: 178,
              height: 30,
              padding: "0 11px",
              borderRadius: 8,
              background: "#ffffff12",
              fontSize: 12,
            }}
          >
            {["Coast", "Valley", "Summit"][i]}
            <span>›</span>
          </span>
        ))}
      </span>
      <span
        style={{ ...center, inset: 0, background: "#000", opacity: 0.45 * v }}
      />
      <span
        style={{
          ...center,
          inset: 0,
          overflow: "hidden",
          boxShadow: "-8px 0 24px #0008",
          transform: offset(214 * (1 - v)),
        }}
      >
        <Landscape />
        <span style={{ position: "absolute", left: 12, top: 10, fontSize: 12 }}>
          ‹ Coast
        </span>
      </span>
    </span>
  );
}
export function Circle({ x, y, v }: Frame) {
  const cx = clamp(x, -120, 120),
    cy = clamp(y, -72, 72);
  return (
    <span style={{ ...panel, width: 240, height: 144, overflow: "hidden" }}>
      {["#f4f1e8", "#1d1a2c"].map((background, i) => (
        <span
          key={background}
          style={{
            ...center,
            inset: 0,
            gap: 9,
            alignContent: "center",
            background,
            color: i ? pale : ink,
            clipPath: i
              ? "circle(" +
                v * Math.hypot(120 + Math.abs(cx), 72 + Math.abs(cy)) +
                "px at " +
                (120 + cx) +
                "px " +
                (72 + cy) +
                "px)"
              : "none",
          }}
        >
          <span style={{ fontSize: 34, lineHeight: 1 }}>{i ? "☾" : "☀"}</span>
          <span style={{ fontWeight: 700 }}>
            {i ? "Good night" : "Good morning"}
          </span>
          <Lines color={i ? "#ffffff38" : "#0000002b"} />
        </span>
      ))}
    </span>
  );
}
export function Through({ v }: Frame) {
  const leave = clamp(v / 0.35),
    enter = clamp((v - 0.35) / 0.65);
  return (
    <span style={{ ...panel, width: 214, height: 134, overflow: "hidden" }}>
      <span style={{ ...center, inset: 0, opacity: 1 - leave }}>
        <Lines />
      </span>
      <span
        style={{
          ...center,
          inset: 14,
          borderRadius: 9,
          overflow: "hidden",
          opacity: enter,
          transform: "scale(" + (0.92 + 0.08 * enter) + ")",
        }}
      >
        <Landscape />
      </span>
    </span>
  );
}
export function Ticker({ v, stagger }: Frame) {
  return (
    <span
      style={{
        ...heading,
        ...horizontal,
        gap: 0,
        height: 60,
        fontSize: 52,
        lineHeight: "60px",
        letterSpacing: "-.03em",
        fontVariantNumeric: "tabular-nums",
        overflow: "hidden",
        maskImage: "linear-gradient(transparent,#000 22%,#000 78%,transparent)",
      }}
    >
      {[
        [2, 17],
        [0, 13],
        [4, 19],
        [8, 21],
      ].map(([from, to], i) => (
        <React.Fragment key={i}>
          {i === 1 && <span>,</span>}
          <span
            style={{
              display: "block",
              height: 60,
              transform: offset(
                0,
                -60 *
                  (from +
                    (to - from) *
                      clamp(cascade(v, 3 - i, 3, 1.45, 0.15, stagger))),
              ),
            }}
          >
            {sequence(23).map((n) => (
              <span key={n} style={{ display: "block" }}>
                {n % 10}
              </span>
            ))}
          </span>
        </React.Fragment>
      ))}
    </span>
  );
}
export function Sortable({ t }: Frame) {
  const place = 3 * t,
    lift = 2 * Math.abs(place - Math.round(place));
  return (
    <>
      {["Strategy", "Research", "Design", "Launch"].map((word, i) => {
        const passed = clamp(3 * (place - i) + 2);
        return (
          <span
            key={word}
            style={{
              ...pill,
              position: "absolute",
              justifyContent: "flex-start",
              width: 190,
              height: 34,
              padding: "0 13px",
              borderRadius: 9,
              fontSize: 13,
              background: i ? "#393940" : palette[0],
              color: i ? pale : ink,
              zIndex: i ? 0 : 1,
              transform: i
                ? offset(
                    0,
                    40 * i - 60 - 40 * passed * passed * (3 - 2 * passed),
                  )
                : offset(0, 120 * t - 60) + " scale(" + (1 + 0.05 * lift) + ")",
            }}
          >
            ⠿　{word}
          </span>
        );
      })}
    </>
  );
}
export function Insert({ v }: Frame) {
  return (
    <>
      {["New task", "Write brief", "Review copy", "Ship it"].map((word, i) => (
        <span
          key={word}
          style={{
            ...pill,
            position: "absolute",
            justifyContent: "flex-start",
            width: 190,
            height: 34,
            padding: "0 13px",
            borderRadius: 9,
            fontSize: 13,
            background: i ? "#393940" : palette[4],
            color: i ? pale : ink,
            opacity: i ? 1 : clamp(1.6 * v - 0.6),
            transform: i
              ? offset(0, 38 * (i - 2) + 19 * v)
              : offset(0, -57 + 12 * (1 - v)) +
                " scale(" +
                (0.9 + 0.1 * v) +
                ")",
          }}
        >
          {i ? "○" : "＋"}　{word}
        </span>
      ))}
    </>
  );
}
export function Stream({ v, stagger, children }: Frame) {
  const words = wording(
      children,
      "Good motion explains what changed, where it went and what comes next.",
    ).split(" "),
    last = Math.max(1, words.length - 1);
  const answer = clamp((v - 0.32) / 0.66);
  return (
    <span
      style={{
        position: "relative",
        width: 236,
        height: 96,
        textAlign: "left",
      }}
    >
      <span
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          fontSize: 17,
          fontWeight: 600,
          color: "transparent",
          backgroundImage:
            "linear-gradient(100deg,#7b7b86 35%,#fff 50%,#7b7b86 65%)",
          backgroundSize: "250% 100%",
          backgroundPosition: 100 - 100 * clamp(v / 0.32) + "% 0",
          backgroundClip: "text",
          WebkitBackgroundClip: "text",
          opacity: 1 - clamp((v - 0.28) / 0.06),
        }}
      >
        Thinking…
      </span>
      <span style={{ display: "block", fontSize: 17, lineHeight: 1.45 }}>
        {words.map((word, i) => {
          const n = clamp(cascade(answer, i, last, 5, 4 / last, stagger));
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                marginRight: 5,
                opacity: n,
                filter: "blur(" + 4 * (1 - n) + "px)",
              }}
            >
              {word}
            </span>
          );
        })}
      </span>
    </span>
  );
}
export const star = sequence(120).map((i) => {
  const corner = (k: number) => {
    const r = k % 2 ? 27 : 62,
      a = (k * tau) / 10;
    return [r * Math.sin(a), -r * Math.cos(a)];
  };
  const from = corner(Math.floor(i / 12)),
    to = corner(Math.floor(i / 12) + 1);
  return from.map((n, j) => n + ((to[j] - n) * (i % 12)) / 12);
});
export const heart = sequence(120).map((i) => {
  const a = (i * tau) / 120;
  return [
    59 * Math.sin(a) ** 3,
    -3.7 *
      (13 * Math.cos(a) -
        5 * Math.cos(2 * a) -
        2 * Math.cos(3 * a) -
        Math.cos(4 * a)),
  ];
});
export function Shape({ v }: Frame) {
  return (
    <svg width="150" height="150" viewBox="-75 -75 150 150">
      {[palette[5], "#ff4e64"].map((fill, i) => (
        <path
          key={fill}
          fill={fill}
          stroke={fill}
          strokeWidth="7"
          strokeLinejoin="round"
          opacity={i ? clamp(v) : 1}
          d={
            "M" +
            star
              .map((from, n) =>
                from
                  .map((a, j) => (a + (heart[n][j] - a) * v).toFixed(2))
                  .join(" "),
              )
              .join("L") +
            "Z"
          }
        />
      ))}
    </svg>
  );
}
