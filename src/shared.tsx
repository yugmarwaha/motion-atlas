import { useState, useEffect } from "react";
import { ease } from "./effects/runtime";
import { Effect } from "./effects";
import { Sparkles, Check, Link2, AlertCircle } from "lucide-react";
import { type Item, items } from "./catalog";
export const defaults = {
  duration: 1200,
  easing: "Ease in-out",
  intensity: 100,
  curve: [0.2, 0.8, 0.4, 1],
  stiffness: 150,
  damping: 12,
  mass: 1,
};
export type Settings = typeof defaults;
export function initial(item: Item) {
  return {
    ...defaults,
    duration:
      item.trigger === "Auto" ? 2200 : item.trigger === "Hover" ? 360 : 700,
  };
}
export function stored<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}
export function useStore<T>(key: string, def: T) {
  const [state, set] = useState<T>(() => stored(key, def));
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Storage can be blocked or full. Keep the value for this visit only.
    }
  }, [state, key]);
  return [state, set] as const;
}
export const byId = (id: string) => items.find((i) => i.id === id) ?? items[0];
export function promptFor(i: Item, o: Settings) {
  const k = o.intensity / 100;
  const px = (n: number) => +(n * k).toFixed(2) + "px";
  const details: Record<string, string> = {
    books:
      "Arrange seven upright spines at 24px intervals. Offset neighbors by " +
      px(14) +
      " each away from the active spine, lift it by an additional " +
      px(16) +
      " and add " +
      (6 * k).toFixed(1) +
      "° of rotation.",
    magnet:
      "Translate a 146×50px pill by " +
      (45 * k).toFixed(1) +
      "% of the horizontal and " +
      (50 * k).toFixed(1) +
      "% of the vertical pointer offset from center.",
    layers:
      "Project three 99px rounded squares at 45° with vertical scale 0.55. Increase their vertical spacing from 26px by " +
      px(15) +
      ".",
    dock:
      "Weight five icons by a Gaussian falloff with a 40px radius. Peak scale is " +
      (1 + 0.55 * k).toFixed(2) +
      ".",
    cardflip:
      "Rotate the face up to " +
      180 * k +
      "° and swap content halfway through.",
    ripple:
      "Clip a fading wave to a 126×44px pill and expand it to a radius of " +
      px(130) +
      ".",
    toggle: "Move the 42px thumb " + px(43) + " across a 95px rounded track.",
    parallax:
      "Sample six mountain contours at offsets of " +
      [1, 2, 3, 4, 5, 6].map((n) => px(25.2 * n)).join(", ") +
      ".",
    stagger:
      "Animate five tiles upward by " +
      px(57) +
      " each. Offset the starts by 12% of the total duration.",
    spring: "Display the displacement curve and track it with a moving dot.",
    curtain:
      "Clip a landscape to a 182×114px frame. Retract its cover upward from the bottom.",
    type: "Type Motion in bold 48px type beside a blinking orange caret.",
  };
  return (
    "Implement " +
    i.name +
    " (" +
    i.aliases +
    "). " +
    i.info +
    ". " +
    (details[i.id] ? details[i.id] + " " : "") +
    "Trigger on " +
    ({
      Hover: "pointer entry, tracking the pointer and reversing on leave",
      Click: "click or keyboard activation",
      Scroll: "local scrolling, mapping 450px to progress",
      Drag: "pointer drag with touch support",
      Auto: "automatic playback, repeating with a 650ms hold",
    }[i.trigger] ?? i.trigger) +
    ". Use " +
    o.duration +
    "ms per full transition with " +
    o.easing +
    (o.easing === "Custom"
      ? " cubic-bezier(" + o.curve.join(", ") + ")"
      : o.easing === "Spring"
        ? " stiffness " +
          o.stiffness +
          ", damping " +
          o.damping +
          ", mass " +
          o.mass
        : "") +
    " easing and " +
    o.intensity +
    "% intensity. Preserve hit targets and respect prefers-reduced-motion."
  );
}
export function Preview({
  item,
  options,
  time,
  blind = false,
}: {
  item: Item;
  options?: Settings;
  time?: number;
  blind?: boolean;
  large?: boolean;
}) {
  return (
    <Effect
      item={item}
      settings={options ?? initial(item)}
      progress={time}
      className="pattern"
      label={blind ? "Guess this motion" : item.name + " preview"}
      style={{
        position: "absolute",
        inset: 0,
        height: "100%",
        aspectRatio: "auto",
      }}
    />
  );
}
export function Slider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  unit = "",
  change,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  change: (v: number) => void;
}) {
  return (
    <label className="slider">
      {label}
      <output>
        {+value.toFixed(2)}
        {unit}
      </output>
      <input
        type="range"
        {...{ min, max, step, value }}
        onChange={(e) => change(+e.target.value)}
      />
    </label>
  );
}
export function Controls({
  o,
  set,
}: {
  o: Settings;
  set: (s: Settings) => void;
}) {
  return (
    <>
      <Slider
        label="Duration"
        min={100}
        max={4000}
        step={10}
        value={o.duration}
        change={(duration) => set({ ...o, duration })}
        unit="ms"
      />
      <label>
        Easing
        <select
          value={o.easing}
          onChange={(e) => set({ ...o, easing: e.target.value })}
        >
          {["Linear", "Ease out", "Ease in-out", "Spring", "Custom"].map(
            (n) => (
              <option key={n}>{n}</option>
            ),
          )}
        </select>
      </label>
      {o.easing === "Spring" &&
        (["stiffness", "damping", "mass"] as const).map((n, i) => (
          <Slider
            key={n}
            label={n}
            value={o[n]}
            min={[10, 1, 0.1][i]}
            max={[500, 60, 5][i]}
            step={i === 2 ? 0.1 : 1}
            change={(v) => set({ ...o, [n]: v })}
          />
        ))}
      {o.easing === "Custom" && <Curve o={o} set={set} />}
      <Slider
        label="Intensity"
        min={25}
        max={125}
        value={o.intensity}
        change={(intensity) => set({ ...o, intensity })}
        unit="%"
      />
    </>
  );
}
function Curve({ o, set }: { o: Settings; set: (s: Settings) => void }) {
  const [x, y, a, b] = o.curve;
  return (
    <svg className="curve" viewBox="-10 -36 220 172">
      <path
        d={`M0 100 L${200 * x} ${100 - y * 100} M200 0 L${a * 200} ${100 - b * 100}`}
        stroke="#999"
      />
      <path
        d={`M0 100 C${x * 200} ${100 - y * 100} ${a * 200} ${100 - b * 100} 200 0`}
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
      {[0, 2].map((n) => (
        <circle
          key={n}
          r="8"
          cx={o.curve[n] * 200}
          cy={100 - o.curve[n + 1] * 100}
          fill="var(--accent)"
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const u = new DOMPoint(e.clientX, e.clientY).matrixTransform(
                e.currentTarget.getScreenCTM()!.inverse(),
              ),
              curve = [...o.curve];
            curve[n] = +Math.min(1, Math.max(0, u.x / 200)).toFixed(2);
            curve[n + 1] = +Math.min(
              1.25,
              Math.max(-0.25, 1 - u.y / 100),
            ).toFixed(2);
            set({ ...o, curve });
          }}
        />
      ))}
    </svg>
  );
}
export function Graph({ o, p }: { o: Settings; p: number }) {
  const y = (u: number) => 76 - 54 * ease(u, o);
  return (
    <svg viewBox="0 0 250 96" className="graph">
      <path
        stroke="currentColor"
        fill="none"
        strokeWidth="2"
        d={Array.from(
          { length: 101 },
          (_, i) => (i ? "L" : "M") + (5 + 2.4 * i) + " " + y(i / 100),
        ).join(" ")}
      />
      <circle cx={5 + p * 240} cy={y(p)} r="5" fill="var(--accent)" />
    </svg>
  );
}
export function Copy({
  value,
  label,
  quickFor,
}: {
  value: string;
  label: string;
  quickFor?: string;
}) {
  const [status, setStatus] = useState("");
  const Icon =
    status === "Copied"
      ? Check
      : status
        ? AlertCircle
        : label === "Share link"
          ? Link2
          : Sparkles;
  return (
    <button
      type="button"
      className={
        quickFor
          ? "icon quick"
          : label === "Share link"
            ? "share"
            : "copy-prompt"
      }
      aria-label={quickFor ? "Copy AI prompt for " + quickFor : label}
      title={status || label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setStatus("Copied");
        } catch {
          setStatus("Copy failed");
        }
        setTimeout(() => setStatus(""), 1600);
      }}
    >
      <Icon aria-hidden="true" />
      <span
        aria-live="polite"
        className={quickFor ? "visually-hidden" : undefined}
      >
        {status || label}
      </span>
    </button>
  );
}
