import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    include: [
      "package/ui/**/*.test.ts",
      "package/ui/**/*.test.tsx",
      "cli/**/*.test.ts",
      "src/docs/**/*.test.ts",
      "src/docs/**/*.test.tsx",
    ],
  },
  resolve: {
    alias: [
      {
        find: "@cerevialabs/ui",
        replacement: path.resolve(root, "./package/ui"),
      },
      {
        find: "@cli/components",
        replacement: path.resolve(root, "./cli/components/index.ts"),
      },
      { find: /^@\//, replacement: `${path.resolve(root, "./src")}/` },
    ],
  },
});
