import { useEffect, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";

const transition = { duration: 0.36, ease: [0.22, 1, 0.36, 1] } as const;

export default function Toast() {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => setShown(0), 4000);
    return () => clearTimeout(timer);
  }, [shown]);
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      <button onClick={() => setShown(shown + 1)}>Save</button>
      {/* The live region has to exist before its message arrives. */}
      <div role="status" style={{ position: "fixed", right: 20, bottom: 20 }}>
        <AnimatePresence>
          {shown > 0 && (
            <motion.p
              initial={{ opacity: 0, y: 40, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              style={{
                margin: 0,
                padding: "14px 20px",
                borderRadius: 12,
                background: "#a4f9bd",
                color: "#19191c",
              }}
            >
              ✓ Changes saved
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
