# Distribution

Build order for publishing headless on npm and copying styled files with the CLI. The contract lives in [PRODUCT.md](./PRODUCT.md). This file is the chunk sequence.

`main` is `0.5.0`. The tag `v0.5.0` and the npm publish are still Chunk 7. They need an npm login that can publish the `@cerevialabs` scope.

## Chunk 1 — Layout

Landed. Headless source is `package/ui` (`@cerevialabs/ui`, private workspace, exports point at source). Styled templates are `cli/components`. Docs and app import them from `@cli/components`.

No compiler. No CLI binary. No version bump.

## Chunk 2 — Headless build

Landed. `npm run build:ui` compiles ESM and `.d.ts` into `package/ui/build` with `tsdown` (`unbundle`). `"sideEffects": false`. Peers `react` and `react-dom` at `^19`. No Tailwind, `cn`, or `lucide-react`.

Public entries:

- `@cerevialabs/ui/components`
- `@cerevialabs/ui/components/accordion`
- `@cerevialabs/ui/components/button`
- `@cerevialabs/ui/components/collapsible`
- `@cerevialabs/ui/components/scroll-area`
- `@cerevialabs/ui/utils`

`internal/disclosure` stays unexported. The local tarball check passed. Do not publish.

## Chunk 3 — Styles

Landed. `cli/styles/globals.css` is tokens only. It does not include docs-site layout CSS. The color aliases live once in `cli/styles/color-tokens.css`. `globals.css` and `src/styles/theme.css` both import that file. `cli/styles/theme.css` is the one achromatic palette `init` copies. The docs site keeps its own copy of the values.

`cli/styles` does not import `src`. Theme value files do not import `globals.css`. `src/docs` does not import `cli/styles`. `globals.css` and the theme files do not import each other.

In the user project, `theme.css` holds colors, z-index, and breakpoints. `globals.css` maps tokens onto those values (`--color-primary: var(--primary)`, and the same for the rest).

## Chunk 4 — CLI

Landed. Package `@cerevialabs/ui-cli`, bin `cerevia`, same version as `@cerevialabs/ui`. Init does not edit the user's CSS entry. It prints the `theme.css` and `globals.css` imports. If `@cerevialabs/ui` is already a dependency, init leaves it out of the install. Tests use a temp directory and do not call npm.

- `cerevia init` writes `cerevia.json`. Defaults: `components` → `components/ui`, `styles` → `styles`. Installs `@cerevialabs/ui`, `cn`, and `lucide-react`. Writes `globals.css`, `color-tokens.css`, and `theme.css`. `globals.css` imports `color-tokens.css` from the same directory.
- `cerevia add <component…>` copies those styled templates. Accordion and Collapsible also copy Button, because their templates import it.

Styled files and the one theme ship inside this package. There is no remote component registry.

First consumer: a Next.js App Router app on Tailwind 4 and React 19.

## Chunk 5 — Proof

Landed. `npm run proof` packs both tarballs and installs them in a temporary Next.js app outside this repo. That app has no path alias into this repo. It runs `init` and `add button accordion`, then renders both. Tests inside this repo still use the TypeScript path alias, so they do not prove the publish.

## Chunk 6 — Custom theme on the docs site

Parked. One neutral `theme.css` until the catalog is enough for an app. The extra ramps and the paste page are in [NOTES.md](./NOTES.md). No `cerevia theme` until then.

## Chunk 7 — Publish

The preview is confirmed and `main` is `0.5.0`. Tag `v0.5.0` on `main` only, then publish `@cerevialabs/ui` and `@cerevialabs/ui-cli` to npm `latest` at that same number. Needs an npm login for the `@cerevialabs` scope. Feature branches do not publish and do not get a dist-tag.
