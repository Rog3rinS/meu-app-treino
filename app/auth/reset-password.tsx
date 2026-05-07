import { MaterialIcons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import { useTheme } from '../../src/theme';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = theme.colors;
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const params = useLocalSearchParams<{ token_hash?: string; type?: string }>();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [success, setSuccess] = useState(false);

  // Verify the token on mount
  useEffect(() => {
    const verifyToken = async () => {
      const tokenHash = params.token_hash;
      const type = params.type || 'recovery';

      if (!tokenHash) {
        setTokenValid(false);
        setVerifying(false);
        return;
      }

      try {
        // Verify OTP with Supabase
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { data, error } = await getSupabaseClient().auth.verifyOtp({
          token_hash: tokenHash,
          type: type as any,
        });

        if (error) {
          console.log('[reset-password] Token verification error:', error);
          setTokenValid(false);
        } else {
          setTokenValid(true);
        }
      } catch (e) {
        console.log('[reset-password] Exception:', e);
        setTokenValid(false);
      } finally {
        setVerifying(false);
      }
    };

    verifyToken();
  }, [params.token_hash, params.type]);

  const handleResetPassword = async () => {
    if (!password) {
      showAppAlert({
        title: t('auth.requiredField'),
        message: t('auth.createPassword') || 'Digite uma senha.',
        buttons: [{ text: t('common.ok') }],
      });
      return;
    }

    if (password.length < 6) {
      showAppAlert({
        title: t('auth.weakPassword'),
        message: t('auth.passwordMinLength') || 'A senha precisa ter pelo menos 6 caracteres.',
        buttons: [{ text: t('common.ok') }],
      });
      return;
    }

    if (password !== confirmPassword) {
      showAppAlert({
        title: t('auth.passwordMismatch'),
        message: t('auth.passwordsDontMatch') || 'As senhas não coincidem.',
        buttons: [{ text: t('common.ok') }],
      });
      return;
    }

    setBusy(true);

    try {
      const { error } = await getSupabaseClient().auth.updateUser({
        password: password,
      });

      if (error) {
        throw error;
      }

      setSuccess(true);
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

  // Loading state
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

  // Invalid/expired token
  if (!tokenValid) {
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
                'Este link de recuperação não é mais válido. Solicite um novo link.'}
            </Text>

            <Pressable
              // NOTE: typed routes can be temporarily stale until Expo regenerates .expo/types.
              // Keep runtime navigation stable.
              onPress={() => router.push('/auth/forgot-password' as any)}
              style={[styles.button, { backgroundColor: theme.accent.color }]}
            >
              <Text style={[styles.buttonText, { color: colors.buttonText ?? '#000' }]}>
                {t('auth.requestNewLink') || 'Solicitar novo link'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/auth'))}
              style={styles.linkButton}
            >
              <Text style={[styles.linkText, { color: colors.textSecondary }]}>
                {t('auth.backToLogin') || 'Voltar para login'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  // Success state
  if (success) {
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
              {t('auth.passwordChanged.title') || 'Senha alterada!'}
            </Text>

            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {t('auth.passwordChanged.message') ||
                'Sua senha foi alterada com sucesso. Você já pode usar o app.'}
            </Text>

            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
              style={[styles.button, { backgroundColor: theme.accent.color }]}
            >
              <Text style={[styles.buttonText, { color: colors.buttonText ?? '#000' }]}>
                {t('auth.goToApp') || 'Ir para o app'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  // Reset password form
  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.header}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/auth'))}
          style={[styles.backBtn, { backgroundColor: colors.card }]}
        >
          <MaterialIcons name="close" size={24} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.iconContainer, { backgroundColor: theme.accent.color + '15' }]}>
            <MaterialIcons name="lock" size={40} color={theme.accent.color} />
          </View>

          <Text style={[styles.title, { color: colors.text }]}>
            {t('auth.newPassword.title') || 'Nova senha'}
          </Text>

          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {t('auth.newPassword.subtitle') || 'Crie uma nova senha para sua conta.'}
          </Text>

          {/* Password Input */}
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>
              {t('auth.newPasswordLabel') || 'Nova senha'}
            </Text>
            <View
              style={[
                styles.inputContainer,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <MaterialIcons
                name="lock"
                size={20}
                color={colors.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder={t('auth.passwordPlaceholder') || 'Mínimo 6 caracteres'}
                placeholderTextColor={colors.textSecondary}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoComplete="password-new"
              />
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <MaterialIcons
                  name={showPassword ? 'visibility-off' : 'visibility'}
                  size={20}
                  color={colors.textSecondary}
                />
              </Pressable>
            </View>
          </View>

          {/* Confirm Password Input */}
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>
              {t('auth.confirmPasswordLabel') || 'Confirmar senha'}
            </Text>
            <View
              style={[
                styles.inputContainer,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <MaterialIcons
                name="lock-outline"
                size={20}
                color={colors.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder={t('auth.confirmPasswordPlaceholder') || 'Digite novamente'}
                placeholderTextColor={colors.textSecondary}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoComplete="password-new"
              />
            </View>
          </View>

          {/* Submit Button */}
          <Pressable
            onPress={handleResetPassword}
            disabled={busy}
            style={[
              styles.button,
              { backgroundColor: theme.accent.color },
              busy && styles.buttonDisabled,
            ]}
          >
            <Text style={[styles.buttonText, { color: colors.buttonText ?? '#000' }]}>
              {busy
                ? t('common.loading') || 'Salvando...'
                : t('auth.saveNewPassword') || 'Salvar nova senha'}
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
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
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
