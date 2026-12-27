import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  assetsInclude: ["**/*.glb"],
  build: {
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/three")) return "three";
          if (id.includes("node_modules/d3")) return "d3";
          if (id.includes("node_modules/lucide-react")) return "icons";
          // Separate the stable React runtime without pulling exercise data into the initial page.
          if (/\/node_modules\/(react|react-dom|scheduler)\//.test(id)) return "react";
          // Each set of answers is fetched when one of its problems is opened.
          if (id.includes("/packages/courseware/src/answers/")) return undefined;
          if (id.includes("@brainbuilder/courseware") || id.includes("/packages/courseware/")) return "courseware";
        }
      }
    }
  },
  server: {
    port: 5173,
    strictPort: false,
    proxy: {
      "/api/code": {
        target: process.env.VITE_API_URL || "http://127.0.0.1:8080",
        changeOrigin: true
      }
    }
  },
  test: {
    environment: "jsdom",
    // Limit simultaneous DOMs on shared runners. Long keyboard journeys render multiple screens.
    maxWorkers: 3,
    // The longest take 14 seconds on a quiet runner, and the runners share a machine that can be three times slower.
    testTimeout: 60_000,
    // Node 26 exposes an unconfigured localStorage that shadows jsdom's storage.
    execArgv: process.allowedNodeEnvironmentFlags.has("--no-experimental-webstorage") ? ["--no-experimental-webstorage"] : [],
    setupFiles: "./src/vitest.setup.ts",
    css: true,
    exclude: ["tests/**", "node_modules/**", "dist/**"]
  }
});
