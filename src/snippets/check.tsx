import { useState } from "react";
import { motion } from "motion/react";

const transition = { duration: 0.5, ease: [0.65, 0, 0.35, 1] } as const;

export default function Checkmark() {
  const [done, setDone] = useState(false);
  // Drawing in place moves nothing, so it can stay with reduced motion.
  return (
    <label style={{ position: "relative", display: "inline-flex", gap: 10 }}>
      <input
        type="checkbox"
        checked={done}
        onChange={() => setDone(!done)}
        // Empty but not hidden, so it still shows the browser's focus ring.
        style={{
          appearance: "none",
          position: "absolute",
          width: 26,
          height: 26,
          margin: 0,
          border: 0,
          borderRadius: 13,
        }}
      />
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
        <circle cx="13" cy="13" r="12" stroke="#4fb86f" strokeWidth="2" />
        <motion.path
          d="M7 13.5 11.5 18 19 9"
          stroke="#4fb86f"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }}
          transition={{ ...transition, opacity: { duration: 0.05 } }}
        />
      </svg>
      Pack the tent
    </label>
  );
}
