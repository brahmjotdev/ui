// ------------------------------------------------
// IMPORTS
// ------------------------------------------------

import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

import { configPath, writeConfig } from "./config";
import { type Installer, npmInstall, packagesToInstall } from "./install";
import { packageRoot } from "./package-root";

// ------------------------------------------------
// TYPES
// ------------------------------------------------

type InitOptions = {
  cwd: string;
  components?: string;
  styles?: string;
  force?: boolean;
  install?: Installer;
};

// ------------------------------------------------
// INIT
// ------------------------------------------------

async function init(options: InitOptions): Promise<string> {
  const cwd = options.cwd;
  const components = options.components || "components/ui";
  const styles = options.styles || "styles";

  if (!existsSync(join(cwd, "package.json"))) {
    throw new Error(
      "No package.json in this directory. Run cerevia init from a project.",
    );
  }
  if (existsSync(configPath(cwd)) && !options.force) {
    throw new Error(
      "cerevia.json already exists. Pass --force to rewrite the config and CSS files.",
    );
  }

  const packages = packagesToInstall(cwd);
  await (options.install ?? npmInstall)(packages, cwd);

  const root = packageRoot();
  const stylesDir = join(cwd, styles);
  mkdirSync(stylesDir, { recursive: true });
  copyFileSync(
    join(root, "styles", "globals.css"),
    join(stylesDir, "globals.css"),
  );
  copyFileSync(
    join(root, "styles", "color-tokens.css"),
    join(stylesDir, "color-tokens.css"),
  );
  copyFileSync(join(root, "styles", "theme.css"), join(stylesDir, "theme.css"));
  writeConfig(cwd, { components, styles });

  const dir = styles.replaceAll("\\", "/").replace(/\/$/, "");
  return `Add these imports to the Tailwind entry:\n\n@import "${dir}/theme.css";\n@import "${dir}/globals.css";`;
}

// ------------------------------------------------
// EXPORTS
// ------------------------------------------------

export { init };

export type { InitOptions };
