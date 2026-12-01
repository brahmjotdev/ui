// ------------------------------------------------
// IMPORTS
// ------------------------------------------------

import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// ------------------------------------------------
// PACKAGE ROOT
// ------------------------------------------------

export function packageRoot(): string {
  let dir = dirname(fileURLToPath(import.meta.url));

  while (true) {
    const hasTemplates =
      existsSync(join(dir, "components", "button.tsx")) &&
      existsSync(join(dir, "styles", "globals.css")) &&
      existsSync(join(dir, "styles", "theme.css"));

    if (hasTemplates) return dir;

    const parent = dirname(dir);
    if (parent === dir) {
      throw new Error("Could not find the CLI templates.");
    }
    dir = parent;
  }
}
