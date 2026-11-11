import React from 'react';
import { View, Text } from 'react-native';

export type StatusTone = 'success' | 'warning' | 'danger' | 'neutral';

interface StatusTextProps {
  label: string;
  tone?: StatusTone;
  size?: 'xs' | 'sm';
}

const toneClasses: Record<StatusTone, { dot: string; text: string }> = {
  success: { dot: 'bg-success dark:bg-success-dark', text: 'text-success dark:text-success-dark' },
  warning: { dot: 'bg-warning dark:bg-warning-dark', text: 'text-warning dark:text-warning-dark' },
  danger: { dot: 'bg-danger dark:bg-danger-dark', text: 'text-danger dark:text-danger-dark' },
  neutral: { dot: 'bg-gray-400 dark:bg-gray-500', text: 'text-gray-600 dark:text-gray-300' },
};

/**
 * Statut selon la charte : texte dans la couleur d'état, précédé d'un point de 6 px.
 * Pas de pastille pleine colorée.
 */
export default function StatusText({ label, tone = 'neutral', size = 'sm' }: StatusTextProps) {
  const classes = toneClasses[tone];
  return (
    <View className="flex-row items-center self-start">
      <View className={`w-1.5 h-1.5 rounded-full mr-1.5 ${classes.dot}`} />
      <Text className={`${size === 'xs' ? 'text-xs' : 'text-sm'} font-medium ${classes.text}`}>
        {label}
      </Text>
    </View>
  );
}
