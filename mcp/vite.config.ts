import { defineConfig } from "vite";

// One file with everything inside, so running it needs only Node.
export default defineConfig({
  root: import.meta.dirname,
  publicDir: false,
  ssr: { noExternal: true },
  build: {
    ssr: "server.ts",
    target: "node20",
    emptyOutDir: true,
    rolldownOptions: {
      output: { codeSplitting: false, banner: "#!/usr/bin/env node" },
    },
  },
});
