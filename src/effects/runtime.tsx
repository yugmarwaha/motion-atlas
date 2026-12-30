import * as React from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";

export type Timing = {
  duration: number;
  intensity: number;
  easing: string;
  curve: number[];
  stiffness: number;
  damping: number;
  mass: number;
};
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
  children?: React.ReactNode;
};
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
  children?: React.ReactNode;
};
export const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
/** Distance left after s seconds, per unit of starting distance and speed. */
export function springAt(
  s: number,
  o: Pick<Timing, "stiffness" | "damping" | "mass">,
) {
  const d = o.damping / (2 * o.mass),
    q = d * d - o.stiffness / o.mass,
    b = Math.sqrt(Math.abs(q));
  if (q > 0) {
    const slow = Math.exp((b - d) * s),
      fast = Math.exp((-b - d) * s),
      speed = (slow - fast) / (2 * b);
    return { distance: (slow + fast) / 2 + d * speed, speed };
  }
  const decay = Math.exp(-d * s),
    speed = decay * (b ? Math.sin(b * s) / b : s);
  return { distance: decay * Math.cos(b * s) + d * speed, speed };
}
/**
 * Milliseconds one transition plays for. A spring outlasts a short duration
 * until under 0.5% of its travel is left. That distance never exceeds
 * (1 + x) * exp(-x) with x = decay * seconds, which reaches 0.5% at x = 7.43.
 * Nearly undamped springs would ring for a minute, so stop at ten seconds.
 */
export function playtime(o: Timing) {
  if (o.easing !== "Spring") return o.duration;
  const d = o.damping / (2 * o.mass),
    q = d * d - o.stiffness / o.mass;
  const decay = q > 0 ? d - Math.sqrt(q) : d;
  return Math.max(o.duration, Math.min(10000, Math.ceil(7430 / decay)));
}
/** Fades what is left of a spring over its last fifth so it lands exactly. */
export function landing(p: number) {
  const u = clamp((1 - p) * 5);
  return u * u * (3 - 2 * u);
}
export function ease(p: number, o: Timing) {
  if (o.easing === "Linear") return p;
  if (o.easing === "Spring")
    return 1 - springAt((p * playtime(o)) / 1000, o).distance * landing(p);
  const [x, y, u, v] =
    o.easing === "Custom"
      ? o.curve
      : o.easing === "Ease out"
        ? [0.2, 0.8, 0.3, 1]
        : [0.42, 0, 0.58, 1];
  const f = (a: number, b: number, t: number) =>
    3 * t * (1 - t) * ((1 - t) * a + t * b) + t ** 3;
  let l = 0,
    h = 1;
  for (let i = 0; i < 15; i++) {
    let m = (l + h) / 2;
    if (f(x, u, m) < p) l = m;
    else h = m;
  }
  return p === 0 || p === 1 ? p : f(y, v, (l + h) / 2);
}
export type Playback = {
  ref: React.RefObject<HTMLButtonElement | null>;
  live: boolean;
  reduced: boolean;
  duration: number;
  value: React.RefObject<number>;
  seek: (n: number) => void;
  play: (to: number, loop?: boolean) => void;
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
export function useClick({
  play,
  point,
  live,
  value,
}: Playback): ReturnType<Trigger> {
  const next = React.useRef(1);
  return {
    "aria-pressed": value.current > 0.5,
    onClick: (e) => {
      if (!live) return;
      if (e.detail) {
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
  const events = useClick({
    ...args,
    seek,
    play: () => {
      seek(0);
      args.play(1);
    },
  });
  return { ...events, "aria-pressed": undefined };
}
export function useAuto({
  play,
  live,
  reduced,
  seek,
  stop,
  duration,
}: Playback): ReturnType<Trigger> {
  React.useEffect(() => {
    if (!live) return;
    if (reduced) seek(0.65);
    else play(1, true);
    return stop;
  }, [live, reduced, duration, play, seek, stop]);
  return {
    onClick: () => {
      if (live) {
        seek(0);
        play(1, true);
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
      play(dest.current);
      clearTimeout(timer);
      timer = setTimeout(() => {
        point(0, 0, false, 0);
        if (snap) {
          dest.current = Math.round(dest.current * 3) / 3;
          play(dest.current);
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
        play(dest.current);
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
        play(
          clamp(
            value.current +
              (reduced || e.timeStamp - d.time > 100 ? 0 : d.velocity * 180),
          ),
        );
      } else if (mode !== "absolute")
        play(mode === "return" ? 0 : Number(value.current > 0.5));
    },
    onPointerCancel: () => play(start.current.p),
    onClick: (e) => {
      if (live && !e.detail) play(value.current > 0.5 ? 0 : 1);
    },
    onKeyDown: (e) => {
      if (live && ["Home", "End"].includes(e.key)) {
        e.preventDefault();
        stop();
        seek(e.key === "End" ? 1 : 0);
      }
      if (live && e.key.startsWith("Arrow")) {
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
  children,
  drag = false,
  cursor = "pointer",
  background = "transparent",
}: EffectProps & {
  render: React.ComponentType<Frame>;
  interaction: Trigger;
  settings: Timing;
  drag?: boolean;
  cursor?: string;
  background?: string;
}) {
  const ref = React.useRef<HTMLButtonElement>(null);
  const visible = useInView(ref);
  const reduced = !!useReducedMotion();
  const live = visible && !disabled && progress == null;
  const options = { ...settings, ...timing };
  const { easing, stiffness, damping, mass } = options;
  const duration = Math.max(1, playtime(options));
  const [scale, resize] = React.useState(1);
  const [frame, update] = React.useState<{ p: number; t?: number }>({ p: 0 });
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
  }, []);
  const seek = React.useCallback((n: number) => {
    value.current = n;
    position.current = { t: n, speed: 0 };
    update({ p: n, t: n });
  }, []);
  const play = React.useCallback(
    (to: number, loop = false) => {
      const { t: start, speed } = position.current;
      stop();
      if (!live) return;
      if (reduced) {
        seek(to);
        return;
      }
      if (easing === "Spring" && !loop) {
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
      if (loop) seek(0);
      running.current = animate(value.current, to, {
        duration: (duration / 1000) * Math.abs(to - value.current),
        ease: "linear",
        repeat: loop ? Infinity : 0,
        repeatType: "reverse",
        repeatDelay: 0.65,
        onUpdate: loop
          ? (n) => {
              value.current = n;
              update({ p: n });
            }
          : seek,
      });
    },
    [live, duration, easing, stiffness, damping, mass, reduced, stop, seek],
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
    duration,
  });
  const p = clamp(progress ?? frame.p),
    t =
      progress == null && easing === "Spring" && frame.t != null
        ? frame.t
        : ease(p, options),
    k = options.intensity / 100;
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
          width: 320,
          height: 190,
          transform: "scale(" + scale + ")",
          pointerEvents: "none",
        }}
      >
        <style>{"[data-motion-art] *{box-sizing:border-box}"}</style>
        <Design {...pointer} p={p} t={t} k={k} v={t * k}>
          {children}
        </Design>
      </span>
    </motion.button>
  );
}
