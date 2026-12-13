import { describe, expect, it } from 'vitest';

import { buildTailwindCss, buildTokensCss } from './css';
import { themes } from './themes';

describe('buildTokensCss', () => {
  const css = buildTokensCss();

  it('defines every semantic color for light and dark', () => {
    for (const name of Object.keys(themes.light.colors)) {
      const declaration = `--mahak-${name}:`;
      // light block + dark block + prefers-color-scheme block
      expect(css.split(declaration).length - 1, declaration).toBe(3);
    }
  });

  it('uses light as the default and supports forced dark', () => {
    expect(css).toContain(":root,\n[data-theme='light'] {");
    expect(css).toContain("[data-theme='dark'] {");
    expect(css).toContain('color-scheme: light;');
    expect(css).toContain('color-scheme: dark;');
  });

  it('follows the OS preference only when no explicit theme is set', () => {
    expect(css).toContain('@media (prefers-color-scheme: dark)');
    expect(css).toContain(":root:not([data-theme='light']):not([data-theme='dark'])");
  });

  it('zeroes motion durations for prefers-reduced-motion', () => {
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toContain('--mahak-duration-fast: 0ms;');
  });

  it('exposes the Vazirmatn font stack', () => {
    expect(css).toContain('--mahak-font-sans: "Vazirmatn"');
  });

  it('never uses physical direction values', () => {
    expect(css).not.toMatch(/\b(margin|padding)-(left|right)\b/);
  });
});

describe('buildTailwindCss', () => {
  const css = buildTailwindCss();

  it('imports the tokens and registers the data-theme dark variant', () => {
    expect(css).toContain("@import './tokens.css';");
    expect(css).toContain('@custom-variant dark');
  });

  it('maps semantic colors to CSS variables inside an inline theme', () => {
    expect(css).toContain('@theme inline {');
    expect(css).toContain('--color-primary: var(--mahak-primary);');
    expect(css).toContain('--color-surface-raised: var(--mahak-surface-raised);');
  });

  it('ships the component animations, so Tailwind users get them without @keo/ui/styles.css', () => {
    for (const name of ['modal-in', 'drawer-in', 'toast-in', 'popover-in', 'slide-in']) {
      expect(css).toContain(`--animate-${name}:`);
      expect(css).toContain(`@keyframes mahak-${name}`);
    }
  });

  it('exposes raw palettes as literal values', () => {
    expect(css).toContain('--color-brand-700: #1a6a62;');
  });

  it('maps font sizes together with their Persian-friendly line heights', () => {
    expect(css).toContain('--text-base: var(--mahak-text-base);');
    expect(css).toContain('--text-base--line-height: var(--mahak-text-base-line-height);');
  });

  it('does not redefine built-in radius utilities', () => {
    expect(css).not.toContain('--radius-none');
    expect(css).not.toContain('--radius-full');
    expect(css).toContain('--radius-md: var(--mahak-radius-md);');
  });
});
