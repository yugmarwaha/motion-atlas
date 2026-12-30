import { useEffect } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";

const transition = { duration: 1.6, ease: "linear" } as const;

export default function Typewriter({ text = "Motion explains change." }) {
  const count = useMotionValue(0);
  const typed = useTransform(count, (n) => text.slice(0, Math.round(n)));
  const calm = useReducedMotion();
  useEffect(() => {
    count.set(calm ? text.length : 0);
    if (calm) return;
    const run = animate(count, text.length, transition);
    return () => run.stop();
  }, [calm, count, text]);
  // Screen readers get the whole sentence once.
  return (
    <p aria-label={text} role="img">
      <motion.span>{typed}</motion.span>
      <motion.span
        animate={{ opacity: [1, 1, 0, 0] }}
        transition={{ duration: 1, times: [0, 0.5, 0.5, 1], repeat: Infinity }}
      >
        |
      </motion.span>
    </p>
  );
}
