import { motion, MotionConfig } from "motion/react";

const transition = { duration: 0.5, ease: [0.65, 0, 0.35, 1] } as const;

export default function StaggeredTitle({ text = "Stagger" }) {
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      {/* The label keeps the word in one piece for screen readers. */}
      <h1 aria-label={text}>
        {Array.from(text, (letter, i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...transition, delay: i * 0.05 }}
            style={{ display: "inline-block", whiteSpace: "pre" }}
          >
            {letter}
          </motion.span>
        ))}
      </h1>
    </MotionConfig>
  );
}
