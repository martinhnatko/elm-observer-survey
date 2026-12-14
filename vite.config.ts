import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  // Relative paths, so the site works under any GitHub Pages sub-path.
  base: "./",
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        runner: resolve(import.meta.dirname, "runner.html"),
      },
    },
  },
});
