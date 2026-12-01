// ------------------------------------------------
// IMPORTS
// ------------------------------------------------

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// ------------------------------------------------
// MANIFEST
// ------------------------------------------------

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = JSON.parse(
  readFileSync(join(packageRoot, "package.json"), "utf8"),
);

const exports = Object.fromEntries(
  Object.entries(source.exports).map(([key, value]) => {
    const specifier = String(value);
    return [
      key,
      {
        types: specifier.replace(/\.ts$/, ".d.ts"),
        import: specifier.replace(/\.ts$/, ".js"),
      },
    ];
  }),
);

const manifest = {
  name: source.name,
  version: source.version,
  type: "module",
  sideEffects: false,
  exports,
  peerDependencies: source.peerDependencies,
};

writeFileSync(
  join(packageRoot, "build", "package.json"),
  `${JSON.stringify(manifest, null, 2)}\n`,
);
