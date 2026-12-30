import { motion, MotionConfig } from "motion/react";

const transition = { duration: 0.5, ease: [0.65, 0, 0.35, 1] } as const;

export default function WordReveal({ text = "Make every change clear." }) {
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      <h2>
        {text.split(" ").map((word, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, filter: "blur(6px)" }}
            whileInView={{ opacity: 1, filter: "blur(0px)" }}
            viewport={{ once: true }}
            transition={{ ...transition, delay: i * 0.12 }}
          >
            {word}{" "}
          </motion.span>
        ))}
      </h2>
    </MotionConfig>
  );
}
