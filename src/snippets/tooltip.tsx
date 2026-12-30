import { useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";

const transition = { duration: 0.36, ease: [0.22, 1, 0.36, 1] } as const;
const wait = 400;

export default function Toolbar() {
  const [active, setActive] = useState<string>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = (name: string, delay: number) => {
    clearTimeout(timer.current);
    // While one label is open, the next one appears without a wait.
    if (active || !delay) return setActive(name);
    timer.current = setTimeout(() => setActive(name), delay);
  };
  const hide = () => {
    clearTimeout(timer.current);
    setActive(undefined);
  };
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      <div
        role="toolbar"
        aria-label="Formatting"
        onPointerLeave={hide}
        onBlur={hide}
        onKeyDown={(e) => e.key === "Escape" && hide()}
        style={{ display: "inline-flex", gap: 8, paddingTop: 48 }}
      >
        {["Bold", "Italic", "Link"].map((name) => (
          <button
            key={name}
            aria-label={name}
            onPointerEnter={() => show(name, wait)}
            onFocus={() => show(name, 0)}
            style={{ position: "relative", width: 40, height: 40 }}
          >
            {name[0]}
            <AnimatePresence>
              {active === name && (
                <motion.span
                  aria-hidden="true"
                  initial={{ opacity: 0, y: 6, x: "-50%", scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, x: "-50%", scale: 1 }}
                  exit={{ opacity: 0, x: "-50%" }}
                  style={{
                    position: "absolute",
                    bottom: "calc(100% + 8px)",
                    left: "50%",
                    padding: "6px 10px",
                    borderRadius: 8,
                    background: "#f4f1e8",
                    color: "#19191c",
                    transformOrigin: "bottom",
                    pointerEvents: "none",
                  }}
                >
                  {name}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        ))}
      </div>
    </MotionConfig>
  );
}
