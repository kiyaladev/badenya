/**
 * Jetons de couleur de l'app mobile — charte commune : ../DESIGN.md.
 * Les valeurs vivent dans constants/palette.js (partagées avec constants/Theme.ts) :
 * ne pas écrire de couleur en dur dans les composants.
 */
const { palette, primaryScale, neutralScale } = require('./constants/palette');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // `primary-*` = l'accent sarcelle (#0c8289 en 600, #3fb2b8 en 400 pour le mode sombre).
        primary: primaryScale,
        // Les gris de l'app sont les neutres de la charte (canvas, border, ink-subtle, ink-muted, ink).
        gray: neutralScale,
        accent: {
          DEFAULT: palette.light.accent,
          hover: palette.light.accentHover,
          weak: palette.light.accentWeak,
          dark: palette.dark.accent,
          'dark-weak': palette.dark.accentWeak,
        },
        ink: {
          DEFAULT: palette.light.ink,
          muted: palette.light.inkMuted,
          subtle: palette.light.inkSubtle,
          dark: palette.dark.ink,
          'dark-muted': palette.dark.inkMuted,
          'dark-subtle': palette.dark.inkSubtle,
        },
        line: { DEFAULT: palette.light.border, dark: palette.dark.border },
        canvas: { DEFAULT: palette.light.canvas, dark: palette.dark.canvas },
        surface: { DEFAULT: palette.light.surface, dark: palette.dark.surface },
        success: {
          DEFAULT: palette.light.success,
          weak: palette.light.successWeak,
          dark: palette.dark.success,
          'dark-weak': palette.dark.successWeak,
        },
        danger: {
          DEFAULT: palette.light.danger,
          weak: palette.light.dangerWeak,
          dark: palette.dark.danger,
          'dark-weak': palette.dark.dangerWeak,
        },
        warning: {
          DEFAULT: palette.light.warning,
          weak: palette.light.warningWeak,
          dark: palette.dark.warning,
          'dark-weak': palette.dark.warningWeak,
        },
      },
      borderRadius: {
        // Charte : 6 px pour champs, boutons et cartes ; 4 px pour les badges.
        control: '6px',
        badge: '4px',
      },
    },
  },
  darkMode: 'class',
  plugins: [],
};
