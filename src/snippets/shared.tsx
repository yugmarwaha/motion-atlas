import { useId, useLayoutEffect, useRef, useState } from "react";
import { motion, MotionConfig } from "motion/react";

const transition = { duration: 0.5, ease: [0.65, 0, 0.35, 1] } as const;

export default function SharedElement() {
  const [open, setOpen] = useState(false);
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const used = useRef(false);
  // The clicked button is replaced, so the new one takes over the focus.
  useLayoutEffect(() => {
    if (used.current) button.current?.focus({ preventScroll: true });
  }, [open]);
  const show = (next: boolean) => {
    used.current = true;
    setOpen(next);
  };
  const picture = {
    display: "block",
    border: 0,
    borderRadius: 14,
    background: "linear-gradient(#5d83bd, #f2b8a0 55%, #27375a 56%)",
  };
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      <div style={{ width: 320, height: 200 }}>
        {/* Two different elements. The shared layoutId joins them. */}
        {open ? (
          <motion.button
            key="large"
            ref={button}
            layoutId={id}
            aria-label="Close picture"
            onClick={() => show(false)}
            style={{ ...picture, width: 320, height: 200 }}
          />
        ) : (
          <motion.button
            key="small"
            ref={button}
            layoutId={id}
            aria-label="Open picture"
            onClick={() => show(true)}
            style={{ ...picture, width: 96, height: 72 }}
          />
        )}
      </div>
    </MotionConfig>
  );
}
