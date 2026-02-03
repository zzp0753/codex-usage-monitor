import { build } from "esbuild";
import { mkdir } from "node:fs/promises";

await mkdir("public", { recursive: true });

await build({
  entryPoints: ["frontend/app.tsx"],
  bundle: true,
  format: "iife",
  platform: "browser",
  target: ["es2020"],
  sourcemap: true,
  minify: true,
  outfile: "public/app.js",
  define: {
    "process.env.NODE_ENV": "\"production\"",
  },
});
