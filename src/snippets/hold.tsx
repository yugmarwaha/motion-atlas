import { useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";

const transition = { duration: 1.4, ease: "linear" } as const;

export default function HoldToDelete() {
  const [done, setDone] = useState(false);
  const progress = useMotionValue(0);
  const clip = useTransform(progress, (p) => `inset(0 ${100 - p * 100}% 0 0)`);
  const running = useRef<ReturnType<typeof animate>>(undefined);
  const press = () => {
    if (done) return;
    running.current?.stop();
    running.current = animate(progress, 1, {
      ...transition,
      onComplete: () => setDone(true),
    });
  };
  const release = () => {
    if (progress.get() === 1) return;
    running.current?.stop();
    running.current = animate(progress, 0, { duration: 0.25 });
  };
  const label = done ? "✓ Deleted" : "Hold to delete";
  const face = { display: "grid", placeItems: "center", height: 52 };
  // The time is the point, so the fill also runs with reduced motion.
  return (
    <button
      onPointerDown={(e) => {
        if (e.button) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        press();
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={(e) => {
        if (!e.repeat && (e.key === " " || e.key === "Enter")) press();
      }}
      onKeyUp={release}
      onBlur={release}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        position: "relative",
        width: 180,
        padding: 0,
        border: 0,
        borderRadius: 26,
        overflow: "hidden",
        background: "#3a2224",
        color: "#ffb3ab",
        touchAction: "none",
        userSelect: "none",
      }}
    >
      <span style={face}>{label}</span>
      <motion.span
        aria-hidden="true"
        style={{
          ...face,
          position: "absolute",
          inset: 0,
          background: "#e5483d",
          color: "#fff",
          clipPath: clip,
        }}
      >
        {label}
      </motion.span>
    </button>
  );
}
