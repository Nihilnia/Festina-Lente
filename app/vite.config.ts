import path from "node:path";
import { defineConfig } from "vite";
import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";

// One codebase, two targets:
//   desktop (default): Tauri window, @platform -> desktop.ts (invoke/listen), output dist/
//   web (--mode web):  GitHub Pages, @platform -> web.ts (fetch ./progress.json, read-only), output dist-web/
export default defineConfig(({ mode }) => {
  const web = mode === "web";
  return {
    base: web ? "/Festina-Lente/" : "/",
    plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
    resolve: {
      alias: {
        "@platform": path.resolve(import.meta.dirname, "src/platform", web ? "web.ts" : "desktop.ts"),
      },
    },
    clearScreen: false,
    build: { outDir: web ? "dist-web" : "dist", emptyOutDir: true },
    server: {
      port: 1420,
      strictPort: true,
      watch: { ignored: ["**/src-tauri/**"] },
    },
  };
});
