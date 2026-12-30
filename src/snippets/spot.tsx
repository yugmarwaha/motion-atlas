import { useState } from "react";
import { motion, useMotionTemplate, useMotionValue } from "motion/react";

const transition = { duration: 0.36, ease: [0.22, 1, 0.36, 1] } as const;

export default function SpotlightCard() {
  const [lit, setLit] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const light = useMotionTemplate`radial-gradient(160px circle at ${x}px ${y}px, #a78bfa66, transparent)`;
  return (
    <article
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        x.set(e.clientX - box.x);
        y.set(e.clientY - box.y);
      }}
      onPointerEnter={() => setLit(true)}
      onPointerLeave={() => setLit(false)}
      style={{
        position: "relative",
        width: 280,
        padding: 28,
        borderRadius: 18,
        overflow: "hidden",
        background: "#19191c",
        color: "#f4f1e8",
      }}
    >
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ opacity: lit ? 1 : 0 }}
        transition={transition}
        style={{
          position: "absolute",
          inset: 0,
          background: light,
          pointerEvents: "none",
        }}
      />
      <h3>Night map</h3>
      <p>Move over the card to light it.</p>
    </article>
  );
}
