import { useState, type PointerEvent } from "react";
import { motion, useReducedMotion } from "motion/react";

const transition = { duration: 0.36, ease: [0.22, 1, 0.36, 1] } as const;
const flat = { rotateX: 0, rotateY: 0 };

export default function TiltCard() {
  const [tilt, setTilt] = useState(flat);
  const calm = useReducedMotion();
  const lean = (e: PointerEvent<HTMLElement>) => {
    if (calm) return;
    const box = e.currentTarget.getBoundingClientRect();
    setTilt({
      rotateX: (0.5 - (e.clientY - box.y) / box.height) * 24,
      rotateY: ((e.clientX - box.x) / box.width - 0.5) * 24,
    });
  };
  // The outer box keeps its shape, so the pointer never slips off the card.
  return (
    <div
      onPointerMove={lean}
      onPointerLeave={() => setTilt(flat)}
      style={{ width: 240, perspective: 700 }}
    >
      <motion.article
        animate={tilt}
        transition={transition}
        style={{
          padding: 28,
          borderRadius: 18,
          background: "linear-gradient(135deg, #8c6cff, #ff8a5c)",
          color: "#fff",
        }}
      >
        <h3>Summit pass</h3>
        <p>Valid all winter</p>
      </motion.article>
    </div>
  );
}
