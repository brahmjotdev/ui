# Product

## Problem

Teams need a broad, accessible React component set that is headless by default and easy for both humans and AI agents to extend—without locking styles into the npm package.

## Who

- Product engineers building React + TypeScript apps
- Design-system owners who want copyable styled variants
- AI coding agents that must follow a strict component anatomy

## Versioning

One number for the git tag, `@cerevialabs/ui`, and `@cerevialabs/ui-cli`. Current number: `0.5.0`.

| What landed on `main`                                                                         | Bump  | Example           |
| --------------------------------------------------------------------------------------------- | ----- | ----------------- |
| A shipped catalog component, or a new public surface (npm export, CLI command, shipped theme) | minor | `0.5.0` → `0.6.0` |
| Fix, chore, docs, rules                                                                       | patch | `0.5.0` → `0.5.1` |
| Package ready                                                                                 | major | `1.0.0`           |

**Package ready** means every component in [INDEX.md](./components/INDEX.md) is Shipped through the headless package and the CLI, and that public API is the one we keep stable. The first npm publish is still `0.x`. It is not `1.0.0`.

The bump is part of the commit that lands on `main`. A feature branch does not change the version npm serves.

## Success (current / 0.x slice)

- Ship **Button** (single), **Collapsible** (compound), **Scroll Area** (compound), and **Accordion** (compound) as headless package components and styled CLI wrappers
- Ship shared utils including **`usePresence`** (lifecycle; not a catalog component)
- Catalog components ship **both** headless and styled unless that component’s spec says headless-only or styled-only
- Ship docs pages in this Next.js app for those components
- Spec-first workflow enforced: no component code without a Spec Ready MD
- Internal **Disclosure** supports Collapsible and Accordion; not a public catalog product

## Current / 0.x in scope

- Headless: Button, Collapsible, Scroll Area, Accordion
- Util: `usePresence` (+ helpers) under `package/ui/utils` — used by Disclosure and later Floating/overlays
- Internal: Disclosure (composed by Collapsible and Accordion items; not docs/CLI product). Accordion root owns the group; each item is a Disclosure facade
- CLI styled wrappers for Button, Collapsible, Scroll Area, and Accordion
- Docs site pages for Button, Collapsible, Scroll Area, and Accordion (`src/app` + docs-kit under `src/docs`)
- Accordion is Shipped: headless package, CLI wrapper, and docs page
- Shared utils (`mergeProps`, `useRender`, `dataAttrs`, `applyA11y`, `applyAttrs`, `useControllableState`, `usePresence`, …)
- Vitest colocated with headless components and utils
- Agent rules + skills for build-from-MD workflow
- Publish `@cerevialabs/ui` and `@cerevialabs/ui-cli` from this repo (see Distribution)

## Current / 0.x out of scope

- **Presence compound component** (`Presence.Root` / `.Trigger` / `.Content`) — deleted; use util + composition
- Rest of the component catalog in [INDEX.md](./components/INDEX.md) (backlog only)
- Fallow as a CI gate (local `.fallowrc.json` + `npm run fallow` is fine; do not fail PRs on it yet)
- A remote component registry, a styled npm package, and a CommonJS build
- npm publish from any branch other than `main`

## Non-goals

- Matching every competitor feature in the current slice
- Card-heavy marketing docs site
- Replacing Next.js `AGENTS.md` auto-notice

## Stack

- React 19, Next.js 16 (App Router), TypeScript (strict)
- Tailwind CSS 4, React Compiler
- Vitest + Testing Library for headless tests

## Distribution

Headless behavior is the npm package. Styled components and one theme ship inside the CLI package. `add` copies those files into the user's project. The docs site is not the install source.

Headless source is `package/ui`. Styled templates are `cli/components`. The headless `build/`, `cli/styles/`, `@cerevialabs/ui-cli`, and the fresh Next.js proof have landed. Extra themes and a custom paste stay parked in [NOTES.md](./NOTES.md) until the catalog is enough for an app. Target layout:

```
package/ui/          # @cerevialabs/ui — source, package.json, compiled build/
cli/                 # @cerevialabs/ui-cli
  components/        # styled templates the CLI copies
  styles/
    globals.css      # z-index and breakpoint tokens
    color-tokens.css # color aliases, imported by globals.css
    theme.css        # one achromatic palette
src/app + src/docs   # docs site
```

### Headless package

`@cerevialabs/ui`. Compiled ESM plus `.d.ts`, published from `build/`. `"sideEffects": false`. Peer dependencies: `react` and `react-dom` at 19. No Tailwind, `cn`, or `lucide-react`.

Public entries, matching how this repo already imports:

- `@cerevialabs/ui/components`
- `@cerevialabs/ui/components/<name>` for each catalog component
- `@cerevialabs/ui/utils` — the current utils barrel

`internal/disclosure` is not an export. Same publish shape as Base UI `@base-ui/react` 1.9: explicit subpaths, `sideEffects: false`, consumers get the compiled directory. We do not publish their `./internals/*` paths, and we do not add a second CommonJS build.

### CLI

Bin: `cerevia`. Package: `@cerevialabs/ui-cli`. Same version as `@cerevialabs/ui`.

`init` writes `cerevia.json` in the user's project. It records where files go. Omitted paths use these defaults:

- `components`: `components/ui`
- `styles`: `styles`

`init` also installs `@cerevialabs/ui`, `cn`, and `lucide-react`, and copies `globals.css`, `color-tokens.css`, and `theme.css`.

`theme.css` holds the values: colors, z-index, breakpoints. `color-tokens.css` maps color tokens onto those values (`--color-primary: var(--primary)`, and the same for the rest). `globals.css` imports that file and maps z-index and breakpoint tokens. Neither file includes docs-site layout CSS. The site keeps `src/styles/theme.css`, which imports `color-tokens.css` and is what `src/docs/styles.css` references. Theme value files stay on their own chain.

### Commands

- `cerevia init` — write `cerevia.json`, install deps, write `globals.css`, `color-tokens.css`, and `theme.css`
- `cerevia add <component…>` — copy those styled files into the components path. Accordion and Collapsible also copy Button, because their templates import it

### Release

npm `latest` publishes only from `main`, and only for a git tag `vX.Y.Z` that matches both package versions. Feature branches push for a docs preview. They do not publish, and they do not get an npm dist-tag. The preview builds from source in the branch.

`npm run proof` is the check that the tarball works: a fresh Next.js app outside this repo, with no path alias into it, runs `init`, `add button accordion`, and renders both. Tests inside this repo still use the TypeScript path alias, so they do not prove the publish.
