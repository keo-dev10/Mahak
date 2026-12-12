export interface Shadows {
  sm: string;
  md: string;
  lg: string;
}

/** Horizontal offsets are always 0, so shadows look identical in LTR and RTL. */
export const lightShadows: Shadows = {
  sm: '0 1px 2px 0 rgb(14 18 21 / 0.06)',
  md: '0 4px 12px -2px rgb(14 18 21 / 0.1), 0 2px 4px -2px rgb(14 18 21 / 0.06)',
  lg: '0 16px 32px -8px rgb(14 18 21 / 0.16), 0 4px 8px -4px rgb(14 18 21 / 0.08)',
};

/** Shadows are nearly invisible on dark surfaces, so the alpha is higher. */
export const darkShadows: Shadows = {
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.4)',
  md: '0 4px 12px -2px rgb(0 0 0 / 0.5), 0 2px 4px -2px rgb(0 0 0 / 0.4)',
  lg: '0 16px 32px -8px rgb(0 0 0 / 0.6), 0 4px 8px -4px rgb(0 0 0 / 0.5)',
};
