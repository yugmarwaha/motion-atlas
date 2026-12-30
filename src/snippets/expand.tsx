import { motion, MotionConfig } from "motion/react";

const transition = { duration: 0.36, ease: [0.22, 1, 0.36, 1] } as const;
const label = {
  closed: { width: 0, opacity: 0 },
  open: { width: "auto", opacity: 1 },
};

export default function ExpandingButton() {
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      <motion.button
        aria-label="New project"
        initial="closed"
        animate="closed"
        whileHover="open"
        whileFocus="open"
        style={{
          display: "flex",
          padding: "12px 18px",
          border: 0,
          borderRadius: 999,
          background: "#f4f1e8",
          color: "#19191c",
        }}
      >
        <span aria-hidden="true">＋</span>
        <motion.span
          variants={label}
          style={{ overflow: "hidden", whiteSpace: "nowrap" }}
        >
          <span style={{ paddingLeft: 8 }}>New project</span>
        </motion.span>
      </motion.button>
    </MotionConfig>
  );
}
