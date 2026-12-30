import { createContext, useContext, useId, useState } from "react";
import { ease } from "./effects/timing";
import { useContent, worded } from "./content";
import { Effect } from "./effects";
import { Picture } from "./effects/art";
import {
  Sparkles,
  Check,
  Link2,
  AlertCircle,
  Layers,
  ChevronDown,
  CodeXml,
} from "lucide-react";
import { type Item, items } from "./catalog";
import { curves, nameOf } from "./curves";
import { timingControls } from "./effects/spec";
import { initial, type Settings } from "./settings";
import { stacks, type Stack } from "./stacks";
export { defaults, initial, type Settings } from "./settings";
export { timingControls } from "./effects/spec";
export { useStore } from "./store";
export const byId = (id: string) => items.find((i) => i.id === id) ?? items[0];
export function Preview({
  item,
  options,
  time,
  blind = false,
  reduced,
}: {
  item: Item;
  options?: Settings;
  time?: number;
  blind?: boolean;
  reduced?: boolean;
  large?: boolean;
}) {
  const { text, picture } = useContent();
  return (
    <Picture value={picture}>
      <Effect
        item={item}
        settings={options ?? initial(item)}
        progress={time}
        reducedMotion={reduced}
        className="pattern"
        label={blind ? "Guess this motion" : item.name + " preview"}
        style={{
          position: "absolute",
          inset: 0,
          height: "100%",
          aspectRatio: "auto",
        }}
      >
        {(worded.has(item.id) && text.trim()) || undefined}
      </Effect>
    </Picture>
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
  // Without an explicit target the label would name the output, not the input.
  const id = useId();
  return (
    <label className="slider" htmlFor={id}>
      {label}
      <output>
        {+value.toFixed(2)}
        {unit}
      </output>
      <input
        id={id}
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
  item,
  exits = true,
}: {
  o: Settings;
  set: (s: Settings) => void;
  item?: Item;
  exits?: boolean;
}) {
  const uses = item && timingControls(item);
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
          value={nameOf(o) ?? o.easing}
          onChange={(e) =>
            set({
              ...o,
              ...(curves.find((c) => c.name === e.target.value && c.settings)
                ?.settings ?? { easing: e.target.value }),
            })
          }
        >
          {["Linear", "Ease out", "Ease in-out", "Spring", "Custom"].map(
            (n) => (
              <option key={n}>{n}</option>
            ),
          )}
          {[...new Set(curves.map((c) => c.group))].map((group) => {
            const own = curves.filter(
              (c) => c.group === group && c.settings && c.name !== "Linear",
            );
            return (
              !!own.length && (
                <optgroup key={group} label={group}>
                  {own.map((c) => (
                    <option key={c.name}>{c.name}</option>
                  ))}
                </optgroup>
              )
            );
          })}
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
      {uses?.exit && exits && o.easing !== "Spring" && (
        <Slider
          label="Exit duration"
          min={50}
          max={4000}
          step={10}
          value={o.exit || o.duration}
          change={(exit) => set({ ...o, exit: exit === o.duration ? 0 : exit })}
          unit="ms"
        />
      )}
      {uses?.delay && (
        <Slider
          label="Delay"
          max={2000}
          step={10}
          value={o.delay}
          change={(delay) => set({ ...o, delay })}
          unit="ms"
        />
      )}
      {uses?.stagger && (
        <Slider
          label="Stagger"
          max={300}
          step={5}
          value={o.stagger}
          change={(stagger) => set({ ...o, stagger })}
          unit="%"
        />
      )}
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
    <svg className="curve" viewBox="-10 -70 220 240">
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
              1.6,
              Math.max(-0.6, 1 - u.y / 100),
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
  plain = false,
}: {
  value: string;
  label: string;
  quickFor?: string;
  plain?: boolean;
}) {
  const [status, setStatus] = useState("");
  const Icon =
    status === "Copied"
      ? Check
      : status
        ? AlertCircle
        : label === "Share link"
          ? Link2
          : ["Copy embed", "Copy HTML", "Copy code"].includes(label)
            ? CodeXml
            : Sparkles;
  return (
    <button
      type="button"
      className={
        quickFor
          ? "icon quick"
          : label === "Copy AI prompt"
            ? "copy-prompt"
            : "share"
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
      {(!plain || status) && <Icon aria-hidden="true" />}
      <span
        aria-live="polite"
        className={quickFor ? "visually-hidden" : undefined}
      >
        {status || (plain ? label.replace("Copy ", "") : label)}
      </span>
    </button>
  );
}

export const StackContext = createContext<{
  stack: Stack;
  choose: (stack: Stack) => void;
}>({ stack: stacks[0], choose: () => {} });
export function StackPicker() {
  const { stack, choose } = useContext(StackContext);
  return (
    <label className="sort stack">
      <Layers />
      {stack}
      <ChevronDown />
      <select
        aria-label="Stack for AI prompts"
        value={stack}
        onChange={(e) => choose(e.target.value as Stack)}
      >
        {stacks.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
    </label>
  );
}
