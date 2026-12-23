import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/** Builds only the design book. Relative URLs let it be opened from any folder. */
export default defineConfig({
  plugins: [react()],
  base: "./",
  mode: "design",
  publicDir: false,
  build: { outDir: "dist-design", chunkSizeWarningLimit: 900, assetsInlineLimit: 0, rollupOptions: { input: "design.html" } },
});
