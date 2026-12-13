# @keo/tokens

Design tokens for [Mahak](https://github.com/keo-dev10/Mahak): colors, typography
(Vazirmatn-ready, Persian line heights), spacing, radius, shadows and motion — with light and dark themes
driven by CSS variables.

## Install

```bash
pnpm add @keo/tokens
```

## With Tailwind CSS v4

```css
@import 'tailwindcss';
@import '@keo/tokens/tailwind.css';
```

Then use semantic utilities that follow the active theme automatically: `bg-background`, `text-foreground`,
`bg-primary text-primary-foreground`, `border-border`, `shadow-md`, `rounded-lg`. The raw palettes are
available as `brand-*`, `ink-*`, `danger-*`, `success-*`, `warning-*` and `info-*`.

## With plain CSS

```css
@import '@keo/tokens/tokens.css';

.card {
  background: var(--mahak-surface-raised);
  color: var(--mahak-foreground);
  border: 1px solid var(--mahak-border);
  border-radius: var(--mahak-radius-lg);
  box-shadow: var(--mahak-shadow-md);
}
```

## Themes

Light is the default. Set `data-theme="dark"` (or `"light"`) on `<html>` — or any container — to force a
theme. Without `data-theme`, the OS preference (`prefers-color-scheme`) applies.

## In TypeScript

```ts
import { contrastRatio, themes } from '@keo/tokens';

contrastRatio(themes.light.colors.primary, themes.light.colors.background); // ≥ 4.5
```

## Notes

- Fonts are not bundled. Load Vazirmatn yourself (for example with `@fontsource-variable/vazirmatn`).
- There are no letter-spacing tokens on purpose: tracking breaks Arabic-script letter joining.
- Under `prefers-reduced-motion: reduce`, all `--mahak-duration-*` tokens become `0ms`.

## License

MIT
