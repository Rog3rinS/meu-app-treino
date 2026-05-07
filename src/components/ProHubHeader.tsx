import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, Text, View } from 'react-native';
import { SPACING } from '../theme';

const { width } = Dimensions.get('window');

interface ProHubHeaderProps {
  colors: any;
  accentColor: string;
  isPro: boolean;
  theme: any;
}

export function ProHubHeader({ colors, accentColor, isPro, theme }: ProHubHeaderProps) {
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  // Animações dos stats
  const stat1Anim = useRef(new Animated.Value(0)).current;
  const stat2Anim = useRef(new Animated.Value(0)).current;
  const stat3Anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrada principal
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();

    // Stats entrada com delay
    Animated.stagger(150, [
      Animated.spring(stat1Anim, { toValue: 1, friction: 6, tension: 50, useNativeDriver: true }),
      Animated.spring(stat2Anim, { toValue: 1, friction: 6, tension: 50, useNativeDriver: true }),
      Animated.spring(stat3Anim, { toValue: 1, friction: 6, tension: 50, useNativeDriver: true }),
    ]).start();

    // Floating para ícone
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    // Glow pulsante para não-PRO
    if (!isPro) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 1500,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 1500,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ).start();
    }

    // Pulse para PRO
    if (isPro) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ).start();
    }

    // Shimmer
    Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 2500,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const translateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -10],
  });

  const shimmerTranslate = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-width, width],
  });

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  const statScale = (anim: Animated.Value) => ({
    transform: [{ scale: anim }],
    opacity: anim,
  });

  const isDark = theme.mode === 'dark';

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: isPro
            ? accentColor + '10'
            : isDark
            ? 'rgba(255,255,255,0.04)'
            : colors.cardBg,
          transform: [{ scale: scaleAnim }],
          opacity: opacityAnim,
          borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
          borderWidth: 1,
        },
      ]}
    >
      {/* Shimmer overlay */}
      {!isPro && (
        <Animated.View
          style={[
            styles.shimmer,
            {
              transform: [{ translateX: shimmerTranslate }],
              backgroundColor: accentColor + '15',
            },
          ]}
        />
      )}

      {/* Glow effect para não-PRO */}
      {!isPro && (
        <Animated.View
          style={[
            styles.glowEffect,
            {
              backgroundColor: accentColor,
              opacity: glowOpacity,
            },
          ]}
          pointerEvents="none"
        />
      )}

      <View style={styles.topSection}>
        {/* Icon animado */}
        <Animated.View
          style={[
            styles.iconContainer,
            {
              backgroundColor: accentColor + (isPro ? '25' : '15'),
              transform: [{ translateY }, { scale: pulseAnim }],
              shadowColor: accentColor,
              shadowOpacity: 0.4,
              shadowRadius: 20,
              shadowOffset: { width: 0, height: 8 },
            },
          ]}
        >
          <MaterialIcons
            name={isPro ? 'workspace-premium' : 'bolt'}
            size={40}
            color={accentColor}
          />
        </Animated.View>

        <View style={styles.textContainer}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: isDark ? '#FFFFFF' : colors.text }]}>
              {isPro ? 'Never Done PRO' : 'Destrave seu Potencial'}
            </Text>
            {isPro && (
              <View style={[styles.activeBadge, { backgroundColor: accentColor }]}>
                <Text style={styles.activeBadgeText}>ATIVO</Text>
              </View>
            )}
          </View>
          <Text
            style={[
              styles.subtitle,
              { color: isDark ? 'rgba(255,255,255,0.65)' : colors.textSecondary },
            ]}
          >
            {isPro
              ? 'Você tem acesso total às funcionalidades premium'
              : 'Ferramentas exclusivas para acelerar seus resultados'}
          </Text>
        </View>
      </View>

      {/* Stats impressionantes */}
      {!isPro && (
        <View
          style={[
            styles.statsRow,
            { borderTopColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)' },
          ]}
        >
          <Animated.View style={[styles.statItem, statScale(stat1Anim)]}>
            <View style={[styles.statIcon, { backgroundColor: accentColor + '15' }]}>
              <MaterialIcons name="trending-up" size={20} color={accentColor} />
            </View>
            <Text style={[styles.statValue, { color: isDark ? '#FFFFFF' : colors.text }]}>2x</Text>
            <Text
              style={[
                styles.statLabel,
                { color: isDark ? 'rgba(255,255,255,0.5)' : colors.textSecondary },
              ]}
            >
              mais rápido
            </Text>
          </Animated.View>

          <Animated.View style={[styles.statItem, statScale(stat2Anim)]}>
            <View style={[styles.statIcon, { backgroundColor: accentColor + '15' }]}>
              <MaterialIcons name="insights" size={20} color={accentColor} />
            </View>
            <Text style={[styles.statValue, { color: isDark ? '#FFFFFF' : colors.text }]}>5+</Text>
            <Text
              style={[
                styles.statLabel,
                { color: isDark ? 'rgba(255,255,255,0.5)' : colors.textSecondary },
              ]}
            >
              ferramentas
            </Text>
          </Animated.View>

          <Animated.View style={[styles.statItem, statScale(stat3Anim)]}>
            <View style={[styles.statIcon, { backgroundColor: accentColor + '15' }]}>
              <MaterialIcons name="photo-camera" size={20} color={accentColor} />
            </View>
            <Text style={[styles.statValue, { color: isDark ? '#FFFFFF' : colors.text }]}>∞</Text>
            <Text
              style={[
                styles.statLabel,
                { color: isDark ? 'rgba(255,255,255,0.5)' : colors.textSecondary },
              ]}
            >
              fotos
            </Text>
          </Animated.View>
        </View>
      )}

      {/* Benefícios rápidos com visual melhorado */}
      {!isPro && (
        <View style={styles.benefitsRow}>
          {[
            { emoji: '📸', label: 'Timeline' },
            { emoji: '🔥', label: 'Heatmap' },
            { emoji: '📈', label: '1RM' },
            { emoji: '🎨', label: 'Temas' },
          ].map((item, i) => (
            <View
              key={i}
              style={[
                styles.benefitChip,
                {
                  backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : colors.surface,
                  borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
                  borderWidth: 1,
                },
              ]}
            >
              <Text style={styles.benefitEmoji}>{item.emoji}</Text>
              <Text style={[styles.benefitText, { color: isDark ? '#FFFFFF' : colors.text }]}>
                {item.label}
              </Text>
            </View>
          ))}
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 24,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    overflow: 'hidden',
    // Sombra suave
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 120,
    transform: [{ skewX: '-20deg' }],
  },
  glowEffect: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 150,
    height: 150,
    borderRadius: 75,
    transform: [{ scale: 1.5 }],
  },
  topSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
  },
  textContainer: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  activeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  activeBadgeText: {
    color: '#000',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: SPACING.lg,
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
  },
  statItem: {
    alignItems: 'center',
    gap: 8,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  benefitsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: SPACING.lg,
  },
  benefitChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  benefitEmoji: {
    fontSize: 16,
  },
  benefitText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
