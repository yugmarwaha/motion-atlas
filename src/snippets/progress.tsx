import { motion, useScroll } from "motion/react";

// Reports the position only, so it needs no reduced version.
export default function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  return (
    <motion.div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: "0 0 auto",
        height: 5,
        background: "#ff5a2a",
        transformOrigin: "left",
        scaleX: scrollYProgress,
      }}
    />
  );
}
