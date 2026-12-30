import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

export default function ParallaxHero() {
  const ref = useRef<HTMLElement>(null);
  const calm = useReducedMotion();
  // 0 with the section at the top of the screen, 1 when it has scrolled away.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const back = useTransform(scrollYProgress, [0, 1], [0, calm ? 0 : 160]);
  const title = useTransform(scrollYProgress, [0, 1], [0, calm ? 0 : 60]);
  return (
    <section
      ref={ref}
      style={{ position: "relative", height: 420, overflow: "hidden" }}
    >
      <motion.div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          y: back,
          background: "linear-gradient(#416094, #ffdbbc 60%, #172c40 61%)",
        }}
      />
      <motion.h1
        style={{ position: "relative", y: title, textAlign: "center" }}
      >
        Altitude
      </motion.h1>
    </section>
  );
}
