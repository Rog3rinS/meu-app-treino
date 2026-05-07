/**
 * EmptyState - A consistent empty state component
 *
 * Usage:
 * ```tsx
 * import { EmptyState } from '@/src/components/EmptyState';
 *
 * <EmptyState
 *   icon="fitness-center"
 *   title="Nenhuma rotina ainda"
 *   message="Crie sua primeira rotina para começar a treinar"
 *   actionLabel="Criar Rotina"
 *   onAction={() => router.push('/routine/create')}
 * />
 * ```
 */

import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useTheme } from '../theme';

type EmptyStateProps = {
  /** Icon name from MaterialIcons */
  icon?: keyof typeof MaterialIcons.glyphMap;
  /** Title of the empty state */
  title: string;
  /** Optional subtitle/message */
  message?: string;
  /** Optional action button label */
  actionLabel?: string;
  /** Optional action callback */
  onAction?: () => void;
  /** Optional custom icon color */
  iconColor?: string;
  /** Size of the icon */
  size?: 'small' | 'medium' | 'large';
};

export function EmptyState({
  icon = 'inbox',
  title,
  message,
  actionLabel,
  onAction,
  iconColor,
  size = 'medium',
}: EmptyStateProps) {
  const theme = useTheme();
  const colors = theme.colors;

  const sizeMap = {
    small: { icon: 40, spacing: 12 },
    medium: { icon: 56, spacing: 16 },
    large: { icon: 72, spacing: 20 },
  };

  const { icon: iconSize } = sizeMap[size];

  return (
    <Animated.View entering={FadeIn} style={styles.container}>
      <View
        style={[
          styles.iconContainer,
          {
            width: iconSize * 2,
            height: iconSize * 2,
            backgroundColor: iconColor
              ? iconColor + '15'
              : theme.accent.color + '15',
          },
        ]}
      >
        <MaterialIcons
          name={icon}
          size={iconSize}
          color={iconColor || theme.accent.color}
        />
      </View>

      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>

      {message && <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>}

      {actionLabel && onAction && (
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.accent.color }]}
          onPress={onAction}
          activeOpacity={0.8}
        >
          <Text style={[styles.actionLabel, { color: '#fff' }]}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    minHeight: 300,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 100,
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 16,
    lineHeight: 20,
  },
  actionButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
});
