import { useState } from "react";
import { motion, MotionConfig } from "motion/react";

const transition = { duration: 0.5, ease: [0.65, 0, 0.35, 1] } as const;

function Digit({ value }: { value: number }) {
  return (
    <span style={{ display: "inline-block", height: "1em", overflow: "clip" }}>
      <motion.span
        initial={false}
        animate={{ y: `${-value}em` }}
        style={{ display: "block" }}
      >
        {Array.from("0123456789", (n) => (
          <span key={n} style={{ display: "block", height: "1em" }}>
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export default function NumberTicker() {
  const [value, setValue] = useState(2048);
  const text = value.toLocaleString("en");
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      <button onClick={() => setValue(value + 1343)}>Add 1,343</button>
      <p role="status" style={{ fontSize: 48, lineHeight: 1 }}>
        <span
          role="img"
          aria-label={text}
          style={{ display: "inline-flex", fontVariantNumeric: "tabular-nums" }}
        >
          {/* Keys count from the right, so the ones stay the ones. */}
          {Array.from(text, (c, i) =>
            /\d/.test(c) ? (
              <Digit key={text.length - i} value={+c} />
            ) : (
              <span key={text.length - i}>{c}</span>
            ),
          )}
        </span>
      </p>
    </MotionConfig>
  );
}
