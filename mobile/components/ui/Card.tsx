import { useThemeStore } from '@/store/themeStore';
import React from 'react';
import { View, ViewProps, TouchableOpacity, TouchableOpacityProps, ViewStyle } from 'react-native';

interface CardProps extends ViewProps {
  variant?: 'elevated' | 'outlined' | 'filled' | 'glass';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  onPress?: () => void;
  shadow?: 'none' | 'sm' | 'md' | 'lg';
}

export default function Card({
  variant = 'elevated',
  padding = 'md',
  onPress,
  shadow = 'md',
  children,
  style,
  ...props
}: CardProps) {
  const colors = useThemeStore(state => state.colors);
  const getVariantStyles = (): ViewStyle => {
    switch (variant) {
      // Charte : bordure 1 px plutôt qu'ombre.
      case 'elevated':
        return {
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.border,
        };
      case 'outlined':
        return {
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.border,
        };
      case 'filled':
        return {
          backgroundColor: colors.surface,
        };
      case 'glass':
        return {
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.border,
        };
      default:
        return {
          backgroundColor: colors.card,
        };
    }
  };

  const getPaddingStyles = (): ViewStyle => {
    switch (padding) {
      case 'none':
        return {};
      case 'sm':
        return { padding: 12 };
      case 'md':
        return { padding: 16 };
      case 'lg':
        return { padding: 24 };
      default:
        return { padding: 16 };
    }
  };

  // Ombres réservées aux menus flottants et modales (charte) : les cartes n'en portent pas.
  const getShadowStyles = (): ViewStyle => {
    void shadow;
    return {};
  };

  const cardStyles: ViewStyle = {
    borderRadius: 6,
    ...getVariantStyles(),
    ...getPaddingStyles(),
    ...getShadowStyles(),
  };

  if (onPress) {
    return (
      <TouchableOpacity
        style={[cardStyles, style as ViewStyle]}
        onPress={onPress}
        activeOpacity={0.7}
        {...(props as TouchableOpacityProps)}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[cardStyles, style as ViewStyle]} {...props}>
      {children}
    </View>
  );
}
