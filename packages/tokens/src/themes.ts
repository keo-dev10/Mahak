import { brand, danger, info, ink, success, warning } from './colors';
import { darkShadows, lightShadows, type Shadows } from './shadow';

export type StatusName = 'danger' | 'success' | 'warning' | 'info';

type StatusColorName =
  | StatusName
  | `${StatusName}-foreground`
  | `${StatusName}-subtle`
  | `${StatusName}-subtle-foreground`;

type BaseColorName =
  | 'background'
  | 'foreground'
  | 'surface'
  | 'surface-raised'
  | 'muted'
  | 'muted-foreground'
  | 'border'
  | 'border-strong'
  | 'ring'
  | 'overlay'
  | 'primary'
  | 'primary-hover'
  | 'primary-foreground'
  | 'accent'
  | 'accent-foreground';

/** Every semantic color a theme must define. Adding a name here forces both themes to provide it. */
export type SemanticColorName = BaseColorName | StatusColorName;

export type ThemeColors = Record<SemanticColorName, string>;

export type ThemeName = 'light' | 'dark';

export interface ThemeDefinition {
  colorScheme: ThemeName;
  colors: ThemeColors;
  shadows: Shadows;
}

const light: ThemeDefinition = {
  colorScheme: 'light',
  shadows: lightShadows,
  colors: {
    background: '#ffffff',
    foreground: ink[900],
    surface: ink[50],
    'surface-raised': '#ffffff',
    muted: ink[100],
    'muted-foreground': ink[600],
    border: ink[200],
    // Meets the 3:1 non-text contrast requirement (WCAG 1.4.11) for input boundaries.
    'border-strong': ink[500],
    ring: brand[600],
    overlay: 'rgb(14 18 21 / 0.5)',

    primary: brand[700],
    'primary-hover': brand[800],
    'primary-foreground': '#ffffff',
    accent: brand[50],
    'accent-foreground': brand[800],

    danger: danger[600],
    'danger-foreground': '#ffffff',
    'danger-subtle': danger[50],
    'danger-subtle-foreground': danger[700],

    success: success[700],
    'success-foreground': '#ffffff',
    'success-subtle': success[50],
    'success-subtle-foreground': success[700],

    warning: warning[500],
    'warning-foreground': ink[950],
    'warning-subtle': warning[50],
    'warning-subtle-foreground': warning[700],

    info: info[600],
    'info-foreground': '#ffffff',
    'info-subtle': info[50],
    'info-subtle-foreground': info[700],
  },
};

const dark: ThemeDefinition = {
  colorScheme: 'dark',
  shadows: darkShadows,
  colors: {
    background: ink[950],
    foreground: ink[50],
    surface: ink[900],
    'surface-raised': ink[800],
    muted: ink[800],
    'muted-foreground': ink[400],
    border: ink[700],
    'border-strong': ink[500],
    ring: brand[400],
    overlay: 'rgb(0 0 0 / 0.65)',

    primary: brand[400],
    'primary-hover': brand[300],
    'primary-foreground': ink[950],
    accent: brand[950],
    'accent-foreground': brand[200],

    danger: danger[500],
    'danger-foreground': ink[950],
    'danger-subtle': danger[900],
    'danger-subtle-foreground': danger[100],

    success: success[500],
    'success-foreground': ink[950],
    'success-subtle': success[900],
    'success-subtle-foreground': success[100],

    warning: warning[500],
    'warning-foreground': ink[950],
    'warning-subtle': warning[900],
    'warning-subtle-foreground': warning[100],

    info: info[500],
    'info-foreground': ink[950],
    'info-subtle': info[900],
    'info-subtle-foreground': info[100],
  },
};

export const themes: Record<ThemeName, ThemeDefinition> = { light, dark };
