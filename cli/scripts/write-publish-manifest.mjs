// ------------------------------------------------
// IMPORTS
// ------------------------------------------------

import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// ------------------------------------------------
// MANIFEST
// ------------------------------------------------

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const buildDir = join(packageRoot, "build");
const source = JSON.parse(
  readFileSync(join(packageRoot, "package.json"), "utf8"),
);

const manifest = {
  name: source.name,
  version: source.version,
  type: "module",
  bin: {
    cerevia: "./cli.js",
  },
};

writeFileSync(
  join(buildDir, "package.json"),
  `${JSON.stringify(manifest, null, 2)}\n`,
);

for (const dir of ["components", "styles"]) {
  rmSync(join(buildDir, dir), { recursive: true, force: true });
  cpSync(join(packageRoot, dir), join(buildDir, dir), { recursive: true });
}
