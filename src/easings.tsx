import { useState } from "react";
import { Play } from "lucide-react";
import { byId, Copy, initial, Slider, type Settings } from "./shared";
import { curves, formats, lengthOf, valueOf, type Curve } from "./curves";
import type { Item } from "./catalog";

function CurveCard({
  curve,
  duration,
  run,
  open,
}: {
  curve: Curve;
  duration: number;
  run: number;
  open: (i: Item, o: Settings) => void;
}) {
  const [own, play] = useState(0);
  const f = valueOf(curve, duration),
    length = lengthOf(curve, duration),
    copies = formats(curve, duration),
    y = (p: number) => 84 - 56 * f(p);
  // Alternate sides, so every run starts from where the last one ended.
  const away = (run + own) % 2 === 1;
  return (
    <article className="curve-card">
      <button
        className="curve-stage"
        aria-label={"Play " + curve.name}
        onClick={() => play(own + 1)}
      >
        <svg viewBox="0 0 200 112" aria-hidden="true">
          <path d="M10 84H190M10 28H190" className="guide" />
          <path
            d={Array.from(
              { length: 121 },
              (_, i) =>
                (i ? "L" : "M") + (10 + 1.5 * i) + " " + y(i / 120).toFixed(2),
            ).join("")}
          />
        </svg>
        <span
          className="runner"
          style={{
            transform: away ? "translateX(100%)" : "none",
            transition: `transform ${length}ms ${copies["linear()"]}`,
          }}
        >
          <i />
        </span>
      </button>
      <h3>{curve.name}</h3>
      <p>
        {curve.use}
        {length === duration ? "" : `. Settles in ${length}ms`}
      </p>
      <div className="chips">
        {Object.entries(copies).map(([name, value]) => (
          <Copy key={name} label={"Copy " + name} value={value} plain />
        ))}
        {curve.settings && (
          <button
            aria-label={"Try " + curve.name + " on an effect"}
            onClick={() => {
              const item = byId("toggle");
              open(item, { ...initial(item), duration, ...curve.settings });
            }}
          >
            Try it
          </button>
        )}
      </div>
    </article>
  );
}
export function Easings({ open }: { open: (i: Item, o: Settings) => void }) {
  const [duration, set] = useState(900),
    [run, start] = useState(0);
  const groups = [...new Set(curves.map((c) => c.group))];
  return (
    <div className="easings">
      <div className="row">
        <Slider
          label="Duration"
          min={100}
          max={2500}
          step={50}
          value={duration}
          change={set}
          unit="ms"
        />
        <button onClick={() => start(run + 1)}>
          <Play />
          Play all
        </button>
      </div>
      <p>
        Every dot runs on the linear() value you can copy. In an effect, the
        Easing menu lists the same curves. GSAP’s springs need the CustomEase
        plugin.
      </p>
      {groups.map((group) => (
        <section key={group}>
          <h2>{group}</h2>
          <div className="curves">
            {curves
              .filter((c) => c.group === group)
              .map((curve) => (
                <CurveCard
                  key={curve.name}
                  {...{ curve, duration, run, open }}
                />
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
