import { useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";

const transition = { duration: 0.36, ease: [0.22, 1, 0.36, 1] } as const;

export default function Dropdown() {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  // The focused item disappears, so the focus goes back to the button.
  const close = () => {
    setOpen(false);
    opener.current?.focus();
  };
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      <div
        style={{ position: "relative", display: "inline-block" }}
        onKeyDown={(e) => e.key === "Escape" && open && close()}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
        }}
      >
        <button
          ref={opener}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          Options
        </button>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: -6 }}
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                display: "grid",
                width: 160,
                marginTop: 8,
                padding: 6,
                borderRadius: 12,
                background: "#f4f1e8",
                transformOrigin: "top left",
              }}
            >
              {["Rename", "Duplicate", "Archive"].map((label) => (
                <button key={label} onClick={close}>
                  {label}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
