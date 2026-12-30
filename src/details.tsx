import { useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import {
  Folder,
  Maximize2,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { related, type Item } from "./catalog";
import { Code } from "./code";
import { ContentControls } from "./content-controls";
import { useContent } from "./content";
import { costOf, meaning } from "./cost";
import { reduced } from "./effects/reduced";
import { clamp, playtime } from "./effects/timing";
import { hasSnippet } from "./snippets";
import { hasNative, Native } from "./native";
import { promptFor } from "./prompts";
import { syncPath } from "./router";
import { effectPath, embedPath } from "./routes";
import { tagsFor } from "./search";
import {
  Controls,
  Copy,
  Preview,
  StackContext,
  StackPicker,
  initial,
  timingControls,
  useStore,
  type Settings,
} from "./shared";
import { Transport, useClock } from "./studio";

export function Overlay({
  close,
  children,
}: {
  close: () => void;
  children: ReactNode;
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
export function Details({
  item,
  o: base,
  open,
  star,
  groups,
  add,
  lookup,
}: {
  item: Item;
  o: Settings;
  open: (i: Item) => void;
  star: ReactNode;
  groups: string[];
  add: (s: string) => void;
  lookup: (tag: string) => void;
}) {
  const { stack } = useContext(StackContext);
  const [o, set] = useState(base),
    [presets, store] = useStore<Record<string, Settings>>(
      "presets-" + item.id,
      {},
    ),
    [added, mark] = useState(""),
    frame = useRef<HTMLDivElement>(null),
    [calm, still] = useState(false);
  const length = playtime(o),
    wait = timingControls(item).delay ? o.delay : 0,
    clock = useClock(wait + length);
  const cost = costOf(item);
  const { text } = useContent();
  const prompt = promptFor(item, o, stack, text);
  const path = effectPath(item, o);
  useEffect(() => syncPath(path), [path]);
  const embed =
    `<iframe src="${location.origin + embedPath(item, o)}" ` +
    `title="${item.name}" width="640" height="380" loading="lazy" ` +
    'style="border:0;border-radius:12px;max-width:100%"></iframe>';
  return (
    <div className="detail">
      <div className="pad">
        <div className="row">
          <h2>{item.name}</h2>
          {star}
        </div>
        <p>Also called {item.aliases}</p>
        <div className="canvas big" ref={frame}>
          <Preview
            item={item}
            options={o}
            time={
              calm || clock.time == null
                ? undefined
                : clamp((clock.time * (wait + length) - wait) / length)
            }
            reduced={calm || undefined}
            large
          />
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
        {calm ? (
          <p className="notice calm" role="status">
            <strong>Reduced motion:</strong> {reduced[item.id].text}.
            {reduced[item.id].alternative.mode !== "still" && " Try it above."}
          </p>
        ) : (
          <Transport clock={clock} />
        )}
        <label className="switch">
          <input
            type="checkbox"
            checked={calm}
            onChange={() => {
              clock.reset();
              still(!calm);
            }}
          />
          Preview reduced motion
        </label>
        <p>
          {item.trigger} · {item.info}. Use for {item.use.toLowerCase()}.
        </p>
        <p className="cost">
          <strong className={cost.level.toLowerCase()}>
            {cost.level === "Compositor" ? "Compositor only" : cost.level}
          </strong>{" "}
          {cost.properties.length
            ? `Animates ${cost.properties.join(", ")}. ${meaning[cost.level]}.`
            : "Swaps its content once and animates nothing."}
          {cost.tip && ` ${cost.tip}.`}
        </p>
        <div className="row prompt-actions">
          <StackPicker />
          <Copy label="Copy AI prompt" value={prompt} />
          <Copy label="Share link" value={location.origin + path} />
          <Copy label="Copy embed" value={embed} />
        </div>
        <details className="prompt-preview">
          <summary>Preview AI prompt</summary>
          <p>{prompt}</p>
        </details>
        {hasSnippet(item.id) && <Code item={item} o={o} />}
        {hasNative(item.id) && <Native item={item} o={o} />}
        <div className="chips tags">
          {tagsFor(item).map((tag) => (
            <button
              key={tag}
              aria-label={"Search " + tag}
              onClick={() => lookup(tag)}
            >
              #{tag}
            </button>
          ))}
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
        <Controls o={o} set={set} item={item} />
        <ContentControls item={item} />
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
          <button key={n} onClick={() => set({ ...initial(item), ...v })}>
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
  );
}
