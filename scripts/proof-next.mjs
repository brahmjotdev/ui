// ------------------------------------------------
// IMPORTS
// ------------------------------------------------

import { spawn } from "node:child_process";
import { access, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// ------------------------------------------------
// PATHS
// ------------------------------------------------

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

function run(command, args, cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, stdio: "inherit" });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} ${args.join(" ")} exited with ${code ?? "no code"}.`));
    });
  });
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      const port = typeof address === "object" && address ? address.port : 0;
      server.close((error) => (error ? reject(error) : resolve(port)));
    });
  });
}

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function waitForHtml(port) {
  const url = `http://127.0.0.1:${port}/`;
  const deadline = Date.now() + 60_000;
  let last = "no response";

  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return await response.text();
      last = `status ${response.status}`;
    } catch (error) {
      last = error instanceof Error ? error.message : String(error);
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  throw new Error(`Proof server did not respond: ${last}`);
}

// ------------------------------------------------
// APP
// ------------------------------------------------

async function writeApp(appDir, uiTarball, cliTarball) {
  await writeFile(
    join(appDir, "package.json"),
    `${JSON.stringify(
      {
        name: "cerevia-proof",
        private: true,
        scripts: {
          build: "next build",
          start: "next start",
        },
        dependencies: {
          "@cerevialabs/ui-cli": `file:${cliTarball}`,
          "@cerevialabs/ui": `file:${uiTarball}`,
          "@tailwindcss/turbopack": "^4",
          next: "^16.4.6",
          react: "19.3.0",
          "react-dom": "19.3.0",
          tailwindcss: "^4",
        },
        devDependencies: {
          "@types/node": "^22",
          "@types/react": "^19",
          "@types/react-dom": "^19",
          typescript: "^5",
        },
      },
      null,
      2,
    )}\n`,
  );

  await writeFile(
    join(appDir, "tsconfig.json"),
    `${JSON.stringify(
      {
        compilerOptions: {
          target: "ES2017",
          lib: ["dom", "dom.iterable", "esnext"],
          allowJs: true,
          skipLibCheck: true,
          strict: true,
          noEmit: true,
          esModuleInterop: true,
          module: "esnext",
          moduleResolution: "bundler",
          resolveJsonModule: true,
          isolatedModules: true,
          jsx: "react-jsx",
          plugins: [{ name: "next" }],
          paths: { "@/*": ["./*"] },
        },
        include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
        exclude: ["node_modules"],
      },
      null,
      2,
    )}\n`,
  );

  await writeFile(
    join(appDir, "next-env.d.ts"),
    `/// <reference types="next" />\n/// <reference types="next/image-types/global" />\n`,
  );

  await writeFile(
    join(appDir, "next.config.ts"),
    `import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
`,
  );

  await writeFile(
    join(appDir, "app/layout.tsx"),
    `import "./globals.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
`,
  );

  await writeFile(join(appDir, "app/globals.css"), "");
  await writeFile(
    join(appDir, "app/page.tsx"),
    `export default function Page() {
  return null;
}
`,
  );
}

function writePage(appDir) {
  return writeFile(
    join(appDir, "app/page.tsx"),
    `"use client";

import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

export default function Page() {
  return (
    <>
      <Button>Proof button</Button>
      <Accordion.Root defaultValue="one">
        <Accordion.Item value="one">
          <Accordion.Header>
            <Accordion.Trigger>Proof trigger</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Proof content</Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    </>
  );
}
`,
  );
}

// ------------------------------------------------
// PROOF
// ------------------------------------------------

async function main() {
  const appDir = await mkdtemp(join(tmpdir(), "cerevia-proof-"));
  let passed = false;
  let server;

  try {
    await mkdir(join(appDir, "app"), { recursive: true });
    await run(
      "npm",
      ["pack", join(repoRoot, "package/ui/build"), "--pack-destination", appDir],
      repoRoot,
    );
    await run(
      "npm",
      ["pack", join(repoRoot, "cli/build"), "--pack-destination", appDir],
      repoRoot,
    );

    const packed = await readdir(appDir);
    const uiTarball = packed.find((name) => name.startsWith("cerevialabs-ui-"));
    const cliTarball = packed.find((name) => name.startsWith("cerevialabs-cli-"));
    if (!uiTarball || !cliTarball) {
      throw new Error(`Missing tarballs in ${appDir}: ${packed.join(", ")}`);
    }

    await writeApp(appDir, uiTarball, cliTarball);
    await run("npm", ["install"], appDir);

    const uiPackage = JSON.parse(
      await readFile(
        join(appDir, "node_modules/@cerevialabs/ui/package.json"),
        "utf8",
      ),
    );
    if ("private" in uiPackage) {
      throw new Error("Installed @cerevialabs/ui is private.");
    }
    const componentsImport = uiPackage.exports?.["./components"]?.import;
    if (typeof componentsImport !== "string" || !componentsImport.endsWith(".js")) {
      throw new Error(
        `Installed @cerevialabs/ui ./components import is ${String(componentsImport)}.`,
      );
    }

    const cliBin = join(appDir, "node_modules/@cerevialabs/ui-cli/cli.js");
    await run(process.execPath, [cliBin, "init"], appDir);
    await run(process.execPath, [cliBin, "add", "button", "accordion"], appDir);

    const button = await readFile(
      join(appDir, "components/ui/button.tsx"),
      "utf8",
    );
    const accordion = await readFile(
      join(appDir, "components/ui/accordion.tsx"),
      "utf8",
    );
    if (!button.includes('from "@cerevialabs/ui/components"')) {
      throw new Error("Copied button.tsx does not import @cerevialabs/ui/components.");
    }
    if (!accordion.includes('from "./button"')) {
      throw new Error("Copied accordion.tsx does not import ./button.");
    }
    if (await exists(join(appDir, "components/ui/index.ts"))) {
      throw new Error("add copied components/ui/index.ts.");
    }

    await writeFile(
      join(appDir, "app/globals.css"),
      `@import "../styles/theme.css";\n@import "../styles/globals.css";\n`,
    );
    await writePage(appDir);

    await run("npx", ["next", "build"], appDir);

    const port = await freePort();
    server = spawn(
      process.execPath,
      [join(appDir, "node_modules/next/dist/bin/next"), "start", "-p", String(port)],
      { cwd: appDir, stdio: ["ignore", "pipe", "pipe"] },
    );
    let serverLog = "";
    server.stdout?.on("data", (chunk) => {
      serverLog = `${serverLog}${chunk}`.slice(-4000);
    });
    server.stderr?.on("data", (chunk) => {
      serverLog = `${serverLog}${chunk}`.slice(-4000);
    });

    const html = await waitForHtml(port).catch((error) => {
      throw new Error(`${error.message}\n${serverLog}`);
    });
    for (const text of ["Proof button", "Proof trigger", "Proof content"]) {
      if (!html.includes(text)) {
        throw new Error(`Rendered page is missing "${text}".\n${serverLog}`);
      }
    }

    process.stdout.write("Proof rendered Button and Accordion.\n");
    passed = true;
  } catch (error) {
    process.stderr.write(`Proof app left at ${appDir}\n`);
    throw error;
  } finally {
    server?.kill("SIGTERM");
    if (passed) await rm(appDir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
