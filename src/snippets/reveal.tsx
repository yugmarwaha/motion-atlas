import { motion, MotionConfig } from "motion/react";

const transition = { duration: 0.5, ease: [0.65, 0, 0.35, 1] } as const;

export default function RevealOnScroll() {
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      {["Coast", "Valley", "Summit", "Harbor"].map((name) => (
        <motion.section
          key={name}
          initial={{ opacity: 0, y: 48 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          style={{
            height: 220,
            margin: "24px 0",
            padding: 24,
            borderRadius: 18,
            background: "#26262b",
            color: "#f4f1e8",
          }}
        >
          <h2>{name}</h2>
        </motion.section>
      ))}
    </MotionConfig>
  );
}
