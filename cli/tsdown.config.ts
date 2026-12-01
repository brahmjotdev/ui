// ------------------------------------------------
// IMPORTS
// ------------------------------------------------

import { defineConfig } from "tsdown";

// ------------------------------------------------
// CONFIG
// ------------------------------------------------

export default defineConfig({
  entry: {
    cli: "src/cli.ts",
  },
  format: ["esm"],
  platform: "node",
  dts: false,
  clean: true,
  outDir: "build",
  outExtensions: () => ({ js: ".js" }),
});
