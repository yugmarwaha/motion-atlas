import { useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";

const transition = { duration: 0.5, ease: [0.65, 0, 0.35, 1] } as const;
const sparks = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);

export default function LikeButton() {
  const [liked, setLiked] = useState(false);
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      <button
        aria-pressed={liked}
        aria-label="Like"
        onClick={() => setLiked(!liked)}
        style={{
          position: "relative",
          width: 64,
          height: 64,
          border: 0,
          background: "none",
          fontSize: 36,
        }}
      >
        <motion.span
          initial={false}
          animate={{
            scale: liked ? [1, 0.7, 1.25, 1] : 1,
            color: liked ? "#ff4e64" : "#8b8b95",
          }}
          style={{ display: "block" }}
        >
          ♥
        </motion.span>
        <AnimatePresence>
          {liked &&
            sparks.map((angle) => (
              <motion.span
                key={angle}
                aria-hidden="true"
                initial={{ x: 0, y: 0, opacity: 1 }}
                animate={{
                  x: Math.cos(angle) * 34,
                  y: Math.sin(angle) * 34,
                  opacity: 0,
                }}
                exit={{ opacity: 0 }}
                style={{
                  position: "absolute",
                  left: 29,
                  top: 29,
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  background: "#ff4e64",
                }}
              />
            ))}
        </AnimatePresence>
      </button>
    </MotionConfig>
  );
}
