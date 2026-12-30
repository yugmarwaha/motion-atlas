import { useState } from "react";
import { motion, MotionConfig } from "motion/react";

const transition = { duration: 0.36, ease: [0.22, 1, 0.36, 1] } as const;
const lines = [
  { closed: { y: -8, rotate: 0 }, open: { y: 0, rotate: 45 } },
  { closed: { opacity: 1 }, open: { opacity: 0 } },
  { closed: { y: 8, rotate: 0 }, open: { y: 0, rotate: -45 } },
];

export default function MenuButton() {
  const [open, setOpen] = useState(false);
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      <motion.button
        aria-label="Menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        initial={false}
        animate={open ? "open" : "closed"}
        style={{
          display: "grid",
          placeItems: "center",
          width: 48,
          height: 48,
          border: 0,
          borderRadius: 12,
          background: "#f4f1e8",
        }}
      >
        {lines.map((variants, i) => (
          <motion.span
            key={i}
            variants={variants}
            style={{
              gridArea: "1 / 1",
              width: 24,
              height: 2,
              background: "#19191c",
            }}
          />
        ))}
      </motion.button>
    </MotionConfig>
  );
}
