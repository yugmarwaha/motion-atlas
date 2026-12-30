import { useState, type FormEvent } from "react";
import { useAnimate, useReducedMotion } from "motion/react";

const transition = { duration: 0.4, ease: "linear" } as const;

export default function ShakeOnError() {
  const [field, animate] = useAnimate<HTMLInputElement>();
  const [error, setError] = useState("");
  const calm = useReducedMotion();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const valid = field.current.value.includes("@");
    setError(valid ? "" : "Enter an address with an @.");
    if (valid) return;
    field.current.focus();
    if (!calm)
      void animate(field.current, { x: [0, -10, 9, -7, 5, -2, 0] }, transition);
  };
  // The message says what is wrong. The shake only draws attention to it.
  return (
    <form noValidate onSubmit={submit}>
      <input
        ref={field}
        aria-label="Email"
        aria-invalid={!!error}
        aria-describedby="email-error"
        style={{
          padding: 10,
          border: `2px solid ${error ? "#e5483d" : "#888"}`,
        }}
      />
      <button>Subscribe</button>
      <p id="email-error" role="alert">
        {error}
      </p>
    </form>
  );
}
