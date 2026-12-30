import { useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";

const transition = { duration: 0.36, ease: [0.22, 1, 0.36, 1] } as const;

function Sheet({ close }: { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  // showModal keeps the focus inside. close gives it back to the opener, and
  // has to run while the dialog is still on the page.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <motion.dialog
      ref={ref}
      aria-label="Share"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0.05, bottom: 1 }}
      // A long pull or a quick flick closes it.
      onDragEnd={(_, { offset, velocity }) => {
        if (offset.y > 120 || velocity.y > 500) close();
      }}
      style={{
        position: "fixed",
        inset: "auto 0 0",
        boxSizing: "border-box",
        width: "100%",
        maxWidth: "none",
        height: 260,
        margin: 0,
        padding: 24,
        border: 0,
        borderRadius: "20px 20px 0 0",
        background: "#f4f1e8",
        color: "#19191c",
        touchAction: "none",
      }}
    >
      <button onClick={close}>Done</button>
    </motion.dialog>
  );
}

export default function BottomSheet() {
  const [open, setOpen] = useState(false);
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      <button onClick={() => setOpen(true)}>Open sheet</button>
      <AnimatePresence>
        {open && <Sheet close={() => setOpen(false)} />}
      </AnimatePresence>
    </MotionConfig>
  );
}
