import { useId, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";

const transition = { duration: 0.5, ease: [0.65, 0, 0.35, 1] } as const;

export default function Accordion() {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      <div style={{ width: 300 }}>
        <button
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          style={{
            display: "flex",
            justifyContent: "space-between",
            width: "100%",
            padding: 14,
          }}
        >
          Delivery
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{ rotate: open ? 45 : 0 }}
          >
            ＋
          </motion.span>
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id={id}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              style={{ overflow: "hidden" }}
            >
              {/* Padding inside, because it would stop the height at 0. */}
              <p style={{ margin: 0, padding: 14 }}>
                Orders leave within two days.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
