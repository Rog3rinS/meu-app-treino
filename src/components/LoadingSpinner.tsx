/**
 * LoadingSpinner - A modern, themed loading spinner component
 *
 * Usage:
 * ```tsx
 * import { LoadingSpinner } from '@/src/components/LoadingSpinner';
 *
 * <LoadingSpinner size="large" />
 * <LoadingSpinner size="small" color="#primary" />
 * ```
 */

import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';

type LoadingSpinnerProps = {
  /** Size of the spinner */
  size?: 'small' | 'large' | number;
  /** Custom color (overrides theme) */
  color?: string;
  /** Show text below spinner */
  text?: string;
  /** Full screen overlay mode */
  fullScreen?: boolean;
};

export function LoadingSpinner({ size = 'large', color, text, fullScreen = false }: LoadingSpinnerProps) {
  const theme = useTheme();
  const spinnerColor = color || theme.accent.color;

  const content = (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={spinnerColor} />
      {text && (
        <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>{text}</Text>
      )}
    </View>
  );

  if (fullScreen) {
    return (
      <View style={[styles.fullScreenOverlay, { backgroundColor: theme.colors.background + 'CC' }]}>
        {content}
      </View>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  fullScreenOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: '500',
  },
});
