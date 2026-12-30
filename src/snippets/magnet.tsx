import { useState, type PointerEvent } from "react";
import { motion, useReducedMotion } from "motion/react";

const transition = { duration: 0.36, ease: [0.22, 1, 0.36, 1] } as const;

export default function MagneticButton() {
  const [pull, setPull] = useState({ x: 0, y: 0 });
  const calm = useReducedMotion();
  const follow = (e: PointerEvent<HTMLElement>) => {
    if (calm || e.pointerType === "touch") return;
    const box = e.currentTarget.getBoundingClientRect();
    setPull({
      x: (e.clientX - box.x - box.width / 2) * 0.3,
      y: (e.clientY - box.y - box.height / 2) * 0.3,
    });
  };
  // The padding is the magnetic field. It stays still while the button moves.
  return (
    <div
      onPointerMove={follow}
      onPointerLeave={() => setPull({ x: 0, y: 0 })}
      style={{ display: "inline-block", padding: 40 }}
    >
      <motion.button
        animate={pull}
        transition={transition}
        style={{
          padding: "14px 24px",
          border: 0,
          borderRadius: 999,
          background: "#ff5a2a",
          color: "#fff",
        }}
      >
        Hover me
      </motion.button>
    </div>
  );
}
