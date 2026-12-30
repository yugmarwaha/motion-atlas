import { motion, useReducedMotion } from "motion/react";

const transition = { duration: 8, ease: "linear" } as const;
const names = ["Studio", "Harbor", "Summit", "Valley"];

export default function Marquee() {
  const calm = useReducedMotion();
  // Two identical halves. After moving by one half, the loop starts over.
  return (
    <div style={{ overflow: "hidden" }}>
      <motion.div
        animate={calm ? undefined : { x: ["0%", "-50%"] }}
        transition={{ ...transition, repeat: Infinity }}
        style={{ display: "flex", width: "max-content" }}
      >
        {[0, 1].map((half) => (
          <ul
            key={half}
            aria-hidden={half === 1}
            style={{
              display: "flex",
              flex: "none",
              margin: 0,
              padding: 0,
              listStyle: "none",
              fontSize: 32,
            }}
          >
            {names.map((name) => (
              <li key={name} style={{ paddingRight: 48 }}>
                {name}
              </li>
            ))}
          </ul>
        ))}
      </motion.div>
    </div>
  );
}
