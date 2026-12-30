import { useId, useState } from "react";
import { motion, MotionConfig } from "motion/react";

const transition = { duration: 0.36, ease: [0.22, 1, 0.36, 1] } as const;

export default function FloatingField({ label = "Email" }) {
  const id = useId();
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const raised = focused || value !== "";
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      <div style={{ position: "relative", width: 280 }}>
        <input
          id={id}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            boxSizing: "border-box",
            width: "100%",
            height: 54,
            padding: "0 16px",
            border: `2px solid ${focused ? "#8c6cff" : "#8b8b95"}`,
            borderRadius: 12,
            background: "#fff",
            color: "#19191c",
            fontSize: 16,
          }}
        />
        {/* Its background cuts the border where the label sits. */}
        <motion.label
          htmlFor={id}
          initial={false}
          animate={{ y: raised ? -27 : 0, scale: raised ? 0.75 : 1 }}
          style={{
            position: "absolute",
            left: 12,
            top: 15,
            padding: "0 5px",
            background: "#fff",
            color: "#5d5b63",
            fontSize: 16,
            lineHeight: "24px",
            transformOrigin: "left center",
            pointerEvents: "none",
          }}
        >
          {label}
        </motion.label>
      </div>
    </MotionConfig>
  );
}
