// ------------------------------------------------
// IMPORTS
// ------------------------------------------------

import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// ------------------------------------------------
// TYPES
// ------------------------------------------------

type Installer = (
  packages: readonly string[],
  cwd: string,
) => void | Promise<void>;

type PackageManifest = {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};

// ------------------------------------------------
// INSTALL
// ------------------------------------------------

const PACKAGES = ["@cerevialabs/ui", "cn", "lucide-react"] as const;

function packagesToInstall(cwd: string): string[] {
  const manifest = JSON.parse(
    readFileSync(join(cwd, "package.json"), "utf8"),
  ) as PackageManifest;
  const present = new Set([
    ...Object.keys(manifest.dependencies ?? {}),
    ...Object.keys(manifest.devDependencies ?? {}),
  ]);

  return PACKAGES.filter(
    (name) => name !== "@cerevialabs/ui" || !present.has(name),
  );
}

function npmInstall(packages: readonly string[], cwd: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn("npm", ["install", ...packages], {
      cwd,
      stdio: "inherit",
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`npm install exited with ${code ?? "no code"}.`));
    });
  });
}

// ------------------------------------------------
// EXPORTS
// ------------------------------------------------

export { npmInstall, packagesToInstall };

export type { Installer };
