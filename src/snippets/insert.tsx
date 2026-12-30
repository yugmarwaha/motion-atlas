import { useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";

const transition = { duration: 0.36, ease: [0.22, 1, 0.36, 1] } as const;

export default function AnimatedList() {
  const [items, setItems] = useState([2, 1]);
  const next = useRef(3);
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      <button onClick={() => setItems([next.current++, ...items])}>Add</button>
      <ul style={{ width: 260, padding: 0, listStyle: "none" }}>
        {/* popLayout lets the others close the gap while one still leaves. */}
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((n) => (
            <motion.li
              key={n}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 8,
                padding: 12,
                borderRadius: 10,
                background: "#26262b",
                color: "#f4f1e8",
              }}
            >
              Task {n}
              <button
                aria-label={`Remove task ${n}`}
                onClick={() => setItems(items.filter((other) => other !== n))}
              >
                ×
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </MotionConfig>
  );
}
