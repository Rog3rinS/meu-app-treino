import { MaterialIcons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useI18n } from '../../src/i18n';
import { showAppAlert } from '../../src/services/appAlert';
import { getSupabaseClient } from '../../src/services/supabase';
import { websiteUrl } from '../../src/services/websiteUrl';
import { useTheme } from '../../src/theme';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = theme.colors;
  const insets = useSafeAreaInsets();
  const { t } = useI18n();

  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSendReset = async () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      showAppAlert({
        title: t('auth.requiredField'),
        message: t('auth.emailRequired'),
        buttons: [{ text: t('common.ok') }],
      });
      return;
    }

    if (!trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      showAppAlert({
        title: t('auth.invalidEmail'),
        message: t('auth.validEmailRequired'),
        buttons: [{ text: t('common.ok') }],
      });
      return;
    }

    setBusy(true);

    try {
      // Redirect to website, then website deep-links into the app.
      const redirectTo = websiteUrl('/auth/reset');

      const { error } = await getSupabaseClient().auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo,
      });

      if (error) {
        throw error;
      }

      setSent(true);
    } catch (error: any) {
      const msg = typeof error?.message === 'string' ? error.message : String(error);
      showAppAlert({
        title: t('common.error'),
        message: msg,
        buttons: [{ text: t('common.ok') }],
      });
    } finally {
      setBusy(false);
    }
  };

  // Success state
  if (sent) {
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

        <View style={styles.content}>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.iconContainer, { backgroundColor: theme.accent.color + '15' }]}>
              <MaterialIcons name="mark-email-read" size={48} color={theme.accent.color} />
            </View>

            <Text style={[styles.title, { color: colors.text }]}>
              {t('auth.resetSent.title') || 'Email enviado!'}
            </Text>

            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {t('auth.resetSent.message') ||
                'Se este email estiver cadastrado, você receberá um link para redefinir sua senha. Verifique também a caixa de spam.'}
            </Text>

            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/auth'))}
              style={[styles.button, { backgroundColor: theme.accent.color }]}
            >
              <Text style={[styles.buttonText, { color: colors.buttonText ?? '#000' }]}>
                {t('auth.backToLogin') || 'Voltar para login'}
              </Text>
            </Pressable>

            <Pressable onPress={() => setSent(false)} style={styles.linkButton}>
              <Text style={[styles.linkText, { color: colors.textSecondary }]}>
                {t('auth.tryAgain') || 'Tentar outro email'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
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
          {/* Icon */}
          <View style={[styles.iconContainer, { backgroundColor: theme.accent.color + '15' }]}>
            <MaterialIcons name="lock-reset" size={40} color={theme.accent.color} />
          </View>

          <Text style={[styles.title, { color: colors.text }]}>
            {t('auth.forgotPassword.title') || 'Esqueceu a senha?'}
          </Text>

          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {t('auth.forgotPassword.subtitle') ||
              'Digite seu email e enviaremos um link para criar uma nova senha.'}
          </Text>

          {/* Email Input */}
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>
              {t('auth.emailLabel') || 'Email'}
            </Text>
            <View
              style={[
                styles.inputContainer,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <MaterialIcons
                name="email"
                size={20}
                color={colors.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder={t('auth.emailPlaceholder') || 'seu@email.com'}
                placeholderTextColor={colors.textSecondary}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                autoFocus
              />
            </View>
          </View>

          {/* Submit Button */}
          <Pressable
            onPress={handleSendReset}
            disabled={busy}
            style={[
              styles.button,
              { backgroundColor: theme.accent.color },
              busy && styles.buttonDisabled,
            ]}
          >
            <Text style={[styles.buttonText, { color: colors.buttonText ?? '#000' }]}>
              {busy
                ? t('common.loading') || 'Enviando...'
                : t('auth.sendResetLink') || 'Enviar link de recuperação'}
            </Text>
          </Pressable>

          {/* Back to login */}
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/auth'))}
            style={styles.linkButton}
          >
            <Text style={[styles.linkText, { color: colors.textSecondary }]}>
              {t('auth.backToLogin') || 'Voltar para login'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    padding: 8,
    borderRadius: 12,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
  },
  button: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  linkButton: {
    marginTop: 16,
    alignItems: 'center',
  },
  linkText: {
    fontSize: 14,
  },
});
