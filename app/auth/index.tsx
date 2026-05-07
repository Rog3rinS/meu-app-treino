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
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SwipeAuthScreen } from '../../src/components/SwipeAuthScreen';
import { useI18n } from '../../src/i18n';
import { showAppAlert } from '../../src/services/appAlert';
import {
  signInWithGoogle,
  signInWithPassword,
  signOut,
  signUpWithPasswordWithMetadata,
  useAuth,
} from '../../src/services/auth';
import { setPreference, type SexPref } from '../../src/services/preferences';
import { hydrateProFromSupabase } from '../../src/services/proHydrator';
import { THEMES } from '../../src/theme';

export default function AuthScreen() {
  const router = useRouter();
  // Login screen should NEVER use theme colors - always use dark theme
  const authColors = THEMES.dark.colors;
  const insets = useSafeAreaInsets();
  const { t } = useI18n();

  const auth = useAuth();
  const user = auth.session?.user ?? null;

  // Login state
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);

  // Signup state
  const [signupName, setSignupName] = React.useState('');
  const [signupEmail, setSignupEmail] = React.useState('');
  const [signupPassword, setSignupPassword] = React.useState('');
  const [signupPasswordConfirm, setSignupPasswordConfirm] = React.useState('');
  const [signupSex, setSignupSex] = React.useState<SexPref | null>(null);

  const [busy, setBusy] = React.useState(false);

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

  const validateLogin = () => {
    const e = email.trim();
    if (!e) {
      showAppAlert({
        title: t('auth.requiredField'),
        message: t('auth.emailRequired'),
        buttons: [{ text: t('common.ok') }],
      });
      return null;
    }
    if (!e.includes('@')) {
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
        message: t('auth.passwordRequired'),
        buttons: [{ text: t('common.ok') }],
      });
      return null;
    }
    if (password.length < 6) {
      showAppAlert({
        title: t('auth.invalidPassword'),
        message: t('auth.passwordMinLength'),
        buttons: [{ text: t('common.ok') }],
      });
      return null;
    }
    return { email: e, password };
  };

  const validateSignup = () => {
    const name = signupName.trim();
    if (!name) {
      showAppAlert({
        title: t('auth.requiredField'),
        message: t('auth.nameRequired'),
        buttons: [{ text: t('common.ok') }],
      });
      return null;
    }
    const e = signupEmail.trim();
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
    if (!signupPassword) {
      showAppAlert({
        title: t('auth.requiredField'),
        message: t('auth.createPassword'),
        buttons: [{ text: t('common.ok') }],
      });
      return null;
    }
    if (signupPassword.length < 6) {
      showAppAlert({
        title: t('auth.weakPassword'),
        message: t('auth.passwordMinLength'),
        buttons: [{ text: t('common.ok') }],
      });
      return null;
    }
    if (signupPassword !== signupPasswordConfirm) {
      showAppAlert({
        title: t('auth.passwordMismatch'),
        message: t('auth.passwordsDontMatch'),
        buttons: [{ text: t('common.ok') }],
      });
      return null;
    }
    if (!signupSex) {
      showAppAlert({
        title: t('auth.requiredField'),
        message: t('auth.sexRequired'),
        buttons: [{ text: t('common.ok') }],
      });
      return null;
    }
    return { name, email: e, password: signupPassword, sex: signupSex };
  };

  const onLogin = () =>
    run(async () => {
      const v = validateLogin();
      if (!v) return;
      const res = await signInWithPassword(v.email, v.password);
      try {
        const meta: any = (res as any)?.user?.user_metadata ?? {};
        const name =
          (typeof meta.display_name === 'string' && meta.display_name.trim()) ||
          (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
          (typeof meta.name === 'string' && meta.name.trim()) ||
          '';
        const email = (res as any)?.user?.email ?? v.email;
        const items: [string, string][] = [];
        if (name) items.push(['@user_display_name', name]);
        if (email) items.push(['@user_email', email]);
        if (items.length) await AsyncStorage.multiSet(items);
      } catch {
        // best-effort
      }
      await hydrateProFromSupabase().catch(() => {});
      router.replace('/');
    });

  const onGoogle = () =>
    run(async () => {
      const res = await signInWithGoogle();
      if (!res?.session) return;
      try {
        const user: any = res.session.user;
        const meta: any = user?.user_metadata ?? {};
        const name =
          (typeof meta.display_name === 'string' && meta.display_name.trim()) ||
          (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
          (typeof meta.name === 'string' && meta.name.trim()) ||
          '';
        const email = user?.email ?? '';
        const items: [string, string][] = [];
        if (name) items.push(['@user_display_name', name]);
        if (email) items.push(['@user_email', email]);
        if (items.length) await AsyncStorage.multiSet(items);
      } catch {
        // best-effort
      }
      await hydrateProFromSupabase().catch(() => {});
      router.replace('/');
    });

  const onSignup = () =>
    run(async () => {
      const v = validateSignup();
      if (!v) return;

      await AsyncStorage.setItem('@user_display_name', v.name);
      await AsyncStorage.setItem('@user_email', v.email);
      await setPreference('sex', v.sex);

      const result = await signUpWithPasswordWithMetadata(v.email, v.password, {
        display_name: v.name,
        sex: v.sex,
      });

      if (result?.user && !result?.session) {
        // Email confirmation required
        // Send to dedicated screen with resend capability.
        router.push({ pathname: '/auth/verify-email' as any, params: { email: v.email } } as any);
        return;
      }

      if (result?.user) {
        await hydrateProFromSupabase().catch(() => {});
        router.replace('/');
      }
    });

  const onLogout = () =>
    run(async () => {
      await signOut();
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/');
      }
    });

  return (
    <KeyboardAvoidingView
      style={[
        styles.container,
        {
          backgroundColor: authColors.background,
          paddingTop: insets.top,
        },
      ]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen options={{ headerShown: false }} />

      {user ? (
        // Logged in state
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={[
              styles.card,
              { backgroundColor: authColors.cardBg, borderColor: authColors.border },
            ]}
          >
            <View style={[styles.iconContainer, { backgroundColor: authColors.primary + '15' }]}>
              <MaterialIcons name="check-circle" size={48} color={authColors.primary} />
            </View>
            <Text style={[styles.title, { color: authColors.text }]}>{t('auth.connected')}</Text>
            <Text style={[styles.subtitle, { color: authColors.textSecondary }]} numberOfLines={1}>
              {user.email ?? user.id}
            </Text>

            <Pressable
              onPress={onLogout}
              disabled={busy}
              style={[
                styles.button,
                { backgroundColor: authColors.primary, opacity: busy ? 0.6 : 1 },
              ]}
            >
              <Text style={[styles.buttonText, { color: authColors.buttonText ?? '#000' }]}>
                {busy ? t('auth.loggingOut') : t('auth.logout')}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
              style={styles.loginLink}
            >
              <Text style={[styles.loginText, { color: authColors.textSecondary }]}>
                <Text style={{ color: authColors.primary, fontWeight: '700' }}>
                  {t('auth.backToApp')}
                </Text>
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      ) : (
        <SwipeAuthScreen
          email={email}
          password={password}
          showPassword={showPassword}
          busy={busy}
          onEmailChange={setEmail}
          onPasswordChange={setPassword}
          onShowPasswordToggle={() => setShowPassword(!showPassword)}
          onLogin={onLogin}
          onGoogle={onGoogle}
          onForgotPassword={() => router.push('/auth/forgot-password' as any)}
          isDark={true}
          colors={authColors}
          accentColor={authColors.primary}
          signupName={signupName}
          signupEmail={signupEmail}
          signupPassword={signupPassword}
          signupPasswordConfirm={signupPasswordConfirm}
          signupSex={signupSex}
          onSignupNameChange={setSignupName}
          onSignupEmailChange={setSignupEmail}
          onSignupPasswordChange={setSignupPassword}
          onSignupPasswordConfirmChange={setSignupPasswordConfirm}
          onSignupSexChange={setSignupSex}
          onSignupSubmit={onSignup}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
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
  button: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    fontWeight: '800',
    fontSize: 16,
  },
  loginLink: {
    marginTop: 20,
    alignItems: 'center',
  },
  loginText: {
    fontSize: 14,
  },
});
