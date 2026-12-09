import { defineConfig } from "tsup";

export default defineConfig({
  entry: { index: "src/index.ts" },
  format: ["esm"],
  dts: true,
  target: "es2022",
  sourcemap: true,
  // Every export is a client component or hook: keep the Next.js App Router boundary.
  banner: { js: '"use client";' },
  external: ["react"],
});
