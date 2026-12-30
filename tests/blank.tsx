import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

/** Test-only. Renders one snippet with nothing else on the page. */
export async function mount(file: string) {
  const { default: Snippet } = await import(/* @vite-ignore */ file);
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <Snippet />
    </StrictMode>,
  );
  await new Promise((r) => requestAnimationFrame(r));
}
