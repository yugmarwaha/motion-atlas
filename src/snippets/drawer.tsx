import { useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";

const transition = { duration: 0.36, ease: [0.22, 1, 0.36, 1] } as const;

function Drawer({ close }: { close: () => void }) {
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
      aria-label="Menu"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      initial={{ x: "-100%" }}
      animate={{ x: 0 }}
      exit={{ x: "-100%" }}
      style={{
        position: "fixed",
        inset: "0 auto 0 0",
        width: 260,
        height: "100dvh",
        maxHeight: "none",
        margin: 0,
        padding: 24,
        border: 0,
        background: "#26262b",
        color: "#f4f1e8",
      }}
    >
      <button onClick={close}>Close</button>
      <p>Home</p>
      <p>Places</p>
    </motion.dialog>
  );
}

export default function NavigationDrawer() {
  const [open, setOpen] = useState(false);
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      <button onClick={() => setOpen(true)}>Menu</button>
      <AnimatePresence>
        {open && <Drawer close={() => setOpen(false)} />}
      </AnimatePresence>
    </MotionConfig>
  );
}
