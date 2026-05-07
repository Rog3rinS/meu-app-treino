import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActionSheetIOS,
  Alert,
  Dimensions,
  Image,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useProfileStats } from '../../src/hooks/useProfileStats';
import { useI18n } from '../../src/i18n';
import { showAppAlert } from '../../src/services/appAlert';
import { useAuth } from '../../src/services/auth';
import { reportError } from '../../src/services/errorReporting';
import { usePreferences } from '../../src/services/preferences';
import { useIsPro } from '../../src/services/pro';
import { ACCENTS, RADIUS, SHADOWS, SPACING, useTheme } from '../../src/theme';
import { formatWeight } from '../../src/utils/units';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// --- MATEMÁTICA DO CARROSSEL ---
const CARD_WIDTH = SCREEN_WIDTH * 0.82;
const CARD_SPACING = 14;
const SNAP_SIZE = CARD_WIDTH + CARD_SPACING;
const SIDE_SPACER = (SCREEN_WIDTH - CARD_WIDTH) / 2 - CARD_SPACING / 2;

const TILE_WIDTH = SCREEN_WIDTH * 0.76;
const TILE_SPACING = 12;
const TILE_SNAP = TILE_WIDTH + TILE_SPACING;
const TILE_SIDE_SPACER = (SCREEN_WIDTH - TILE_WIDTH) / 2 - TILE_SPACING / 2;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const STAT_COLOR_IDS = ['ice_blue', 'toxic_green', 'solar_orange', 'electric_purple'] as const;

const getAccentColorById = (id: (typeof STAT_COLOR_IDS)[number], fallback: string) => {
  return ACCENTS.find((a) => a.id === id)?.color ?? fallback;
};

// Storage keys - preparado para AWS Cognito
const STORAGE_KEYS = {
  PROFILE_PHOTO: '@user_profile_photo',
  DISPLAY_NAME: '@user_display_name',
  USER_EMAIL: '@user_email',
};

// --- DOTS DE PAGINAÇÃO ---
const PaginationDot = ({ index, scrollX }: { index: number; scrollX: SharedValue<number> }) => {
  const theme = useTheme();

  const animatedStyle = useAnimatedStyle(() => {
    const inputRange = [(index - 1) * SNAP_SIZE, index * SNAP_SIZE, (index + 1) * SNAP_SIZE];

    const width = interpolate(scrollX.value, inputRange, [8, 28, 8], Extrapolation.CLAMP);
    const opacity = interpolate(scrollX.value, inputRange, [0.3, 1, 0.3], Extrapolation.CLAMP);

    return { width, opacity };
  });

  return (
    <Animated.View style={[styles.dot, animatedStyle, { backgroundColor: theme.accent.color }]} />
  );
};

