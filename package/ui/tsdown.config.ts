// ------------------------------------------------
// IMPORTS
// ------------------------------------------------

import { defineConfig } from "tsdown";

export default defineConfig({
  entry: [
    "components/index.ts",
    "components/accordion/index.ts",
    "components/button/index.ts",
    "components/collapsible/index.ts",
    "components/scroll-area/index.ts",
    "utils/index.ts",
  ],
  format: ["esm"],
  unbundle: true,
  dts: true,
  clean: true,
  outDir: "build",
  platform: "neutral",
  outExtensions: () => ({ js: ".js" }),
  deps: {
    neverBundle: ["react", "react-dom", /^react\//],
  },
  suppressWarnings: ["module level directive"],
});
