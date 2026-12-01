// ------------------------------------------------
// IMPORTS
// ------------------------------------------------

import { parseArgs } from "node:util";

import { add } from "./add";
import { init } from "./init";
import { type Installer } from "./install";

// ------------------------------------------------
// TYPES
// ------------------------------------------------

type RunContext = {
  cwd?: string;
  install?: Installer;
  stdout?: (message: string) => void;
};

// ------------------------------------------------
// RUN
// ------------------------------------------------

const USAGE = `cerevia init [--components <path>] [--styles <path>] [--force]
cerevia add <component...> [--overwrite]`;

async function run(argv: string[], context: RunContext = {}): Promise<void> {
  const cwd = context.cwd ?? process.cwd();
  const stdout =
    context.stdout ??
    ((message: string) => {
      process.stdout.write(`${message}\n`);
    });

  const { positionals, values } = parseArgs({
    args: argv,
    strict: true,
    allowPositionals: true,
    options: {
      components: { type: "string" },
      styles: { type: "string" },
      force: { type: "boolean", default: false },
      overwrite: { type: "boolean", default: false },
    },
  });

  const [command, ...rest] = positionals;

  if (command === "init") {
    if (rest.length > 0) {
      throw new Error(`Unexpected argument "${rest[0]}".\n\n${USAGE}`);
    }
    stdout(
      await init({
        cwd,
        components: values.components,
        styles: values.styles,
        force: values.force,
        install: context.install,
      }),
    );
    return;
  }

  if (command === "add") {
    stdout(add(cwd, rest, values.overwrite));
    return;
  }

  if (!command) throw new Error(USAGE);
  throw new Error(`Unknown command "${command}".\n\n${USAGE}`);
}

// ------------------------------------------------
// EXPORTS
// ------------------------------------------------

export { run };

export type { RunContext };
