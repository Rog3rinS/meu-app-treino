import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Stack, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  Linking,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useI18n } from '../../src/i18n';
import { showAppAlert } from '../../src/services/appAlert';
import { signOut, useAuth } from '../../src/services/auth';
import { formatFontSizeLabel, setPreference, usePreferences } from '../../src/services/preferences';
import { setIsPro, useIsPro } from '../../src/services/pro';
import { useTheme } from '../../src/theme';
import DataSettings from './data';
import NotificationsSettings from './notifications';
import PreferencesSettings from './preferences';
import { SectionTitle, SettingRow, styles } from './shared/SettingsComponents';

// Storage keys - mesmos do profile.tsx
const STORAGE_KEYS = {
  PROFILE_PHOTO: '@user_profile_photo',
  DISPLAY_NAME: '@user_display_name',
  USER_EMAIL: '@user_email',
  FONT_SIZE: '@gymbro:fontSize',
  IS_PRO: '@gymbro:isPro',
};

// Versão do app
const APP_VERSION = Constants.expoConfig?.version || '1.0.0';
const BUILD_NUMBER =
  Constants.expoConfig?.ios?.buildNumber || Constants.expoConfig?.android?.versionCode || '1';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const SUPPORT_EMAIL = process.env.EXPO_PUBLIC_SUPPORT_EMAIL || 'suporte@gymbro.app';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const BUGS_EMAIL = process.env.EXPO_PUBLIC_BUGS_EMAIL || 'bugs@gymbro.app';

/* eslint-disable @typescript-eslint/no-require-imports */

