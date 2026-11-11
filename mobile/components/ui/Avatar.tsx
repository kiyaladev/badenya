import React from 'react';
import { View, Text, Image, ViewStyle } from 'react-native';
import { useThemeStore } from '@/store/themeStore';

interface AvatarProps {
  name?: string;
  imageUrl?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  backgroundColor?: string;
}

const sizeMap = {
  xs: { container: 24, text: 10 },
  sm: { container: 32, text: 12 },
  md: { container: 40, text: 16 },
  lg: { container: 56, text: 20 },
  xl: { container: 80, text: 28 },
};

const getInitials = (name: string): string => {
  if (!name) return '?';
  const words = name.trim().split(' ');
  if (words.length >= 2) {
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
};

export default function Avatar({ name, imageUrl, size = 'md', backgroundColor }: AvatarProps) {
  const dimensions = sizeMap[size];
  const colors = useThemeStore(state => state.colors);
  // Avatar neutre (charte : pas de pastilles multicolores) : fond canvas, initiales ink-muted.
  const bgColor = backgroundColor || colors.canvas;
  const initials = getInitials(name || '');

  const containerStyle: ViewStyle = {
    width: dimensions.container,
    height: dimensions.container,
    borderRadius: dimensions.container / 2,
    backgroundColor: bgColor,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  };

  if (imageUrl) {
    const imageStyle = {
      width: dimensions.container,
      height: dimensions.container,
    };

    return (
      <View style={containerStyle}>
        <Image source={{ uri: imageUrl }} style={imageStyle} resizeMode="cover" />
      </View>
    );
  }

  const textStyle = {
    color: colors.inkMuted,
    fontSize: dimensions.text,
    fontWeight: '600' as const,
  };

  return (
    <View style={containerStyle}>
      <Text style={textStyle}>{initials}</Text>
    </View>
  );
}
