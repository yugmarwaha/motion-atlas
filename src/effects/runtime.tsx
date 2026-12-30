import * as React from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";
import {
  type Timing,
  clamp,
  ease,
  landing,
  playtime,
  returntime,
  springAt,
} from "./timing";

export type EffectProps = {
  /** Supply a normalized progress value to scrub this effect. */
  progress?: number;
  timing?: Partial<Timing>;
  label?: string;
  className?: string;
  style?: React.CSSProperties;
  disabled?: boolean;
  onActivate?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onProgress?: (value: number) => void;
  /** Force the reduced version on or off instead of following the system. */
  reducedMotion?: boolean;
  children?: React.ReactNode;
};
/** What replaces the movement when someone asks for less of it. */
export type Alternative = {
  mode: "fade" | "cut" | "highlight" | "flash" | "still";
  /** The frame to flash or to hold still. */
  at?: number;
  /** Keep the full duration as a wait, when the time itself matters. */
  wait?: boolean;
};
/**
 * "trigger" waits for the delay and leaves in the exit time. "direct" follows
 * a drag or scroll, which sets its own pace. "loop" repeats both ways.
 */
export type Mode = "trigger" | "direct" | "loop";
export type Frame = {
  p: number;
  t: number;
  v: number;
  k: number;
  x: number;
  y: number;
  side: number;
  speed: number;
  trail: number[][];
  /** Gap between staggered items, where 1 is the designed gap. */
  stagger: number;
  children?: React.ReactNode;
};
export type Playback = {
  ref: React.RefObject<HTMLButtonElement | null>;
  live: boolean;
  reduced: boolean;
  value: React.RefObject<number>;
  seek: (n: number) => void;
  play: (to: number, mode?: Mode) => void;
  stop: () => void;
  point: (x: number, y: number, entry?: boolean, speed?: number) => void;
};
export type Trigger = (
  playback: Playback,
) => React.ComponentProps<typeof motion.button>;
export function useHover({
  play,
  point,
  live,
  value,
}: Playback): ReturnType<Trigger> {
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  React.useEffect(() => () => clearTimeout(timer.current), []);
  function track(e: React.PointerEvent<HTMLButtonElement>, entry = false) {
    const box = e.currentTarget.getBoundingClientRect();
    const scale = Math.min(box.width / 320, box.height / 190) || 1;
    point(
      (e.clientX - box.left - box.width / 2) / scale,
      (e.clientY - box.top - box.height / 2) / scale,
      entry,
    );
  }
  return {
    onPointerEnter: (e) => {
      if (!live) return;
      clearTimeout(timer.current);
      track(e, true);
      play(1);
    },
    onPointerMove: (e) => {
      if (live) track(e);
    },
    onPointerLeave: (e) => {
      if (live && e.pointerType !== "touch") play(0);
    },
    onPointerCancel: () => play(0),
    onPointerUp: (e) => {
      if (live && e.pointerType === "touch")
        timer.current = setTimeout(() => play(0), 1100);
    },
    onFocus: (e) => {
      if (live && e.currentTarget.matches(":focus-visible")) play(1);
    },
    onBlur: () => play(0),
    onClick: (e) => {
      if (!e.detail && live) play(value.current > 0.5 ? 0 : 1);
    },
  };
}
export function useClick(
  { play, point, live, value }: Playback,
  everywhere = false,
): ReturnType<Trigger> {
  const next = React.useRef(1);
  return {
    "aria-pressed": value.current > 0.5,
    onClick: (e) => {
      if (!live) return;
      // Closing returns to the point it opened from.
      if (e.detail && (everywhere || next.current)) {
        const b = e.currentTarget.getBoundingClientRect(),
          scale = Math.min(b.width / 320, b.height / 190) || 1;
        point(
          (e.clientX - b.left - b.width / 2) / scale,
          (e.clientY - b.top - b.height / 2) / scale,
          true,
        );
      }
      play(next.current);
      next.current = 1 - next.current;
    },
  };
}
export function usePulse({ seek, ...args }: Playback): ReturnType<Trigger> {
  const events = useClick(
    {
      ...args,
      seek,
      play: () => {
        seek(0);
        args.play(1);
      },
    },
    true,
  );
  return { ...events, "aria-pressed": undefined };
}
/** Runs only while pressed. Letting go early takes it back. */
export function useHold({ play, live, value }: Playback): ReturnType<Trigger> {
  const keyed = React.useRef(false);
  const press = () => {
    if (live) play(value.current === 1 ? 0 : 1);
  };
  const release = () => {
    if (value.current < 1) play(0);
  };
  return {
    onPointerDown: (e) => {
      if (e.button) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      press();
    },
    onPointerUp: release,
    onPointerCancel: release,
    onBlur: release,
    // A long press on a touch screen would open the browser’s own menu.
    onContextMenu: (e) => e.preventDefault(),
    onKeyDown: (e) => {
      if (e.key !== " " && e.key !== "Enter") return;
      keyed.current = true;
      if (!e.repeat) press();
    },
    onKeyUp: (e) => {
      if (e.key !== " " && e.key !== "Enter") return;
      release();
      // The click that a key press causes has arrived by then.
      setTimeout(() => (keyed.current = false));
    },
    onClick: (e) => {
      // Assistive tools can click but not hold.
      if (!e.detail && !keyed.current) press();
    },
  };
}
export function useAuto({
  play,
  live,
  seek,
  stop,
}: Playback): ReturnType<Trigger> {
  React.useEffect(() => {
    if (!live) return;
    play(1, "loop");
    return stop;
  }, [live, play, stop]);
  return {
    onClick: () => {
      if (live) {
        seek(0);
        play(1, "loop");
      }
    },
  };
}
export function useScroll(
  { ref, live, play, point, value }: Playback,
  snap = false,
): ReturnType<Trigger> {
  const dest = React.useRef(0);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || !live) return;
    let timer: ReturnType<typeof setTimeout>;
    const shift = (delta: number) => {
      dest.current = clamp(dest.current + delta / 450);
      point(0, 0, false, delta);
      play(dest.current, "direct");
      clearTimeout(timer);
      timer = setTimeout(() => {
        point(0, 0, false, 0);
        if (snap) {
          dest.current = Math.round(dest.current * 3) / 3;
          play(dest.current, "direct");
        }
      }, 180);
    };
    const wheel = (e: WheelEvent) => {
      const d = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
      if (d > 0 ? dest.current < 1 : dest.current > 0) {
        e.preventDefault();
        shift(d);
      }
    };
    let y = 0;
    const start = (e: TouchEvent) => {
      y = e.touches[0].clientY;
    };
    const move = (e: TouchEvent) => {
      const d = y - e.touches[0].clientY;
      y = e.touches[0].clientY;
      if (d > 0 ? dest.current < 1 : dest.current > 0) {
        if (e.cancelable) e.preventDefault();
        shift(d * 2.5);
      }
    };
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("touchstart", start);
    el.addEventListener("touchmove", move, { passive: false });
    return () => {
      clearTimeout(timer);
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move);
    };
  }, [live, ref, play, point, snap]);
  return {
    onClick: (e) => {
      if (live && !e.detail) {
        dest.current = value.current > 0.5 ? 0 : 1;
        play(dest.current, "direct");
      }
    },
  };
}
export function useSnap(p: Playback) {
  return useScroll(p, true);
}
export function useDrag(
  { live, play, seek, value, stop, reduced }: Playback,
  axis = "right",
  mode = "snap",
): ReturnType<Trigger> {
  const start = React.useRef({ x: 0, y: 0, p: 0, time: 0, velocity: 0 });
  // The slot that quick key presses count from while the row still moves.
  const aim = React.useRef(0);
  const settle = (to: number) => {
    aim.current = to;
    play(to, "direct");
  };
  return {
    onPointerDown: (e) => {
      if (!live) return;
      stop();
      e.currentTarget.setPointerCapture(e.pointerId);
      start.current = {
        x: e.clientX,
        y: e.clientY,
        p: value.current,
        time: e.timeStamp,
        velocity: 0,
      };
    },
    onPointerMove: (e) => {
      if (!live || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
      const d = start.current,
        b = e.currentTarget.getBoundingClientRect(),
        scale = Math.min(b.width / 320, b.height / 190) || 1;
      const delta =
        axis === "up"
          ? d.y - e.clientY
          : axis === "down"
            ? e.clientY - d.y
            : axis === "left"
              ? d.x - e.clientX
              : e.clientX - d.x;
      const n = clamp(
        mode === "absolute" || mode === "coast"
          ? (e.clientX - b.left) / b.width
          : d.p + delta / (120 * scale),
      );
      d.velocity = (n - value.current) / Math.max(8, e.timeStamp - d.time);
      d.time = e.timeStamp;
      seek(n);
    },
    onPointerUp: (e) => {
      if (!live) return;
      if (mode === "coast") {
        const d = start.current;
        settle(
          clamp(
            value.current +
              (reduced || e.timeStamp - d.time > 100 ? 0 : d.velocity * 180),
          ),
        );
      } else if (mode !== "absolute")
        settle(
          mode === "return"
            ? 0
            : mode === "slots"
              ? Math.round(value.current * 3) / 3
              : Number(value.current > 0.5),
        );
    },
    onPointerCancel: () => settle(start.current.p),
    onClick: (e) => {
      if (live && !e.detail) settle(value.current > 0.5 ? 0 : 1);
    },
    onKeyDown: (e) => {
      if (live && ["Home", "End"].includes(e.key)) {
        e.preventDefault();
        stop();
        aim.current = e.key === "End" ? 1 : 0;
        seek(aim.current);
      }
      if (live && mode === "slots" && /^Arrow(Up|Down)$/.test(e.key)) {
        e.preventDefault();
        settle(
          clamp(
            Math.round(aim.current * 3 + (e.key === "ArrowDown" ? 1 : -1)) / 3,
          ),
        );
      } else if (live && e.key.startsWith("Arrow")) {
        stop();
        e.preventDefault();
        seek(
          clamp(
            value.current +
              (["ArrowRight", "ArrowUp"].includes(e.key) ? 0.1 : -0.1),
          ),
        );
      }
    },
  };
}
export function useLeft(p: Playback) {
  return useDrag(p, "left");
}
export function useUp(p: Playback) {
  return useDrag(p, "up");
}
export function useDown(p: Playback) {
  return useDrag(p, "down", "return");
}
export function useSlots(p: Playback) {
  return useDrag(p, "down", "slots");
}
export function useRubber(p: Playback) {
  return useDrag(p, "right", "return");
}
export function useAbsolute(p: Playback) {
  return useDrag(p, "right", "absolute");
}
export function useCoast(p: Playback) {
  return useDrag(p, "right", "coast");
}
export function Surface({
  render: Design,
  interaction: useInteraction,
  settings,
  progress,
  timing,
  label,
  className,
  style,
  disabled,
  onActivate,
  onProgress,
  reducedMotion,
  children,
  alternative,
  drag = false,
  cursor = "pointer",
  background = "transparent",
}: EffectProps & {
  render: React.ComponentType<Frame>;
  interaction: Trigger;
  settings: Timing;
  alternative: Alternative;
  drag?: boolean;
  cursor?: string;
  background?: string;
}) {
  const ref = React.useRef<HTMLButtonElement>(null);
  const visible = useInView(ref);
  const preference = !!useReducedMotion();
  const reduced = reducedMotion ?? preference;
  const { mode: instead, at = 0.65, wait: timed = false } = alternative;
  const live = visible && !disabled && progress == null;
  const options = { ...settings, ...timing };
  const { easing, stiffness, damping, mass, delay = 0 } = options;
  const duration = Math.max(1, playtime(options)),
    exit = Math.max(1, returntime(options));
  const [scale, resize] = React.useState(1);
  const [frame, update] = React.useState<{ p: number; t?: number }>({ p: 0 });
  // A dissolve in progress: the state being left and how far it has gone.
  const [mix, blend] = React.useState<{ from: number; amount: number }>();
  const value = React.useRef(0);
  const position = React.useRef({ t: 0, speed: 0 });
  const [pointer, setPointer] = React.useState({
    x: 38,
    y: 14,
    side: 1,
    speed: 0,
    trail: [] as number[][],
  });
  const point = React.useCallback(
    (x: number, y: number, entry = false, speed = 0) =>
      setPointer((old) => ({
        x,
        y,
        speed,
        side: entry
          ? Math.abs(x) / 160 > Math.abs(y) / 95
            ? x > 0
              ? 1
              : 3
            : y > 0
              ? 2
              : 0
          : old.side,
        trail: [[x, y], ...old.trail.slice(0, 17)],
      })),
    [],
  );
  const running = React.useRef<{ stop: () => void } | null>(null);
  const stop = React.useCallback(() => {
    running.current?.stop();
    running.current = null;
    position.current.speed = 0;
    blend(undefined);
  }, []);
  const seek = React.useCallback((n: number) => {
    value.current = n;
    position.current = { t: n, speed: 0 };
    update({ p: n, t: n });
  }, []);
  const play = React.useCallback(
    (to: number, mode: Mode = "trigger") => {
      const { t: start, speed } = position.current;
      stop();
      if (!live) return;
      const wait = (ms: number, next: () => void) => {
        const timer = setTimeout(next, ms);
        running.current = { stop: () => clearTimeout(timer) };
      };
      if (reduced) {
        if (mode === "loop" || instead === "still") return seek(at);
        if (instead === "cut") return seek(to);
        const dissolve = (to: number, after?: () => void) => {
          const from = value.current;
          if (from === to) return;
          seek(to);
          running.current = animate(0, 1, {
            duration: 0.2,
            ease: "linear",
            onUpdate: (amount) => blend({ from, amount }),
            onComplete: () => {
              blend(undefined);
              after?.();
            },
          });
        };
        const pause =
          to && !value.current && mode === "trigger"
            ? delay + (timed ? duration : 0)
            : 0;
        if (instead === "fade" && pause)
          return wait(pause, () => dissolve(Math.round(to)));
        if (instead !== "flash") return dissolve(Math.round(to));
        if (to) dissolve(at, () => wait(700, () => dissolve(0)));
        return;
      }
      if (mode === "loop") {
        // Both ways with a hold at each end. The delay comes before entering.
        const hold = 650,
          total = delay + duration + hold + exit + hold;
        const frames = [
          [0, 0],
          ...(delay ? [[delay, 0]] : []),
          [delay + duration, 1],
          [delay + duration + hold, 1],
          [total - hold, 0],
          [total, 0],
        ];
        running.current = animate(
          0,
          frames.map(([, p]) => p),
          {
            duration: total / 1000,
            times: frames.map(([ms]) => ms / total),
            ease: "linear",
            repeat: Infinity,
            onUpdate: (n) => {
              value.current = n;
              update({ p: n });
            },
          },
        );
        return;
      }
      const run = () => {
        if (easing === "Spring") {
          // Start from wherever the effect is now, keeping its speed, so that a
          // reversal or another scroll step neither jumps nor starts from rest.
          const seconds = duration / 1000;
          if (start === to && !speed) return seek(to);
          let last = 0;
          running.current = animate(0, seconds, {
            duration: seconds,
            ease: "linear",
            onUpdate: (s) => {
              if (s >= seconds) return seek(to);
              const left = springAt(s, { stiffness, damping, mass });
              const t =
                to +
                ((start - to) * left.distance + speed * left.speed) *
                  landing(s / seconds);
              position.current = {
                t,
                speed: s > last ? (t - position.current.t) / (s - last) : speed,
              };
              last = s;
              // Effects read exactly 0 as idle, so stay above it while moving.
              value.current = clamp(t, 0.001);
              update({ p: value.current, t });
            },
          });
          return;
        }
        const length =
          mode === "trigger" && to < value.current ? exit : duration;
        running.current = animate(value.current, to, {
          duration: (length / 1000) * Math.abs(to - value.current),
          ease: "linear",
          onUpdate: seek,
        });
      };
      if (delay && mode === "trigger" && to && !value.current) wait(delay, run);
      else run();
    },
    [
      live,
      duration,
      exit,
      delay,
      easing,
      stiffness,
      damping,
      mass,
      reduced,
      instead,
      at,
      timed,
      stop,
      seek,
    ],
  );
  React.useEffect(() => {
    if (!live) stop();
    return stop;
  }, [live, stop]);
  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      resize(Math.min(width / 320, height / 190) || 1);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const events = useInteraction({
    ref,
    live,
    reduced,
    play,
    point,
    value,
    seek,
    stop,
  });
  const p = clamp(progress ?? frame.p),
    k = options.intensity / 100,
    resting = reduced && instead === "highlight",
    // An effect that only brightens ignores the pointer. None shows its speed.
    aim = !reduced
      ? pointer
      : resting
        ? { ...pointer, x: 0, y: 0, speed: 0, trail: [] }
        : { ...pointer, speed: 0 };
  const draw = (p: number) => {
    const t =
      progress == null &&
      easing === "Spring" &&
      p === frame.p &&
      frame.t != null
        ? frame.t
        : ease(p, options);
    return (
      <Design
        {...aim}
        p={p}
        t={t}
        k={k}
        v={t * k}
        stagger={(options.stagger ?? 100) / 100}
      >
        {children}
      </Design>
    );
  };
  const art = (opacity = 1): React.CSSProperties => ({
    display: "grid",
    placeItems: "center",
    position: "absolute",
    width: 320,
    height: 190,
    transform: "scale(" + scale + ")",
    ...(mix && !resting && { opacity, mixBlendMode: "plus-lighter" as const }),
    ...(resting && {
      filter:
        "brightness(" +
        (1 + 0.3 * (mix ? mix.from + (p - mix.from) * mix.amount : p)) +
        ")",
    }),
  });
  React.useEffect(() => {
    onProgress?.(p);
  }, [onProgress, p]);
  return (
    <motion.button
      type="button"
      ref={ref}
      aria-label={label}
      className={className}
      disabled={disabled}
      {...events}
      role={drag ? "slider" : undefined}
      aria-valuemin={drag ? 0 : undefined}
      aria-valuemax={drag ? 100 : undefined}
      aria-valuenow={drag ? Math.round(100 * p) : undefined}
      onClick={(e) => {
        events.onClick?.(e);
        onActivate?.(e);
      }}
      style={{
        display: "grid",
        placeItems: "center",
        position: "relative",
        width: "100%",
        aspectRatio: "320 / 190",
        overflow: "hidden",
        isolation: "isolate",
        margin: 0,
        padding: 0,
        border: "none",
        borderRadius: 0,
        background,
        color: "#fafafa",
        font: "500 14px/1.2 system-ui,sans-serif",
        WebkitFontSmoothing: "antialiased",
        gap: 0,
        appearance: "none",
        textAlign: "center",
        textTransform: "none",
        letterSpacing: "normal",
        cursor: disabled ? "default" : cursor,
        touchAction: drag ? "none" : "pan-y",
        userSelect: "none",
        boxSizing: "border-box",
        ...style,
      }}
    >
      <span
        aria-hidden="true"
        data-motion-art=""
        style={{
          display: "grid",
          placeItems: "center",
          position: "absolute",
          inset: 0,
          // Lets the two halves of a dissolve add up to exactly one image.
          isolation: mix && !resting ? "isolate" : undefined,
          pointerEvents: "none",
        }}
      >
        <style>{"[data-motion-art] *{box-sizing:border-box}"}</style>
        {mix && !resting && (
          <span key="before" style={art(1 - mix.amount)}>
            {draw(mix.from)}
          </span>
        )}
        <span key="now" style={art(mix?.amount)}>
          {draw(resting ? 0 : p)}
        </span>
      </span>
    </motion.button>
  );
}
