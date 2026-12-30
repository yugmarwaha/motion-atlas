import { useContext, useState, useRef, useEffect } from "react";
import { gsap } from "gsap";
import { Pause, Play, RotateCcw, ArrowUp, ArrowDown } from "lucide-react";
import { items } from "./catalog";
import {
  Controls,
  Slider,
  Preview,
  Copy,
  StackContext,
  StackPicker,
  Graph,
  defaults,
  byId,
  timingControls,
  useStore,
  type Settings,
} from "./shared";
import { ease, clamp, playtime } from "./effects/timing";
import { syncPath } from "./router";
import { readTracks, writeTracks } from "./routes";
import { readSettings } from "./settings";
import { stackBrief } from "./stacks";
export function useClock(duration: number) {
  const [time, seek] = useState<number>(),
    [slow, rate] = useState(false),
    [playing, start] = useState(false);
  const ref = useRef<gsap.core.Tween | null>(null);
  const stop = () => {
    ref.current?.kill();
    start(false);
  };
  const reset = () => {
    stop();
    seek(undefined);
  };
  const play = (from = 0, to = 1, length = duration) => {
    stop();
    start(true);
    seek(from);
    const position = { p: from };
    ref.current = gsap
      .to(position, {
        p: to,
        duration: (length * Math.abs(to - from)) / 1000,
        ease: "none",
        onUpdate: () => seek(position.p),
        onComplete: () => start(false),
      })
      .timeScale(slow ? 0.25 : 1);
  };
  useEffect(
    () => () => {
      ref.current?.kill();
    },
    [],
  );
  return {
    time,
    slow,
    playing,
    play,
    reset,
    stop,
    seek: (p: number) => {
      stop();
      seek(p);
    },
    rate: () => {
      ref.current?.timeScale(slow ? 1 : 0.25);
      rate(!slow);
    },
  };
}
export function Transport({
  clock: c,
}: {
  clock: ReturnType<typeof useClock>;
}) {
  return (
    <div className="transport">
      <button
        aria-label={c.playing ? "Pause" : "Play"}
        onClick={() =>
          c.playing ? c.stop() : c.play(c.time === 1 ? 0 : c.time)
        }
      >
        {c.playing ? <Pause /> : <Play />}
      </button>
      <input
        aria-label="Frame"
        type="range"
        min="0"
        max="1"
        step=".001"
        value={c.time ?? 0}
        onChange={(e) => c.seek(+e.target.value)}
      />
      <button onClick={c.rate}>{c.slow ? "0.25×" : "1×"}</button>
      <button
        aria-label="Live interaction"
        title="Return to interactive mode"
        onClick={c.reset}
      >
        <RotateCcw />
      </button>
    </div>
  );
}
export function Compare() {
  const [tracks, update] = useState(() => {
    const plain = ["Linear", "Ease in-out", "Spring"].map((easing) => ({
      id: "books",
      o: { ...defaults, easing },
    }));
    const linked = readTracks(new URL(location.href)) ?? [];
    return plain.map((track, i) => linked[i] ?? track);
  });
  const path = writeTracks(tracks),
    [original] = useState(path);
  useEffect(() => {
    if (path !== original) syncPath(path);
  }, [path, original]);
  const waits = tracks.map((t) =>
    timingControls(byId(t.id)).delay ? t.o.delay : 0,
  );
  const total = Math.max(...tracks.map((t, i) => waits[i] + playtime(t.o))),
    clock = useClock(total);
  return (
    <>
      <Transport clock={clock} />
      <div className="row">
        <Copy label="Share link" value={location.origin + path} />
      </div>
      <div className="compare">
        {tracks.map(({ o, id }, i) => {
          let p = clamp(((clock.time ?? 0) * total - waits[i]) / playtime(o));
          function set(v: Settings, item = id) {
            update(tracks.map((l, j) => (i === j ? { id: item, o: v } : l)));
          }
          return (
            <div className="track" key={i}>
              <select
                aria-label="Effect"
                value={id}
                onChange={(e) => set(o, e.target.value)}
              >
                {items.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.name}
                  </option>
                ))}
              </select>
              <div className="canvas">
                <Preview item={byId(id)} time={p} options={o} />
              </div>
              <Graph p={p} o={o} />
              <Controls o={o} set={set} item={byId(id)} exits={false} />
            </div>
          );
        })}
      </div>
      <p>
        Each graph plots eased progress against local time. Playback uses a
        shared clock.
      </p>
    </>
  );
}
const names = [
  "Sibling displacement",
  "Vertical lift",
  "3D rotation",
  "Dynamic shadow",
  "Scale",
];
const setupTracks = names.map((name, i) => ({
  ...defaults,
  name,
  duration: [640, 610, 780, 610, 500][i],
  delay: i === 2 ? 350 : 0,
  amount: [48, 35, 68, 25, 108][i],
  enabled: i !== 4,
}));
type Setup = {
  tracks: typeof setupTracks;
  object: string;
  origin: string;
  depth: number;
  spring: boolean;
  trigger: string;
};
const objects = ["Book", "Card", "Button"];
const origins = ["center", "left", "right", "top", "bottom"];
function writeSetup(setup: Setup) {
  return "/laboratory?setup=" + encodeURIComponent(JSON.stringify(setup));
}
function readSetup(url: URL): Setup | undefined {
  try {
    const raw = JSON.parse(url.searchParams.get("setup") ?? "") as Setup;
    const tracks = raw.tracks.map((t) => {
      // The Laboratory has its own, longer delays.
      const o = readSettings({ ...t, delay: 0 }),
        within = (n: number, max: number) =>
          Number.isFinite(n) && n >= 0 && n <= max;
      if (!o || !within(t.delay, 60000) || !within(t.amount, 180))
        throw Error("Out of range");
      return {
        ...o,
        name: t.name,
        delay: t.delay,
        amount: t.amount,
        enabled: !!t.enabled,
      };
    });
    if (
      tracks.length === names.length &&
      names.every((name) => tracks.some((t) => t.name === name)) &&
      objects.includes(raw.object) &&
      origins.includes(raw.origin) &&
      ["Hover", "Click"].includes(raw.trigger) &&
      raw.depth >= 200 &&
      raw.depth <= 1600
    )
      return { ...raw, spring: !!raw.spring, tracks };
  } catch {
    return;
  }
}
/** Saved in the browser, unless a shared link supplies the value. */
function useSetup<T>(key: string, fallback: T, linked?: T) {
  const saved = useStore(key, fallback),
    visit = useState(linked ?? fallback);
  return linked === undefined ? saved : visit;
}
export function Lab() {
  const { stack } = useContext(StackContext);
  const [linked] = useState(() => readSetup(new URL(location.href)));
  const [tracks, set] = useSetup("lab-tracks", setupTracks, linked?.tracks),
    [active, select] = useState(names[0]),
    [object, choose] = useSetup("lab-object", "Book", linked?.object),
    [origin, pivot] = useSetup("lab-origin", "center", linked?.origin),
    [depth, perspective] = useSetup("lab-depth", 700, linked?.depth),
    [spring, bounce] = useSetup("lab-spring", true, linked?.spring),
    [trigger, mode] = useSetup("lab-trigger", "Hover", linked?.trigger),
    // Set while hovering or clicking drives the clock. It records where each
    // track was, so interrupting a run continues from there. The transport
    // always shows the plain forward timeline.
    [run, begin] = useState<{ back: boolean; held: number[] }>();
  const idx = tracks.findIndex((t) => t.name === active),
    current = tracks[idx],
    enabled = tracks.filter((t) => t.enabled);
  const timing = (t: typeof current, back: boolean) =>
      back ? { ...t, easing: "Spring" } : t,
    length = (back: boolean) =>
      Math.max(1, ...enabled.map((t) => playtime(timing(t, back)) + t.delay));
  const back = !!run?.back && spring,
    total = length(back),
    clock = useClock(total),
    p = clock.time ?? 0;
  useEffect(() => {
    if (!clock.playing && (p === 0 || p === 1)) begin(undefined);
  }, [clock.playing, p]);
  const transport: typeof clock = {
    ...clock,
    play: (from, to) => {
      begin(undefined);
      clock.play(from, to, length(false));
    },
    seek: (n) => {
      begin(undefined);
      clock.seek(n);
    },
    reset: () => {
      begin(undefined);
      clock.reset();
    },
  };
  const edit = (delta: Partial<typeof current>) =>
    set(tracks.map((t) => (t === current ? { ...t, ...delta } : t)));
  const move = (dir: number) => {
    const list = tracks.slice();
    list.splice(idx, 1);
    list.splice(idx + dir, 0, current);
    set(list);
  };
  const progress = (i: number) => {
    const t = tracks.find((t) => t.name === names[i])!,
      o = timing(t, back),
      u = clamp((p * total - t.delay) / playtime(o));
    if (!run) return ease(u, o);
    const held = run.held[i];
    if (!run.back) return held + (1 - held) * ease(u, o);
    return held * (spring ? 1 - ease(1 - u, o) : ease(u, o));
  };
  const value = (i: number) => {
    const t = tracks.find((t) => t.name === names[i])!;
    if (!t.enabled) return 0;
    return (
      ((progress(i) * t.intensity) / 100) * (t.amount - (i === 4 ? 100 : 0))
    );
  };
  const activate = (on: boolean) => {
    if (!clock.playing && p === +on) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      return transport.seek(+on);
    begin({ back: !on, held: names.map((_, i) => progress(i)) });
    clock.play(+!on, +on, length(!on && spring));
  };
  const summary =
    "Create a " +
    trigger.toLowerCase() +
    "-activated " +
    object.toLowerCase() +
    " interaction. Use " +
    depth +
    "px perspective and " +
    origin +
    " transform origin. " +
    enabled
      .map(
        (t, i) =>
          i +
          1 +
          ". " +
          t.name +
          " " +
          t.amount +
          (t.name === names[2]
            ? "° around Y"
            : t.name === names[4]
              ? "%"
              : "px") +
          " over " +
          playtime(t) +
          "ms starting at " +
          t.delay +
          "ms, " +
          t.easing +
          (t.easing === "Custom" ? " cubic-bezier(" + t.curve + ")" : "") +
          ", intensity " +
          t.intensity +
          "%" +
          (spring || t.easing === "Spring"
            ? " (spring stiffness " +
              t.stiffness +
              ", damping " +
              t.damping +
              ", mass " +
              t.mass +
              ")"
            : "") +
          ".",
      )
      .join(" ") +
    " Preserve hit targets and reverse on " +
    (trigger === "Hover" ? "leave" : "second click") +
    (spring ? " with spring physics. " : ". ") +
    stackBrief(stack, trigger === "Hover" ? "useHover" : "useClick");
  const units = active === names[2] ? "°" : active === names[4] ? "%" : "px";
  return (
    <div className="lab">
      <div>
        {linked && (
          <p className="notice">
            This is a shared setup. Changes here are not saved, and your own
            setup is untouched.
          </p>
        )}
        <div className="row">
          {[objects, ["Hover", "Click"]].map((options, i) => (
            <select
              key={i}
              aria-label={i ? "Trigger" : "Object"}
              value={i ? trigger : object}
              onChange={(e) =>
                i ? mode(e.target.value) : choose(e.target.value)
              }
            >
              {options.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          ))}
          <button
            onClick={() => {
              transport.reset();
              set(setupTracks);
              select(names[0]);
              pivot("center");
              perspective(700);
              bounce(true);
              mode("Hover");
              choose("Book");
            }}
          >
            Reset all
          </button>
        </div>
        <div className="canvas stage" style={{ perspective: depth }}>
          {[-2, -1, 0, 1, 2].map((j, i) => (
            <div
              key={j}
              className={"prop " + object}
              style={{
                background: [
                  "#aa92ff",
                  "#ff775d",
                  "#d3f776",
                  "#fbc764",
                  "#85c2f2",
                ][i],
                transformOrigin: origin,
                transform: j
                  ? "translateX(" + Math.sign(j) * value(0) + "px)"
                  : "translateY(" +
                    -value(1) +
                    "px) rotateY(" +
                    value(2) +
                    "deg) scale(" +
                    (1 + value(4) / 100) +
                    ")",
                boxShadow: j
                  ? "none"
                  : "0 " +
                    value(3) +
                    "px " +
                    Math.max(0, value(3) * 1.5) +
                    "px #0009",
              }}
            >
              {object === "Book" ? "Vol. 0" + (i + 1) : i + 1}
            </div>
          ))}
          <button
            aria-label="Activate object"
            className="hit"
            onPointerEnter={() => trigger === "Hover" && activate(true)}
            onPointerLeave={() => trigger === "Hover" && activate(false)}
            onClick={() => activate(run ? run.back : p < 0.5)}
          />
        </div>
        <Transport clock={transport} />
        <h3>
          Timeline · {Math.round(p * total)} / {total}ms
        </h3>
        {tracks.map((t) => (
          <div
            key={t.name}
            className={"lane " + (active === t.name ? "active" : "")}
          >
            <input
              type="checkbox"
              aria-label={"Enable " + t.name}
              checked={t.enabled}
              onChange={() =>
                set(
                  tracks.map((r) =>
                    r === t ? { ...t, enabled: !t.enabled } : r,
                  ),
                )
              }
            />
            <button onClick={() => select(t.name)}>{t.name}</button>
            <div>
              <span
                style={{
                  left: (100 * t.delay) / total + "%",
                  width: (100 * playtime(timing(t, back))) / total + "%",
                  opacity: t.enabled ? 1 : 0.15,
                }}
              />
              <i style={{ left: 100 * p + "%" }} />
            </div>
          </div>
        ))}
        <div className="row">
          <button
            onClick={() => {
              let offset = 0;
              set(
                tracks.map((t) => {
                  let delay = offset;
                  if (t.enabled) offset += playtime(t);
                  return { ...t, delay };
                }),
              );
            }}
          >
            Sequence in order
          </button>
          <button onClick={() => set(tracks.map((t) => ({ ...t, delay: 0 })))}>
            Run together
          </button>
        </div>
        <p>{summary}</p>
        <div className="row prompt-actions">
          <StackPicker />
          <Copy label="Copy AI prompt" value={summary} />
          <Copy
            label="Share link"
            value={
              location.origin +
              writeSetup({ tracks, object, origin, depth, spring, trigger })
            }
          />
        </div>
      </div>
      <div className="properties">
        <div className="row">
          <strong>{active}</strong>
          <button
            aria-label="Move earlier"
            disabled={!idx}
            onClick={() => move(-1)}
          >
            <ArrowUp />
          </button>
          <button
            aria-label="Move later"
            disabled={idx === tracks.length - 1}
            onClick={() => move(1)}
          >
            <ArrowDown />
          </button>
        </div>
        <Slider
          label={active}
          value={current.amount}
          change={(amount) => edit({ amount })}
          min={units === "%" ? 50 : 0}
          max={units === "°" ? 180 : units === "%" ? 175 : 100}
          unit={units}
        />
        <Slider
          label="Delay"
          value={current.delay}
          change={(delay) => edit({ delay })}
          max={Math.max(3000, current.delay)}
          step={10}
          unit="ms"
        />
        <Controls o={current} set={edit} />
        {spring && current.easing !== "Spring" && (
          <details>
            <summary>Return spring</summary>
            {(["stiffness", "damping", "mass"] as const).map((name, i) => (
              <Slider
                key={name}
                label={name}
                min={[10, 1, 0.1][i]}
                max={[500, 60, 5][i]}
                step={i === 2 ? 0.1 : 1}
                value={current[name]}
                change={(v) => edit({ [name]: v })}
              />
            ))}
          </details>
        )}
        <Slider
          label="Perspective"
          min={200}
          max={1600}
          step={10}
          value={depth}
          change={perspective}
          unit="px"
        />
        <label>
          Transform origin
          <select value={origin} onChange={(e) => pivot(e.target.value)}>
            {origins.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={spring}
            onChange={() => bounce(!spring)}
          />{" "}
          Spring return
        </label>
      </div>
    </div>
  );
}
