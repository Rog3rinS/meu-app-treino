import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { RADIUS, SHADOWS, useTheme } from '../theme';

interface Props {
  label: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  isActive: boolean;
  onPress: () => void;
  forceAccent?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const MinimalButton = ({
  label,
  icon,
  isActive,
  onPress,
  forceAccent,
  size = 'md',
}: Props) => {
  const theme = useTheme();
  const isDark = theme.mode === 'dark';

  // Estados visuais refinados
  const isFilled = forceAccent || isActive;

  // Cores com gradientes sutis
  const bgColors = isFilled
    ? [theme.accent.color, theme.accent.color]
    : isDark
    ? [theme.colors.surfaceElevated ?? '#1A1A1A', theme.colors.surface ?? '#141414']
    : [theme.colors.surface ?? '#FFFFFF', theme.colors.cardGradientEnd ?? '#F8F8FA'];

  const borderColor = isFilled ? 'transparent' : theme.colors.borderSubtle ?? theme.colors.border;

  const contentColor = isFilled ? '#000000' : theme.colors.text;

  const iconColor = isFilled
    ? '#000000'
    : isActive
    ? theme.accent.color
    : theme.colors.iconMuted ?? theme.colors.textSecondary;

  // Tamanhos dinâmicos
  const sizeStyles = {
    sm: { paddingVertical: 6, paddingHorizontal: 10, iconSize: 16, fontSize: 12 },
    md: { paddingVertical: 10, paddingHorizontal: 14, iconSize: 18, fontSize: 14 },
    lg: { paddingVertical: 12, paddingHorizontal: 18, iconSize: 20, fontSize: 15 },
  }[size];

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: isActive }}
      style={[
        styles.wrapper,
        isFilled && isDark && SHADOWS.glow(theme.accent.color),
        !isFilled && SHADOWS.sm,
      ]}
    >
      <LinearGradient
        colors={bgColors as [string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.container,
          {
            paddingVertical: sizeStyles.paddingVertical,
            paddingHorizontal: sizeStyles.paddingHorizontal,
            borderColor,
            borderWidth: isFilled ? 0 : 1,
          },
        ]}
      >
        <View style={styles.iconWrapper}>
          <MaterialIcons
            name={icon}
            size={sizeStyles.iconSize}
            color={iconColor}
            accessible={false}
          />
        </View>
        <Text
          style={[
            styles.text,
            {
              color: contentColor,
              fontSize: sizeStyles.fontSize,
              fontFamily: isFilled ? 'Poppins_700Bold' : 'Poppins_600SemiBold',
            },
          ]}
        >
          {label}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: RADIUS.md,
    overflow: 'hidden',
  },
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: RADIUS.md,
  },
  iconWrapper: {
    marginRight: 8,
  },
  text: {
    letterSpacing: 0.2,
  },
});
