import { MaterialIcons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Tabs, usePathname, useRouter } from 'expo-router';
import React from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '../../src/i18n';
import { useTheme } from '../../src/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// ═══════════════════════════════════════════════════════════════════
// STATIC ACCENT COLORS
// ═══════════════════════════════════════════════════════════════════
const ACCENT = {
  cyan: '#06b6d4',
  blue: '#3b82f6',
  purple: '#a855f7',
  pink: '#ec4899',
};

// ═══════════════════════════════════════════════════════════════════
// TAB BUTTON - Clean, no hover bugs
// ═══════════════════════════════════════════════════════════════════
const TabButton = ({
  icon,
  label,
  focused,
  onPress,
  accentColor,
  mutedColor,
}: {
  icon: keyof typeof MaterialIcons.glyphMap;
  label: string;
  focused: boolean;
  onPress: () => void;
  accentColor: string;
  mutedColor: string;
}) => {
  const progress = useSharedValue(focused ? 1 : 0);

  React.useEffect(() => {
    progress.value = withSpring(focused ? 1 : 0, {
      damping: 18,
      stiffness: 180,
      mass: 0.8,
    });
  }, [focused, progress]);

  const containerStyle = useAnimatedStyle(() => {
    const width = interpolate(progress.value, [0, 1], [48, 100], Extrapolation.CLAMP);
    return {
      width,
      backgroundColor: focused ? accentColor + '18' : 'transparent',
    };
  });

  const labelStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    maxWidth: interpolate(progress.value, [0, 1], [0, 55]),
    marginLeft: interpolate(progress.value, [0, 1], [0, 6]),
  }));

  return (
    <AnimatedPressable onPress={onPress} style={[styles.tabButton, containerStyle]}>
      <MaterialIcons name={icon} size={22} color={focused ? accentColor : mutedColor} />
      <Animated.Text
        style={[styles.tabLabel, { color: accentColor }, labelStyle]}
        numberOfLines={1}
      >
        {label}
      </Animated.Text>
    </AnimatedPressable>
  );
};

// ═══════════════════════════════════════════════════════════════════
// FAB - Central button
// ═══════════════════════════════════════════════════════════════════
const FAB = ({
  primaryColor,
  secondaryColor,
}: {
  primaryColor: string;
  secondaryColor: string;
}) => {
  const router = useRouter();
  const scale = useSharedValue(1);

  const fabStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.88, { damping: 12, stiffness: 200 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 12, stiffness: 200 });
  };

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={() => router.push('/routine/create')}
      style={[styles.fabWrapper, fabStyle]}
    >
      <LinearGradient
        colors={[primaryColor, secondaryColor]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.fab, { shadowColor: primaryColor }]}
      >
        <MaterialIcons name="add" size={26} color="#fff" />
      </LinearGradient>
    </AnimatedPressable>
  );
};

// ═══════════════════════════════════════════════════════════════════
// CUSTOM TAB BAR - Clean design
// ═══════════════════════════════════════════════════════════════════
const CustomTabBar = ({ state, navigation }: any) => {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 8);
  const { colors, mode } = useTheme();
  const { t } = useI18n();

  const isLightMode = mode === 'purple' || mode === 'light';
  const primaryColor = colors.primary || ACCENT.cyan;
  const secondaryColor = colors.secondary || ACCENT.blue;
  const mutedColor = colors.textTertiary || 'rgba(255,255,255,0.38)';

  // Background específico por tema
  const tabBarBg = isLightMode ? 'rgba(255,255,255,0.95)' : 'rgba(13,13,18,0.98)';

  return (
    <View style={[styles.tabBarContainer, { paddingBottom: bottomPadding }]}>
      {/* Background */}
      {Platform.OS === 'ios' ? (
        <BlurView
          intensity={60}
          tint={isLightMode ? 'light' : 'dark'}
          style={StyleSheet.absoluteFill}
        >
          <View
            style={[
              styles.tabBarBlurOverlay,
              { backgroundColor: isLightMode ? 'rgba(255,255,255,0.75)' : 'rgba(13,13,18,0.85)' },
            ]}
          />
        </BlurView>
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: tabBarBg }]} />
      )}

      {/* Content */}
      <View style={styles.tabBarContent}>
        {/* Left Tab */}
        <View style={styles.tabSide}>
          <TabButton
            icon="fitness-center"
            label={t('tabs.workout')}
            focused={state.index === 0}
            onPress={() => navigation.navigate('index')}
            accentColor={primaryColor}
            mutedColor={mutedColor}
          />
        </View>

        {/* Center FAB */}
        <View style={styles.tabCenter}>
          <FAB primaryColor={primaryColor} secondaryColor={secondaryColor} />
        </View>

        {/* Right Tab - usa cor secundária do tema para variar visualmente */}
        <View style={styles.tabSide}>
          <TabButton
            icon="person"
            label={t('tabs.profile')}
            focused={state.index === 1}
            onPress={() => navigation.navigate('profile')}
            accentColor={secondaryColor}
            mutedColor={mutedColor}
          />
        </View>
      </View>
    </View>
  );
};

// ═══════════════════════════════════════════════════════════════════
// LAYOUT
// ═══════════════════════════════════════════════════════════════════
export default function TabLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const didRedirectRef = React.useRef(false);

  React.useEffect(() => {
    // If the app is launched directly onto the Profile tab (e.g. last state / deep link),
    // force the initial landing to be the Workout tab.
    if (didRedirectRef.current) return;
    if (pathname === '/profile') {
      didRedirectRef.current = true;
      router.replace('/');
    }
  }, [pathname, router]);

  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
      initialRouteName="index"
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

// ═══════════════════════════════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  tabBarContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  tabBarBlurOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10, 10, 15, 0.85)',
  },
  tabBarContent: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 60,
    paddingHorizontal: 20,
  },
  tabSide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabCenter: {
    width: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 42,
    borderRadius: 21,
    paddingHorizontal: 12,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
    overflow: 'hidden',
  },
  fabWrapper: {
    marginTop: -24,
  },
  fab: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#06b6d4',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.32,
    shadowRadius: 7,
    elevation: 6,
  },
});
