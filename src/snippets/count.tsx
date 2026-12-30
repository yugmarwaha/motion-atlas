import { useEffect, useRef } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";

const transition = { duration: 1.4, ease: [0.22, 1, 0.36, 1] } as const;

export default function CountUp({ to = 12345 }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const seen = useInView(ref, { once: true });
  const calm = useReducedMotion();
  const value = useMotionValue(0);
  const text = useTransform(value, (n) => Math.round(n).toLocaleString("en"));
  useEffect(() => {
    if (!seen) return;
    if (calm) return value.set(to);
    const run = animate(value, to, transition);
    return () => run.stop();
  }, [calm, seen, to, value]);
  // Equal digit widths keep the number from trembling.
  return (
    <p
      ref={ref}
      aria-label={to.toLocaleString("en")}
      role="img"
      style={{ fontSize: 48, fontVariantNumeric: "tabular-nums" }}
    >
      <motion.span>{text}</motion.span>
    </p>
  );
}
