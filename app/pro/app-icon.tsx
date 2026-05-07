import { MaterialIcons } from '@expo/vector-icons';
import { getAppIcon, setAppIcon } from 'expo-dynamic-app-icon';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Image, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '../../src/i18n';
import { showAppAlert } from '../../src/services/appAlert';
import { setIsPro, useIsPro } from '../../src/services/pro';
import { RADIUS, SHADOWS, SPACING, useTheme } from '../../src/theme';

// ═══════════════════════════════════════════════════════════════════
// ANIMATED GLOW ORB
// ═══════════════════════════════════════════════════════════════════
const GlowOrb = ({ color, size, top, left, right, bottom, delay = 0 }: any) => {
  const progress = useSharedValue(0);

  React.useEffect(() => {
    progress.value = withRepeat(
      withTiming(1, {
        duration: 8000 + delay * 2,
        easing: Easing.inOut(Easing.sin),
      }),
      -1,
      true,
    );
  }, [delay, progress]);

  const style = useAnimatedStyle(() => {
    const opacity = 0.5 + progress.value * 0.3;
    const scale = 1 + progress.value * 0.08;
    return { opacity, transform: [{ scale }] };
  });

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          top,
          left,
          right,
          bottom,
        },
        style,
      ]}
    />
  );
};

type IconOption = {
  key: 'DEFAULT' | 'ice' | 'mono';
  title: string;
  subtitle: string;
  preview: any;
};

