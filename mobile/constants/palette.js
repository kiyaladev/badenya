/**
 * Palette Badenya — source unique des couleurs de l'app mobile.
 * Charte : ../DESIGN.md (un seul accent sarcelle, neutres, couleurs d'état en texte).
 * Lue par tailwind.config.js (classes NativeWind) et constants/Theme.ts (styles et icônes).
 * Fichier CommonJS : tailwind.config.js le charge avec require().
 */

const light = {
  accent: '#0c8289',
  accentHover: '#0a6d73',
  accentWeak: '#e7f3f3',
  onAccent: '#ffffff',
  ink: '#17201f',
  inkMuted: '#5a6563',
  inkSubtle: '#8b9492',
  // Placeholder des champs : un cran plus sombre que ink-subtle pour tenir 4,5:1 sur blanc.
  placeholder: '#6b7573',
  border: '#e2e6e4',
  surface: '#ffffff',
  canvas: '#f6f7f6',
  success: '#2f7a4f',
  danger: '#b42318',
  warning: '#9a5b06',
  successWeak: '#eef6f1',
  dangerWeak: '#fbeeec',
  warningWeak: '#fbf3e6',
};

// Mode sombre : accent éclairci pour garder le contraste sur les fonds sombres.
const dark = {
  accent: '#3fb2b8',
  accentHover: '#5cc3c8',
  accentWeak: '#16302f',
  onAccent: '#ffffff',
  ink: '#e8eceb',
  inkMuted: '#a3adab',
  inkSubtle: '#87918f',
  placeholder: '#87918f',
  border: '#333d3b',
  surface: '#1c2524',
  canvas: '#121918',
  success: '#5fb985',
  danger: '#f0857a',
  warning: '#e0a64a',
  successWeak: '#15281d',
  dangerWeak: '#2f1714',
  warningWeak: '#2e2210',
};

// Échelle `primary-*` des classes NativeWind : 600 = accent, 700 = pression, 50 = fond sélectionné,
// 400 = accent du mode sombre, 950 = fond sélectionné du mode sombre.
const primaryScale = {
  50: '#e7f3f3',
  100: '#cfe7e8',
  200: '#a3d3d5',
  300: '#6fbcc0',
  400: '#3fb2b8',
  500: '#1a959c',
  600: '#0c8289',
  700: '#0a6d73',
  800: '#0b585d',
  900: '#0c474b',
  950: '#16302f',
};

// Échelle `gray-*` : les neutres de la charte (légèrement teintés vers la sarcelle).
// Clair : 50 canvas, 200 border, 400 ink-subtle, 600 ink-muted, 900 ink.
// Sombre : 950 canvas, 800 surface, 700 border, 100/300/400 textes.
const neutralScale = {
  50: '#f6f7f6',
  100: '#eef0ef',
  200: '#e2e6e4',
  300: '#c9cfcd',
  400: '#8b9492',
  500: '#6b7573',
  600: '#5a6563',
  700: '#333d3b',
  800: '#1c2524',
  900: '#17201f',
  950: '#121918',
};

// Seule exception à l'accent unique : les pastilles de marque des opérateurs Mobile Money.
// (teintes reprises de l'app existante, utilisées seulement pour le point devant le nom).
const operatorBrand = {
  wave: '#0ea5e9',
  orange_money: '#f97316',
  mtn_momo: '#f59e0b',
  moov_money: '#10b981',
};

module.exports = { palette: { light, dark }, primaryScale, neutralScale, operatorBrand };
