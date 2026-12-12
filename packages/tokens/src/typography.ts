/**
 * Persian text needs taller line heights than Latin (ascenders, dots and diacritics
 * stack above and below the baseline), so every step uses a generous unitless ratio.
 *
 * There are deliberately NO letter-spacing tokens: tracking breaks the joining of
 * Arabic-script letters.
 */

export const fontFamily = {
  sans: '"Vazirmatn", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif',
  mono: 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace',
} as const;

export const fontSize = {
  xs: { size: '0.75rem', lineHeight: '1.75' },
  sm: { size: '0.875rem', lineHeight: '1.75' },
  base: { size: '1rem', lineHeight: '1.8' },
  lg: { size: '1.125rem', lineHeight: '1.75' },
  xl: { size: '1.25rem', lineHeight: '1.6' },
  '2xl': { size: '1.5rem', lineHeight: '1.5' },
  '3xl': { size: '1.875rem', lineHeight: '1.4' },
  '4xl': { size: '2.25rem', lineHeight: '1.3' },
  '5xl': { size: '3rem', lineHeight: '1.2' },
} as const;

export const fontWeight = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
} as const;

export type FontSizeName = keyof typeof fontSize;
