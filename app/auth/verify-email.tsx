import { MaterialIcons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useI18n } from '../../src/i18n';
import { showAppAlert } from '../../src/services/appAlert';
import { getSupabaseClient } from '../../src/services/supabase';
import { websiteUrl } from '../../src/services/websiteUrl';
import { useTheme } from '../../src/theme';

export default function VerifyEmailScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = theme.colors;
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const params = useLocalSearchParams<{ email?: string }>();

  const email = useMemo(() => {
    const raw = params.email;
    return typeof raw === 'string' ? raw.trim() : '';
  }, [params.email]);

  const [busy, setBusy] = useState(false);

  const resend = async () => {
    if (!email) {
      showAppAlert({
        title: t('common.error'),
        message: t('auth.emailRequired'),
        buttons: [{ text: t('common.ok') }],
      });
      return;
    }

    if (busy) return;
    setBusy(true);
    try {
      const { error } = await getSupabaseClient().auth.resend({
        type: 'signup',
        email,
        options: {
          emailRedirectTo: websiteUrl('/auth/confirm'),
        },
      });
      if (error) throw error;

      showAppAlert({
        title: t('auth.resendEmail.sentTitle') || 'E-mail reenviado!',
        message:
          t('auth.resendEmail.sentMessage') ||
          'Enviamos um novo link de confirmação. Verifique também a caixa de spam.',
        buttons: [{ text: t('common.ok') }],
      });
    } catch (e: any) {
      const msg = typeof e?.message === 'string' ? e.message : String(e);
      showAppAlert({
        title: t('common.error'),
        message: msg,
        buttons: [{ text: t('common.ok') }],
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <View
      style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}
    >
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.header}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/auth'))}
          style={[styles.backBtn, { backgroundColor: colors.card }]}
        >
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.iconContainer, { backgroundColor: theme.accent.color + '15' }]}>
            <MaterialIcons name="mark-email-read" size={48} color={theme.accent.color} />
          </View>

          <Text style={[styles.title, { color: colors.text }]}>{t('auth.verifyEmailTitle')}</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {t('auth.verifyEmailMsg')}
          </Text>

          {!!email && (
            <Text style={[styles.email, { color: colors.textSecondary }]} numberOfLines={1}>
              {email}
            </Text>
          )}

          <Pressable
            onPress={resend}
            disabled={busy}
            style={[
              styles.button,
              { backgroundColor: theme.accent.color, opacity: busy ? 0.6 : 1 },
            ]}
          >
            <Text style={[styles.buttonText, { color: colors.buttonText ?? '#000' }]}>
              {busy ? t('common.loading') : t('auth.resendEmail.cta') || 'Reenviar e-mail'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/auth'))}
            style={styles.linkButton}
          >
            <Text style={[styles.linkText, { color: colors.textSecondary }]}>
              {t('auth.backToLogin')}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    flexGrow: 1,
    justifyContent: 'center',
  },
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 20,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  email: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 10,
  },
  button: {
    marginTop: 14,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '800',
  },
  linkButton: {
    marginTop: 14,
    alignItems: 'center',
  },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
