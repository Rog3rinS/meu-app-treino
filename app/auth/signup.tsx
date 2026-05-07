import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useRouter } from 'expo-router';
import React from 'react';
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
import { signUpWithPasswordWithMetadata, useAuth } from '../../src/services/auth';
import { setPreference, type SexPref } from '../../src/services/preferences';
import { hydrateProFromSupabase } from '../../src/services/proHydrator';
import { useTheme } from '../../src/theme';

const STORAGE_KEYS = {
  DISPLAY_NAME: '@user_display_name',
};

export default function SignupScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = theme.colors;
  const insets = useSafeAreaInsets();
  const { t } = useI18n();

  const auth = useAuth();
  const user = auth.session?.user ?? null;

  const [displayName, setDisplayName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [sex, setSex] = React.useState<SexPref | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);

  const run = async (fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    try {
      await fn();
    } catch (e: any) {
      const msg = typeof e?.message === 'string' ? e.message : String(e);
      showAppAlert({ title: t('common.error'), message: msg, buttons: [{ text: t('common.ok') }] });
    } finally {
      setBusy(false);
    }
  };

  const validate = () => {
    const name = displayName.trim();
    if (!name) {
      showAppAlert({
        title: t('auth.requiredField'),
        message: t('auth.nameRequired'),
        buttons: [{ text: t('common.ok') }],
      });
      return null;
    }
    if (name.length < 2) {
      showAppAlert({
        title: t('auth.nameTooShortTitle'),
        message: t('auth.nameTooShortMsg'),
        buttons: [{ text: t('common.ok') }],
      });
      return null;
    }
    const e = email.trim();
    if (!e) {
      showAppAlert({
        title: t('auth.requiredField'),
        message: t('auth.emailRequired'),
        buttons: [{ text: t('common.ok') }],
      });
      return null;
    }
    if (!e.includes('@') || !e.includes('.')) {
      showAppAlert({
        title: t('auth.invalidEmail'),
        message: t('auth.validEmailRequired'),
        buttons: [{ text: t('common.ok') }],
      });
      return null;
    }
    if (!password) {
      showAppAlert({
        title: t('auth.requiredField'),
        message: t('auth.createPassword'),
        buttons: [{ text: t('common.ok') }],
      });
      return null;
    }
    if (password.length < 6) {
      showAppAlert({
        title: t('auth.weakPassword'),
        message: t('auth.passwordMinLength'),
        buttons: [{ text: t('common.ok') }],
      });
      return null;
    }
    if (password !== confirmPassword) {
      showAppAlert({
        title: t('auth.passwordMismatch'),
        message: t('auth.passwordsDontMatch'),
        buttons: [{ text: t('common.ok') }],
      });
      return null;
    }
    if (!sex) {
      showAppAlert({
        title: t('signup.sex.requiredTitle'),
        message: t('signup.sex.requiredMsg'),
        buttons: [{ text: t('common.ok') }],
      });
      return null;
    }
    return { name, email: e, password, sex };
  };

  const onSignup = () =>
    run(async () => {
      const v = validate();
      if (!v) return;

      const res = await signUpWithPasswordWithMetadata(v.email, v.password, { sex: v.sex });

      // Salvar nome do usuário no AsyncStorage
      await AsyncStorage.setItem(STORAGE_KEYS.DISPLAY_NAME, v.name);

      // If email confirmation is required, session may be null.
      if (!res.session) {
        showAppAlert({
          title: t('auth.verifyEmailTitle'),
          message: t('auth.verifyEmailMsg'),
          buttons: [{ text: t('common.ok') }],
        });
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/auth');
        }
        return;
      }

      await setPreference('sex', v.sex);
      void hydrateProFromSupabase().catch(() => {});
      router.replace('/');
    });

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
        {user ? (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.iconContainer, { backgroundColor: theme.accent.color + '15' }]}>
              <MaterialIcons name="check-circle" size={48} color={theme.accent.color} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>{t('auth.alreadyConnected')}</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={1}>
              {user.email ?? user.id}
            </Text>

            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
              style={[styles.button, { backgroundColor: theme.accent.color }]}
            >
              <Text style={[styles.buttonText, { color: colors.buttonText ?? '#000' }]}>
                {t('auth.goToApp')}
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {/* Logo ou ícone */}
            <View style={[styles.iconContainer, { backgroundColor: theme.accent.color + '15' }]}>
              <MaterialIcons name="person-add" size={40} color={theme.accent.color} />
            </View>

            <Text style={[styles.title, { color: colors.text }]}>{t('auth.signup.title')}</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {t('auth.signup.subtitle')}
            </Text>

            {/* Nome */}
            <View style={styles.inputContainer}>
              <View
                style={[
                  styles.inputWrapper,
                  { borderColor: colors.border, backgroundColor: colors.surface },
                ]}
              >
                <MaterialIcons
                  name="person"
                  size={20}
                  color={colors.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  value={displayName}
                  onChangeText={setDisplayName}
                  placeholder={t('auth.namePlaceholder')}
                  placeholderTextColor={colors.textSecondary}
                  autoCapitalize="words"
                  autoComplete="name"
                  style={[styles.input, { color: colors.text }]}
                />
              </View>
            </View>

            {/* Email */}
            <View style={styles.inputContainer}>
              <View
                style={[
                  styles.inputWrapper,
                  { borderColor: colors.border, backgroundColor: colors.surface },
                ]}
              >
                <MaterialIcons
                  name="email"
                  size={20}
                  color={colors.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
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
            <View style={styles.inputContainer}>
              <View
                style={[
                  styles.inputWrapper,
                  { borderColor: colors.border, backgroundColor: colors.surface },
                ]}
              >
                <MaterialIcons
                  name="lock"
                  size={20}
                  color={colors.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder={t('auth.passwordPlaceholder')}
                  placeholderTextColor={colors.textSecondary}
                  secureTextEntry={!showPassword}
                  autoComplete="new-password"
                  style={[styles.input, { color: colors.text }]}
                />
                <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                  <MaterialIcons
                    name={showPassword ? 'visibility' : 'visibility-off'}
                    size={20}
                    color={colors.textSecondary}
                  />
                </Pressable>
              </View>
            </View>

            {/* Confirmar Senha */}
            <View style={styles.inputContainer}>
              <View
                style={[
                  styles.inputWrapper,
                  { borderColor: colors.border, backgroundColor: colors.surface },
                ]}
              >
                <MaterialIcons
                  name="lock-outline"
                  size={20}
                  color={colors.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder={t('auth.confirmPasswordPlaceholder')}
                  placeholderTextColor={colors.textSecondary}
                  secureTextEntry={!showPassword}
                  autoComplete="new-password"
                  style={[styles.input, { color: colors.text }]}
                />
              </View>
            </View>

            {/* Sexo biológico */}
            <View style={styles.sexSection}>
              <Text style={[styles.sexLabel, { color: colors.textSecondary }]}>
                {t('signup.sex.label')}
              </Text>
              <Text style={[styles.sexHint, { color: colors.textSecondary }]}>
                {t('signup.sex.subtitle')}
              </Text>
              <View style={styles.sexRow}>
                <Pressable
                  onPress={() => setSex('male')}
                  disabled={busy}
                  style={[
                    styles.sexOption,
                    {
                      borderColor: sex === 'male' ? theme.accent.color : colors.border,
                      backgroundColor: sex === 'male' ? theme.accent.color + '15' : colors.surface,
                      opacity: busy ? 0.6 : 1,
                    },
                  ]}
                >
                  <MaterialIcons
                    name="male"
                    size={24}
                    color={sex === 'male' ? theme.accent.color : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.sexText,
                      { color: sex === 'male' ? theme.accent.color : colors.text },
                    ]}
                  >
                    {t('settings.sex.male')}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setSex('female')}
                  disabled={busy}
                  style={[
                    styles.sexOption,
                    {
                      borderColor: sex === 'female' ? theme.accent.color : colors.border,
                      backgroundColor:
                        sex === 'female' ? theme.accent.color + '15' : colors.surface,
                      opacity: busy ? 0.6 : 1,
                    },
                  ]}
                >
                  <MaterialIcons
                    name="female"
                    size={24}
                    color={sex === 'female' ? theme.accent.color : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.sexText,
                      { color: sex === 'female' ? theme.accent.color : colors.text },
                    ]}
                  >
                    {t('settings.sex.female')}
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Botão criar conta */}
            <Pressable
              onPress={onSignup}
              disabled={busy}
              style={[
                styles.button,
                { backgroundColor: theme.accent.color, opacity: busy ? 0.6 : 1 },
              ]}
            >
              {busy ? (
                <Text style={[styles.buttonText, { color: colors.buttonText ?? '#000' }]}>
                  Criando...
                </Text>
              ) : (
                <Text style={[styles.buttonText, { color: colors.buttonText ?? '#000' }]}>
                  Criar conta
                </Text>
              )}
            </Pressable>

            {/* Link para login */}
            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/auth'))}
              disabled={busy}
              style={styles.loginLink}
            >
              <Text style={[styles.loginText, { color: colors.textSecondary }]}>
                Já tem uma conta?{' '}
                <Text style={{ color: theme.accent.color, fontWeight: '700' }}>
                  {t('auth.signIn')}
                </Text>
              </Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    justifyContent: 'center',
    paddingBottom: 40,
  },
  card: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 24,
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 24,
  },
  inputContainer: {
    marginBottom: 12,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
  },
  eyeBtn: {
    padding: 4,
  },
  sexSection: {
    marginTop: 8,
    marginBottom: 20,
  },
  sexLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  sexHint: {
    fontSize: 12,
    marginBottom: 12,
    opacity: 0.7,
  },
  sexRow: {
    flexDirection: 'row',
    gap: 12,
  },
  sexOption: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    gap: 6,
  },
  sexText: {
    fontWeight: '600',
    fontSize: 14,
  },
  button: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  buttonText: {
    fontWeight: '800',
    fontSize: 16,
  },
  loginLink: {
    marginTop: 16,
    alignItems: 'center',
  },
  loginText: {
    fontSize: 14,
  },
});
