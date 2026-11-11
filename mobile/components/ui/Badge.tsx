import { useThemeStore } from '@/store/themeStore';
import React from 'react';
import { View, Text, TextStyle, ViewStyle } from 'react-native';

type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info' | 'primary' | 'secondary';
type BadgeSize = 'sm' | 'md' | 'lg';

interface BadgeProps {
  label?: string;
  children?: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  /** Conservé pour compatibilité : la charte fixe le rayon des badges à 4 px. */
  rounded?: boolean;
  icon?: React.ReactNode;
}

const sizeStyles: Record<
  BadgeSize,
  { paddingHorizontal: number; paddingVertical: number; fontSize: number }
> = {
  sm: { paddingHorizontal: 6, paddingVertical: 2, fontSize: 12 },
  md: { paddingHorizontal: 8, paddingVertical: 3, fontSize: 12 },
  lg: { paddingHorizontal: 10, paddingVertical: 4, fontSize: 14 },
};

/**
 * Charte : un état (réussi, en attente, erreur) s'écrit dans sa couleur, précédé d'un point de 6 px ;
 * tout le reste est un badge neutre (fond canvas, texte ink-muted, rayon 4 px).
 */
export default function Badge({
  label,
  children,
  variant = 'default',
  size = 'md',
  icon,
}: BadgeProps) {
  const colors = useThemeStore(state => state.colors);
  const sizing = sizeStyles[size];
  const stateColor =
    variant === 'success'
      ? colors.success
      : variant === 'warning'
        ? colors.warning
        : variant === 'error'
          ? colors.danger
          : null;

  const textStyle: TextStyle = {
    color: stateColor ?? colors.inkMuted,
    fontSize: sizing.fontSize,
    fontWeight: '500',
  };

  const containerStyle: ViewStyle = stateColor
    ? { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start' }
    : {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.canvas,
        borderWidth: 1,
        borderColor: colors.border,
        paddingHorizontal: sizing.paddingHorizontal,
        paddingVertical: sizing.paddingVertical,
        borderRadius: 4,
        alignSelf: 'flex-start',
      };

  const dotStyle: ViewStyle = {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: stateColor ?? colors.inkMuted,
    marginRight: 6,
  };
  const iconStyle = { marginRight: 4 };

  return (
    <View style={containerStyle}>
      {stateColor ? <View style={dotStyle} /> : icon && <View style={iconStyle}>{icon}</View>}
      <Text style={textStyle}>{label ?? children}</Text>
    </View>
  );
}
