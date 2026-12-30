import { motion, MotionConfig, stagger } from "motion/react";

const transition = { duration: 0.5, ease: [0.65, 0, 0.35, 1] } as const;
const list = { shown: { transition: { delayChildren: stagger(0.08) } } };
const item = { hidden: { opacity: 0, y: 24 }, shown: { opacity: 1, y: 0 } };

export default function StaggeredList() {
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      <motion.ul variants={list} initial="hidden" animate="shown">
        {["Coast", "Valley", "Summit", "Harbor"].map((name) => (
          <motion.li key={name} variants={item}>
            {name}
          </motion.li>
        ))}
      </motion.ul>
    </MotionConfig>
  );
}
