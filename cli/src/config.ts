// ------------------------------------------------
// IMPORTS
// ------------------------------------------------

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ------------------------------------------------
// TYPES
// ------------------------------------------------

type CereviaConfig = {
  components: string;
  styles: string;
};

// ------------------------------------------------
// CONFIG
// ------------------------------------------------

const FILE = "cerevia.json";

function configPath(cwd: string): string {
  return join(cwd, FILE);
}

function readConfig(cwd: string): CereviaConfig {
  const file = configPath(cwd);
  if (!existsSync(file)) throw new Error("Run cerevia init first.");

  const raw = JSON.parse(readFileSync(file, "utf8")) as Partial<CereviaConfig>;
  if (!raw.components || !raw.styles) {
    throw new Error("cerevia.json must set components and styles.");
  }

  return {
    components: raw.components,
    styles: raw.styles,
  };
}

function writeConfig(cwd: string, config: CereviaConfig): void {
  writeFileSync(configPath(cwd), `${JSON.stringify(config, null, 2)}\n`);
}

// ------------------------------------------------
// EXPORTS
// ------------------------------------------------

export { configPath, readConfig, writeConfig };

export type { CereviaConfig };
