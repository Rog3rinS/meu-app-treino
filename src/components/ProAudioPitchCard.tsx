import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useI18n } from '../i18n';
import { useTheme } from '../theme';

type ProAudioPitchCardProps = {
  onPress?: () => void;
};

function useLoopingWaveAnimation(isActive: boolean) {
  const a1 = useRef(new Animated.Value(0)).current;
  const a2 = useRef(new Animated.Value(0)).current;
  const a3 = useRef(new Animated.Value(0)).current;
  const a4 = useRef(new Animated.Value(0)).current;
  const a5 = useRef(new Animated.Value(0)).current;

  const anims = useMemo(() => [a1, a2, a3, a4, a5], [a1, a2, a3, a4, a5]);

  useEffect(() => {
    if (!isActive) {
      for (const a of anims) a.stopAnimation();
      for (const a of anims) a.setValue(0);
      return;
    }

    const loops = anims.map((a, idx) => {
      const duration = 650 + idx * 90;
      const delay = idx * 90;
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(a, {
            toValue: 1,
            duration: duration,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(a, {
            toValue: 0,
            duration: duration,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      );
    });

    for (const l of loops) l.start();

    return () => {
      for (const l of loops) l.stop();
    };
  }, [anims, isActive]);

  return anims;
}

export function ProAudioPitchCard({ onPress }: ProAudioPitchCardProps) {
  const theme = useTheme();
  const { t } = useI18n();
  const colors = theme.colors;

  const [isPlaying, setIsPlaying] = useState(false);
  const anims = useLoopingWaveAnimation(isPlaying);

  const bars = anims.map((a, idx) => {
    const scaleY = a.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1.0] });
    const opacity = a.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1.0] });
    return (
      <Animated.View
        key={idx}
        style={[
          styles.bar,
          {
            backgroundColor: theme.accent.color,
            opacity,
            transform: [{ scaleY }],
          },
        ]}
      />
    );
  });

  const title = t('pro.audio.title') || 'Ouça em 10s';
  const subtitle = t('pro.audio.subtitle') || 'Um resumo rápido do porquê o PRO vale a pena';
  const cta = isPlaying ? t('pro.audio.ctaPause') || 'Pausar' : t('pro.audio.ctaPlay') || 'Tocar';

  const Container: any = onPress ? TouchableOpacity : View;

  return (
    <Container
      {...(onPress ? { activeOpacity: 0.85, onPress } : null)}
      style={[
        styles.card,
        {
          backgroundColor: colors.cardBg,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.left}>
        <View style={[styles.iconWrap, { backgroundColor: theme.accent.color + '20' }]}>
          <MaterialIcons name="record-voice-over" size={20} color={theme.accent.color} />
        </View>
        <View style={styles.textWrap}>
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={2}>
            {subtitle}
          </Text>
        </View>
      </View>

      <View style={styles.right}>
        <View style={styles.wave}>{bars}</View>
        <TouchableOpacity
          onPress={() => setIsPlaying((v) => !v)}
          activeOpacity={0.85}
          style={[
            styles.playBtn,
            { backgroundColor: theme.accent.color + '25', borderColor: theme.accent.color + '40' },
          ]}
        >
          <MaterialIcons
            name={isPlaying ? 'pause' : 'play-arrow'}
            size={18}
            color={theme.accent.color}
          />
          <Text style={[styles.playText, { color: colors.text }]}>{cta}</Text>
        </TouchableOpacity>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 18,
    marginTop: 14,
    marginBottom: 8,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 0,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
    gap: 10,
  },
  wave: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    height: 18,
    paddingRight: 2,
  },
  bar: {
    width: 3,
    height: 18,
    borderRadius: 2,
  },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  playText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
