import { useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";

const transition = { duration: 0.36, ease: [0.22, 1, 0.36, 1] } as const;

function Confirm({ close }: { close: () => void }) {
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
      aria-label="Delete project?"
      // Escape would remove it at once and skip the exit.
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      initial={{ opacity: 0, scale: 0.94, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      style={{
        padding: 24,
        border: 0,
        borderRadius: 18,
        // The shadow dims the page and fades along with the dialog.
        boxShadow: "0 0 0 100vmax #0009",
      }}
    >
      <h2>Delete project?</h2>
      <p>This cannot be undone.</p>
      <button onClick={close}>Cancel</button>
      <button onClick={close}>Delete</button>
    </motion.dialog>
  );
}

export default function ConfirmDialog() {
  const [open, setOpen] = useState(false);
  return (
    <MotionConfig transition={transition} reducedMotion="user">
      <button onClick={() => setOpen(true)}>Delete…</button>
      <AnimatePresence>
        {open && <Confirm close={() => setOpen(false)} />}
      </AnimatePresence>
    </MotionConfig>
  );
}