function getClipboardModule(): null | { setStringAsync: (text: string) => Promise<void> } {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require('expo-clipboard');
    return mod ?? null;
  } catch {
    return null;
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function copyToClipboard(text: string): Promise<boolean> {
  const Clipboard = getClipboardModule();
  if (!Clipboard?.setStringAsync) return false;

  try {
    await Clipboard.setStringAsync(text);
    return true;
  } catch {
    return false;
  }
}

// --- TELA PRINCIPAL ---

export default function SettingsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = theme.colors;
  const prefs = usePreferences();
  const { t } = useI18n();

  const keyOrFallback = useCallback(
    (key: string, fallback: string) => {
      const value = t(key);
      return value === key ? fallback : value;
    },
    [t],
  );

  const isPro = useIsPro();
  const auth = useAuth();
  const isSignedIn = !!auth.session?.user;

  // Função de logout
  const onLogout = () => {
    showAppAlert({
      title: keyOrFallback('settings.logout.title', 'Sair'),
      message: keyOrFallback('settings.logout.message', 'Deseja sair da sua conta?'),
      buttons: [
        { text: keyOrFallback('common.cancel', 'Cancelar'), style: 'cancel' },
        {
          text: keyOrFallback('settings.logout.action', 'Sair'),
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
              // Ensure we land on the auth screen after clearing session.
              router.replace('/auth' as any);
            } catch (e: any) {
              const msg = typeof e?.message === 'string' ? e.message : String(e);
              showAppAlert({
                title: keyOrFallback('common.error', 'Erro'),
                message: msg,
                buttons: [{ text: keyOrFallback('common.close', 'Fechar') }],
              });
            }
          },
        },
      ],
    });
  };

  // Estado local
  const [displayName, setDisplayName] = useState(t('profile.defaultName'));
  const [userPhoto, setUserPhoto] = useState<string | null>(null);

  // Carregar dados do usuário ao montar / trocar de usuário
  useEffect(() => {
    loadUserData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.session?.user?.id]);

  const loadUserData = async () => {
    try {
      const [photo, name, proVal] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.PROFILE_PHOTO),
        AsyncStorage.getItem(STORAGE_KEYS.DISPLAY_NAME),
        AsyncStorage.getItem(STORAGE_KEYS.IS_PRO),
      ]);
      if (photo) setUserPhoto(photo);
      if (name) {
        setDisplayName(name);
      } else if (auth.session?.user) {
        const meta: any = auth.session.user.user_metadata ?? {};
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
      // fontSize preference is now handled by the shared preferences store
      if (proVal === '1') setIsPro(true);
    } catch (err) {
      console.error('Erro carregando dados do usuário', err);
    }
  };

  // Salvar fontSize
  const handleFontSizeChange = async (size: 'small' | 'normal' | 'large') => {
    await setPreference('fontSize', size);
  };

  // Ações simples
  const handleOpenLink = (url: string) => Linking.openURL(url);

  const WEBSITE_BASE_URL = (
    process.env.EXPO_PUBLIC_WEBSITE_URL || 'https://neverdrop.vercel.app'
  ).replace(/\/$/, '');
  const websiteUrl = (path: string) =>
    `${WEBSITE_BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;

  // Selecionar tamanho da fonte
  const pickFontSize = () => {
    showAppAlert({
      title: t('settings.fontSize.title'),
      message: t('settings.fontSize.choose'),
      buttons: [
        {
          text: formatFontSizeLabel('small', prefs.language),
          onPress: () => handleFontSizeChange('small'),
        },
        {
          text: formatFontSizeLabel('normal', prefs.language),
          onPress: () => handleFontSizeChange('normal'),
        },
        {
          text: formatFontSizeLabel('large', prefs.language),
          onPress: () => handleFontSizeChange('large'),
        },
        { text: t('common.cancel'), style: 'cancel' },
      ],
    });
  };

  // FAQ / Ajuda
  const handleFAQ = () => handleOpenLink(websiteUrl('/support'));

  // Fale Conosco
  const handleContact = async () => handleOpenLink(websiteUrl('/contact'));

  // Reportar Bug
  const handleReportBug = async () => handleOpenLink(websiteUrl('/report-bug'));

  // Avaliar App
  const handleRateApp = useCallback(() => {
    const pkg = Constants.expoConfig?.android?.package;
    const storeUrl = Platform.select({
      ios: 'https://apps.apple.com/app/idXXXXXXXXX', // Substituir pelo ID real
      android: pkg
        ? `https://play.google.com/store/apps/details?id=${pkg}`
        : 'https://play.google.com/store',
      default: 'https://gymbro.app',
    });
    showAppAlert({
      title: t('settings.rate.title'),
      message: t('settings.rate.msg'),
      buttons: [
        { text: t('settings.rate.notNow'), style: 'cancel' },
        {
          text: t('settings.rate.action'),
          style: 'default',
          onPress: () => Linking.openURL(storeUrl),
        },
      ],
    });
  }, [t]);

  // Obter label do tema atual
  const getThemeLabel = () => {
    if (theme.preset === 'purple') {
      return t('themePresets.purple.name');
    }
    return t('themePresets.default.name');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar
        barStyle={theme.mode === 'light' ? 'dark-content' : 'light-content'}
        backgroundColor={colors.background}
      />

      {/* HEADER */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/profile'))}
          style={[styles.backBtn, { backgroundColor: colors.card }]}
        >
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>{t('settings.title')}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* 1. CONTA */}
        <TouchableOpacity
          style={[styles.accountCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          activeOpacity={0.8}
          onPress={() => router.push('/(tabs)/profile')}
        >
          {userPhoto ? (
            <Image source={{ uri: userPhoto }} style={styles.avatarImage} />
          ) : (
            <View
              style={[
                styles.avatarPlaceholder,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.avatarText, { color: colors.text }]}>
                {displayName.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text
              style={[styles.accountName, { color: colors.text }]}
              numberOfLines={1}
              ellipsizeMode="tail"
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              {displayName}
            </Text>
            <Text style={[styles.accountStatus, { color: colors.textSecondary }]}>
              {isPro ? t('settings.account.proMember') : t('settings.account.freePlan')}
            </Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color={colors.border} />
        </TouchableOpacity>

        {/* PRO BANNER (Aparece se não for Pro) */}
        {!isPro && (
          <TouchableOpacity
            style={[styles.proBanner, { backgroundColor: colors.surface }]}
            activeOpacity={0.9}
            onPress={() => router.push('/pro')}
          >
            <View>
              <Text style={[styles.proTitle, { color: colors.text }]}>
                NEVER DROP <Text style={{ color: theme.accent.color }}>PRO</Text>
              </Text>
              <Text style={[styles.proSubtitle, { color: colors.textSecondary }]}>
                {t('settings.proBanner.subtitle')}
              </Text>
            </View>
            <View style={styles.proBtn}>
              <Text style={styles.proBtnText}>{t('settings.proBanner.upgrade')}</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* PRO */}
        <SectionTitle title={t('pro.sectionTitle')} />
        <View
          style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <SettingRow
            icon="star"
            label={t('pro.hubTitle')}
            value={isPro ? t('pro.statusActive') : t('pro.statusFree')}
            onPress={() => router.push('/pro')}
          />
        </View>

        {/* 2. VISUAL (Link para a nova tela) */}
        <SectionTitle title={t('settings.section.visual')} />
        <View
          style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <SettingRow
            icon="palette"
            label={t('settings.row.appearanceThemes')}
            value={getThemeLabel()}
            onPress={() => router.push('/settings/appearence/appearence')}
          />
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <SettingRow
            icon="format-size"
            label={t('settings.row.fontSize')}
            value={formatFontSizeLabel(prefs.fontSize, prefs.language)}
            onPress={pickFontSize}
          />
        </View>

        {/* 3. PREFERÊNCIAS GERAIS */}
        <SectionTitle title={t('settings.section.preferences')} />
        <PreferencesSettings />

        {/* 4. NOTIFICAÇÕES & FOCO */}
        <SectionTitle title={t('settings.section.notificationsFocus')} />
        <NotificationsSettings />

        {/* 5. DADOS & BACKUP */}
        <SectionTitle title={t('settings.section.dataBackup')} />
        <DataSettings />

        {/* 6. PRIVACIDADE */}
        <SectionTitle title={t('settings.section.privacy')} />
        <View
          style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <SettingRow
            icon="security"
            label={t('settings.row.privacyPolicy')}
            onPress={() => {
              const url = process.env.EXPO_PUBLIC_LEGAL_URL_PRIVACY;
              return handleOpenLink(url || websiteUrl('/privacy'));
            }}
          />
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <SettingRow
            icon="description"
            label={t('settings.row.terms')}
            onPress={() => {
              const url = process.env.EXPO_PUBLIC_LEGAL_URL_TERMS;
              return handleOpenLink(url || websiteUrl('/terms'));
            }}
          />
        </View>

        {/* 7. SUPORTE */}
        <SectionTitle title={t('settings.section.support')} />
        <View
          style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <SettingRow icon="help-outline" label={t('settings.row.faqHelp')} onPress={handleFAQ} />
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <SettingRow
            icon="mail-outline"
            label={t('settings.row.contact')}
            onPress={handleContact}
          />
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <SettingRow
            icon="bug-report"
            label={t('settings.row.reportBug')}
            onPress={handleReportBug}
          />
        </View>

        {/* 8. SOBRE O APP */}
        <SectionTitle title={t('settings.section.about')} />
        <View
          style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <SettingRow
            icon="star"
            label={t('settings.row.rateApp')}
            subtitle={t('settings.row.rateAppSubtitle')}
            onPress={handleRateApp}
          />
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <SettingRow
            icon="info"
            label={t('settings.row.version')}
            value={`${APP_VERSION} (${BUILD_NUMBER})`}
            showChevron={false}
          />
        </View>

        {/* 9. CONTA */}
        {isSignedIn && (
          <>
            <SectionTitle title={t('settings.section.account') || 'Conta'} />
            <View
              style={[
                styles.sectionCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <SettingRow
                icon="logout"
                label={t('settings.logout.action') || 'Sair da conta'}
                onPress={onLogout}
                isDestructive
              />
            </View>
          </>
        )}

        <Text style={[styles.footerText, { color: colors.textSecondary }]}>
          {t('settings.footer')}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