// --- CARD DE ESTATÍSTICA MELHORADO ---
const AnimatedStatCard = ({
  label,
  value,
  icon,
  color,
  index,
  scrollX,
  subtitle,
}: {
  label: string;
  value: string;
  icon: any;
  color: string;
  index: number;
  scrollX: SharedValue<number>;
  subtitle?: string;
}) => {
  const theme = useTheme();
  const colors = theme.colors;

  const animatedStyle = useAnimatedStyle(() => {
    const inputRange = [(index - 1) * SNAP_SIZE, index * SNAP_SIZE, (index + 1) * SNAP_SIZE];

    const scale = interpolate(scrollX.value, inputRange, [0.9, 1, 0.9], Extrapolation.CLAMP);
    const opacity = interpolate(scrollX.value, inputRange, [0.5, 1, 0.5], Extrapolation.CLAMP);
    const translateY = interpolate(scrollX.value, inputRange, [10, 0, 10], Extrapolation.CLAMP);

    return {
      transform: [{ scale }, { translateY }],
      opacity,
    };
  });

  return (
    <Animated.View style={[styles.cardContainer, animatedStyle]}>
      <LinearGradient
        colors={[colors.cardGradientStart ?? colors.card, colors.cardGradientEnd ?? colors.card]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.statCard,
          {
            borderWidth: 1,
            borderColor: colors.borderSubtle ?? colors.border,
          },
          theme.mode === 'light' ? SHADOWS.md : SHADOWS.sm,
        ]}
      >
        {/* Barra de cor no topo */}
        <View style={[styles.cardAccentBar, { backgroundColor: color }]} />

        {/* Sub-brilho sutil para dar “depth” sem novas cores */}
        <View
          pointerEvents="none"
          style={[
            styles.cardGlow,
            { backgroundColor: color + (theme.mode === 'dark' ? '0C' : '08') },
          ]}
        />

        {/* Header do Card */}
        <View style={styles.cardHeader}>
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: color + (theme.mode === 'dark' ? '18' : '12') },
            ]}
          >
            <MaterialIcons name={icon} size={26} color={color} />
          </View>
        </View>

        {/* Conteúdo */}
        <View style={styles.cardContent}>
          <Text
            style={[styles.statValue, { color: colors.text }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            {value}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
          {subtitle && <Text style={[styles.statSubtitle, { color: color }]}>{subtitle}</Text>}
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

// --- BOTÃO DE AÇÃO ---
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const ActionRow = ({
  title,
  subtitle,
  icon,
  onPress,
  rightIcon,
}: {
  title: string;
  subtitle?: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  onPress: () => void;
  rightIcon?: keyof typeof MaterialIcons.glyphMap;
}) => {
  const theme = useTheme();
  const colors = theme.colors;
  return (
    <TouchableOpacity
      style={[
        styles.actionButton,
        {
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.borderSubtle ?? colors.border,
        },
        theme.mode === 'light' ? SHADOWS.sm : undefined,
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.actionIconBox, { backgroundColor: theme.accent.color + '15' }]}>
        <MaterialIcons name={icon} size={22} color={theme.accent.color} />
      </View>
      <View style={styles.actionTextContainer}>
        <Text style={[styles.actionTitle, { color: colors.text }]}>{title}</Text>
        {subtitle && (
          <Text style={[styles.actionSubtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
        )}
      </View>
      <MaterialIcons name={rightIcon ?? 'chevron-right'} size={24} color={colors.textSecondary} />
    </TouchableOpacity>
  );
};

const ActionTile = ({
  title,
  subtitle,
  icon,
  onPress,
  variant,
  locked,
}: {
  title: string;
  subtitle?: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  onPress: () => void;
  variant: 'free' | 'pro';
  locked?: boolean;
}) => {
  const theme = useTheme();
  const colors = theme.colors;

  const content = (
    <View style={styles.tileInner}>
      <View
        style={[
          styles.tileAccentLine,
          {
            backgroundColor:
              variant === 'pro' ? theme.accent.color : colors.borderSubtle ?? colors.border,
          },
        ]}
      />
      <View style={styles.tileTopRow}>
        <View style={[styles.tileIconCircle, { backgroundColor: theme.accent.color + '14' }]}>
          <MaterialIcons name={icon} size={24} color={theme.accent.color} />
        </View>

        <View style={styles.tilePillRow}>
          <View
            style={[
              styles.tilePill,
              {
                backgroundColor:
                  variant === 'pro'
                    ? theme.accent.color + '18'
                    : colors.surfaceElevated ?? colors.surface,
                borderColor: colors.borderSubtle ?? colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.tilePillText,
                {
                  color:
                    variant === 'pro'
                      ? theme.accent.color
                      : colors.textSecondary ?? theme.accent.color,
                },
              ]}
            >
              {variant === 'pro' ? 'PRO' : 'FREE'}
            </Text>
          </View>
          {locked ? <MaterialIcons name="lock" size={18} color={colors.textSecondary} /> : null}
        </View>
      </View>

      <View style={{ height: 12 }} />
      <Text
        style={[styles.tileTitle, { color: colors.text, opacity: locked ? 0.55 : 1 }]}
        numberOfLines={2}
        ellipsizeMode="tail"
      >
        {title}
      </Text>
      {subtitle ? (
        <Text
          style={[
            styles.tileSubtitle,
            { color: colors.textSecondary, opacity: locked ? 0.5 : 0.8 },
          ]}
          numberOfLines={2}
        >
          {subtitle}
        </Text>
      ) : null}
    </View>
  );

  if (variant === 'pro') {
    return (
      <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={styles.tileContainer}>
        <LinearGradient
          colors={[theme.accent.color + '22', (colors.card ?? colors.surface) + '00']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.tileCard,
            {
              backgroundColor: colors.card,
              borderColor: theme.accent.color + '35',
            },
            theme.mode === 'light' ? SHADOWS.sm : undefined,
          ]}
        >
          {content}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={styles.tileContainer}>
      <LinearGradient
        colors={[colors.cardGradientStart ?? colors.card, colors.cardGradientEnd ?? colors.card]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.tileCard,
          {
            borderColor: colors.borderSubtle ?? colors.border,
          },
          theme.mode === 'light' ? SHADOWS.sm : undefined,
        ]}
      >
        {content}
      </LinearGradient>
    </TouchableOpacity>
  );
};

export default function ProfileScreen() {
  const router = useRouter();
  const stats = useProfileStats();
  const scrollX = useSharedValue(0);
  const theme = useTheme();
  const colors = theme.colors;
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const prefs = usePreferences();
  const isPro = useIsPro();
  const auth = useAuth();
  const sessionEmail = auth.session?.user?.email ?? null;
  const isSignedIn = !!auth.session?.user;
  const sessionUserId = auth.session?.user?.id ?? null;

  // Estado do usuário - preparado para AWS Cognito
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState(t('profile.defaultName'));
  const [userEmail, setUserEmail] = useState(t('profile.defaultEmail'));
  const effectiveEmail = sessionEmail ?? userEmail;

  // Carregar dados do usuário salvos
  useEffect(() => {
    loadUserData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionUserId]);

  const loadUserData = async () => {
    try {
      const [photo, name, email] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.PROFILE_PHOTO),
        AsyncStorage.getItem(STORAGE_KEYS.DISPLAY_NAME),
        AsyncStorage.getItem(STORAGE_KEYS.USER_EMAIL),
      ]);
      if (photo) setUserPhoto(photo);
      if (name) {
        setDisplayName(name);
      } else if (isSignedIn) {
        const meta: any = auth.session?.user?.user_metadata ?? {};
        const fromMeta =
          (typeof meta.display_name === 'string' && meta.display_name.trim()) ||
          (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
          (typeof meta.name === 'string' && meta.name.trim()) ||
          '';
        if (fromMeta) {
          await AsyncStorage.setItem(STORAGE_KEYS.DISPLAY_NAME, fromMeta);
          setDisplayName(fromMeta);
        }
      }
      if (email) setUserEmail(email);
    } catch (e) {
      reportError(e, { scope: 'profile.loadUserData' });
    }
  };

  const saveUserPhoto = async (uri: string | null) => {
    try {
      if (uri) {
        await AsyncStorage.setItem(STORAGE_KEYS.PROFILE_PHOTO, uri);
      } else {
        await AsyncStorage.removeItem(STORAGE_KEYS.PROFILE_PHOTO);
      }
      setUserPhoto(uri);
    } catch (e) {
      reportError(e, { scope: 'profile.savePhoto' });
      showAppAlert({ title: t('common.error'), message: t('common.unexpectedError') });
    }
  };

  // Editar nome do usuário
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState('');

  const handleEditName = () => {
    if (Platform.OS === 'ios') {
      Alert.prompt(
        t('profile.editName.title') || 'Editar nome',
        t('profile.editName.message') || 'Digite seu novo nome',
        [
          { text: t('common.cancel') || 'Cancelar', style: 'cancel' },
          {
            text: t('common.confirm') || 'Salvar',
            onPress: async (newName?: string) => {
              const name = newName?.trim();
              if (!name || name.length < 2) {
                showAppAlert({
                  title: t('common.error') || 'Erro',
                  message:
                    t('profile.editName.minLength') ||
                    'O nome precisa ter pelo menos 2 caracteres.',
                  buttons: [{ text: 'OK' }],
                });
                return;
              }
              try {
                await AsyncStorage.setItem(STORAGE_KEYS.DISPLAY_NAME, name);
                setDisplayName(name);
              } catch (e) {
                reportError(e, { scope: 'profile.saveName.ios' });
                showAppAlert({
                  title: t('common.error') || 'Erro',
                  message: t('common.unexpectedError'),
                });
              }
            },
          },
        ],
        'plain-text',
        displayName === t('profile.defaultName') ? '' : displayName,
      );
    } else {
      // Android: usar estado para mostrar input inline
      setTempName(displayName === t('profile.defaultName') ? '' : displayName);
      setEditingName(true);
    }
  };

  const saveEditedName = async () => {
    const name = tempName.trim();
    if (!name || name.length < 2) {
      showAppAlert({
        title: t('common.error') || 'Erro',
        message: t('profile.editName.minLength') || 'O nome precisa ter pelo menos 2 caracteres.',
        buttons: [{ text: 'OK' }],
      });
      return;
    }
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.DISPLAY_NAME, name);
      setDisplayName(name);
      setEditingName(false);
    } catch (e) {
      reportError(e, { scope: 'profile.saveName.android' });
      showAppAlert({ title: t('common.error') || 'Erro', message: t('common.unexpectedError') });
    }
  };

  // Selecionar foto
  const handleSelectPhoto = async () => {
    const options = [
      t('profile.photo.take'),
      t('profile.photo.pick'),
      t('profile.photo.remove'),
      t('common.cancel'),
    ];
    const destructiveButtonIndex = 2;
    const cancelButtonIndex = 3;

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options,
          destructiveButtonIndex,
          cancelButtonIndex,
        },
        async (buttonIndex) => {
          if (buttonIndex === 0) await takePhoto();
          else if (buttonIndex === 1) await pickImage();
          else if (buttonIndex === 2) await saveUserPhoto(null);
        },
      );
    } else {
      showAppAlert({
        title: t('profile.photo.title'),
        message: t('profile.photo.choose'),
        buttons: [
          { text: t('profile.photo.take'), onPress: takePhoto },
          { text: t('profile.photo.pick'), onPress: pickImage },
          {
            text: t('profile.photo.remove'),
            onPress: () => saveUserPhoto(null),
            style: 'destructive',
          },
          { text: t('common.cancel'), style: 'cancel' },
        ],
      });
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      showAppAlert({
        title: t('profile.permissionRequired'),
        message: t('profile.cameraPermission'),
      });
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      await saveUserPhoto(result.assets[0].uri);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showAppAlert({
        title: t('profile.permissionRequired'),
        message: t('profile.galleryPermission'),
      });
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      await saveUserPhoto(result.assets[0].uri);
    }
  };

  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollX.value = event.contentOffset.x;
  });

  const statColors = [
    getAccentColorById('ice_blue', theme.accent.color),
    getAccentColorById('toxic_green', theme.accent.color),
    getAccentColorById('solar_orange', theme.accent.color),
    getAccentColorById('electric_purple', theme.accent.color),
  ];

  const statItems = [
    {
      label: t('profile.stats.maxWeightLabel'),
      value: formatWeight(stats.maxWeight, prefs.units),
      icon: 'emoji-events',
      color: statColors[2],
      subtitle: t('profile.stats.maxWeightSubtitle'),
    },
    {
      label: t('profile.stats.completedWorkoutsLabel'),
      value: stats.completedWorkouts.toString(),
      icon: 'check-circle',
      color: statColors[1],
      subtitle: t('profile.stats.completedWorkoutsSubtitle'),
    },
    {
      label: t('profile.stats.plannedSeriesLabel'),
      value: stats.plannedSeries.toString(),
      icon: 'list-alt',
      color: statColors[3],
    },
    {
      label: t('profile.stats.createdRoutinesLabel'),
      value: stats.createdRoutines.toString(),
      icon: 'view-carousel',
      color: statColors[0],
    },
  ];

  const proPanelPress = (route: string) => {
    if (isPro) {
      router.push(route as any);
      return;
    }

    showAppAlert({
      title: t('pro.lockTitle'),
      message: t('pro.pitchBody'),
      buttons: [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('settings.proBanner.upgrade'), onPress: () => router.push('/pro' as any) },
      ],
    });
  };

  const proPanelItems: {
    titleKey: string;
    subtitleKey: string;
    icon: keyof typeof MaterialIcons.glyphMap;
    route: string;
  }[] = [
    {
      titleKey: 'pro.feature.shapeTimeline',
      subtitleKey: 'pro.feature.shapeTimelineSubtitle',
      icon: 'photo-library',
      route: '/pro/shape-timeline',
    },
    {
      titleKey: 'pro.feature.muscleHeatmap',
      subtitleKey: 'pro.feature.muscleHeatmapSubtitle',
      icon: 'whatshot',
      route: '/pro/muscle-heatmap',
    },
    {
      titleKey: 'pro.feature.oneRm',
      subtitleKey: 'pro.feature.oneRmSubtitle',
      icon: 'show-chart',
      route: '/pro/one-rm',
    },
    {
      titleKey: 'pro.feature.shareCards',
      subtitleKey: 'pro.feature.shareCardsSubtitle',
      icon: 'share',
      route: '/pro/share-cards',
    },
    {
      titleKey: 'pro.feature.appIcons',
      subtitleKey: 'pro.feature.appIconsSubtitle',
      icon: 'palette',
      route: '/pro/app-icon',
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={theme.mode === 'light' ? 'dark-content' : 'light-content'}
        backgroundColor="transparent"
        translucent
      />

      {/* HEADER */}
      <View style={[styles.header, { paddingTop: insets.top + SPACING.sm }]}>
        <View style={{ width: 44 }} />
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text
            style={[styles.headerTitle, { color: colors.text }]}
            numberOfLines={1}
            ellipsizeMode="tail"
            adjustsFontSizeToFit
            minimumFontScale={0.8}
          >
            {t('profile.title')}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/settings/settings')}
          style={[styles.iconBtn, { backgroundColor: colors.card }]}
        >
          <MaterialIcons name="settings" size={22} color={colors.text} />
        </TouchableOpacity>
      </View>

      <Animated.ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 100 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        {/* SEÇÃO DO USUÁRIO */}
        <View style={styles.userSection}>
          <TouchableOpacity
            onPress={handleSelectPhoto}
            activeOpacity={0.8}
            style={styles.avatarWrapper}
          >
            {userPhoto ? (
              <Image source={{ uri: userPhoto }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatarPlaceholder, { backgroundColor: colors.card }]}>
                <Text style={[styles.avatarText, { color: theme.accent.color }]}>
                  {displayName.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={[styles.editBadge, { backgroundColor: theme.accent.color }]}>
              <MaterialIcons name="camera-alt" size={16} color="#000" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleEditName} activeOpacity={0.7} style={styles.nameEditRow}>
            {editingName ? (
              <View style={styles.nameInputRow}>
                <TextInput
                  value={tempName}
                  onChangeText={setTempName}
                  style={[styles.nameInput, { color: colors.text, borderColor: colors.border }]}
                  placeholder={t('profile.editName.placeholder')}
                  placeholderTextColor={colors.textSecondary}
                  autoFocus
                  onSubmitEditing={saveEditedName}
                  returnKeyType="done"
                />
                <TouchableOpacity
                  onPress={saveEditedName}
                  style={[styles.nameInputBtn, { backgroundColor: theme.accent.color }]}
                >
                  <MaterialIcons name="check" size={18} color="#000" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setEditingName(false)}
                  style={[styles.nameInputBtn, { backgroundColor: colors.surface }]}
                >
                  <MaterialIcons name="close" size={18} color={colors.text} />
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <Text
                  style={[styles.userName, { color: colors.text }]}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  adjustsFontSizeToFit
                  minimumFontScale={0.65}
                >
                  {displayName}
                </Text>
                <MaterialIcons
                  name="edit"
                  size={16}
                  color={colors.textSecondary}
                  style={{ marginLeft: 6 }}
                />
              </>
            )}
          </TouchableOpacity>
          <Text style={[styles.userEmail, { color: colors.textSecondary }]}>{effectiveEmail}</Text>

          {/* Badge de conta - preparado para Cognito */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/auth' as any)}
            style={[styles.accountBadge, { backgroundColor: colors.surface }]}
          >
            <MaterialIcons
              name={isSignedIn ? 'cloud' : 'cloud-off'}
              size={14}
              color={colors.textSecondary}
            />
            <Text style={[styles.accountBadgeText, { color: colors.textSecondary }]}>
              {isSignedIn ? t('profile.connectedAccount') : t('profile.localAccount')}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 28 }} />

        {/* CARROSSEL DE ESTATÍSTICAS */}
        <View>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
              {t('profile.section.stats')}
            </Text>
          </View>
          <Animated.ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            onScroll={scrollHandler}
            scrollEventThrottle={16}
            decelerationRate="fast"
            snapToInterval={SNAP_SIZE}
            contentContainerStyle={{ paddingHorizontal: SIDE_SPACER, paddingVertical: SPACING.md }}
          >
            {statItems.map((item, index) => (
              <AnimatedStatCard
                key={index}
                index={index}
                scrollX={scrollX}
                {...item}
                icon={item.icon as any}
              />
            ))}
          </Animated.ScrollView>

          <View style={styles.paginationContainer}>
            {statItems.map((_, index) => (
              <PaginationDot key={index} index={index} scrollX={scrollX} />
            ))}
          </View>
        </View>

        <View style={{ height: 32 }} />

        {/* SLIDER: PAINEL (FREE) */}
        <View>
          <View
            style={[
              styles.sectionHeaderRow,
              { paddingHorizontal: SPACING.lg, marginBottom: SPACING.sm },
            ]}
          >
            <View style={styles.sliderHeaderRow}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                {t('profile.section.panel')}
              </Text>
              <Image
                source={require('../../assets/images/FreeIcon.png')}
                style={styles.sectionIcon}
                resizeMode="contain"
              />
            </View>
          </View>

          <Animated.ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            decelerationRate="fast"
            snapToInterval={TILE_SNAP}
            contentContainerStyle={{
              paddingHorizontal: TILE_SIDE_SPACER,
              paddingVertical: SPACING.sm,
            }}
          >
            <ActionTile
              variant="free"
              title={t('profile.actions.historyTitle')}
              subtitle={t('profile.actions.historySubtitle')}
              icon="history"
              onPress={() => router.push('/history/history')}
            />
            <ActionTile
              variant="free"
              title={t('profile.actions.measurementsTitle')}
              subtitle={t('profile.actions.measurementsSubtitle')}
              icon="straighten"
              onPress={() => router.push('/measurements/measurements')}
            />
            <ActionTile
              variant="free"
              title={t('profile.actions.analyticsTitle')}
              subtitle={t('profile.actions.analyticsSubtitle')}
              icon="insights"
              onPress={() => router.push('/analytics/analytics')}
            />
          </Animated.ScrollView>
        </View>

        <View style={{ height: 18 }} />

        {/* SLIDER: PAINEL PRO */}
        <View>
          <View
            style={[
              styles.sectionHeaderRow,
              { paddingHorizontal: SPACING.lg, marginBottom: SPACING.sm },
            ]}
          >
            <View style={styles.sliderHeaderRow}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                {t('profile.section.proPanel')}
              </Text>
              <Image
                source={require('../../assets/images/ProIcon.png')}
                style={styles.sectionIcon}
                resizeMode="contain"
              />
            </View>
          </View>

          <Animated.ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            decelerationRate="fast"
            snapToInterval={TILE_SNAP}
            contentContainerStyle={{
              paddingHorizontal: TILE_SIDE_SPACER,
              paddingVertical: SPACING.sm,
            }}
          >
            {!isPro ? (
              <ActionTile
                variant="pro"
                title={t('pro.hubTitle')}
                subtitle={t('pro.hubSubtitle')}
                icon="bolt"
                onPress={() => router.push('/pro' as any)}
              />
            ) : null}

            {proPanelItems.map((it) => (
              <ActionTile
                key={`${it.route}:${it.titleKey}`}
                variant="pro"
                title={t(it.titleKey)}
                subtitle={isPro ? t(it.subtitleKey) : t('pro.feature.lockedSubtitle')}
                icon={it.icon}
                locked={!isPro}
                onPress={() => proPanelPress(it.route)}
              />
            ))}
          </Animated.ScrollView>
        </View>
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingTop: SPACING.sm },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: -0.3,
  },
  iconBtn: {
    padding: 10,
    borderRadius: RADIUS.md,
    ...SHADOWS.sm,
  },

  // User Section
  userSection: {
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  avatarWrapper: {
    marginBottom: SPACING.md,
    position: 'relative',
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  avatarPlaceholder: {
    width: 110,
    height: 110,
    borderRadius: 55,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.md,
  },
  avatarText: {
    fontSize: 44,
    fontFamily: 'Poppins_700Bold',
  },
  editBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.md,
    borderWidth: 3,
    borderColor: '#000',
  },
  userName: {
    fontSize: 26,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: -0.5,
    marginTop: SPACING.xs,
  },
  userEmail: {
    fontSize: 14,
    fontFamily: 'Poppins_400Regular',
    marginTop: 2,
    opacity: 0.8,
  },
  accountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.full,
    marginTop: SPACING.sm,
  },
  accountBadgeText: {
    fontSize: 11,
    fontFamily: 'Poppins_500Medium',
    marginLeft: SPACING.xs,
  },
  nameEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 40,
  },
  nameInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nameInput: {
    fontSize: 20,
    fontFamily: 'Poppins_700Bold',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    minWidth: 150,
    textAlign: 'center',
  },
  nameInputBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Carrossel
  cardContainer: {
    width: CARD_WIDTH,
    marginRight: CARD_SPACING,
  },
  statCard: {
    height: 182,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    justifyContent: 'flex-start',
    overflow: 'hidden',
  },
  cardAccentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: 2,
    marginBottom: SPACING.sm,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trendBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm,
  },
  cardContent: {
    marginTop: 0,
  },
  cardGlow: {
    position: 'absolute',
    top: -40,
    right: -50,
    width: 180,
    height: 180,
    borderRadius: 90,
  },
  statValue: {
    fontSize: 38,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: -1.5,
    lineHeight: 44,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'Poppins_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    opacity: 0.72,
    marginTop: 2,
  },
  statSubtitle: {
    fontSize: 11,
    fontFamily: 'Poppins_600SemiBold',
    marginTop: 4,
  },

  // Pagination
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SPACING.lg,
  },
  dot: {
    height: 7,
    borderRadius: 99,
    marginHorizontal: 4,
  },

  // Section Headers
  sectionHeaderRow: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: 2,
    opacity: 0.6,
  },

  paddingH: {
    paddingHorizontal: SPACING.lg,
  },

  sliderHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionIcon: {
    width: 22,
    height: 22,
    opacity: 0.9,
  },

  tileContainer: {
    width: TILE_WIDTH,
    marginRight: TILE_SPACING,
  },
  tileCard: {
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    overflow: 'hidden',
    minHeight: 176,
  },
  tileInner: {
    padding: SPACING.lg,
  },
  tileAccentLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  tileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tileIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tilePillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tilePill: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    minWidth: 52,
    alignItems: 'center',
    flexShrink: 0,
    overflow: 'visible',
  },
  tilePillText: {
    fontSize: 10,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: 0.8,
    textAlign: 'center',
  },
  tileTitle: {
    fontSize: 15,
    lineHeight: 19,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: -0.2,
  },
  tileSubtitle: {
    marginTop: 6,
    fontSize: 12,
    fontFamily: 'Poppins_400Regular',
    lineHeight: 16,
  },

  // Action Buttons
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOWS.sm,
  },
  actionIconBox: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  actionTextContainer: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 15,
    fontFamily: 'Poppins_600SemiBold',
  },
  actionSubtitle: {
    fontSize: 12,
    fontFamily: 'Poppins_400Regular',
    marginTop: 1,
    opacity: 0.7,
  },
});
