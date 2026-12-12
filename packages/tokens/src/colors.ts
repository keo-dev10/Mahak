/**
 * Raw palettes. Components never use these directly — they use the semantic
 * tokens in `themes.ts`, which is what makes light/dark switching possible.
 *
 * `brand` is a turquoise (فیروزه‌ای) and `ink` is a cool neutral (مرکب).
 */

export const brand = {
  50: '#eefbf8',
  100: '#d3f5ee',
  200: '#a9ebdd',
  300: '#74dac8',
  400: '#43c2b0',
  500: '#25a697',
  600: '#1b8579',
  700: '#1a6a62',
  800: '#1a554f',
  900: '#17433f',
  950: '#0a2a27',
} as const;

export const ink = {
  50: '#f7f8f9',
  100: '#eef0f2',
  200: '#dde1e5',
  300: '#c3c9d0',
  400: '#9aa3ad',
  500: '#6f7985',
  600: '#55606c',
  700: '#3f4953',
  800: '#2a323a',
  900: '#1a2026',
  950: '#0e1215',
} as const;

export const danger = {
  50: '#fff0f0',
  100: '#ffdcdc',
  500: '#e5484d',
  600: '#cc2f36',
  700: '#a5232a',
  900: '#521014',
} as const;

export const success = {
  50: '#ecfbf1',
  100: '#d0f4dc',
  500: '#2fa760',
  600: '#1f8a4c',
  700: '#19703f',
  900: '#0f3d24',
} as const;

export const warning = {
  50: '#fff8e6',
  100: '#ffedbd',
  500: '#f0a010',
  600: '#c47f00',
  700: '#8f5c00',
  900: '#4a2f00',
} as const;

export const info = {
  50: '#eef5ff',
  100: '#d9e8ff',
  500: '#3b82f6',
  600: '#2563eb',
  700: '#1d4fbd',
  900: '#12295e',
} as const;

export const palettes = { brand, ink, danger, success, warning, info } as const;

export type PaletteName = keyof typeof palettes;
