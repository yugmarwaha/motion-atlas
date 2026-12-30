import { useId, useState } from "react";
import { motion, MotionConfig } from "motion/react";

const transition = { duration: 0.5, ease: [0.65, 0, 0.35, 1] } as const;
const tabs = ["Day", "Week", "Month"];

export default function AnimatedTabs() {
  const [active, setActive] = useState(tabs[0]);
  const id = useId();
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      <div
        role="group"
        aria-label="Range"
        style={{
          display: "inline-flex",
          padding: 4,
          borderRadius: 12,
          background: "#26262b",
        }}
      >
        {tabs.map((tab) => (
          <button
            key={tab}
            aria-pressed={tab === active}
            onClick={() => setActive(tab)}
            style={{
              position: "relative",
              padding: "10px 18px",
              border: 0,
              background: "none",
              color: "#f4f1e8",
            }}
          >
            {/* The same layoutId makes one pill travel between the tabs. */}
            {tab === active && (
              <motion.span
                layoutId={id}
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: 9,
                  background: "#6d4bff",
                }}
              />
            )}
            <span style={{ position: "relative" }}>{tab}</span>
          </button>
        ))}
      </div>
    </MotionConfig>
  );
}
