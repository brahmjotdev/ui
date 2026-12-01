# Notes

Scratch / brainstorming only. **Not agent law.**

Durable conventions live in:

- [`.cursor/rules/`](../.cursor/rules/) — hard law
- [`.cursor/skills/`](../.cursor/skills/) — personas and workflows
- [PRODUCT.md](./PRODUCT.md), [ARCHITECTURE.md](./ARCHITECTURE.md), [components/](./components/)

If a note contradicts a rule or Spec Ready MD, the rule/MD wins. Move durable ideas into rules or specs; delete or park the rest here.

## Theming

Parked until the catalog is enough to build an app. Until then the CLI copies one achromatic `theme.css`. There is no `cerevia theme` and no docs paste page.

Bring this back as its own change:

- Same lightness steps as today's theme, in light and dark.
- Extra built-in ramps, named in `cerevia.json` and swapped by `cerevia theme <name>`:
  - stone: hue `80`, chroma `0.014`
  - slate: hue `260`, chroma `0.014`
  - zinc: hue `286`, chroma `0.008`
- Neutral stays chroma `0`, which writes hue `0`.
- `danger`, `warning`, `success`, and `info` keep the current oklch numbers in both schemes.
- `--z-button` / `--z-floating` stay `10` / `20`. Breakpoints stay `40rem`, `48rem`, `64rem`, `80rem`, `96rem`.
- A docs page takes hue `0–360` and chroma `0–0.04`, shows swatches, and offers CSS to paste over `styles/theme.css`. The CLI does not fetch that paste. The page does not restyle the docs site.
