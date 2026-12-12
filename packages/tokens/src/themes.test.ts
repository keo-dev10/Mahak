import { describe, expect, it } from 'vitest';

import { palettes } from './colors';
import { contrastRatio } from './contrast';
import { themes, type SemanticColorName, type StatusName, type ThemeName } from './themes';

const THEME_NAMES: ThemeName[] = ['light', 'dark'];
const STATUSES: StatusName[] = ['danger', 'success', 'warning', 'info'];
const HEX = /^#[0-9a-f]{6}$/i;

describe('palettes', () => {
  it('only contain 6-digit hex values', () => {
    for (const scale of Object.values(palettes)) {
      for (const value of Object.values(scale)) expect(value).toMatch(HEX);
    }
  });
});

describe('theme parity', () => {
  it('light and dark define exactly the same semantic colors', () => {
    expect(Object.keys(themes.dark.colors).sort()).toEqual(Object.keys(themes.light.colors).sort());
  });

  it('light and dark define the same shadow steps', () => {
    expect(Object.keys(themes.dark.shadows).sort()).toEqual(Object.keys(themes.light.shadows).sort());
  });

  it('every color except the overlay is a hex value', () => {
    for (const name of THEME_NAMES) {
      for (const [key, value] of Object.entries(themes[name].colors)) {
        if (key === 'overlay') continue;
        expect(value, `${name}.${key}`).toMatch(HEX);
      }
    }
  });
});

describe.each(THEME_NAMES)('WCAG contrast — %s theme', (name) => {
  const c = themes[name].colors;

  const textPairs: Array<[SemanticColorName, SemanticColorName]> = [
    ['foreground', 'background'],
    ['foreground', 'surface'],
    ['foreground', 'surface-raised'],
    ['muted-foreground', 'background'],
    ['muted-foreground', 'surface'],
    ['muted-foreground', 'surface-raised'],
    ['muted-foreground', 'muted'],
    ['primary', 'background'],
    ['primary-foreground', 'primary'],
    ['primary-foreground', 'primary-hover'],
    ['accent-foreground', 'accent'],
    ...STATUSES.flatMap((s): Array<[SemanticColorName, SemanticColorName]> => [
      [`${s}-foreground`, s],
      [`${s}-subtle-foreground`, `${s}-subtle`],
    ]),
  ];

  it.each(textPairs)('%s on %s is at least 4.5:1 (AA text)', (fg, bg) => {
    expect(contrastRatio(c[fg], c[bg])).toBeGreaterThanOrEqual(4.5);
  });

  const nonTextPairs: Array<[SemanticColorName, SemanticColorName]> = [
    ['ring', 'background'],
    ['ring', 'surface'],
    ['border-strong', 'background'],
    ['border-strong', 'surface'],
  ];

  it.each(nonTextPairs)('%s against %s is at least 3:1 (AA non-text)', (fg, bg) => {
    expect(contrastRatio(c[fg], c[bg])).toBeGreaterThanOrEqual(3);
  });
});
