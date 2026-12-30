import { useState } from "react";
import { motion, MotionConfig } from "motion/react";

const transition = { duration: 0.36, ease: [0.22, 1, 0.36, 1] } as const;

export default function Toggle() {
  const [on, setOn] = useState(false);
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      <motion.button
        role="switch"
        aria-checked={on}
        aria-label="Notifications"
        onClick={() => setOn(!on)}
        initial={false}
        animate={{ backgroundColor: on ? "#4fb86f" : "#4a4a52" }}
        style={{
          width: 60,
          height: 34,
          padding: 4,
          border: 0,
          borderRadius: 17,
        }}
      >
        <motion.span
          initial={false}
          animate={{ x: on ? 26 : 0 }}
          style={{
            display: "block",
            width: 26,
            height: 26,
            borderRadius: 13,
            background: "#fff",
          }}
        />
      </motion.button>
    </MotionConfig>
  );
}
