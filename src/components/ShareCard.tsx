import React from 'react';
import { Text, View } from 'react-native';
import { RADIUS, SHADOWS, SPACING, useTheme } from '../theme';

export function ShareCard({
  title,
  subtitle,
  value,
  footnote,
}: {
  title: string;
  subtitle?: string;
  value: string;
  footnote?: string;
}) {
  const theme = useTheme();
  const colors = theme.colors;

  return (
    <View
      style={[
        {
          backgroundColor: colors.card,
          borderRadius: RADIUS.xl,
          borderWidth: 1,
          borderColor: colors.borderSubtle ?? colors.border,
          overflow: 'hidden',
          width: '100%',
        },
        theme.mode === 'light' ? SHADOWS.md : undefined,
      ]}
    >
      <View style={{ height: 4, backgroundColor: theme.accent.color }} />

      <View style={{ padding: SPACING.lg }}>
        <Text
          style={{
            color: colors.textSecondary,
            fontFamily: 'Poppins_600SemiBold',
            letterSpacing: 1,
            fontSize: 11,
          }}
        >
          NEVER DROP
        </Text>

        <Text
          style={{ color: colors.text, fontFamily: 'Poppins_700Bold', fontSize: 18, marginTop: 6 }}
          numberOfLines={2}
        >
          {title}
        </Text>

        {subtitle ? (
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: 'Poppins_400Regular',
              fontSize: 13,
              marginTop: 6,
            }}
            numberOfLines={2}
          >
            {subtitle}
          </Text>
        ) : null}

        <View style={{ marginTop: SPACING.lg }}>
          <Text
            style={{
              color: colors.text,
              fontFamily: 'Poppins_700Bold',
              fontSize: 44,
              letterSpacing: -1.5,
              lineHeight: 50,
            }}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
          >
            {value}
          </Text>
        </View>

        {footnote ? (
          <Text
            style={{
              color: colors.textTertiary,
              fontFamily: 'Poppins_400Regular',
              fontSize: 11,
              marginTop: 10,
            }}
          >
            {footnote}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
