import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SPACING } from '../theme';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const { width } = Dimensions.get('window');

interface ProFeatureCardProps {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  width: number;
  icon: keyof typeof MaterialIcons.glyphMap;
  title: string;
  subtitle: string;
  badge?: string;
  colors: any;
  accentColor: string;
  locked?: boolean;
  onPress: () => void;
  index?: number;
}

export function ProFeatureCard({
  icon,
  title,
  subtitle,
  badge,
  colors,
  accentColor,
  locked = false,
  onPress,
  index = 0,
}: ProFeatureCardProps) {
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrada com stagger
    Animated.sequence([
      Animated.delay(index * 120),
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 50,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // Glow contínuo para cards desbloqueados
    if (!locked) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 2000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 2000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
        ]),
      ).start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePressIn = () => {
    if (locked) {
      // Shake animation para locked
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.spring(scaleAnim, {
        toValue: 0.97,
        friction: 5,
        tension: 100,
        useNativeDriver: true,
      }).start();
    }
  };

  const handlePressOut = () => {
    if (!locked) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 100,
        useNativeDriver: true,
      }).start();
    }
  };

  const shadowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.08, 0.2],
  });

  const animatedStyle = {
    transform: [{ scale: scaleAnim }, { translateY: slideAnim }, { translateX: shakeAnim }],
    opacity: opacityAnim,
  };

  // Ícones específicos para cada feature
  const featureIcons: Record<string, { emoji: string; gradient: string[] }> = {
    'photo-camera': { emoji: '📸', gradient: ['#FF6B6B', '#FF8E53'] },
    whatshot: { emoji: '🔥', gradient: ['#F093FB', '#F5576C'] },
    'show-chart': { emoji: '📈', gradient: ['#4FACFE', '#00F2FE'] },
    share: { emoji: '🚀', gradient: ['#43E97B', '#38F9D7'] },
    'auto-awesome': { emoji: '🎨', gradient: ['#FA709A', '#FEE140'] },
  };

  const featureStyle = featureIcons[icon] || { emoji: '⭐', gradient: [accentColor, accentColor] };

  return (
    <Animated.View style={[animatedStyle, styles.cardWrapper]}>
      <TouchableOpacity
        activeOpacity={locked ? 1 : 0.9}
        onPress={locked ? handlePressIn : onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Animated.View
          style={[
            styles.card,
            {
              backgroundColor: colors.cardBg,
              shadowColor: locked ? '#000' : accentColor,
              shadowOpacity: locked ? 0.05 : shadowOpacity,
              shadowRadius: 15,
              shadowOffset: { width: 0, height: 4 },
              elevation: locked ? 2 : 5,
            },
          ]}
        >
          {/* Accent bar no topo */}
          {!locked && <View style={[styles.accentBar, { backgroundColor: accentColor }]} />}

          <View style={styles.cardContent}>
            {/* Icon Container */}
            <View
              style={[
                styles.iconContainer,
                {
                  backgroundColor: locked ? colors.border + '30' : accentColor + '15',
                },
              ]}
            >
              {locked ? (
                <MaterialIcons name="lock" size={28} color={colors.textSecondary} />
              ) : (
                <Text style={styles.iconEmoji}>{featureStyle.emoji}</Text>
              )}
            </View>

            {/* Content */}
            <View style={styles.textContent}>
              <Text
                style={[
                  styles.title,
                  {
                    color: locked ? colors.textSecondary : colors.text,
                  },
                ]}
                numberOfLines={1}
              >
                {title}
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={2}>
                {subtitle}
              </Text>

              {/* Badge ou Lock message */}
              {locked ? (
                <View style={[styles.lockBadge, { backgroundColor: colors.surface }]}>
                  <MaterialIcons name="workspace-premium" size={12} color={accentColor} />
                  <Text style={[styles.lockText, { color: accentColor }]}>Exclusivo PRO</Text>
                </View>
              ) : badge ? (
                <View style={[styles.featureBadge, { backgroundColor: accentColor + '15' }]}>
                  <Text style={[styles.badgeText, { color: accentColor }]}>✨ {badge}</Text>
                </View>
              ) : null}
            </View>

            {/* Arrow */}
            <View
              style={[
                styles.arrowContainer,
                { backgroundColor: locked ? colors.surface : accentColor + '10' },
              ]}
            >
              <MaterialIcons
                name={locked ? 'lock-outline' : 'arrow-forward'}
                size={18}
                color={locked ? colors.textSecondary : accentColor}
              />
            </View>
          </View>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    marginBottom: SPACING.md,
  },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  accentBar: {
    height: 3,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    gap: SPACING.md,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconEmoji: {
    fontSize: 28,
  },
  textContent: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 17,
  },
  featureBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  lockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 6,
  },
  lockText: {
    fontSize: 11,
    fontWeight: '600',
  },
  arrowContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
