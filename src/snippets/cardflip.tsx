import { useState } from "react";
import { motion, MotionConfig } from "motion/react";

const transition = { duration: 0.5, ease: [0.65, 0, 0.35, 1] } as const;

export default function FlipCard() {
  const [flipped, setFlipped] = useState(false);
  const side = {
    position: "absolute",
    inset: 0,
    display: "grid",
    placeItems: "center",
    borderRadius: 18,
    backfaceVisibility: "hidden",
  } as const;
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      <motion.button
        aria-pressed={flipped}
        aria-label={flipped ? "Back: 42" : "Front: What is 6 × 7?"}
        onClick={() => setFlipped(!flipped)}
        initial={false}
        animate={{ rotateY: flipped ? 180 : 0 }}
        style={{
          position: "relative",
          width: 220,
          height: 140,
          border: 0,
          background: "none",
          transformPerspective: 800,
          transformStyle: "preserve-3d",
        }}
      >
        <span style={{ ...side, background: "#f4f1e8", color: "#19191c" }}>
          What is 6 × 7?
        </span>
        <span
          style={{
            ...side,
            background: "#6d4bff",
            color: "#fff",
            transform: "rotateY(180deg)",
          }}
        >
          42
        </span>
      </motion.button>
    </MotionConfig>
  );
}
