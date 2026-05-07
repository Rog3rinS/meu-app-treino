import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, useWindowDimensions, View } from 'react-native';

import { useTheme } from '../theme';

type Props = {
  visible: boolean;
  onDone: () => void;
};

export function LaunchLogoOverlay({ visible, onDone }: Props) {
  const theme = useTheme();
  const colors = theme.colors;
  const { width, height } = useWindowDimensions();
  const logoSize = useMemo(() => {
    const base = Math.min(width, height);
    return Math.max(180, Math.min(300, Math.round(base * 0.38)));
  }, [width, height]);

  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.8)).current;
  const rotate = useRef(new Animated.Value(0)).current;
  const bgOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!visible) return;

    // Reset in case the overlay remounts quickly
    opacity.setValue(0);
    scale.setValue(0.86);
    rotate.setValue(0);
    bgOpacity.setValue(1);

    const inAnim = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 560,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 7,
        tension: 60,
        useNativeDriver: true,
      }),
      Animated.timing(rotate, {
        toValue: 1,
        duration: 720,
        easing: Easing.out(Easing.back(1.15)),
        useNativeDriver: true,
      }),
    ]);

    const holdPulse = Animated.sequence([
      Animated.timing(scale, {
        toValue: 1.03,
        duration: 700,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: 700,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
    ]);

    const outAnim = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0,
        duration: 520,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1.08,
        duration: 520,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(bgOpacity, {
        toValue: 0,
        duration: 680,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    Animated.sequence([inAnim, holdPulse, outAnim]).start(({ finished }) => {
      if (finished) onDone();
    });
  }, [visible, opacity, scale, rotate, bgOpacity, onDone]);

  if (!visible) return null;

  const rotateInterpolate = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['-6deg', '0deg'],
  });

  return (
    <Animated.View
      style={[
        styles.overlay,
        {
          backgroundColor: colors.background,
          opacity: bgOpacity,
        },
      ]}
      pointerEvents="auto"
    >
      <Animated.View
        style={{
          opacity,
          transform: [{ scale }, { rotate: rotateInterpolate }],
        }}
      >
        <View style={styles.logoWrapper}>
          <Image
            source={require('../../assets/images/icon.png')}
            style={[styles.logo, { width: logoSize, height: logoSize }]}
            resizeMode="contain"
          />
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
  },
  logoWrapper: {
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    // Remove shadow (Android elevation often looks like a weird halo)
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  logo: {
    borderRadius: 36,
  },
});
