import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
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
import {
  addTimelinePhoto,
  deleteTimelineEntry,
  loadTimeline,
  type ShapeTimelineEntry,
} from '../../src/services/shapeTimeline';
import { RADIUS, SHADOWS, SPACING, useTheme } from '../../src/theme';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const { width: SCREEN_WIDTH } = Dimensions.get('window');

// GlowOrb component
const GlowOrb = ({
  color,
  size,
  top,
  bottom,
  left,
  right,
  delay = 0,
}: {
  color: string;
  size: number;
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
  delay?: number;
}) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.4);

  useEffect(() => {
    const timer = setTimeout(() => {
      scale.value = withRepeat(
        withTiming(1.3, { duration: 4000, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      );
      opacity.value = withRepeat(
        withTiming(0.7, { duration: 4000, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      );
    }, delay);
    return () => clearTimeout(timer);
  }, [delay, scale, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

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
          bottom,
          left,
          right,
        },
        animatedStyle,
      ]}
    />
  );
};

function formatDate(dIso: string) {
  const d = new Date(dIso);
  return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function ShapeTimelineScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = theme.colors;
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const isPro = useIsPro();

  // Theme colors
  const isLightMode = theme.mode === 'light';
  const isPurpleTheme = colors.primary === '#9333ea';

  const TC = {
    bg: colors.background,
    surface: colors.surface,
    card: colors.card,
    text: colors.text,
    textSecondary: colors.textSecondary,
    textMuted: colors.textMuted,
    border: colors.border,
    primary: colors.primary,
    secondary: colors.secondary,
    glowOrb1: isPurpleTheme
      ? 'rgba(147, 51, 234, 0.15)'
      : isLightMode
      ? 'rgba(6, 182, 212, 0.08)'
      : 'rgba(6, 182, 212, 0.12)',
    glowOrb2: isPurpleTheme
      ? 'rgba(192, 132, 252, 0.12)'
      : isLightMode
      ? 'rgba(20, 184, 166, 0.06)'
      : 'rgba(20, 184, 166, 0.1)',
  };

  const [items, setItems] = useState<ShapeTimelineEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const list = await loadTimeline();
    setItems(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const ensurePro = () => {
    if (isPro) return true;
    showAppAlert({ title: t('pro.lockTitle'), message: t('pro.lockMsg') });
    return false;
  };

  const onAdd = async () => {
    if (!ensurePro()) return;

    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (perm.status !== 'granted') {
      showAppAlert({
        title: t('profile.permissionRequired'),
        message: t('profile.galleryPermission'),
      });
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.85,
      base64: true,
    });

    if (result.canceled || !result.assets?.[0]?.uri) return;

    try {
      await addTimelinePhoto(result.assets[0].uri, result.assets[0].base64);
      await refresh();
    } catch (e) {
      console.error(e);
      showAppAlert({ title: t('common.error'), message: t('pro.shapeTimeline.addError') });
    }
  };

  const onDelete = (entry: ShapeTimelineEntry) => {
    if (!ensurePro()) return;

    showAppAlert({
      title: t('pro.shapeTimeline.deleteTitle'),
      message: t('pro.shapeTimeline.deleteMsg'),
      buttons: [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            await deleteTimelineEntry(entry.id);
            await refresh();
          },
        },
      ],
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: TC.bg }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar
        barStyle={isLightMode ? 'dark-content' : 'light-content'}
        backgroundColor={TC.bg}
      />

      {/* Animated background orbs */}
      <GlowOrb color={TC.glowOrb1} size={180} top={-50} right={-60} delay={0} />
      <GlowOrb color={TC.glowOrb2} size={160} bottom={200} left={-50} delay={500} />

      {/* Header */}
      <Animated.View
        entering={FadeIn.duration(300)}
        style={[styles.header, { paddingTop: insets.top + 12 }]}
      >
        <TouchableOpacity
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/pro'))}
          style={[styles.backBtn, { backgroundColor: TC.surface }]}
        >
          <MaterialIcons name="arrow-back" size={22} color={TC.text} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={[styles.headerLabel, { color: TC.primary }]}>PRO</Text>
          <Text style={[styles.headerTitle, { color: TC.text }]}>
            {t('pro.shapeTimeline.title')}
          </Text>
        </View>

        <TouchableOpacity onPress={onAdd} activeOpacity={0.85}>
          <LinearGradient
            colors={[TC.primary, TC.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.addBtn}
          >
            <MaterialIcons name="add-a-photo" size={20} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      {!isPro && (
        <Animated.View
          entering={FadeInDown.delay(100).springify()}
          style={{ paddingHorizontal: SPACING.lg, marginBottom: SPACING.md }}
        >
          <Animated.View
            entering={FadeInDown.delay(100).springify()}
            style={[styles.proLockCard, { backgroundColor: TC.card, borderColor: TC.border }]}
          >
            <LinearGradient colors={[TC.primary, TC.secondary]} style={styles.proLockIcon}>
              <MaterialIcons name="lock" size={20} color="#fff" />
            </LinearGradient>
            <Text style={[styles.proLockTitle, { color: TC.text }]}>{t('pro.lockTitle')}</Text>
            <Text style={[styles.proLockMsg, { color: TC.textSecondary }]}>{t('pro.lockMsg')}</Text>
            {__DEV__ ? (
              <TouchableOpacity onPress={() => setIsPro(true)} activeOpacity={0.85}>
                <LinearGradient colors={[TC.primary, TC.secondary]} style={styles.proActivateBtn}>
                  <Text style={styles.proActivateBtnText}>{t('pro.activateDev')}</Text>
                </LinearGradient>
              </TouchableOpacity>
            ) : null}
          </Animated.View>
        </Animated.View>
      )}

      <FlatList
        data={items}
        keyExtractor={(it) => it.id}
        contentContainerStyle={{ paddingHorizontal: SPACING.lg, paddingBottom: 28 }}
        ListEmptyComponent={
          <View style={{ paddingTop: 60, alignItems: 'center' }}>
            <LinearGradient
              colors={[TC.primary + '20', TC.secondary + '10']}
              style={styles.emptyIcon}
            >
              <MaterialIcons name="photo-camera" size={32} color={TC.primary} />
            </LinearGradient>
            <Text style={[styles.emptyText, { color: TC.textSecondary }]}>
              {loading ? t('common.loading') : t('pro.shapeTimeline.empty')}
            </Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.delay(150 + index * 50).springify()}>
            <TouchableOpacity
              activeOpacity={0.9}
              onLongPress={() => onDelete(item)}
              style={[styles.photoCard, { backgroundColor: TC.card, borderColor: TC.border }]}
            >
              <Image source={{ uri: item.imageUri }} style={styles.photoImage} resizeMode="cover" />
              <View style={styles.photoFooter}>
                <View style={styles.photoDateRow}>
                  <MaterialIcons name="calendar-today" size={14} color={TC.primary} />
                  <Text style={[styles.photoDate, { color: TC.text }]}>
                    {formatDate(item.createdAt)}
                  </Text>
                </View>
                <Text style={[styles.photoHint, { color: TC.textMuted }]}>
                  {t('pro.shapeTimeline.holdToDelete')}
                </Text>
              </View>
            </TouchableOpacity>
          </Animated.View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerLabel: {
    fontSize: 11,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Poppins_700Bold',
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  proLockCard: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  proLockIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  proLockTitle: {
    fontSize: 16,
    fontFamily: 'Poppins_700Bold',
    marginBottom: 4,
  },
  proLockMsg: {
    fontSize: 13,
    fontFamily: 'Poppins_400Regular',
    textAlign: 'center',
    lineHeight: 20,
  },
  proActivateBtn: {
    marginTop: SPACING.md,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  proActivateBtnText: {
    color: '#fff',
    fontFamily: 'Poppins_700Bold',
    fontSize: 14,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  emptyText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 14,
  },
  photoCard: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  photoImage: {
    width: '100%',
    height: 300,
  },
  photoFooter: {
    padding: SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  photoDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  photoDate: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14,
  },
  photoHint: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
  },
});
