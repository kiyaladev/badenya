import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  TouchableOpacityProps,
  View,
} from 'react-native';
import Icon, { IconName } from './Icon';
import { useThemeStore } from '@/store/themeStore';

interface ButtonProps extends Omit<TouchableOpacityProps, 'children'> {
  title?: string;
  children?: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
  iconName?: IconName;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
}

export default function Button({
  title,
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  iconName,
  iconPosition = 'left',
  fullWidth = false,
  disabled,
  style,
  className,
  ...props
}: ButtonProps) {
  const colors = useThemeStore(state => state.colors);
  const getVariantStyles = (): string => {
    if (disabled || loading) {
      return 'bg-gray-200 dark:bg-gray-600';
    }

    switch (variant) {
      case 'primary':
        return 'bg-primary-600 active:bg-primary-700';
      // Charte : un seul bouton plein (accent) par zone ; le secondaire est bordé et neutre.
      case 'secondary':
      case 'outline':
        return 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 active:bg-gray-50 dark:active:bg-gray-700';
      case 'ghost':
        return 'bg-transparent active:bg-gray-100 dark:active:bg-gray-700';
      // Le rouge plein est réservé à la confirmation destructive.
      case 'danger':
        return 'bg-danger active:opacity-90';
      default:
        return 'bg-primary-600 active:bg-primary-700';
    }
  };

  const getSizeStyles = (): string => {
    switch (size) {
      case 'sm':
        return 'py-2.5 px-4';
      case 'md':
        return 'py-3.5 px-6';
      case 'lg':
        return 'py-4 px-8';
      default:
        return 'py-3.5 px-6';
    }
  };

  const getTextColor = (): string => {
    if (disabled || loading) return colors.inkSubtle;
    switch (variant) {
      case 'secondary':
      case 'outline':
        return colors.ink;
      case 'ghost':
        return colors.accent;
      default:
        return colors.onAccent;
    }
  };

  const getTextStyles = (): string => {
    const baseStyles = 'font-semibold text-center';
    const colorStyles =
      variant === 'outline' || variant === 'secondary'
        ? 'text-gray-900 dark:text-gray-100'
        : variant === 'ghost'
          ? 'text-primary-600 dark:text-primary-400'
          : 'text-white';

    if (disabled || loading) {
      return `${baseStyles} text-gray-500 dark:text-gray-400`;
    }

    const sizeStyles = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-base' : 'text-base';

    return `${baseStyles} ${colorStyles} ${sizeStyles}`;
  };

  const widthStyle = fullWidth ? 'w-full' : '';
  // Callers pass layout classes (mr-2, mb-3…): merge them instead of letting
  // the spread props replace the variant background, which left white text on
  // a transparent button.
  const extraClassName = className ?? '';
  const textColor = getTextColor();
  const iconSpacingStyle = { marginHorizontal: 6 };

  const renderIcon = () => {
    if (loading) return null;
    if (icon) return <View style={iconSpacingStyle}>{icon}</View>;
    if (iconName) {
      return (
        <Icon
          name={iconName}
          size={size === 'sm' ? 14 : 16}
          color={textColor}
          decorative
          style={iconSpacingStyle}
        />
      );
    }
    return null;
  };

  return (
    <TouchableOpacity
      disabled={disabled || loading}
      className={`rounded-control flex-row items-center justify-center ${getVariantStyles()} ${getSizeStyles()} ${widthStyle} ${extraClassName}`}
      style={style}
      activeOpacity={0.8}
      accessibilityRole="button"
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' || variant === 'danger' ? colors.onAccent : colors.accent}
        />
      ) : (
        <>
          {iconPosition === 'left' && renderIcon()}
          {title ? (
            <Text className={getTextStyles()}>{title}</Text>
          ) : children ? (
            typeof children === 'string' ? (
              <Text className={getTextStyles()}>{children}</Text>
            ) : (
              children
            )
          ) : null}
          {iconPosition === 'right' && renderIcon()}
        </>
      )}
    </TouchableOpacity>
  );
}
