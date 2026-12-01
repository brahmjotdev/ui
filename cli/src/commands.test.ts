// ------------------------------------------------
// IMPORTS
// ------------------------------------------------

import { existsSync, readFileSync } from "node:fs";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { packageRoot } from "./package-root";
import { run } from "./run";

// ------------------------------------------------
// FIXTURES
// ------------------------------------------------

const dirs: string[] = [];

afterEach(async () => {
  await Promise.all(
    dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })),
  );
});

async function project(manifest: unknown = {}): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), "cerevia-"));
  dirs.push(dir);
  await writeFile(join(dir, "package.json"), `${JSON.stringify(manifest)}\n`);
  return dir;
}

function read(file: string): string {
  return readFileSync(file, "utf8");
}

function template(file: string): string {
  return read(join(packageRoot(), file));
}

// ------------------------------------------------
// TESTS
// ------------------------------------------------

describe("cerevia", () => {
  it("writes the neutral theme and installs the three packages", async () => {
    const cwd = await project();
    const installed: string[][] = [];
    const lines: string[] = [];

    await run(["init"], {
      cwd,
      install: (packages) => {
        installed.push([...packages]);
      },
      stdout: (message) => lines.push(message),
    });

    expect(installed).toEqual([["@cerevialabs/ui", "cn", "lucide-react"]]);
    expect(JSON.parse(read(join(cwd, "cerevia.json")))).toEqual({
      components: "components/ui",
      styles: "styles",
    });
    expect(read(join(cwd, "styles/theme.css"))).toBe(
      template("styles/theme.css"),
    );
    expect(read(join(cwd, "styles/globals.css"))).toBe(
      template("styles/globals.css"),
    );
    expect(read(join(cwd, "styles/color-tokens.css"))).toBe(
      template("styles/color-tokens.css"),
    );
    expect(lines[0]).toContain('@import "styles/theme.css"');
    expect(lines[0]).toContain('@import "styles/globals.css"');
  });

  it("fails without a package.json and when cerevia.json already exists", async () => {
    const empty = await mkdtemp(join(tmpdir(), "cerevia-"));
    dirs.push(empty);
    await expect(
      run(["init"], { cwd: empty, install: () => {}, stdout: () => {} }),
    ).rejects.toThrow(/package.json/);
    expect(existsSync(join(empty, "cerevia.json"))).toBe(false);

    const cwd = await project();
    const installed: string[][] = [];
    await run(["init"], {
      cwd,
      install: (packages) => {
        installed.push([...packages]);
      },
      stdout: () => {},
    });
    await expect(
      run(["init"], {
        cwd,
        install: (packages) => {
          installed.push([...packages]);
        },
        stdout: () => {},
      }),
    ).rejects.toThrow(/already exists/);
    expect(installed).toHaveLength(1);
  });

  it("leaves @cerevialabs/ui out of install when it is already a dependency", async () => {
    const cwd = await project({
      dependencies: { "@cerevialabs/ui": "0.4.0" },
    });
    const installed: string[][] = [];

    await run(["init"], {
      cwd,
      install: (packages) => {
        installed.push([...packages]);
      },
      stdout: () => {},
    });

    expect(installed).toEqual([["cn", "lucide-react"]]);
  });

  it("copies accordion with button and not the barrel", async () => {
    const cwd = await project();
    await run(["init"], { cwd, install: () => {}, stdout: () => {} });
    await run(["add", "accordion"], { cwd, stdout: () => {} });

    const dest = join(cwd, "components/ui");
    expect(read(join(dest, "accordion.tsx"))).toBe(
      template("components/accordion.tsx"),
    );
    expect(read(join(dest, "button.tsx"))).toBe(
      template("components/button.tsx"),
    );
    expect(existsSync(join(dest, "index.ts"))).toBe(false);
    expect(read(join(dest, "accordion.tsx"))).toContain('from "./button"');
  });

  it("copies scroll-area without button", async () => {
    const cwd = await project();
    await run(["init"], { cwd, install: () => {}, stdout: () => {} });
    await run(["add", "scroll-area"], { cwd, stdout: () => {} });

    const dest = join(cwd, "components/ui");
    expect(existsSync(join(dest, "scroll-area.tsx"))).toBe(true);
    expect(existsSync(join(dest, "button.tsx"))).toBe(false);
  });

  it("fails when the component file exists or the name is unknown", async () => {
    const cwd = await project();
    await run(["init"], { cwd, install: () => {}, stdout: () => {} });
    await run(["add", "button"], { cwd, stdout: () => {} });

    await expect(
      run(["add", "button"], { cwd, stdout: () => {} }),
    ).rejects.toThrow(/already exists/);
    await expect(
      run(["add", "dialog"], { cwd, stdout: () => {} }),
    ).rejects.toThrow(/Unknown component/);
    expect(read(join(cwd, "components/ui/button.tsx"))).toBe(
      template("components/button.tsx"),
    );
  });
});
