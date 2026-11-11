type PaletteTokens = {
  accent: string;
  accentHover: string;
  accentWeak: string;
  onAccent: string;
  ink: string;
  inkMuted: string;
  inkSubtle: string;
  placeholder: string;
  border: string;
  surface: string;
  canvas: string;
  success: string;
  danger: string;
  warning: string;
  successWeak: string;
  dangerWeak: string;
  warningWeak: string;
};

export declare const palette: { light: PaletteTokens; dark: PaletteTokens };
export declare const primaryScale: Record<number, string>;
export declare const neutralScale: Record<number, string>;
export declare const operatorBrand: Record<
  'wave' | 'orange_money' | 'mtn_momo' | 'moov_money',
  string
>;
