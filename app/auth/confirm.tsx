import { MaterialIcons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useI18n } from '../../src/i18n';
import { showAppAlert } from '../../src/services/appAlert';
import { getSupabaseClient } from '../../src/services/supabase';
import { useTheme } from '../../src/theme';

export default function ConfirmAccountScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = theme.colors;
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const params = useLocalSearchParams<{ token_hash?: string; type?: string }>();

  const [verifying, setVerifying] = useState(true);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    const run = async () => {
      const tokenHash = params.token_hash;
      const type = params.type || 'signup';

      if (!tokenHash) {
        setOk(false);
        setVerifying(false);
        return;
      }

      try {
        const { error } = await getSupabaseClient().auth.verifyOtp({
          token_hash: tokenHash,
          type: type as any,
        });
        if (error) {
          setOk(false);
        } else {
          setOk(true);
        }
      } catch (e: any) {
        setOk(false);
        if (__DEV__) {
          const msg = typeof e?.message === 'string' ? e.message : String(e);
          console.log('[auth/confirm] verifyOtp error:', msg);
        }
      } finally {
        setVerifying(false);
      }
    };

    run();
  }, [params.token_hash, params.type]);

  const goToLogin = () => {
    // Keep runtime navigation stable even if typed routes are stale.
    router.replace('/auth' as any);
  };

  if (verifying) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <ActivityIndicator size="large" color={theme.accent.color} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          {t('auth.verifyingLink') || 'Verificando link...'}
        </Text>
      </View>
    );
  }

  if (!ok) {
    return (
      <View
        style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}
      >
        <Stack.Screen options={{ headerShown: false }} />

        <View style={styles.header}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : goToLogin())}
            style={[styles.backBtn, { backgroundColor: colors.card }]}
          >
            <MaterialIcons name="close" size={24} color={colors.text} />
          </Pressable>
        </View>

        <View style={styles.content}>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.iconContainer, { backgroundColor: '#EF4444' + '15' }]}>
              <MaterialIcons name="link-off" size={48} color="#EF4444" />
            </View>

            <Text style={[styles.title, { color: colors.text }]}>
              {t('auth.linkExpired.title') || 'Link inválido ou expirado'}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {t('auth.linkExpired.message') ||
                'Este link não é mais válido. Faça o cadastro novamente ou peça um novo email.'}
            </Text>

            <Pressable
              onPress={goToLogin}
              style={[styles.button, { backgroundColor: theme.accent.color }]}
            >
              <Text style={[styles.buttonText, { color: colors.buttonText ?? '#000' }]}>
                {t('auth.backToLogin') || 'Voltar para login'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View
      style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}
    >
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.content}>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.iconContainer, { backgroundColor: '#22C55E' + '15' }]}>
            <MaterialIcons name="check-circle" size={48} color="#22C55E" />
          </View>

          <Text style={[styles.title, { color: colors.text }]}>
            {t('auth.accountConfirmed.title') || 'Conta confirmada!'}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {t('auth.accountConfirmed.message') ||
              'Sua conta foi confirmada com sucesso. Agora você já pode fazer login.'}
          </Text>

          <Pressable
            onPress={() => {
              showAppAlert({
                title: t('auth.accountConfirmed.title') || 'Conta confirmada!',
                message:
                  t('auth.accountConfirmed.message') ||
                  'Sua conta foi confirmada com sucesso. Agora você já pode fazer login.',
                buttons: [{ text: t('common.ok'), onPress: goToLogin }],
              });
            }}
            style={[styles.button, { backgroundColor: theme.accent.color }]}
          >
            <Text style={[styles.buttonText, { color: colors.buttonText ?? '#000' }]}>
              {t('auth.backToLogin') || 'Voltar para login'}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 12, fontSize: 14, fontWeight: '600' },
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
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 32,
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
});
