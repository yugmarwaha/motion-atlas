import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { pages } from "./tools/pages.ts";

export default defineConfig({
  plugins: [react(), pages()],
  server: { host: "127.0.0.1", port: 5173 },
  build: {
    rolldownOptions: {
      onwarn(warning, report) {
        // This is a client-only SPA, so there is no server/client boundary.
        if (
          warning.code === "MODULE_LEVEL_DIRECTIVE" &&
          warning.message.includes("use client")
        )
          return;
        report(warning);
      },
      output: {
        codeSplitting: {
          groups: [
            {
              name: "react",
              test: /node_modules\/(react-dom|react|scheduler)\//,
            },
          ],
        },
      },
    },
  },
});