export default function AppIconScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = theme.colors;
  const { t } = useI18n();
  const isPro = useIsPro();

  const options: IconOption[] = useMemo(
    () => [
      {
        key: 'DEFAULT',
        title: t('pro.appIcon.defaultTitle'),
        subtitle: t('pro.appIcon.defaultSubtitle'),
        preview: require('../../assets/images/icon.png'),
      },
      {
        key: 'ice',
        title: t('pro.appIcon.iceTitle'),
        subtitle: t('pro.appIcon.iceSubtitle'),
        preview: require('../../assets/images/icon.png'),
      },
      {
        key: 'mono',
        title: t('pro.appIcon.monoTitle'),
        subtitle: t('pro.appIcon.monoSubtitle'),
        preview: require('../../assets/images/adaptive-icon.png'),
      },
    ],
    [t],
  );

  const [current, setCurrent] = useState<string>('DEFAULT');
  const [selected, setSelected] = useState<IconOption>(options[0]);

  useEffect(() => {
    (async () => {
      try {
        const c = await getAppIcon();
        setCurrent(String(c || 'DEFAULT'));
      } catch {
        setCurrent('DEFAULT');
      }
    })();
  }, []);

  const apply = async () => {
    if (!isPro) {
      showAppAlert({ title: t('pro.lockTitle'), message: t('pro.lockMsg') });
      return;
    }

    try {
      const res = await setAppIcon(selected.key);
      if (res === false) {
        showAppAlert({ title: t('common.error'), message: t('pro.appIcon.failed') });
        return;
      }
      setCurrent(String(res));
      showAppAlert({ title: t('pro.appIcon.appliedTitle'), message: t('pro.appIcon.appliedMsg') });
    } catch (e) {
      console.error(e);
      showAppAlert({ title: t('common.error'), message: t('pro.appIcon.failed') });
    }
  };

  const insets = useSafeAreaInsets();
  const TC = {
    bg: colors.background,
    surface: colors.surface,
    card: colors.card,
    text: colors.text,
    textSecondary: colors.textSecondary,
    border: colors.border,
    primary: theme.accent.color,
    glowOrb1: colors.glowOrb1 || 'rgba(6,182,212,0.12)',
    glowOrb2: colors.glowOrb2 || 'rgba(59,130,246,0.10)',
  };

  return (
    <View style={{ flex: 1, backgroundColor: TC.bg, overflow: 'hidden' }}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar
        barStyle={theme.mode === 'light' ? 'dark-content' : 'light-content'}
        backgroundColor={TC.bg}
      />

      {/* GLOW ORBS */}
      <GlowOrb color={TC.glowOrb1} size={220} top={-60} right={-80} delay={0} />
      <GlowOrb color={TC.glowOrb2} size={260} bottom={200} left={-100} delay={500} />

      {/* Header */}
      <Animated.View
        entering={FadeIn.duration(300)}
        style={{
          paddingHorizontal: SPACING.lg,
          paddingTop: insets.top + 8,
          paddingBottom: SPACING.md,
          flexDirection: 'row',
          alignItems: 'center',
          zIndex: 10,
        }}
      >
        <TouchableOpacity
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/pro'))}
          style={{
            width: 40,
            height: 40,
            borderRadius: RADIUS.md,
            backgroundColor: TC.surface,
            alignItems: 'center',
            justifyContent: 'center',
            ...SHADOWS.sm,
          }}
        >
          <MaterialIcons name="arrow-back" size={22} color={TC.text} />
        </TouchableOpacity>

        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text
            style={{
              color: TC.text,
              fontFamily: 'Poppins_700Bold',
              fontSize: 20,
              letterSpacing: -0.3,
            }}
          >
            {t('pro.appIcon.title')}
          </Text>
          <Animated.View entering={FadeIn.delay(200)}>
            <LinearGradient
              colors={[TC.primary, TC.primary + '80']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{ height: 3, width: 40, borderRadius: 2, marginTop: 4 }}
            />
          </Animated.View>
        </View>

        <View style={{ width: 40 }} />
      </Animated.View>

      {!isPro && (
        <Animated.View
          entering={FadeInDown.delay(100).springify()}
          style={{ paddingHorizontal: SPACING.lg, marginBottom: SPACING.md }}
        >
          <View
            style={[
              {
                backgroundColor: TC.card,
                borderRadius: RADIUS.lg,
                borderWidth: 1,
                borderColor: colors.borderSubtle ?? TC.border,
                padding: SPACING.lg,
              },
              theme.mode === 'light' ? SHADOWS.sm : undefined,
            ]}
          >
            <Text style={{ color: TC.text, fontFamily: 'Poppins_700Bold', fontSize: 15 }}>
              {t('pro.lockTitle')}
            </Text>
            <Text
              style={{
                color: TC.textSecondary,
                fontFamily: 'Poppins_400Regular',
                fontSize: 13,
                marginTop: 6,
              }}
            >
              {t('pro.lockMsg')}
            </Text>
            {__DEV__ ? (
              <TouchableOpacity
                onPress={() => setIsPro(true)}
                activeOpacity={0.85}
                style={{
                  marginTop: SPACING.md,
                  backgroundColor: TC.primary,
                  borderRadius: RADIUS.md,
                  paddingVertical: 12,
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: '#000', fontFamily: 'Poppins_700Bold', fontSize: 14 }}>
                  {t('pro.activateDev')}
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </Animated.View>
      )}

      <Animated.View
        entering={FadeInDown.delay(200).springify()}
        style={{ paddingHorizontal: SPACING.lg }}
      >
        <View
          style={[
            {
              backgroundColor: TC.card,
              borderRadius: RADIUS.lg,
              borderWidth: 1,
              borderColor: colors.borderSubtle ?? TC.border,
              padding: SPACING.lg,
            },
            theme.mode === 'light' ? SHADOWS.sm : undefined,
          ]}
        >
          <Text
            style={{ color: TC.textSecondary, fontFamily: 'Poppins_600SemiBold', fontSize: 12 }}
          >
            {t('pro.appIcon.current', { name: current })}
          </Text>

          <View style={{ height: 12 }} />

          {options.map((opt, idx) => {
            const active = selected.key === opt.key;
            return (
              <Animated.View key={opt.key} entering={FadeInDown.delay(250 + idx * 50).springify()}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => setSelected(opt)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingVertical: 10,
                    borderRadius: RADIUS.md,
                  }}
                >
                  <View
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      overflow: 'hidden',
                      borderWidth: 1,
                      borderColor: active ? TC.primary : colors.borderSubtle ?? TC.border,
                      backgroundColor: TC.bg,
                      marginRight: 12,
                    }}
                  >
                    <Image
                      source={opt.preview}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode="cover"
                    />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={{ color: TC.text, fontFamily: 'Poppins_600SemiBold' }}>
                      {opt.title}
                    </Text>
                    <Text
                      style={{
                        color: TC.textSecondary,
                        fontFamily: 'Poppins_400Regular',
                        fontSize: 12,
                        marginTop: 2,
                      }}
                    >
                      {opt.subtitle}
                    </Text>
                  </View>

                  {active ? <MaterialIcons name="check" size={22} color={TC.primary} /> : null}
                </TouchableOpacity>
              </Animated.View>
            );
          })}

          <View style={{ height: 12 }} />

          <TouchableOpacity
            onPress={apply}
            activeOpacity={0.85}
            style={{
              backgroundColor: isPro ? TC.primary : TC.bg,
              borderRadius: RADIUS.lg,
              paddingVertical: 14,
              alignItems: 'center',
              borderWidth: 1,
              borderColor: colors.borderSubtle ?? TC.border,
            }}
          >
            <Text
              style={{
                color: isPro ? '#000' : TC.textSecondary,
                fontFamily: 'Poppins_700Bold',
                fontSize: 14,
              }}
            >
              {t('pro.appIcon.apply')}
            </Text>
          </TouchableOpacity>

          <Text
            style={{
              color: colors.textTertiary ?? TC.textSecondary,
              fontFamily: 'Poppins_400Regular',
              fontSize: 11,
              marginTop: 10,
              lineHeight: 16,
            }}
          >
            {t('pro.appIcon.rebuildHint')}
          </Text>
        </View>
      </Animated.View>
    </View>
  );
}
