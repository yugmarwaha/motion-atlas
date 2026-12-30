import { useEffect, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";

const transition = { duration: 0.36, ease: [0.22, 1, 0.36, 1] } as const;

export default function CopyButton({ value = "npm install motion" }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);
  const label = copied ? "✓ Copied" : "Copy";
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      <button
        onClick={() =>
          navigator.clipboard.writeText(value).then(() => setCopied(true))
        }
        style={{ width: 110, height: 40, overflow: "hidden" }}
      >
        <span aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={label}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              style={{ display: "block" }}
            >
              {label}
            </motion.span>
          </AnimatePresence>
        </span>
      </button>
    </MotionConfig>
  );
}
