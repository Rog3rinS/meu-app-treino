import { MaterialIcons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

import { useI18n } from '../i18n';

const { width, height } = Dimensions.get('window');

// Configuração das bolhas flutuantes
const BUBBLE_COUNT = 12;
interface BubbleConfig {
  id: number;
  size: number;
  startX: number;
  startY: number;
  duration: number;
  delay: number;
  opacity: number;
}

type SexPref = 'male' | 'female' | null;

interface SwipeAuthScreenProps {
  // Login
  email: string;
  password: string;
  showPassword: boolean;
  busy: boolean;
  onEmailChange: (text: string) => void;
  onPasswordChange: (text: string) => void;
  onShowPasswordToggle: () => void;
  onLogin: () => void;
  onGoogle: () => void;
  onForgotPassword?: () => void;
  // Signup
  signupName: string;
  signupEmail: string;
  signupPassword: string;
  signupPasswordConfirm: string;
  signupSex: SexPref;
  onSignupNameChange: (text: string) => void;
  onSignupEmailChange: (text: string) => void;
  onSignupPasswordChange: (text: string) => void;
  onSignupPasswordConfirmChange: (text: string) => void;
  onSignupSexChange: (sex: SexPref) => void;
  onSignupSubmit: () => void;
  // Theme
  isDark: boolean;
  colors: any;
  accentColor: string;
}

type Screen = 'splash' | 'login' | 'signup';

export function SwipeAuthScreen({
  email,
  password,
  showPassword,
  busy,
  onEmailChange,
  onPasswordChange,
  onShowPasswordToggle,
  onLogin,
  onGoogle,
  onForgotPassword,
  signupName,
  signupEmail,
  signupPassword,
  signupPasswordConfirm,
  signupSex,
  onSignupNameChange,
  onSignupEmailChange,
  onSignupPasswordChange,
  onSignupPasswordConfirmChange,
  onSignupSexChange,
  onSignupSubmit,
  isDark,
  colors,
  accentColor,
}: SwipeAuthScreenProps) {
  const { t } = useI18n();
  const window = useWindowDimensions();
  const [screenIndex, setScreenIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Keep a ref so gesture handlers never read a stale screenIndex.
  const screenIndexRef = useRef(0);
  useEffect(() => {
    screenIndexRef.current = screenIndex;
  }, [screenIndex]);

  const currentScreen: Screen =
    screenIndex === 0 ? 'splash' : screenIndex === 1 ? 'login' : 'signup';

  // Gerar configurações das bolhas uma única vez
  const bubbleConfigs = useMemo<BubbleConfig[]>(() => {
    return Array.from({ length: BUBBLE_COUNT }, (_, i) => ({
      id: i,
      size: Math.random() * 25 + 12, // 12-37 (menores)
      startX: Math.random() * width,
      startY: height + Math.random() * 50,
      duration: Math.random() * 8000 + 12000, // 12-20s (mais lento e suave)
      delay: Math.random() * 2000, // começa rápido
      opacity: Math.random() * 0.18 + 0.08, // 0.08-0.26 (mais sutil)
    }));
  }, []);

  // Animações das bolhas
  const bubbleAnims = useRef(bubbleConfigs.map(() => new Animated.Value(0))).current;

  // Animações splash
  const logoScale = useRef(new Animated.Value(0.5)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const hasPlayedSplashIntroRef = useRef(false);

  // Pager translateX (0, -width, -2*width)
  const swipeX = useRef(new Animated.Value(0)).current;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const swipeIndicatorOpacity = useRef(new Animated.Value(1)).current;

  const widthRef = useRef(window.width);
  const isTransitioningRef = useRef(false);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const screenOpacity = useRef(new Animated.Value(0)).current;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const screenTranslateX = useRef(new Animated.Value(0)).current;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const cardScale = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    widthRef.current = window.width;
    // Keep pager aligned if dimensions change (rotation/split-screen)
    const idx = Math.max(0, Math.min(2, screenIndexRef.current));
    swipeX.setValue(-idx * window.width);
  }, [window.width, swipeX]);

  // Botão CTA animation
  const buttonScale = useRef(new Animated.Value(1)).current;
  const buttonGlow = useRef(new Animated.Value(0)).current;
  const buttonGlowLoopRef = useRef<Animated.CompositeAnimation | null>(null);

  const baseTranslateX = useRef(0);
  const startIndexRef = useRef(0);

  const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
  const indexForScreen = (screen: Screen) => (screen === 'splash' ? 0 : screen === 'login' ? 1 : 2);

  // PanResponder para swipe (pager horizontal)
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        if (isTransitioningRef.current) return false;
        const { dx, dy } = gestureState;
        return Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy);
      },
      onPanResponderGrant: () => {
        if (isTransitioningRef.current) return;
        // Use the current logical screenIndex as the source of truth.
        // Deriving from the animated value can be flaky during ongoing animations.
        swipeX.stopAnimation((value: number) => {
          baseTranslateX.current = value;
          startIndexRef.current = clamp(screenIndexRef.current, 0, 2);
        });
      },
      onPanResponderMove: (_, gestureState) => {
        if (isTransitioningRef.current) return;
        const w = widthRef.current;
        const nextX = clamp(baseTranslateX.current + gestureState.dx, -2 * w, 0);
        swipeX.setValue(nextX);
      },
      onPanResponderRelease: (_, gestureState) => {
        if (isTransitioningRef.current) return;
        const { dx, vx } = gestureState;
        const w = widthRef.current;
        const threshold = w * 0.25;

        // Snap based on the screen we started on + a clear threshold.
        // This avoids the "sometimes it jumps back to splash" behavior.
        let nextIndex = startIndexRef.current;
        if (dx < -threshold || vx < -0.7) nextIndex = startIndexRef.current + 1;
        else if (dx > threshold || vx > 0.7) nextIndex = startIndexRef.current - 1;
        nextIndex = clamp(nextIndex, 0, 2);

        setIsTransitioning(true);
        isTransitioningRef.current = true;
        Animated.spring(swipeX, {
          toValue: -nextIndex * w,
          friction: 10,
          tension: 90,
          useNativeDriver: true,
        }).start(() => {
          setScreenIndex(nextIndex);
          setIsTransitioning(false);
          isTransitioningRef.current = false;
        });
      },
    }),
  ).current;

  // Iniciar animação das bolhas quando o componente monta
  useEffect(() => {
    let isActive = true;
    const timeoutIds: ReturnType<typeof setTimeout>[] = [];
    const runningAnimations: Animated.CompositeAnimation[] = [];

    bubbleConfigs.forEach((config, index) => {
      const startBubbleAnimation = () => {
        if (!isActive) return;
        bubbleAnims[index].setValue(0);
        const anim = Animated.timing(bubbleAnims[index], {
          toValue: 1,
          duration: config.duration,
          easing: Easing.linear,
          useNativeDriver: true,
        });
        runningAnimations.push(anim);
        anim.start(() => {
          if (!isActive) return;
          startBubbleAnimation();
        });
      };

      timeoutIds.push(setTimeout(startBubbleAnimation, config.delay));
    });

    return () => {
      isActive = false;
      timeoutIds.forEach((id) => clearTimeout(id));
      runningAnimations.forEach((a) => a.stop());
    };
  }, [bubbleAnims, bubbleConfigs]);

  // Start the CTA glow once (avoid stacking multiple loops)
  useEffect(() => {
    if (!buttonGlowLoopRef.current) {
      buttonGlowLoopRef.current = Animated.loop(
        Animated.sequence([
          Animated.timing(buttonGlow, {
            toValue: 1,
            duration: 1500,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(buttonGlow, {
            toValue: 0,
            duration: 1500,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      );
      buttonGlowLoopRef.current.start();
    }
    return () => {
      buttonGlowLoopRef.current?.stop();
      buttonGlowLoopRef.current = null;
    };
  }, [buttonGlow]);

  // Play the splash intro only once per component lifetime.
  // When returning to splash, keep the end state instead of replaying.
  useEffect(() => {
    if (currentScreen !== 'splash') return;

    if (hasPlayedSplashIntroRef.current) {
      logoScale.setValue(1);
      logoOpacity.setValue(1);
      contentOpacity.setValue(1);
      return;
    }

    hasPlayedSplashIntroRef.current = true;

    logoScale.setValue(0.8);
    logoOpacity.setValue(0);
    contentOpacity.setValue(0);

    Animated.sequence([
      Animated.delay(200),
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 8,
          tension: 35,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 800,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    const contentTimer = setTimeout(() => {
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    }, 500);

    return () => clearTimeout(contentTimer);
  }, [currentScreen, contentOpacity, logoOpacity, logoScale]);

  const goToScreen = useCallback(
    (screen: Screen) => {
      if (isTransitioning) return;
      const nextIndex = indexForScreen(screen);
      const w = widthRef.current;
      setIsTransitioning(true);
      isTransitioningRef.current = true;
      Animated.timing(swipeX, {
        toValue: -nextIndex * w,
        duration: 250,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start(() => {
        setScreenIndex(nextIndex);
        setIsTransitioning(false);
        isTransitioningRef.current = false;
      });
    },
    [isTransitioning, swipeX],
  );

  const handleButtonPress = () => {
    // Navegar imediatamente para resposta rápida
    goToScreen('login');
  };

  // Renderizar uma bolha animada
  const renderBubble = (config: BubbleConfig, index: number) => {
    const anim = bubbleAnims[index];

    const translateY = anim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, -(height + 150)],
    });

    // Movimento horizontal suave sinusoidal
    const translateX = anim.interpolate({
      inputRange: [0, 0.25, 0.5, 0.75, 1],
      outputRange: [0, 15, -8, 18, 5],
    });

    // Scale mais suave
    const scale = anim.interpolate({
      inputRange: [0, 0.15, 0.85, 1],
      outputRange: [0.4, 1, 1, 0.6],
    });

    // Opacity mais suave
    const opacity = anim.interpolate({
      inputRange: [0, 0.08, 0.85, 1],
      outputRange: [0, config.opacity, config.opacity * 0.8, 0],
    });

    return (
      <Animated.View
        key={config.id}
        style={[
          styles.bubble,
          {
            width: config.size,
            height: config.size,
            borderRadius: config.size / 2,
            left: config.startX,
            top: config.startY,
            backgroundColor: accentColor,
            opacity,
            transform: [{ translateY }, { translateX }, { scale }],
          },
        ]}
      />
    );
  };

  const glowOpacity = buttonGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.08, 0.2],
  });

  const glowScale = buttonGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.03],
  });

  // Page transitions (impecável no swipe): tied to pager translateX
  const splashPageOpacity = swipeX.interpolate({
    inputRange: [-width, 0],
    outputRange: [0.22, 1],
    extrapolate: 'clamp',
  });

  const loginPageOpacity = swipeX.interpolate({
    inputRange: [-2 * width, -width, 0],
    outputRange: [0.18, 1, 0.18],
    extrapolate: 'clamp',
  });

  const signupPageOpacity = swipeX.interpolate({
    inputRange: [-2 * width, -width, 0],
    outputRange: [1, 0.18, 0],
    extrapolate: 'clamp',
  });

  const loginPageScale = swipeX.interpolate({
    inputRange: [-2 * width, -width, 0],
    outputRange: [0.96, 1, 0.96],
    extrapolate: 'clamp',
  });

  const signupPageScale = swipeX.interpolate({
    inputRange: [-2 * width, -width, 0],
    outputRange: [1, 0.96, 0.92],
    extrapolate: 'clamp',
  });

  const splashPage = (
    <View style={[styles.page, { width: window.width, backgroundColor: colors.background }]}>
      {/* Bolhas flutuantes */}
      <View style={styles.bubblesContainer} pointerEvents="none">
        {bubbleConfigs.map((config, index) => renderBubble(config, index))}
      </View>

      <Animated.View style={{ flex: 1, opacity: splashPageOpacity }}>
        <View style={styles.splashContent}>
          {/* Logo/Icon do App com animações */}
          <Animated.View
            style={{
              transform: [{ scale: logoScale }],
              opacity: logoOpacity,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Container glassmorphism do logo */}
            <View style={styles.logoOuterGlow}>
              {/* Glow suave atrás */}
              <View style={[styles.logoGlowLayer, { backgroundColor: accentColor + '25' }]} />
              {Platform.OS === 'ios' ? (
                <BlurView
                  intensity={60}
                  tint={isDark ? 'dark' : 'light'}
                  style={[styles.logoGlassContainer, { borderColor: accentColor + '40' }]}
                >
                  <View style={styles.logoInnerContainer}>
                    <Image
                      source={require('../../assets/images/icon.png')}
                      style={styles.logoImage}
                      resizeMode="contain"
                    />
                  </View>
                </BlurView>
              ) : (
                <View
                  style={[
                    styles.logoGlassContainer,
                    styles.logoGlassContainerAndroid,
                    {
                      borderColor: accentColor + '40',
                      backgroundColor: isDark ? 'rgba(30,30,30,0.85)' : 'rgba(255,255,255,0.85)',
                    },
                  ]}
                >
                  <View style={styles.logoInnerContainer}>
                    <Image
                      source={require('../../assets/images/icon.png')}
                      style={styles.logoImage}
                      resizeMode="contain"
                    />
                  </View>
                </View>
              )}
            </View>
          </Animated.View>

          {/* Nome e tagline */}
          <Animated.View style={{ opacity: contentOpacity, alignItems: 'center', marginTop: 40 }}>
            <Text style={[styles.brandName, { color: colors.text }]}>NEVERDROP</Text>
            <View
              style={[
                styles.proBadge,
                { backgroundColor: accentColor + '15', borderColor: accentColor },
              ]}
            >
              <Text style={[styles.proBadgeText, { color: accentColor }]}>PRO TRAINING</Text>
            </View>
            <Text style={[styles.tagline, { color: colors.textSecondary }]}>
              Sua evolução começa aqui
            </Text>
          </Animated.View>
        </View>

        {/* Bottom section */}
        <Animated.View style={[styles.bottomSection, { opacity: contentOpacity }]}>
          {/* Botão CTA impressionante */}
          <Animated.View
            style={[
              styles.ctaButtonWrapper,
              isDark && styles.ctaButtonWrapperDark,
              {
                transform: [{ scale: buttonScale }],
              },
            ]}
          >
            <Animated.View
              pointerEvents="none"
              style={[
                styles.ctaGlowLayer,
                {
                  backgroundColor: accentColor,
                  opacity: glowOpacity,
                  transform: [{ scale: glowScale }],
                },
              ]}
            />
            <TouchableOpacity
              onPress={handleButtonPress}
              activeOpacity={0.9}
              style={[styles.ctaButton, { backgroundColor: accentColor }]}
            >
              <View style={styles.ctaButtonContent}>
                <Text style={[styles.ctaButtonText, { color: isDark ? '#000' : '#fff' }]}>
                  {t('auth.startJourney')}
                </Text>
                <View
                  style={[
                    styles.ctaArrowCircle,
                    { backgroundColor: isDark ? '#00000020' : '#ffffff30' },
                  ]}
                >
                  <MaterialIcons name="arrow-forward" size={20} color={isDark ? '#000' : '#fff'} />
                </View>
              </View>
            </TouchableOpacity>
          </Animated.View>

          {/* Indicador de swipe removido - botão é o CTA principal */}

          {/* Dots */}
          <View style={styles.dotsContainer}>
            <View style={[styles.dot, styles.dotActive, { backgroundColor: accentColor }]} />
            <View style={[styles.dot, { backgroundColor: colors.border }]} />
            <View style={[styles.dot, { backgroundColor: colors.border }]} />
          </View>
        </Animated.View>
      </Animated.View>
    </View>
  );

  const loginPage = (
    <View style={[styles.page, { width: window.width, backgroundColor: colors.background }]}>
      <Animated.View
        style={[
          styles.animatedWrapper,
          {
            opacity: loginPageOpacity,
            transform: [{ scale: loginPageScale }],
          },
        ]}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Mini logo no topo */}
          <View style={styles.miniLogoContainer}>
            <Image
              source={require('../../assets/images/icon.png')}
              style={styles.miniLogo}
              resizeMode="contain"
            />
          </View>

          <View
            style={[
              styles.card,
              isDark && styles.cardDark,
              { backgroundColor: colors.cardBg, borderColor: colors.border },
            ]}
          >
            <View style={[styles.cardIcon, { backgroundColor: accentColor + '12' }]}>
              <MaterialIcons name="waving-hand" size={28} color={accentColor} />
            </View>

            <Text style={[styles.cardTitle, { color: colors.text }]}>
              {t('auth.welcomeBack.title')}
            </Text>
            <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
              {t('auth.welcomeBack.subtitle')}
            </Text>

            {/* Email */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>
                {t('auth.emailLabel')}
              </Text>
              <View
                style={[
                  styles.inputWrapper,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <MaterialIcons name="email" size={20} color={colors.textSecondary} />
                <TextInput
                  value={email}
                  onChangeText={onEmailChange}
                  placeholder={t('auth.emailPlaceholder')}
                  placeholderTextColor={colors.textSecondary}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoComplete="email"
                  style={[styles.input, { color: colors.text }]}
                />
              </View>
            </View>

            {/* Senha */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>
                {t('auth.passwordLabel')}
              </Text>
              <View
                style={[
                  styles.inputWrapper,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <MaterialIcons name="lock" size={20} color={colors.textSecondary} />
                <TextInput
                  value={password}
                  onChangeText={onPasswordChange}
                  placeholder="••••••••"
                  placeholderTextColor={colors.textSecondary}
                  secureTextEntry={!showPassword}
                  autoComplete="password"
                  style={[styles.input, { color: colors.text }]}
                />
                <Pressable onPress={onShowPasswordToggle} hitSlop={8}>
                  <MaterialIcons
                    name={showPassword ? 'visibility' : 'visibility-off'}
                    size={20}
                    color={colors.textSecondary}
                  />
                </Pressable>
              </View>
            </View>

            {/* Botão Entrar */}
            <TouchableOpacity
              onPress={onLogin}
              disabled={busy}
              style={[styles.primaryBtn, { backgroundColor: accentColor, opacity: busy ? 0.6 : 1 }]}
              activeOpacity={0.8}
            >
              <Text style={[styles.primaryBtnText, { color: isDark ? '#000' : '#fff' }]}>
                {busy ? t('auth.signingIn') : t('auth.signIn')}
              </Text>
            </TouchableOpacity>

            {/* Esqueci minha senha */}
            {onForgotPassword && (
              <TouchableOpacity onPress={onForgotPassword} style={styles.forgotBtn}>
                <Text style={[styles.forgotText, { color: colors.textSecondary }]}>
                  {t('auth.forgotPassword.title')}
                </Text>
              </TouchableOpacity>
            )}

            {/* Divisor */}
            <View style={styles.divider}>
              <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
              <Text style={[styles.dividerText, { color: colors.textSecondary }]}>
                {t('common.or')}
              </Text>
              <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
            </View>

            {/* Google */}
            <TouchableOpacity
              onPress={onGoogle}
              disabled={busy}
              style={[
                styles.googleBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  opacity: busy ? 0.6 : 1,
                },
              ]}
              activeOpacity={0.8}
            >
              <View style={styles.googleIcon}>
                <Text style={{ fontSize: 18, fontWeight: '700' }}>G</Text>
              </View>
              <Text style={[styles.googleBtnText, { color: colors.text }]}>
                {t('auth.continueWithGoogle')}
              </Text>
            </TouchableOpacity>

            {/* Link Signup */}
            <TouchableOpacity onPress={() => goToScreen('signup')} style={styles.linkBtn}>
              <Text style={[styles.linkText, { color: colors.textSecondary }]}>
                {t('auth.noAccountPrefix')}{' '}
                <Text style={{ color: accentColor, fontWeight: '700' }}>
                  {t('auth.noAccountCta')}
                </Text>
              </Text>
            </TouchableOpacity>
          </View>

          {/* Dots */}
          <View style={styles.dotsContainer}>
            <TouchableOpacity onPress={() => goToScreen('splash')}>
              <View style={[styles.dot, { backgroundColor: colors.border }]} />
            </TouchableOpacity>
            <View style={[styles.dot, styles.dotActive, { backgroundColor: accentColor }]} />
            <TouchableOpacity onPress={() => goToScreen('signup')}>
              <View style={[styles.dot, { backgroundColor: colors.border }]} />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );

  const signupPage = (
    <View style={[styles.page, { width: window.width, backgroundColor: colors.background }]}>
      <Animated.View
        style={[
          styles.animatedWrapper,
          {
            opacity: signupPageOpacity,
            transform: [{ scale: signupPageScale }],
          },
        ]}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Mini logo */}
          <View style={styles.miniLogoContainer}>
            <Image
              source={require('../../assets/images/icon.png')}
              style={styles.miniLogo}
              resizeMode="contain"
            />
          </View>

          <View
            style={[
              styles.card,
              isDark && styles.cardDark,
              { backgroundColor: colors.cardBg, borderColor: colors.border },
            ]}
          >
            <View style={[styles.cardIcon, { backgroundColor: accentColor + '12' }]}>
              <MaterialIcons name="rocket-launch" size={28} color={accentColor} />
            </View>

            <Text style={[styles.cardTitle, { color: colors.text }]}>{t('auth.signup.title')}</Text>
            <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
              {t('auth.signup.subtitle')}
            </Text>

            {/* Nome */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>{t('auth.nameLabel')}</Text>
              <View
                style={[
                  styles.inputWrapper,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <MaterialIcons name="person" size={20} color={colors.textSecondary} />
                <TextInput
                  value={signupName}
                  onChangeText={onSignupNameChange}
                  placeholder={t('auth.namePlaceholder')}
                  placeholderTextColor={colors.textSecondary}
                  autoCapitalize="words"
                  autoComplete="name"
                  style={[styles.input, { color: colors.text }]}
                />
              </View>
            </View>

            {/* Email */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>
                {t('auth.emailLabel')}
              </Text>
              <View
                style={[
                  styles.inputWrapper,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <MaterialIcons name="email" size={20} color={colors.textSecondary} />
                <TextInput
                  value={signupEmail}
                  onChangeText={onSignupEmailChange}
                  placeholder={t('auth.emailPlaceholder')}
                  placeholderTextColor={colors.textSecondary}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoComplete="email"
                  style={[styles.input, { color: colors.text }]}
                />
              </View>
            </View>

            {/* Senha */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>
                {t('auth.passwordLabel')}
              </Text>
              <View
                style={[
                  styles.inputWrapper,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <MaterialIcons name="lock" size={20} color={colors.textSecondary} />
                <TextInput
                  value={signupPassword}
                  onChangeText={onSignupPasswordChange}
                  placeholder={t('auth.passwordPlaceholder')}
                  placeholderTextColor={colors.textSecondary}
                  secureTextEntry
                  autoComplete="new-password"
                  style={[styles.input, { color: colors.text }]}
                />
              </View>
            </View>

            {/* Confirmar Senha */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>
                {t('auth.confirmPasswordLabel')}
              </Text>
              <View
                style={[
                  styles.inputWrapper,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <MaterialIcons name="lock-outline" size={20} color={colors.textSecondary} />
                <TextInput
                  value={signupPasswordConfirm}
                  onChangeText={onSignupPasswordConfirmChange}
                  placeholder={t('auth.confirmPasswordPlaceholder')}
                  placeholderTextColor={colors.textSecondary}
                  secureTextEntry
                  autoComplete="new-password"
                  style={[styles.input, { color: colors.text }]}
                />
              </View>
            </View>

            {/* Sexo Biológico */}
            <View style={styles.sexSection}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>
                {t('signup.sex.label')}
              </Text>
              <Text style={[styles.sexHint, { color: colors.textSecondary }]}>
                {t('signup.sex.subtitle')}
              </Text>
              <View style={styles.sexRow}>
                <Pressable
                  onPress={() => onSignupSexChange('male')}
                  disabled={busy}
                  style={[
                    styles.sexOption,
                    {
                      borderColor: signupSex === 'male' ? accentColor : colors.border,
                      backgroundColor: signupSex === 'male' ? accentColor + '15' : colors.surface,
                    },
                  ]}
                >
                  <MaterialIcons
                    name="male"
                    size={24}
                    color={signupSex === 'male' ? accentColor : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.sexText,
                      { color: signupSex === 'male' ? accentColor : colors.text },
                    ]}
                  >
                    {t('signup.sex.male')}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => onSignupSexChange('female')}
                  disabled={busy}
                  style={[
                    styles.sexOption,
                    {
                      borderColor: signupSex === 'female' ? accentColor : colors.border,
                      backgroundColor: signupSex === 'female' ? accentColor + '15' : colors.surface,
                    },
                  ]}
                >
                  <MaterialIcons
                    name="female"
                    size={24}
                    color={signupSex === 'female' ? accentColor : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.sexText,
                      { color: signupSex === 'female' ? accentColor : colors.text },
                    ]}
                  >
                    {t('signup.sex.female')}
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Botão Criar */}
            <TouchableOpacity
              onPress={onSignupSubmit}
              disabled={busy}
              style={[styles.primaryBtn, { backgroundColor: accentColor, opacity: busy ? 0.6 : 1 }]}
              activeOpacity={0.8}
            >
              <Text style={[styles.primaryBtnText, { color: isDark ? '#000' : '#fff' }]}>
                {busy ? t('auth.creatingAccount') : t('auth.signup.title')}
              </Text>
            </TouchableOpacity>

            {/* Link Login */}
            <TouchableOpacity onPress={() => goToScreen('login')} style={styles.linkBtn}>
              <Text style={[styles.linkText, { color: colors.textSecondary }]}>
                {t('auth.hasAccountPrefix')}{' '}
                <Text style={{ color: accentColor, fontWeight: '700' }}>{t('auth.signIn')}</Text>
              </Text>
            </TouchableOpacity>
          </View>

          {/* Dots */}
          <View style={styles.dotsContainer}>
            <TouchableOpacity onPress={() => goToScreen('splash')}>
              <View style={[styles.dot, { backgroundColor: colors.border }]} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => goToScreen('login')}>
              <View style={[styles.dot, { backgroundColor: colors.border }]} />
            </TouchableOpacity>
            <View style={[styles.dot, styles.dotActive, { backgroundColor: accentColor }]} />
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );

  return (
    <View
      style={[styles.container, { backgroundColor: colors.background }]}
      {...panResponder.panHandlers}
    >
      <Animated.View
        style={[
          styles.pager,
          {
            width: window.width * 3,
            transform: [{ translateX: swipeX }],
          },
        ]}
      >
        {splashPage}
        {loginPage}
        {signupPage}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  pager: {
    flex: 1,
    flexDirection: 'row',
  },

  page: {
    flex: 1,
  },

  animatedWrapper: {
    flex: 1,
  },

  // Bolhas flutuantes
  bubblesContainer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },

  bubble: {
    position: 'absolute',
  },

  // Splash
  splashContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },

  // Logo glassmorphism container
  logoOuterGlow: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoGlowLayer: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
  },

  logoGlassContainer: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  logoGlassContainerAndroid: {
    // Android fallback without blur
  },

  logoInnerContainer: {
    width: 130,
    height: 130,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  logoImage: {
    width: 120,
    height: 120,
  },

  // Brand name
  brandName: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 6,
    marginBottom: 16,
  },

  proBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    marginBottom: 12,
  },
  proBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
  },
  tagline: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 4,
  },

  // Bottom
  bottomSection: {
    paddingHorizontal: 24,
    paddingBottom: 50,
    alignItems: 'center',
  },

  ctaButtonWrapper: {
    width: '100%',
    borderRadius: 16,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    overflow: 'visible',
  },

  ctaButtonWrapperDark: {
    elevation: 0,
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
  },

  ctaGlowLayer: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    borderRadius: 20,
  },

  ctaButton: {
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 24,
  },

  ctaButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },

  ctaButtonText: {
    fontSize: 18,
    fontWeight: '700',
  },

  ctaArrowCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  swipeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
  },

  swipeHint: {
    fontSize: 13,
  },

  // Dots
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 24,
    marginBottom: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    width: 24,
  },

  // Scroll
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 40,
    paddingBottom: 40,
  },

  // Mini logo
  miniLogoContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  miniLogo: {
    width: 60,
    height: 60,
    borderRadius: 15,
  },

  // Card - sem sombra estranha no light
  card: {
    borderRadius: 24,
    padding: 24,
    // Sombra mais suave e apropriada para light theme
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },

  cardDark: {
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
    borderWidth: 1,
  },
  cardIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },

  // Inputs
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    gap: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
  },

  // Buttons
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    paddingVertical: 16,
    gap: 8,
    marginTop: 8,
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: '700',
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 14,
    gap: 10,
  },
  googleIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleBtnText: {
    fontSize: 15,
    fontWeight: '600',
  },
  forgotBtn: {
    marginTop: 12,
    alignItems: 'center',
  },
  forgotText: {
    fontSize: 13,
  },
  linkBtn: {
    marginTop: 20,
    alignItems: 'center',
  },
  linkText: {
    fontSize: 14,
  },

  // Divider
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    paddingHorizontal: 16,
    fontSize: 13,
  },

  // Sex
  sexSection: {
    marginBottom: 16,
  },
  sexHint: {
    fontSize: 12,
    marginBottom: 12,
  },
  sexRow: {
    flexDirection: 'row',
    gap: 12,
  },
  sexOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  sexText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
