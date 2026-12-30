/**
 * Theme configuration for Badenya app
 * Defines color palette, typography, spacing, and other design tokens
 */

import { operatorBrand, palette } from './palette';

/**
 * Couleurs de l'app, dérivées de la palette de la charte (constants/palette.js, ../DESIGN.md).
 * Les clés historiques (primary, text, textSecondary…) restent disponibles et pointent vers
 * les jetons de la charte : un seul accent sarcelle, des neutres, les états en texte.
 */
const buildColors = (p: typeof palette.light, overlay: string) => ({
  // Jetons de la charte
  ...p,

  // Alias historiques
  primary: p.accent,
  primaryDark: p.accentHover,
  primaryLight: p.accentWeak,
  // Plus de couleur secondaire décorative : la charte n'a qu'un accent.
  secondary: p.accent,
  secondaryDark: p.accentHover,
  secondaryLight: p.accentWeak,

  background: p.canvas,
  card: p.surface,

  text: p.ink,
  textSecondary: p.inkMuted,
  textTertiary: p.inkSubtle,

  borderLight: p.canvas,

  error: p.danger,
  info: p.inkMuted,

  overlay,
  shadow: 'rgba(0, 0, 0, 0.1)',
  tabIconDefault: p.inkMuted,
  tabIconSelected: p.accent,
});

export const Colors = {
  light: buildColors(palette.light, 'rgba(0, 0, 0, 0.5)'),
  dark: buildColors(palette.dark, 'rgba(0, 0, 0, 0.7)'),
};

export type ThemeColors = typeof Colors.light;

/** Pastilles de marque des opérateurs Mobile Money (seule exception à l'accent unique). */
export const OperatorColors = operatorBrand;

/** Chiffres et montants : tabulaires, pour qu'ils s'alignent d'une ligne à l'autre. */
export const tabularNums = { fontVariant: ['tabular-nums' as const] };

export const Typography = {
  // Font Families
  fontFamily: {
    regular: 'System',
    medium: 'System',
    bold: 'System',
  },

  // Font Sizes
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
  },

  // Line Heights
  lineHeight: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },

  // Font Weights
  fontWeight: {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
};

export const BorderRadius = {
  none: 0,
  sm: 4,
  // Charte : 6 px pour champs, boutons et cartes.
  md: 6,
  lg: 6,
  xl: 6,
  '2xl': 6,
  full: 9999,
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
};

export default {
  Colors,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
};
