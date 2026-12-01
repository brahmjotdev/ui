// ------------------------------------------------
// IMPORTS
// ------------------------------------------------

import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

import { readConfig } from "./config";
import { packageRoot } from "./package-root";

// ------------------------------------------------
// COMPONENTS
// ------------------------------------------------

const COMPONENTS = [
  "button",
  "collapsible",
  "scroll-area",
  "accordion",
] as const;

const ALSO_COPY: Record<(typeof COMPONENTS)[number], readonly string[]> = {
  button: [],
  collapsible: ["button"],
  "scroll-area": [],
  accordion: ["button"],
};

function filesFor(names: readonly string[]): string[] {
  if (names.length === 0) throw new Error("Name a component.");

  const needed = new Set<string>();
  for (const name of names) {
    if (!COMPONENTS.includes(name as (typeof COMPONENTS)[number])) {
      throw new Error(
        `Unknown component "${name}". Expected ${COMPONENTS.join(", ")}.`,
      );
    }
    needed.add(name);
    for (const extra of ALSO_COPY[name as (typeof COMPONENTS)[number]]) {
      needed.add(extra);
    }
  }

  return COMPONENTS.filter((name) => needed.has(name));
}

// ------------------------------------------------
// ADD
// ------------------------------------------------

export function add(
  cwd: string,
  names: readonly string[],
  overwrite = false,
): string {
  const config = readConfig(cwd);
  const files = filesFor(names);
  const root = packageRoot();
  const destDir = join(cwd, config.components);
  const targets = files.map((name) => join(destDir, `${name}.tsx`));

  if (!overwrite) {
    const existing = targets.find((file) => existsSync(file));
    if (existing) {
      throw new Error(
        `${existing} already exists. Pass --overwrite to replace it.`,
      );
    }
  }

  mkdirSync(destDir, { recursive: true });
  for (const name of files) {
    copyFileSync(
      join(root, "components", `${name}.tsx`),
      join(destDir, `${name}.tsx`),
    );
  }

  return `Added ${files.join(", ")}.`;
}
